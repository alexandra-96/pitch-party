// GET  /api/spotify-token            -> { configured }  (is music set up on the server?)
// POST /api/spotify-token {code}     -> { access_token, expires_in }
//
// The host's Spotify login (a refresh token) lives only in Vercel's environment variables.
// A device that knows the party code gets a short-lived access token to play from the host's account,
// so nobody signs in to Spotify in the game.
const { env, codeMatches, spotifyToken, readBody } = require('./_spotify');

let cache = null; // { token, exp } kept while this server instance is warm

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const E = env();
  const configured = !!(E.id && E.secret && E.refresh && E.party);

  if (req.method === 'GET') return res.status(200).json({ configured });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!configured) return res.status(503).json({ error: 'not_configured' });

  const { code } = readBody(req);
  if (!codeMatches(code, E.party)) {
    await new Promise(r => setTimeout(r, 700)); // slow down guessing
    return res.status(401).json({ error: 'bad_code' });
  }

  if (cache && cache.exp - Date.now() > 120000) {
    return res.status(200).json({ access_token: cache.token, expires_in: Math.floor((cache.exp - Date.now()) / 1000) });
  }

  const t = await spotifyToken({ grant_type: 'refresh_token', refresh_token: E.refresh }, E);
  if (!t.ok) {
    cache = null;
    const relink = t.body && t.body.error === 'invalid_grant';
    console.error('Spotify refresh failed', t.status, t.body && (t.body.error_description || t.body.error));
    return res.status(502).json({ error: relink ? 'relink' : 'spotify_error' });
  }
  if (t.body.refresh_token && t.body.refresh_token !== E.refresh) {
    console.warn('Spotify issued a new refresh token. If music stops working, run /api/spotify-setup again and update SPOTIFY_REFRESH_TOKEN.');
  }
  const expiresIn = t.body.expires_in || 3600;
  cache = { token: t.body.access_token, exp: Date.now() + expiresIn * 1000 };
  return res.status(200).json({ access_token: cache.token, expires_in: expiresIn });
};

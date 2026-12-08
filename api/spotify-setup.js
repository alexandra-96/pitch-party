// Host-only page for linking the host's Spotify Premium account to the game (needed about every 6 months,
// because Spotify logins expire 6 months after you sign in).
//
//   1. Open /api/spotify-setup, enter the party code.
//   2. Sign in to Spotify with the Premium account whose music the game should play.
//   3. Copy the token shown into Vercel as SPOTIFY_REFRESH_TOKEN and redeploy.
//
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and PARTY_CODE in Vercel, and this page's address
// (https://<your-site>/api/spotify-setup) added as a Redirect URI in the Spotify developer dashboard.
const crypto = require('crypto');
const { SCOPES, env, codeMatches, spotifyToken } = require('./_spotify');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Pitch Party</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:#140A3A;color:#fff;font:16px/1.5 system-ui,sans-serif}
main{width:min(560px,100%);background:#1E1150;border:1px solid rgba(255,255,255,.15);border-radius:16px;padding:24px}h1{margin:0 0 8px;color:#FFD60A;font-size:26px}
input,textarea,button{font:inherit}input,textarea{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:#120A35;color:#fff}
textarea{height:110px;font-family:ui-monospace,monospace;font-size:13px}button{margin-top:10px;min-height:44px;padding:0 20px;border:0;border-radius:8px;background:#FFD60A;color:#1B0F4D;font-weight:700;cursor:pointer}
ol{padding-left:20px}li{margin:6px 0}code{background:rgba(255,255,255,.1);padding:1px 6px;border-radius:4px}.err{color:#FFB199}.dim{color:#C9C2F0}</style></head><body><main>${body}</main></body></html>`;

function send(res, status, title, body) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.status(status).send(page(title, body));
}

function selfUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || (host && host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}/api/spotify-setup`;
}

// The OAuth "state" is signed with the client secret and expires after 10 minutes.
function makeState(secret) {
  const ts = Date.now().toString(36);
  return ts + '.' + crypto.createHmac('sha256', secret).update('pp-setup:' + ts).digest('hex').slice(0, 32);
}
function stateOk(state, secret) {
  const [ts, sig] = String(state || '').split('.');
  if (!ts || !sig) return false;
  const want = crypto.createHmac('sha256', secret).update('pp-setup:' + ts).digest('hex').slice(0, 32);
  const age = Date.now() - parseInt(ts, 36);
  return sig.length === want.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want)) && age >= 0 && age < 600000;
}

module.exports = async (req, res) => {
  const E = env();
  const q = req.query || {};
  if (!E.id || !E.secret || !E.party) {
    return send(res, 503, 'Not set up', `<h1>Music isn't set up yet</h1><p>Add these in Vercel → your project → Settings → Environment Variables, then redeploy:</p>
<ol><li><code>SPOTIFY_CLIENT_ID</code> ${E.id ? '✓' : '<span class="err">missing</span>'}</li><li><code>SPOTIFY_CLIENT_SECRET</code> ${E.secret ? '✓' : '<span class="err">missing</span>'}</li><li><code>PARTY_CODE</code> ${E.party ? '✓' : '<span class="err">missing</span>'}</li></ol>`);
  }

  // Back from Spotify
  if (q.error) return send(res, 400, 'Cancelled', `<h1>Spotify sign-in was cancelled</h1><p><a href="/api/spotify-setup" style="color:#FFD60A">Try again</a></p>`);
  if (q.code) {
    if (!stateOk(q.state, E.secret)) return send(res, 400, 'Expired', `<h1>That sign-in link expired</h1><p><a href="/api/spotify-setup" style="color:#FFD60A">Start again</a></p>`);
    const t = await spotifyToken({ grant_type: 'authorization_code', code: q.code, redirect_uri: selfUrl(req) }, E);
    if (!t.ok || !t.body.refresh_token) {
      return send(res, 502, 'Failed', `<h1>Spotify didn't accept the sign-in</h1><p class="err">${esc((t.body && (t.body.error_description || t.body.error)) || t.status)}</p><p>Check that <code>${esc(selfUrl(req))}</code> is listed as a Redirect URI in the Spotify developer dashboard.</p>`);
    }
    let who = '', premium = null;
    try {
      const me = await (await fetch('https://api.spotify.com/v1/me', { headers: { Authorization: 'Bearer ' + t.body.access_token } })).json();
      who = me.display_name || me.id || ''; premium = me.product ? me.product === 'premium' : null;
    } catch (e) { /* not needed */ }
    const renew = new Date(Date.now() + 1000 * 60 * 60 * 24 * 175).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    return send(res, 200, 'Linked', `<h1>Spotify linked${who ? ' · ' + esc(who) : ''}</h1>
${premium === false ? '<p class="err">This account isn’t Premium. Spotify only plays full songs in the browser for Premium accounts.</p>' : ''}
<p>Last step: copy this token into Vercel.</p>
<textarea readonly onclick="this.select()">${esc(t.body.refresh_token)}</textarea>
<button type="button" onclick="navigator.clipboard.writeText(document.querySelector('textarea').value).then(()=>this.textContent='Copied')">Copy token</button>
<ol><li>In Vercel open your project → <b>Settings → Environment Variables</b>.</li>
<li>Set <code>SPOTIFY_REFRESH_TOKEN</code> to the token above (replace the old one if there is one).</li>
<li>Go to <b>Deployments</b>, open the ⋯ menu on the latest one and choose <b>Redeploy</b>.</li></ol>
<p class="dim">Spotify logins last 6 months. Redo this page before about <b>${esc(renew)}</b>. Keep this token private: it controls your Spotify account.</p>`);
  }

  // Party code entered: off to Spotify
  if (q.party !== undefined) {
    if (!codeMatches(q.party, E.party)) {
      await new Promise(r => setTimeout(r, 700));
      return send(res, 401, 'Wrong code', `<h1>That party code isn't right</h1><p><a href="/api/spotify-setup" style="color:#FFD60A">Try again</a></p>`);
    }
    const url = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
      client_id: E.id, response_type: 'code', redirect_uri: selfUrl(req), scope: SCOPES, state: makeState(E.secret), show_dialog: 'true',
    });
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 302; res.setHeader('Location', url); return res.end();
  }

  return send(res, 200, 'Link Spotify', `<h1>Link the game's Spotify</h1>
<p>Sign in with the Spotify Premium account that owns the Pitch Party playlist. The game then plays music on every device without anyone signing in.</p>
<form method="get"><label for="p">Party code</label><input id="p" name="party" autocomplete="off" required><button type="submit">Continue to Spotify</button></form>`);
};

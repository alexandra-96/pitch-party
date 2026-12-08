// Shared helpers for the Spotify server functions. Files starting with "_" are not routes on Vercel.
const crypto = require('crypto');

const SCOPES = 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state playlist-read-private playlist-read-collaborative';

function env() {
  const e = process.env;
  return {
    id: e.SPOTIFY_CLIENT_ID || '',
    secret: e.SPOTIFY_CLIENT_SECRET || '',
    refresh: e.SPOTIFY_REFRESH_TOKEN || '',
    party: (e.PARTY_CODE || '').trim(),
  };
}

// Party codes are compared case-insensitively and in constant time.
function codeMatches(given, party) {
  const a = Buffer.from(String(given || '').trim().toLowerCase());
  const b = Buffer.from(String(party || '').trim().toLowerCase());
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function spotifyToken(params, { id, secret }) {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'),
    },
    body: new URLSearchParams(params),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body: j };
}

function readBody(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  return b || {};
}

module.exports = { SCOPES, env, codeMatches, spotifyToken, readBody };

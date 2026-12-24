# Pitch Party

A family karaoke game that mixes Fortnite Festival, Guitar Hero and Dance Dance Revolution. Sing into the mic and steer your voice onto the note bars as they scroll past.

- Open `index.html` over https or on localhost. Browsers only allow the microphone on secure pages.
- **Lyrics mode:** songs in the Pitch Party Spotify playlist that have no chart still show up (marked LYRICS). The game pulls timed lyrics from [LRCLIB](https://lrclib.net), shows them line by line, and scores each line on singing along (each player's mic) plus the words the browser's speech recognition hears (Chrome, Edge or Safari). Needs the Spotify music link.
- **Song select:** the songs listed in `songs/index.json`, with a per-song family leaderboard and an all-time board. Players only pick a song, a level and sing.
- **Party first (couch co-op):** the game opens on character select. Up to 6 players join from a saved profile or as a new player and pick a character, a difficulty and a mic, name the party, then lock it in. Each party is saved under its name with every singer's score; typing the same name next time keeps it going.
- **Song select:** the party picks songs and plays them back to back. The Party leaderboard shows each singer's avatar and running total. **Party is over** shows the final standings and goes back to character select.
- **Singing:** solo shows big metrics up top (score, multiplier, streak, % on pitch, stars, Overdrive), the note lane in the middle and a separate lyrics band at the bottom. Party mode gives each player a lane and score card, with shared lyrics.
- **Settings (cog):** mic on/off (off = watch mode), input device, level meter, lane zoom, guide melody volume.
- Keys: Space = Overdrive, Esc = pause.

## Back end (host only)

- **Songs:** add the UltraStar `.txt` chart to `songs/` and an entry to `songs/index.json`:
  `{"file": "ABBA - Mamma Mia.txt", "title": "Mamma Mia", "artist": "ABBA", "spotify": "spotify:track:…", "offset": 0}`
  - `spotify` (optional): the track URI or link to play. Without it the game looks for the song in the "Pitch Party" playlist, then searches Spotify.
  - `audio` (optional): an audio file in `songs/` to play instead of Spotify.
  - `offset` (optional, seconds): shifts the notes if they don't line up with the music (positive = notes later).
- **Music (Spotify):** nobody signs in to Spotify in the game. Music plays from the host's Premium account through a small server function (`api/spotify-token.js`). A device only needs the **party code**, typed once in Settings → Music (the song screen shows a reminder until it's entered).

### One-time music setup

1. **Spotify developer dashboard** → the Pitch Party app → Settings:
   - Copy the **Client secret**.
   - Under **Redirect URIs** add `https://pitch-party-x88w.vercel.app/api/spotify-setup` and save.
2. **Vercel** → the project → Settings → **Environment Variables**, add:
   - `SPOTIFY_CLIENT_ID` = `7a2a2580233347118c50d7921bd1a190`
   - `SPOTIFY_CLIENT_SECRET` = the client secret
   - `PARTY_CODE` = any phrase the family will type once per device (capitals and spaces at the ends don't matter)
   Then **Deployments → ⋯ → Redeploy**.
3. Open `https://pitch-party-x88w.vercel.app/api/spotify-setup`, enter the party code and sign in with the Premium account that owns the Pitch Party playlist.
4. Copy the token it shows into Vercel as `SPOTIFY_REFRESH_TOKEN`, then redeploy again.

Spotify logins expire 6 months after you sign in. When the game says "The music link has expired", repeat steps 3–4. Only one device can play from the account at a time.

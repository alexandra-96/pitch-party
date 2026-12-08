# Pitch Party

A family karaoke game that mixes Fortnite Festival, Guitar Hero and Dance Dance Revolution. Sing into the mic and steer your voice onto the note bars as they scroll past.

- Open `index.html` over https or on localhost. Browsers only allow the microphone on secure pages.
- **Song select:** the songs listed in `songs/index.json` plus four built-in public-domain tunes, with a per-song family leaderboard and an all-time board. Players only pick a song, a level and sing.
- **Party lobby (couch co-op):** up to 4 players. Each one joins from a saved profile or as a new player and picks a character, a difficulty and a mic. Start when everyone is ready.
- **Singing:** solo shows big metrics up top (score, multiplier, streak, % on pitch, stars, Overdrive), the note lane in the middle and a separate lyrics band at the bottom. Party mode gives each player a lane and score card, with shared lyrics.
- **Settings (cog):** mic on/off (off = watch mode), input device, level meter, lane zoom, guide melody volume.
- Keys: Space = Overdrive, Esc = pause.

## Back end (host only)

- **Songs:** add the UltraStar `.txt` chart to `songs/` and an entry to `songs/index.json`:
  `{"file": "ABBA - Mamma Mia.txt", "title": "Mamma Mia", "artist": "ABBA", "spotify": "spotify:track:…", "offset": 0}`
  - `spotify` (optional): the track URI or link to play. Without it the game looks for the song in the "Pitch Party" playlist, then searches Spotify.
  - `audio` (optional): an audio file in `songs/` to play instead of Spotify.
  - `offset` (optional, seconds): shifts the notes if they don't line up with the music (positive = notes later).
- **Spotify:** there's no Spotify button in the game. To connect a device once, open the game with `?connect-spotify` at the end of the link and sign in with the Premium account. `?disconnect-spotify` signs that device out.

# Pitch Party

A family karaoke game that mixes Fortnite Festival, Guitar Hero and Dance Dance Revolution. Sing into the mic and steer your voice onto the note bars as they scroll past.

- Open `index.html` over https or on localhost. Browsers only allow the microphone on secure pages.
- **Song select:** your songs folder, your Spotify "Pitch Party" playlist and four built-in public-domain tunes, with a per-song family leaderboard and an all-time board.
- **Party lobby (couch co-op):** up to 4 players. Each one joins from a saved profile or as a new player and picks a character, a difficulty and a mic. Start when everyone is ready.
- **Singing:** solo shows big metrics up top (score, multiplier, streak, % on pitch, stars, Overdrive), the note lane in the middle and a separate lyrics band at the bottom. Party mode gives each player a lane and score card, with shared lyrics.
- **Settings (cog):** mic on/off (off = watch mode), input device, level meter, lane zoom, guide melody volume.
- Keys: Space = Overdrive, Esc = pause, `[` / `]` = nudge notes earlier/later (Shift for bigger steps).
- Songs: add UltraStar `.txt` charts to the `songs/` folder and list them in `songs/index.json`. Players can't upload charts in the game.
- Spotify: the game always uses the playlist named "Pitch Party".

# ps1-online

**PlayStation 1 games in the browser.**

<p>
  <a href="https://jibrilsharafi.github.io/ps1-online/">
    <img src="docs/play-now.svg" alt="Play now" width="420">
  </a>
</p>

A tiny static game launcher built on EmulatorJS and the RetroArch `pcsx_rearmed` core. Pick a game cover and it starts loading right away, while a loading screen shows progress, speed, ETA and the controls for that game.

![Choosing a game and playing Twisted Metal 2 in ps1-online](docs/demo.gif)

## Library

| Game | Year | Download |
| --- | --- | --- |
| Demolition Racer | 1999 | 173 MB |
| Twisted Metal 2 | 1996 | 455 MB |

Everything game-specific lives on CloudFront, in front of a private S3 bucket:

- `catalog.json`: game metadata (title, year, description, players, size, cover URL, accent colours, controls)
- `covers/*.webp`: original PlayStation box art
- `*.chd`: disc images
- `scph1001.bin`: PS1 BIOS

The GitHub Pages repo only holds the static shell and EmulatorJS.

## What is in the interface

- **Cover cards**: real PS1 box art, big index number, year, disc size in whole MB
- **Instant load**: choosing a game starts immediately, no start button
- **Loading screen**: blurred cover art, title, year and size, progress bar with percent, `downloaded / total MB`, estimated time left and speed, plus a visual controller with the game's control legend read from `catalog.json`
- **Cached icon**: games already saved in browser memory show a green check badge on their cover
- **Free space**: the trash button on a cached cover asks for a second click, then removes that disc from browser storage
- **Settings sheet**: volume slider and a visual gamepad diagram; **Change keys** opens the emulator remap screen
- **Player HUD**: title, game download size (download icon) and storage used in this browser (memory card icon), all in whole MB
- **Phone**: touch gamepad with D-pad, face buttons, L1/L2/R1/R2, Start and Select; portrait shows a rotate icon
- **Keyboard**: `←` `→` choose, `Enter` play, `S` settings
- **Self-hosted fonts**, no analytics, no external calls besides CloudFront assets

## Catalog metadata

`catalog.json` on CloudFront:

```json
{
  "games": {
    "demolition-racer": {
      "title": "Demolition Racer",
      "year": 1999,
      "description": "...",
      "players": "1-2",
      "url": "https://.../demolition-racer.chd",
      "sizeBytes": 181062937,
      "cover": "https://.../covers/demolition-racer.webp",
      "accent": "#ff5a2b",
      "accent2": "#ffc247",
      "bg": "#160b07",
      "controls": [
        { "id": "dpad", "label": "Steer" },
        { "id": "cross", "label": "Accelerate" }
      ]
    }
  }
}
```

Control ids map to PlayStation buttons and default keyboard keys: `dpad`, `cross`, `circle`, `square`, `triangle`, `l1`, `l2`, `r1`, `r2`, `start`, `select`. The last catalog fetched is cached in localStorage as an offline fallback.

## Saves and local data

- Disc images are cached in IndexedDB under `EmulatorJS-roms`
- Memory card saves and save states live in **IndexedDB**
- Volume, settings and key remapping live in **localStorage**
- Everything is scoped to the site origin (`https://jibrilsharafi.github.io`)
- Deleting a disc from the library frees the cached game data; memory card saves stay until you clear site data or use the emulator menu
- Use **Export Save File** and **Import Save File** in the emulator menu to back up or move saves

## Add a game

1. Upload the `.chd` and cover image to the S3 bucket with `Cache-Control: public, max-age=31536000, immutable`
2. Add the game entry to `catalog.json` and upload it with `Cache-Control: public, max-age=30, must-revalidate`
3. No site deploy needed; the library reads the catalog on load

The card row scrolls horizontally as the library grows.

## Run locally

```powershell
python server.py
```

Open http://127.0.0.1:8080/. `start.bat` does the same on Windows.

## Project layout

```
index.html      game-select library with cache detection and delete
play.html       player page, loading screen and touch gamepad
catalog.js      loads catalog.json from CloudFront with localStorage fallback
app.js          settings sheet, volume, storage, cache and gamepad helpers
styles.css      shared tokens, fonts, dialog and visual gamepad
fonts/          self-hosted Russo One and Barlow
data/           EmulatorJS runtime and PSX core
docs/           play button, demo gif
server.py       local static server
start.bat       one-click local launch
```

## Credits

- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) and the RetroArch `pcsx_rearmed` core
- Box art scans via LaunchBox Games Database
- Game titles and BIOS are not included in this repository

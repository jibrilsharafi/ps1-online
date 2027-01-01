# ps1-online

**PlayStation 1 games in the browser.**

<p>
  <a href="https://jibrilsharafi.github.io/ps1-online/">
    <img src="docs/play-now.svg" alt="Play now" width="420">
  </a>
</p>

A tiny static game launcher built on EmulatorJS and the RetroArch `pcsx_rearmed` core. Pick a game cover and it starts loading right away, while a loading screen shows progress, speed, ETA and the controls for that game.

![Choosing a game and playing Twisted Metal 2 in ps1-online](docs/demo.gif)

## How the library works

There is no hardcoded game list in the code. `catalog.json` and `covers/` live in this repository and are read at runtime by `catalog.js`. Disc images and the PS1 BIOS live in a private S3 bucket behind CloudFront.

- `catalog.json`: every game entry (title, year, description, players, size, cover path, accent colours, controls)
- `covers/*.webp`: real PlayStation box art
- CloudFront `*.chd`: disc images
- CloudFront `scph1001.bin`: PS1 BIOS

The README intentionally does not duplicate the game list; the site renders it from `catalog.json`.

## What is in the interface

- **Cover cards**: real PS1 box art, big index number, year, disc size in whole MB, horizontal scroll as the library grows
- **Search**: live filter by title, description, year or players; `/` focuses the search box, `Esc` clears it, mouse wheel and arrow buttons scroll the row on desktop
- **Instant load**: choosing a game starts immediately, no start button
- **Loading screen**: blurred cover art, title, year and size, progress bar with percent, `downloaded / total MB`, estimated time left and speed, plus a visual controller with the game's control legend read from `catalog.json`
- **Cached icon**: games already saved in browser memory show a green check badge on their cover
- **Free space**: the trash button on a cached cover asks for a second click, then removes that disc from browser storage
- **Settings sheet**: volume slider and a visual gamepad diagram; **Change keys** opens the emulator remap screen
- **Player HUD**: title, game download size (download icon) and storage used in this browser (memory card icon), all in whole MB
- **Phone**: touch gamepad with D-pad, face buttons, L1/L2/R1/R2, Start and Select; portrait shows a rotate icon
- **Keyboard**: `←` `→` choose, `Enter` play, `S` settings
- **Icon**: SVG favicon, PNG touch icons and web manifest
- **Self-hosted fonts**, no analytics, no external calls besides CloudFront disc downloads

## Catalog metadata

Each entry in `catalog.json`:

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
      "cover": "covers/demolition-racer.webp",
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

## Add a game

1. Save the box art to `covers/<id>.webp`
2. Add the game entry to `catalog.json`
3. Upload the `.chd` to the S3 bucket with `Cache-Control: public, max-age=31536000, immutable`
4. Commit and push `main`; GitHub Pages redeploys in under a minute

No JavaScript changes are needed.

## Saves and local data

- Disc images are cached in IndexedDB under `EmulatorJS-roms`
- Memory card saves and save states live in **IndexedDB**
- Volume, settings and key remapping live in **localStorage**
- Everything is scoped to the site origin (`https://jibrilsharafi.github.io`)
- Deleting a disc from the library frees the cached game data; memory card saves stay until you clear site data or use the emulator menu
- Use **Export Save File** and **Import Save File** in the emulator menu to back up or move saves

## Run locally

```powershell
python server.py
```

Open http://127.0.0.1:8080/. `start.bat` does the same on Windows.

## Project layout

```
index.html      game-select library with cache detection and delete
play.html       player page, loading screen and touch gamepad
catalog.json    game metadata read at runtime
catalog.js      catalog loader with localStorage fallback
app.js          settings sheet, volume, storage, cache and gamepad helpers
styles.css      shared tokens, fonts, dialog and visual gamepad
covers/         real PS1 box art
favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest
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

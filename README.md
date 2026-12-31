# ps1-online

**PlayStation 1 games in the browser.**

<p>
  <a href="https://jibrilsharafi.github.io/ps1-online/">
    <img src="docs/play-now.svg" alt="Play now" width="420">
  </a>
</p>

A tiny static game launcher built on EmulatorJS and the RetroArch `pcsx_rearmed` core. Pick a game cover and it starts loading right away, with a loading screen that shows progress and the controls while you wait.

![Choosing a game in ps1-online](docs/demo.gif)

## Library

| Game | Year | Rating | Download |
| --- | --- | --- | --- |
| Demolition Racer | 1999 | ESRB E | 173 MB |
| Twisted Metal 2 | 1996 | ESRB T | 455 MB |

Disc images and the PS1 BIOS live in a private S3 bucket behind CloudFront. The GitHub Pages repo only holds the static shell and EmulatorJS.

## What is in the interface

- **Cover cards**: original cover art for each game, big index number, year, ESRB rating and disc size in whole MB
- **Instant load**: choosing a game starts immediately, no start button
- **Loading screen**: blurred cover art, title, progress bar with percent and `downloaded / total MB`, and a visual controller diagram with the button map
- **Cached icon**: games already saved in browser memory show a green check badge on their cover
- **Free space**: the trash button on a cached cover asks for a second click, then removes that disc from browser storage
- **Settings sheet**: volume slider and a visual gamepad diagram; **Change keys** opens the emulator remap screen
- **Player HUD**: title, game download size (download icon) and storage used in this browser (memory card icon), all in whole MB
- **Phone**: touch gamepad with D-pad, face buttons, L1/L2/R1/R2, Start and Select; portrait shows a rotate icon
- **Keyboard**: `←` `→` choose, `Enter` play, `S` settings
- **Self-hosted fonts**, no analytics, no external calls besides CloudFront assets

## Saves and local data

- Disc images are cached in IndexedDB under `EmulatorJS-roms`
- Memory card saves and save states live in **IndexedDB**
- Volume, settings and key remapping live in **localStorage**
- Everything is scoped to the site origin (`https://jibrilsharafi.github.io`)
- Deleting a disc from the library frees the cached game data; memory card saves stay until you clear site data or use the emulator menu
- Use **Export Save File** and **Import Save File** in the emulator menu to back up or move saves

## Add a game

1. Upload a `.chd` to the S3 bucket with `Cache-Control: public, max-age=31536000, immutable`
2. Add an entry to `games.js` with `title`, `year`, `rating`, `url`, `sizeBytes`, `cover`, two accent colours and `bg`
3. Commit and push `main`; GitHub Pages redeploys in under a minute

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
games.js        game registry
app.js          settings sheet, volume, storage, cache and pad helpers
styles.css      shared tokens, fonts, dialog and visual gamepad
covers/         cover art
fonts/          self-hosted Russo One and Barlow
data/           EmulatorJS runtime and PSX core
docs/           play button, demo gif
server.py       local static server
start.bat       one-click local launch
```

## Credits

- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) and the RetroArch `pcsx_rearmed` core
- Game titles and BIOS are not included in this repository

# ps1-online

**PlayStation 1 games in the browser.**

A tiny static game launcher built on EmulatorJS and the RetroArch `pcsx_rearmed` core. Pick a disc, press **PRESS START**, play. Keyboard, gamepad and touch controls, with saves kept in the browser.

[![Play](https://img.shields.io/badge/play-jibrilsharafi.github.io%2Fps1--online-ffd166?style=for-the-badge)](https://jibrilsharafi.github.io/ps1-online/)
[![EmulatorJS](https://img.shields.io/badge/powered%20by-EmulatorJS-7b4dff?style=flat-square)](https://github.com/EmulatorJS/EmulatorJS)

![ps1-online library](docs/preview.png)

![Choosing a game in ps1-online](docs/demo.gif)

## Library

| Game | Year | Download |
| --- | --- | --- |
| Demolition Racer | 1999 | 172.7 MB |
| Twisted Metal 2 | 1996 | 455.3 MB |

Disc images and the PS1 BIOS live in a private S3 bucket behind CloudFront. The GitHub Pages repo only holds the static shell and EmulatorJS.

## What is in the interface

- **Game-select screen**: oversized colour cards, active card expanded and outlined, big outlined index numbers
- **Keyboard**: `←` `→` choose, `Enter` play, `S` settings; `Esc` closes the settings sheet
- **Settings sheet**: volume slider and a wordless button map; **Change keys** opens the emulator remap screen
- **Player**: themed boot screen with a big **PRESS START** button, compact HUD with title, disc size and browser storage used
- **Progress**: `Download Game Data 43% (74.7 MB / 172.7 MB)` while a disc downloads
- **Phone**: touch gamepad with D-pad, face buttons, L1/L2/R1/R2, Start and Select; portrait shows a rotate icon
- **Self-hosted fonts**, no analytics, no external calls besides CloudFront assets

## Saves and local data

- Memory card saves and save states live in **IndexedDB**
- Volume, settings and key remapping live in **localStorage**
- Everything is scoped to the site origin (`https://jibrilsharafi.github.io`)
- Use **Export Save File** and **Import Save File** in the emulator menu to back up or move saves
- The storage icon in the library footer and player HUD shows how much space the site uses on the device

## Add a game

1. Upload a `.chd` to the S3 bucket with `Cache-Control: public, max-age=31536000, immutable`
2. Add an entry to `games.js` with `title`, `year`, `url`, `sizeBytes`, two accent colours and `bg`
3. Commit and push `main`; GitHub Pages redeploys in under a minute

The card row scrolls horizontally as the library grows.

## Run locally

```powershell
python server.py
```

Open http://127.0.0.1:8080/. `start.bat` does the same on Windows.

## Project layout

```
index.html      game-select library
play.html       player page and touch gamepad
games.js        game registry
app.js          settings sheet, volume, storage helpers
styles.css      shared tokens, fonts and dialog
fonts/          self-hosted Russo One and Barlow
data/           EmulatorJS runtime and PSX core
docs/           preview and demo gif
server.py       local static server
start.bat       one-click local launch
```

## Credits

- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) and the RetroArch `pcsx_rearmed` core
- Game titles and BIOS are not included in this repository

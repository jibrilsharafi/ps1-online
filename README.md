# ps1-online

**PlayStation classics, right in your browser.**

A tiny static site that turns EmulatorJS into a clean game library: pick a disc, hit **START GAME**, and play. No install, no account, gamepad ready, saves stored in your browser.

[![Play now](https://img.shields.io/badge/play-jibrilsharafi.github.io%2Fps1--online-7c5cff?style=for-the-badge)](https://jibrilsharafi.github.io/ps1-online/)
[![EmulatorJS](https://img.shields.io/badge/powered%20by-EmulatorJS-22d3ee?style=flat-square)](https://github.com/EmulatorJS/EmulatorJS)
[![GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-181717?style=flat-square&logo=github)](https://github.com/jibrilsharafi/ps1-online)

![ps1-online library](docs/preview.png)

## Play

Open **https://jibrilsharafi.github.io/ps1-online/** and choose a game from the library.

| Game | Year | Genre |
| --- | --- | --- |
| Demolition Racer | 1999 | Vehicular combat racing |
| Twisted Metal 2 | 1996 | Vehicular combat |

The page is a static shell hosted on GitHub Pages. Disc images and the PS1 BIOS live in a private S3 bucket behind CloudFront, with long-lived cache headers and CORS enabled for the site.

## Features

- **Game library menu**, each card opens the player with that disc
- **EmulatorJS + pcsx_rearmed**, the RetroArch PSX core compiled to WebAssembly
- **Gamepad and keyboard** support, with remappable controls
- **Save states** and **PSX memory card** saves, kept in the browser
- **No binary assets in Git**, the repo stays a few megabytes

## Saves and local data

Everything you save stays on your device, in the browser profile you play with:

- **Memory card saves and save states** are stored in **IndexedDB**
- **Settings, volume and key remapping** are stored in **localStorage**
- Data is scoped to the site origin (`https://jibrilsharafi.github.io`), so another browser, profile or origin starts with empty saves
- Clearing site data or using private browsing removes them
- Use **Export Save File** and **Import Save File** in the emulator menu to back up or move your saves

## Controls

Default keyboard layout:

| PlayStation | Keyboard |
| --- | --- |
| D-pad | Arrow keys |
| Cross | X |
| Circle | Z |
| Square | S |
| Triangle | A |
| L1 / R1 | Q / E |
| L2 / R2 | Tab / R |
| Select / Start | V / Enter |

Plug in a gamepad and it is picked up automatically. Remap anything from **Control Settings** in the emulator menu.

## How it works

```
GitHub Pages                 CloudFront (edge cache)          Private S3 bucket
+------------------+   CORS  +----------------------+  OAC   +----------------------+
| index.html       |  ---->  | demolition-racer.chd | <----  | demolition-racer.chd |
| play.html        |         | twisted-metal-2.chd  |        | twisted-metal-2.chd  |
| games.js         |         | scph1001.bin         |        | scph1001.bin         |
| data/ (EmulatorJS)|        +----------------------+        +----------------------+
+------------------+
```

- `games.js` is the single place where games are registered (title, metadata, disc URL)
- `index.html` renders the library from `games.js`
- `play.html?game=<id>` boots EmulatorJS with that game and the BIOS
- CloudFront uses Origin Access Control to reach the private bucket, adds CORS headers, and caches objects as immutable for one year

## Run locally

```powershell
python server.py
```

Then open http://127.0.0.1:8080/. `start.bat` does the same on Windows. The local server sends the same CORS-friendly setup for the GitHub Pages origin and localhost, so the CloudFront assets load locally too.

## Project layout

```
index.html      game library page
play.html       EmulatorJS player page
games.js        game registry
data/           EmulatorJS runtime and PSX core
docs/preview.png
server.py       local static server
start.bat       one-click local launch
```

## Credits

- [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0) and the RetroArch `pcsx_rearmed` core
- Game titles and BIOS are not included in this repository

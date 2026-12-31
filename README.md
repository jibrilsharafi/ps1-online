# ps1-online

PlayStation 1 emulator page (EmulatorJS) hosting Demolition Racer in the browser.

- Hosted: https://jibrilsharafi.github.io/ps1-online/
- Local dev: `python server.py` then open http://127.0.0.1:8080/

The PS1 disc image and BIOS are not in this repository. They are stored in a private S3 bucket and served through CloudFront with CORS enabled for GitHub Pages and localhost.

## Run locally

Double-click `start.bat` (or run `python server.py --no-browser`) and open http://127.0.0.1:8080/.

## Controls

Click **START GAME** first (Chrome needs the click to unlock audio). Keyboard and gamepad work out of the box; remap keys from Control Settings.

Default keyboard layout:

- Arrows: D-pad / steering
- X: Cross (accelerate), S: Square (brake), Z: Circle (horn), A: Triangle (camera)
- Q: L1, E: R1, Tab: L2 (handbrake), R: R2 (rear view)
- V: Select, Enter: Start (pause)

## Files

- `index.html`: page embedding EmulatorJS, pointing at the CloudFront assets
- `server.py`: local static server; `start.bat` launches it
- `data/`: EmulatorJS runtime and the `pcsx_rearmed` PSX core
- `.nojekyll`: disables Jekyll on GitHub Pages

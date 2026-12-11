# Miami Saints

Miami Saints is a browser-based 3D free-roam game for Windows. The Windows build packages the local Python server and the original game folder into a portable application.

## Current repository status

The GitHub Actions pipeline, Windows launcher, validation script and Miami pixel-icon generator are included. **The game asset folder must also be uploaded** before a playable EXE can be built. The required folder is:
`Miami_Saints_Crime_Lords_Roadmarked/`

It must contain at least:
- `index.html`
- `run_game.py`
- `city-miami-saints-roadmarked.glb.xz`
- `characters/player/The_Miami_Dealer.glb.xz`
- `characters/npc/*.glb.xz`
- `characters/animations/The_Soldier@punch.glb`
- `roads/`

The repository connector cannot transfer the large binary GLB assets from the downloaded ZIP, so this folder is not included yet. See [UPLOAD_GAME_FILES.md](UPLOAD_GAME_FILES.md).

## Run from source

Install Python 3.13 or newer, open `Miami_Saints_Crime_Lords_Roadmarked`, and run `START_MIAMI.cmd` or `py run_game.py`.

## Build a Windows EXE

After the game folder has been uploaded, every push to `main` or manual run of **Actions → Build Miami Saints for Windows** builds a portable Windows x64 package.

Download the Actions artifact named `MiamiSaints-Windows-x64`, extract it, and start `MiamiSaints.exe`. Keep the complete `MiamiSaints` folder together because `_internal` contains the game assets and runtime files.

Push a tag such as `v1.0.0` to create a GitHub Release with the Windows ZIP attached.

## Repository files

- `Miami_Saints_Crime_Lords_Roadmarked/` — original game, city, player, NPCs, punch animation, roads and server (upload required).
- `assets/` — Miami pixel icon generated during the build.
- `.github/workflows/build-windows-exe.yml` — Windows EXE pipeline.
- `MiamiSaints.py` — packaged application entry point.

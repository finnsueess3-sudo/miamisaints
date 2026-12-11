# Miami Saints

Miami Saints is a browser-based 3D free-roam game packaged as a portable Windows application.

## Repository setup

This repository already contains the Windows EXE launcher, GitHub Actions workflow, build validation and Miami pixel-art SVG icon. The small game support files and update reports are also present.

**The full game source and road data are supplied separately** in `MiamiSaints_Source_Files_NO_GLB.zip`. That archive contains the actual `index.html`, scripts, JSON/JavaScript road and pedestrian data, documentation and non-GLB images. It deliberately excludes all GLB models so they can be added separately.

Follow [UPLOAD_GAME_FILES.md](UPLOAD_GAME_FILES.md) to extract the source archive into a local clone and push it to `main), then add the original GLB assets at their documented paths.

## Required game files

The playable build requires:

- `Miami_Saints_Crime_Lords_Roadmarked/index.html`
- `Miami_Saints_Crime_Lords_Roadmarked/run_game.py`
- `Miami_Saints_Crime_Lords_Roadmarked/roads/` (full road and pedestrian data)
- `Miami_Saints_Crime_Lords_Roadmarked/city-miami-saints-roadmarked.glb.xz`
- `characters/player/The_Miami_Dealer.glb.xz`
- `characters/npc/*.glb.xz`
- `characters/animations/The_Soldier@punch.glb`

## Run from source

After the source archive and GLB models are in place, open `Miami_Saints_Crime_Lords_Roadmarked` and run `START_MIAMI.cmd), or execute `py run_game.py`.

## Build a Windows EXE

Every push to `main) runs the Windows x64 build workflow once the required game folder and city model exist. You can also start it from **Actions → Build Miami Saints for Windows**.

Download the artifact named `MiamiSaints-Windows-x64`, extract it, and start `MiamiSaints.exe`. Keep the complete `MiamiSaints` folder together because `_internal` contains the game files and runtime.

Push a version tag such as `v1.0.0` to create a GitHub Release with the Windows ZIP attached.

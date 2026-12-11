# Add the game source files and GLB models

The small source/support files are already in this repository. The complete playable game source (HTML, JavaScript, Python, JSON road data, notes and non-GLB images) is available as a separate drop-in ZIP. The GLB models are intentionally excluded so you can add them afterwards.

## 1. Add all source files

1. Download `MiamiSaints_Source_Files_NO_GLB.zip` from the ChatGPT conversation.
2. Clone the repository:
   `git clone https://github.com/finnsueess3-sudo/miamisaints.git`
3. Extract the ZIP into the cloned `miamisaints` folder, preserving the folder structure. Allow overwriting of the small source files already present.
4. Open PowerShell in the cloned repository and run:
   `git add Miami_Saints_Crime_Lords_Roadmarked`
   `git commit -m "Add Miami Saints source files without GLB models"`
   `git push origin main`

The ZIP contains the actual game source and road/navigation data. It contains no `.glb` or `.glb.xz` models.

## 2. Add the GLB models later

Copy the original models into these exact paths:

- `Miami_Saints_Crime_Lords_Roadmarked/city-miami-saints-roadmarked.glb.xz`
- `Miami_Saints_Crime_Lords_Roadmarked/characters/player/The_Miami_Dealer.glb.xz`
- `Miami_Saints_Crime_Lords_Roadmarked/characters/npc/*.glb.xz`
- `Miami_Saints_Crime_Lords_Roadmarked/characters/animations/The_Soldier@punch.glb`

Preserve the `.glb.xz` suffix for compressed city/player/NPC assets. The included Python server serves these files as ordinary GLB responses. The Punch animation is a standalone `.glb`.

Then run:
`git add Miami_Saints_Crime_Lords_Roadmarked`
`git commit -m "Add Miami Saints GLB models"`
`git push origin main`

## 3. Build the Windows EXE

After the HTML, road data and required GLB assets are present, GitHub Actions automatically builds the portable Windows x64 app. Open the Actions tab and download the `MiamiSaints-Windows-x64` artifact.

A push to a tag such as `v1.0.0` also creates a GitHub Release with the Windows ZIP attached.

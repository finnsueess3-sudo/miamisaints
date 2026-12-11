# Upload the full game folder

The repository currently has the build setup, but not the large game folder. The binary GLB model files cannot be transferred by the connected GitHub text-file action.

1. Download and extract the prepared `MiamiSaints_GitHub_Repository_Package.zip`.
2. Open the extracted package folder. It contains `Miami_Saints_Crime_Lords_Roadmarked`.
3. Clone this repository on your PC:
   `git clone https://github.com/finnsueess3-sudo/miamisaints.git`
4. Copy the complete `Miami_Saints_Crime_Lords_Roadmarked` folder into the cloned repository root. Do not omit the `.glb.xz` files or the `characters/animations` folder.
5. Open PowerShell in the cloned repository and run:
   `git add Miami_Saints_Crime_Lords_Roadmarked`
   `git commit -m "Add Miami Saints game and assets"`
   `git push origin main`

All individual model files in the prepared package are below GitHub's 100 MB per-file limit. Once the folder is pushed, the Actions workflow will build the Windows x64 package automatically.

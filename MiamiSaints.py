"""Windows executable entry point for Miami Saints."""
from pathlib import Path
import runpy
import sys

BUNDLE_ROOT = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
GAME_ROOT = BUNDLE_ROOT / "Miami_Saints_Crime_Lords_Roadmarked"
ENTRY = GAME_ROOT / "run_game.py"

if not ENTRY.is_file():
    raise FileNotFoundError(
        f"Miami Saints game files are missing: {ENTRY}\n"
        "Upload the Miami_Saints_Crime_Lords_Roadmarked folder to the repository."
    )

runpy.run_path(str(ENTRY), run_name="__main__")

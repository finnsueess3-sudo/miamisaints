"""Validate required Miami Saints assets before packaging."""
from pathlib import Path
import lzma
import sys

ROOT = Path("Miami_Saints_Crime_Lords_Roadmarked")
required = [
    ROOT / "index.html",
    ROOT / "run_game.py",
    ROOT / "city-miami-saints-roadmarked.glb.xz",
    ROOT / "characters/player/The_Miami_Dealer.glb.xz",
    ROOT / "characters/animations/The_Soldier@punch.glb",
    ROOT / "roads/road_network.json",
]
missing = [str(path) for path in required if not path.is_file()]
if missing:
    print("Missing required game files:")
    for item in missing:
        print(f" - {item}")
    sys.exit(1)

npc_files = sorted((ROOT / "characters/npc").glob("*.glb.xz"))
if len(npc_files) < 30:
    raise SystemExit(f"Expected at least 30 NPC models, found {len(npc_files)}")

# Confirm the compressed city and character files expand to valid GLB headers.
for path in [
    ROOT / "city-miami-saints-roadmarked.glb.xz",
    ROOT / "characters/player/The_Miami_Dealer.glb.xz",
]:
    with lzma.open(path, "rb") as stream:
        if stream.read(4) != b"glTF":
            raise SystemExit(f"Invalid GLB payload in {path}")

print(f"Validation passed: {len(npc_files)} NPC models and required game files found.")

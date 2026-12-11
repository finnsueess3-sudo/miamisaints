#!/usr/bin/env python3
"""Expand packed GLB assets so VS Code Live Server can serve them directly."""
from pathlib import Path
import lzma
import sys

ROOT = Path(__file__).resolve().parent

def valid_glb(path: Path) -> bool:
    try:
        with path.open('rb') as stream:
            header = stream.read(12)
        if len(header) != 12 or header[:4] != b'glTF':
            return False
        return int.from_bytes(header[8:12], 'little') == path.stat().st_size
    except OSError:
        return False

def main() -> int:
    packed = sorted(ROOT.rglob('*.glb.xz'))
    if not packed:
        print('No .glb.xz files found. The GLB assets may already be expanded.')
        existing = list(ROOT.rglob('*.glb'))
        if existing and all(valid_glb(p) for p in existing):
            print(f'OK: {len(existing)} normal GLB files are already present.')
            return 0
        print('ERROR: No valid GLB assets were found.', file=sys.stderr)
        return 2

    created = 0
    skipped = 0
    for index, packed_path in enumerate(packed, 1):
        target = packed_path.with_suffix('')  # city.glb.xz -> city.glb
        if valid_glb(target):
            skipped += 1
            print(f'[{index}/{len(packed)}] already valid: {target.name}')
            continue
        print(f'[{index}/{len(packed)}] expanding: {packed_path.name}', flush=True)
        try:
            data = lzma.decompress(packed_path.read_bytes())
        except Exception as exc:
            raise RuntimeError(f'Could not decompress {packed_path}: {exc}') from exc
        if len(data) < 20 or data[:4] != b'glTF':
            raise RuntimeError(f'Decompressed file has no valid glTF header: {packed_path}')
        declared = int.from_bytes(data[8:12], 'little')
        if declared != len(data):
            raise RuntimeError(
                f'GLB length mismatch in {packed_path.name}: header {declared}, got {len(data)}'
            )
        temporary = target.with_name(target.name + '.tmp')
        temporary.write_bytes(data)
        if not valid_glb(temporary):
            temporary.unlink(missing_ok=True)
            raise RuntimeError(f'Final validation failed for {target.name}')
        temporary.replace(target)
        created += 1
        # Remove only after the decoded GLB has passed its integrity check.
        packed_path.unlink()

    all_glbs = sorted(ROOT.rglob('*.glb'))
    invalid = [str(p.relative_to(ROOT)) for p in all_glbs if not valid_glb(p)]
    if invalid:
        raise RuntimeError('Invalid GLB files remain: ' + ', '.join(invalid[:10]))
    print()
    print(f'DONE: {created} GLB files expanded, {skipped} already valid.')
    print(f'VALIDATION: {len(all_glbs)} normal GLB files are ready for Live Server.')
    print('Now open this folder in VS Code, open index.html, and click Go Live.')
    return 0

if __name__ == '__main__':
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f'PREPARATION FAILED: {error}', file=sys.stderr)
        raise SystemExit(1)

#!/usr/bin/env python3
"""
Astera asset audit tool.
Run from repository root:
  python remake/tools/asset_audit.py
Optional:
  python remake/tools/asset_audit.py --root . --output remake/asset_catalog
Requires Pillow only for image dimensions/contact sheets:
  python -m pip install Pillow
The tool is read-only with respect to source assets. It writes reports only.
"""
from __future__ import annotations
import argparse, csv, hashlib, json, zipfile
from collections import defaultdict
from pathlib import Path

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tga"}
MODEL_EXTS = {".dae", ".glb", ".gltf", ".obj", ".fbx"}

def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def write_csv(path: Path, rows: list[dict], fields: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)

def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--output", default="remake/asset_catalog")
    ap.add_argument("--include-remake", action="store_true", help="also scan generated/curated remake files")
    args = ap.parse_args()
    root = Path(args.root).resolve()
    out = (root / args.output).resolve()
    excluded = {".git", ".godot", ".import", "__pycache__"}
    files = [p for p in root.rglob("*") if p.is_file()
             and not any(part in excluded for part in p.relative_to(root).parts)
             and (args.include_remake or "remake" not in p.relative_to(root).parts)]
    archive_rows, member_rows, asset_rows = [], [], []
    duplicate_groups = defaultdict(list)
    for p in files:
        rel = p.relative_to(root).as_posix()
        ext = p.suffix.lower()
        if ext == ".zip":
            digest = sha256_file(p)
            archive_rows.append({"archive": rel, "bytes": p.stat().st_size, "sha256": digest})
            try:
                with zipfile.ZipFile(p) as z:
                    for info in z.infolist():
                        if info.is_dir():
                            continue
                        name = info.filename
                        row = {"archive": rel, "member": name, "bytes": info.file_size,
                               "compressed_bytes": info.compress_size, "crc32": f"{info.CRC:08x}",
                               "extension": Path(name).suffix.lower()}
                        member_rows.append(row)
                        # Hash members to detect duplicates across different ZIP archives.
                        with z.open(info) as src:
                            h = hashlib.sha256()
                            for chunk in iter(lambda: src.read(1024 * 1024), b""):
                                h.update(chunk)
                        duplicate_groups[h.hexdigest()].append(f"{rel}::{name}")
            except (zipfile.BadZipFile, OSError, RuntimeError) as e:
                member_rows.append({"archive": rel, "member": "[ERROR]", "bytes": 0,
                                    "compressed_bytes": 0, "crc32": "", "extension": str(e)})
        elif ext in IMAGE_EXTS | MODEL_EXTS:
            digest = sha256_file(p)
            row = {"path": rel, "extension": ext, "bytes": p.stat().st_size, "sha256": digest,
                   "width": "", "height": ""}
            if ext in IMAGE_EXTS:
                try:
                    from PIL import Image
                    with Image.open(p) as im:
                        row["width"], row["height"] = im.size
                except Exception:
                    pass
            asset_rows.append(row)
            duplicate_groups[digest].append(rel)

    dup_rows = [{"sha256": sha, "copies": len(paths), "locations": " | ".join(paths)}
                for sha, paths in duplicate_groups.items() if len(paths) > 1]
    write_csv(out / "archives.csv", archive_rows, ["archive", "bytes", "sha256"])
    write_csv(out / "archive_members.csv", member_rows,
              ["archive", "member", "bytes", "compressed_bytes", "crc32", "extension"])
    write_csv(out / "loose_assets.csv", asset_rows,
              ["path", "extension", "bytes", "sha256", "width", "height"])
    write_csv(out / "duplicates.csv", dup_rows, ["sha256", "copies", "locations"])
    summary = {
        "root": str(root),
        "archives": len(archive_rows),
        "archive_members": len(member_rows),
        "loose_assets": len(asset_rows),
        "duplicate_groups": len(dup_rows),
        "image_dimension_scan": "Pillow available" if any(r["width"] for r in asset_rows) else "Pillow missing or unreadable images",
        "note": "Source files were read only; reports were written to the output directory."
    }
    (out / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()

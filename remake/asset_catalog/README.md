# Asset Catalog

This folder contains generated inventory reports. Reports can be regenerated whenever new source archives or loose assets are added.

## Refresh after uploading assets

From the repository root, run:

```bash
python remake/tools/asset_audit.py
```

For image dimensions and later contact-sheet support, install Pillow:

```bash
python -m pip install Pillow
```

The script scans the repository, indexes ZIP archive members (including hashes of files inside ZIPs), records loose image/model metadata, and reports byte-identical duplicates. It does not rename, move, or delete source files.

New uploads do not require a new folder taxonomy or manual edits: add the new ZIPs/files to the source area, rerun the audit, and review the refreshed CSV reports. Keep provenance (archive name and member path) when promoting an asset into the Godot project.

## Reports

- `archives.csv`: archive-level list and hashes.
- `archive_members.csv`: file inventory for each ZIP.
- `loose_assets.csv`: loose image/model files, sizes, hashes and image dimensions when Pillow is installed.
- `duplicates.csv`: byte-identical copies across loose files and ZIP members.
- `summary.json`: counts and scan status.

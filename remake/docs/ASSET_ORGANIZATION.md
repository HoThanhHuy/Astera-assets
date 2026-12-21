# Asset Organization & Inventory

> Initial repository audit generated from the `main` branch tree. This document is a read-only inventory and organization plan; it does not move, rename, delete, or modify original assets.

## Audit snapshot

- Source branch: `main`
- Tree SHA: `2381b90116bad9c6f3d6b529e6547ca170ec718a`
- Files: 521
- ZIP map archives: 100 (13.09 MiB total)
- PNG: 419
- DAE: 2
- Exact duplicate Git blobs among non-ZIP files: 22 groups

## 1. Recommended repository layout

Keep the original source material immutable and separate it from game-ready content. Do not extract every archive into the Godot project.

```text
/
├── source_archive/                 # optional future location; original ZIPs kept unchanged
│   └── bw2_maps/                   # source map archives, grouped by source game/location
├── asset_library/                  # curated, reusable source assets (only after review)
│   ├── environment/
│   │   ├── terrain/                # grass, ground, cliffs, rocks, paths
│   │   ├── water/                  # water surfaces, shore, foam, rivers
│   │   ├── vegetation/             # trees, flowers, bushes, seasonal variants
│   │   ├── architecture/           # houses, roofs, walls, doors, windows
│   │   ├── props/                  # benches, fences, signs, lamps, furniture
│   │   └── effects/                # shadows, lighting masks, environmental effects
│   ├── characters/                 # player, NPCs, creatures, animation frames
│   ├── interface/                  # icons, UI, fonts
│   └── audio/                      # music, ambience, SFX
├── asset_catalog/                  # manifests, duplicate reports, provenance notes
└── remake/                         # Godot production project and game-specific assets
    ├── assets/
    │   ├── environment/
    │   ├── buildings/
    │   ├── characters/
    │   ├── props/
    │   └── materials/
    ├── scenes/
    ├── scripts/
    └── docs/
```

**Important:** the layout above is the target organization, not a command to relocate current files now. Keep source archives outside the Godot import tree so Godot does not waste time importing ZIPs and unused duplicates. Only copy reviewed, selected assets into `remake/assets/`.

## 2. Current source groups and how to classify them

| Current location / file type | Likely role | Recommended handling |
|---|---|---|
| `*.zip` named after BW2 maps | Original map packages / source bundles | Keep immutable; catalog archive name, source location, extracted member list and hash |
| `Buildings - Nuvema Town/*.dae` + `*_texture_*.png` | 3D building/model package with texture set | Treat DAE and its textures as one dependency group; do not separate until material links are checked |
| `Buildings - Accumula House 1/*.dae` + PNG | 3D building/model package | Same as above |
| `spring/`, `summer/`, `autumn/`, `winter/` | Seasonal environment variants | Keep season grouping; do not deduplicate visually similar but different seasonal textures |
| Root-level PNG files | Mixed environment, architecture, props, shadows and material textures | Needs visual contact-sheet review before assigning a definitive semantic category |
| Files with suffixes such as `_1`, `_2`, `(2)` | Possible duplicate exports or distinct variants | Never infer duplication from filename; compare content hash and inspect visually |

## 3. Exact duplicate candidates

Git blob SHA equality means the file contents are byte-for-byte identical. These are safe to mark as duplicate copies in the catalogue, but not automatically safe to delete: folder context and source provenance may matter.

- `Buildings - Accumula House 1/h_kage.png` ↔ `Buildings - Nuvema Town/Nuvema Town_texture_0029.png`
- `Buildings - Accumula House 1/h_mado.png` ↔ `Buildings - Nuvema Town/Nuvema Town_texture_0042.png`
- `_in40_kage.png` ↔ `h_kage_lm1.png`
- `autumn/michi01b.png` ↔ `michi01b.png` ↔ `spring/michi01b.png` ↔ `summer/michi01b.png`
- `autumn/michi_hibi.png` ↔ `michi_hibi.png` ↔ `spring/michi_hibi.png` ↔ `summer/michi_hibi.png` ↔ `winter/michi_hibi.png`
- `autumn/michi_isi.png` ↔ `michi_isi.png` ↔ `spring/michi_isi.png` ↔ `summer/michi_isi.png` ↔ `winter/michi_isi.png`
- `c12_sky_1.png` ↔ `c12_sky_2.png`
- `fou_01.png` ↔ `fou_01_3.png`
- `gake01a.png` ↔ `gake01a_1.png` ↔ `gake01a_2.png`
- `gake01a2.png` ↔ `gake01a2_2.png` ↔ `gake01a2_3.png` ↔ `gake01a3.png`
- `gake1_0.png` ↔ `gake1_0_1.png`
- `gake1_1.png` ↔ `spring/gake1_1.png`
- `h_kage.png` ↔ `h_kage_1.png`
- `hana01_1.png` ↔ `spring/hana01_1.png`
- `kage_out (2).png` ↔ `kage_out.png`
- `lambert2 (2).png` ↔ `lambert7.png`
- `michi01a.png` ↔ `spring/michi01a.png`
- `michi_hage.png` ↔ `spring/michi_hage.png`
- `michi_hage02.png` ↔ `spring/michi_hage02.png`
- `r01_wi_06.png` ↔ `r01_wi_07.png`
- `sio_fe02_r_2.png` ↔ `sio_fe02_r_2_1.png`
- `spring/ki02dx.png` ↔ `summer/ki02dx.png`

## 4. ZIP map archive inventory

All archives currently visible on `main`. The short SHA is the Git blob identity for traceability.

| Map / archive | Size | Blob SHA |
|---|---:|---|
| Abundant Shrine | 114.1 KB | `e66a9b7376` |
| Accumula Town 0 | 41.7 KB | `0abe1e4afc` |
| Accumula Town | 103.2 KB | `fe81a635b6` |
| Anville Town | 214.5 KB | `cae8e89e13` |
| Aspertia City Area 2 | 74.8 KB | `b41a6eb834` |
| Aspertia City | 232.5 KB | `236b7ec6ba` |
| Black City Area 2 | 109.7 KB | `080627a7e1` |
| Castelia City Area 10 | 89.6 KB | `22ee79d8ec` |
| Castelia City Area 11 | 76.8 KB | `8a625bc66d` |
| Castelia City Area 12 | 152.8 KB | `6d71880bd5` |
| Castelia City Area 13 | 56.2 KB | `cee7f9e486` |
| Castelia City Area 14 | 64.3 KB | `2314347896` |
| Castelia City Area 2 | 96.3 KB | `c1417e82ce` |
| Castelia City Area 3 | 71.3 KB | `69a70ff867` |
| Castelia City Area 4 | 80.9 KB | `ee7a7431ac` |
| Castelia City Area 5 | 95.6 KB | `3ee4284f0c` |
| Castelia City Area 6 | 78.6 KB | `55b4e8ca09` |
| Castelia City Area 7 | 70.2 KB | `27dbc7f5d9` |
| Castelia City Area 8 | 83.7 KB | `8a0cbd6f95` |
| Castelia City Area 9 | 97.4 KB | `faee471635` |
| Castelia City | 128.9 KB | `1dd510ae7b` |
| Celestial Tower | 70.8 KB | `8d4b9c24dd` |
| Champion's Room | 74.9 KB | `b3f814d7a8` |
| Chargestone Cave | 46.7 KB | `3cc60e397f` |
| Desert Resort Area 2 | 151.2 KB | `f675c5ab2a` |
| Desert Resort | 27.2 KB | `71cd811351` |
| Dragonspiral Tower Area 3 | 108.1 KB | `b17117328e` |
| Dragonspiral Tower Roof (Cutscene) | 58.7 KB | `b7953cc2b8` |
| Dragonspiral Tower | 28.3 KB | `ad87d983b9` |
| Dreamyard | 183.9 KB | `5563ab057b` |
| Driftveil City | 312.8 KB | `87f3006105` |
| Entralink | 172.3 KB | `094117b0d6` |
| Entree Forest Area 2 | 88.5 KB | `5eacfa393f` |
| Entree Forest | 393.0 KB | `8f9eff1c03` |
| Floccesy Ranch Area 2 | 160.9 KB | `a217133d2a` |
| Floccesy Ranch | 65.9 KB | `f17c61c63c` |
| Floccesy Town | 157.6 KB | `5962f04b2e` |
| Giant Chasm Area 2 | 240.4 KB | `2d476888d8` |
| Giant Chasm Area 3 | 296.9 KB | `98c6dad333` |
| Giant Chasm | 67.0 KB | `ca1053422d` |
| Hidden Grotto | 30.7 KB | `50267c12b7` |
| Humilau City | 199.7 KB | `47e820b468` |
| Icirrus City | 185.8 KB | `2caf7cf8c5` |
| Lacunosa Town | 129.6 KB | `e29d25228b` |
| Lentimas Town | 108.8 KB | `e7fb896c58` |
| Liberty Garden | 110.5 KB | `c4747591c9` |
| Lostlorn Forest | 92.9 KB | `26a606033c` |
| Marine Tube | 113.7 KB | `618e296447` |
| Marvelous Bridge | 158.6 KB | `0c25caa3d4` |
| Mistralton City | 198.7 KB | `4e917d7961` |
| Moor of Icirrus | 93.8 KB | `7bdee0f9b5` |
| Nacrene City | 218.6 KB | `a43c89dbc5` |
| Nature Preserve | 169.5 KB | `2cbe347ea5` |
| Nimbasa City Area 2 | 265.1 KB | `4b87397e3d` |
| Nimbasa City | 288.0 KB | `f236061833` |
| Nuvema Town | 98.4 KB | `292a3d2686` |
| Opelucid City (White Version) | 159.0 KB | `ad8c6a2f67` |
| Opelucid City | 166.4 KB | `6aff5e89d9` |
| P2 Laboratory | 100.7 KB | `95831783bd` |
| Pinwheel Forest Area 2 | 285.7 KB | `fbc151d7df` |
| Pinwheel Forest | 109.6 KB | `93ca50824f` |
| Pledge Grove | 67.6 KB | `d862b3f970` |
| Pokemon League Area 2 | 118.9 KB | `3f0cdd54c4` |
| Pokemon League Area 3 | 120.3 KB | `e89f68c77a` |
| Pokemon League | 122.9 KB | `84e2972492` |
| PWT | 208.6 KB | `9028baa425` |
| Reversal Mountain | 106.7 KB | `dc6812bc70` |
| Route 01 | 129.0 KB | `46cddbcac4` |
| Route 02 | 87.1 KB | `05addffc91` |
| Route 03 | 143.7 KB | `7550ecd742` |
| Route 04 (Legacy) | 364.6 KB | `f97ec8bd0b` |
| Route 04 | 360.7 KB | `7eeada0027` |
| Route 05 | 98.5 KB | `a7592aa0da` |
| Route 06 | 135.3 KB | `a5ea2b9ce2` |
| Route 07 | 126.9 KB | `9fb7416ac8` |
| Route 08 | 67.0 KB | `afe887c245` |
| Route 09 | 105.0 KB | `73bf47c1f4` |
| Route 11 | 108.5 KB | `fe777a1dfc` |
| Route 12 | 74.6 KB | `1b6e0a5ec4` |
| Route 13 | 259.6 KB | `1206d747cf` |
| Route 14 | 158.8 KB | `d362992d18` |
| Route 15 | 118.0 KB | `a3bdf204c5` |
| Route 16 | 98.1 KB | `652b1084b9` |
| Route 17 | 104.1 KB | `d537541b27` |
| Route 18 | 132.1 KB | `3616004e21` |
| Route 20 | 166.3 KB | `b9116aff3a` |
| Route 21 | 119.4 KB | `9e860e6cf9` |
| Route 22 | 104.7 KB | `70c0ccdcf0` |
| Route 23 | 217.4 KB | `8a19ff1eb5` |
| Rumination Field | 37.9 KB | `6c43d0fd81` |
| Skyarrow Bridge | 178.8 KB | `fbf6334842` |
| Striaton City | 188.9 KB | `88e5c07007` |
| Tubeline Bridge | 108.3 KB | `802b0b0f1a` |
| Twist Mountain Area 2 | 121.8 KB | `1a928058ca` |
| Twist Mountain | 57.6 KB | `7b29012dc6` |
| Undella Bay | 96.5 KB | `bc858fdcad` |
| Undella Town | 173.3 KB | `2194495c15` |
| Victory Road Area 2 | 157.5 KB | `567c167f51` |
| Victory Road Area 3 | 65.4 KB | `892f79993a` |
| Victory Road | 73.7 KB | `79393c8d17` |

## 5. Production rules for Godot 4.x

1. **Source archive is not runtime content.** Never point production scenes at loose source files or ZIPs directly.
2. **Promote assets, don't bulk-import.** When an asset is selected, copy it into a game-ready folder and record its original archive/path.
3. **Preserve model dependencies.** A `.dae` and its referenced textures/materials form one package until verified otherwise.
4. **Use semantic names for new curated copies.** Example: `coastal_house_a`, `wooden_pier_planks`, `shore_foam_01`. Keep original filename in manifest metadata.
5. **Seasonal variants stay linked.** Use a shared asset family with season-specific variants, not four unrelated assets.
6. **Do not deduplicate by filename.** Exact hash duplicates can share one canonical library copy, but keep a provenance list of every original path.
7. **Keep scenes modular.** Newark should reference reusable assets from the curated library, not duplicate assets into each scene.
8. **No destructive cleanup on `main`.** Any future physical reorganization should be proposed on a working branch and reviewed before merge.

## 6. What is not yet verified

The Git tree reveals filenames, file sizes and blob hashes, but not the contents of ZIP files or the visual meaning of every PNG. Therefore:
- Archive member lists and archive-internal duplicates still need extraction/audit.
- Root PNG classification is provisional until dimensions and contact sheets are inspected.
- DAE texture references need parsing before models are imported into Godot.
- Similar-looking assets with different hashes need visual comparison.

This is intentionally a conservative first pass. It prevents accidental asset loss while establishing a usable pipeline for Newark and later Astera/Seliana areas.

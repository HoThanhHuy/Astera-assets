# ZIP Archive Audit — First Pass

**Repository:** `HoThanhHuy/Astera-assets`  
**Source branch inspected:** `main`  
**Audit date:** 2026-12-22  
**Scope:** ZIP directory structure and selected archive contents. No source files were modified.

## Repository-level findings

- The recursive Git tree on `main` contains **110 ZIP archives**.
- Their combined stored size is **15,553,197 bytes** (about **14.83 MiB**).
- The archive filenames cover towns, cities, routes, bridges, forests, caves, towers, facilities and special locations from Pokémon Black 2 / White 2.
- The archive contents are not merely screenshots or flat map images. The inspected examples contain a COLLADA `.dae` scene model plus PNG textures.

## Selected archive inspection

The following 11 archives were fetched and their ZIP central directories inspected:

| Archive | Entries | DAE | PNG |
|---|---:|---:|---:|
| Nuvema Town | 46 | 1 | 45 |
| Accumula Town | 44 | 1 | 43 |
| Route 01 | 44 | 1 | 43 |
| Route 02 | 30 | 1 | 29 |
| Aspertia City | 79 | 1 | 78 |
| Castelia City | 43 | 1 | 42 |
| Driftveil City | 107 | 1 | 106 |
| Virbank City | 70 | 1 | 69 |
| Undella Town | 61 | 1 | 60 |
| Undella Bay | 23 | 1 | 22 |
| Humilau City | 74 | 1 | 73 |
| **Total inspected** | **621** | **11** | **610** |

These are selected samples, not yet a complete per-file inventory of all 110 archives. The consistent DAE + PNG pattern is confirmed for these 11 only.

## Nuvema Town DAE inspection

The loose file `Buildings - Nuvema Town/Nuvema Town.dae` was readable as COLLADA 1.4.1 XML and matches the DAE included in the Nuvema Town archive by Git blob identity.

Verified metadata and structure:

- Unit: meter (`meter="1"`)
- Up axis: `Y_UP`
- 1 visual scene
- 81 geometry entries
- 53 node entries
- 78 image declarations referencing 45 unique PNG texture files
- 79 material entries and 79 effects

Meaningful named scene nodes/geometries include:

- `terrain` / `map24_23`
- `plant_01`
- `sign02` and `sign03`
- `t1_house_02`
- `t1_labo_01`
- `door_t1_01` and `door_t1_02`
- `t01_kira`

This confirms that at least the Nuvema Town DAE is a composed 3D scene with terrain and separate named objects, rather than one undifferentiated mesh. Its material and texture references are internally consistent with the 45 PNG files in the matching ZIP.

## Relevance to Astera / Newark

The highest-priority source packs for Newark and other coastal settlements are:

1. **Nuvema Town** — useful starter-town scene structure and research-lab reference.
2. **Undella Town** — coastal town reference.
3. **Undella Bay** — water/coast environment reference.
4. **Humilau City** — larger water-oriented settlement reference.
5. **Accumula Town** — small-town building and layout reference.
6. **Route 01 / Route 02** — route transition and natural environment references.

Other city packs such as Virbank and Driftveil can provide industrial/harbour-town inspiration; Aspertia and Castelia are useful urban layout references.

These are reference priorities, not a claim that their original layouts will be copied into Astera.

## Production handling recommendations

1. Keep original ZIP archives immutable in the source archive area.
2. Treat each DAE and its referenced PNG textures as one dependency group. Do not separate or rename textures until references have been remapped and tested.
3. Import a copy into Godot for compatibility testing before promoting any source pack into the production asset library.
4. Check coordinate orientation, scale, materials, transparency, texture filtering, mesh complexity and collision needs in Godot.
5. Prefer extracting only approved packs into a curated working library; do not bulk-extract all 110 packs into the production project.
6. Use the DAE as a reference or starting asset. Do not assume it is already optimized for the planned hybrid 2.5D runtime.

## Remaining audit work

- Inspect the central directory of the remaining archives and produce a complete archive-to-entry manifest.
- Check whether all DAE texture dependencies are present in each corresponding ZIP.
- Compare duplicate textures across archives by content hash, not by filename.
- Preview representative texture sheets and inspect DAE scenes in a 3D viewer / Godot.
- Validate actual import and rendering in Godot 4.x.

**Important limitation:** this first pass inspected archive directory metadata for 11 selected ZIPs and parsed the loose Nuvema Town DAE as text. It did not yet render the 3D scenes or visually inspect every texture. No files were extracted, renamed, moved or deleted in the source branch.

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

The loose file `Buildings - Nuvema Town/Nuvema Town.dae` was readable as COLLADA 1.4.1 XML. Its exact byte-for-byte identity with the DAE member inside the Nuvema Town ZIP has **not** been established.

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

This confirms that at least the Nuvema Town DAE is a composed 3D scene with terrain and separate named objects, rather than one undifferentiated mesh. A separate filename-level dependency check against the loose `Buildings - Nuvema Town/` folder found all 45 unique PNG references present, with no extra PNG files in that folder left unreferenced. This verifies the loose DAE-to-loose-texture filename set; it does not prove that the ZIP's internal DAE and texture payloads are byte-identical to the loose files.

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


## Complete ZIP central-directory pass (all 110 archives)

A second pass inspected the ZIP central directory of **all 110 archives** on `main`. This verifies filenames, extensions and entry counts without extracting or rendering the payloads.

### Common structure

- Most archives contain one `.dae` model and a set of `.png` textures.
- **Skyarrow Bridge** contains two DAE files plus PNG textures.
- Four archives use Wavefront OBJ/MTL instead of the usual single DAE:
  - `Accumula Town 0`
  - `Champion's Room`
  - `Dragonspiral Tower Roof (Cutscene)`
  - `Village Bridge (1)`
- The `Village Bridge (1)` archive has a nested `bridge/autumn/` folder and multiple OBJ/MTL files, so it should be treated as a distinct multi-part seasonal asset pack, not merged blindly with `Village Bridge`.
- `Champion's Room` also has a nested folder entry.
- The archive naming includes split-area packs (for example Castelia City, Nimbasa City, Aspertia City, Giant Chasm, Victory Road and Virbank Complex). These should be grouped under a shared location in the catalog while retaining each original archive as an individual source.

### Six Victory Road packs checked in the final pass

| Archive | Entries | DAE | PNG |
|---|---:|---:|---:|
| Victory Road | 17 | 1 | 16 |
| Victory Road Area 2 | 45 | 1 | 44 |
| Victory Road Area 3 | 31 | 1 | 30 |
| Victory Road Area 4 | 50 | 1 | 49 |
| Victory Road Area 5 | 18 | 1 | 17 |
| Victory Road Area 6 | 50 | 1 | 49 |

### Recommended catalog grouping

| Catalog group | Source examples | Potential use in Astera |
|---|---|---|
| Coastal / water settlements | Undella Town, Undella Bay, Humilau City, Marine Tube | Newark, beaches, piers, waterfront districts |
| Small towns / villages | Nuvema Town, Accumula Town, Floccesy Town, Lacunosa Town, Anville Town | Residential layouts and town props |
| Dense cities / urban districts | Castelia City areas, Nimbasa City areas, Driftveil City, Virbank City | Streets, city blocks, industrial and harbour-town references |
| Forest / grassland | Pinwheel Forest, Lostlorn Forest, Entree Forest, White Forest, Nature Preserve | Routes, woodland, vegetation composition |
| Mountain / cave | Chargestone Cave, Twist Mountain, Reversal Mountain, Giant Chasm, Victory Road areas | Cliffs, caves, rocky terrain and vertical spaces |
| Desert / dry terrain | Desert Resort, Lentimas Town | Arid route and settlement references |
| Bridges / transport | Skyarrow Bridge, Tubeline Bridge, Marvelous Bridge, Village Bridge | Large structures and route landmarks |
| Facilities / interiors / special | P2 Laboratory, PWT, Celestial Tower, Champion's Room, Dragonspiral Tower | Special buildings, interiors and landmark design |

The groups above are a design-oriented catalog classification based on archive names. They are not claims that every pack contains reusable standalone props of each type.

## What this pass does and does not prove

**Verified:** all 110 ZIP central directories were readable; archive entry counts and file extensions were inspected. The common DAE+PNG structure and the OBJ/MTL exceptions above are confirmed from those directories.

**Not yet verified:** image contents, image dimensions, exact texture-to-model dependency completeness for every archive, duplicate texture hashes across ZIPs, visual quality, model scale/orientation for all scenes, and successful Godot import.

The next practical milestone is to extract selected archives into a temporary inspection workspace and preview them, beginning with Nuvema Town, Undella Town, Undella Bay and Humilau City. Keep all originals untouched.


## First visual texture spot-check

A small set of loose PNGs already present in the repository was fetched and visually previewed (this does not yet count as previewing every texture inside the ZIPs).

Observed examples:

- Nuvema texture `0001`: small vegetation/foliage-like texture.
- Nuvema texture `0002`: blue water-like texture.
- Nuvema texture `0003`: pale sand/ground-like texture.
- Nuvema texture `0042`: small light-toned material tile.
- Nuvema texture `0045`: a compact, multi-colour texture atlas / material sheet.
- Accumula house `t2_house01_01.png`: roof and wall building texture atlas.
- Accumula house `t2_house01_02.png`: narrow architectural detail texture.
- Seasonal loose assets include distinct summer foliage, autumn ground/grass and winter/snow vegetation variants.

These previews support the value of the existing loose texture folders for environment art, but texture names and visual appearance alone do not establish their exact in-game material assignment. DAE/OBJ references must be followed before assigning them in a production scene.

### Practical conclusion for Newark

The current source library already has useful visual building blocks for:
- coastal water surfaces and ground materials;
- vegetation and seasonal foliage;
- residential building textures;
- small material atlases that can be reused as reference when authoring compatible Godot materials.

The most promising next inspection target is the Nuvema Town DAE as a complete scene: preview the model with its linked textures, then compare its terrain, house and laboratory components against the desired Newark layout. The loose PNG previews alone are not enough to approve the model for production.


## Nuvema Town loose dependency check

The DAE's 78 COLLADA image declarations resolve to **45 unique PNG filenames**. These were compared against the loose files in `Buildings - Nuvema Town/` on the source branch:

- DAE unique PNG references: **45**
- Loose PNG files in the folder: **45**
- Missing referenced filenames: **0**
- Loose PNG filenames not referenced by the DAE: **0**

This is a complete filename-level match for the loose DAE and its sibling PNG files. Repeated declarations in the DAE reuse the same texture files, which explains why 78 image declarations resolve to 45 unique images.

**Important distinction:** this check did not compare the ZIP's internal file bytes against the loose files. The ZIP archive's central directory was inspected earlier, but its payload was not extracted for a cryptographic hash comparison. Therefore, do not describe the loose DAE and ZIP-contained DAE as byte-identical based on the current evidence.

### Production implication

The loose Nuvema folder is a self-contained *filename-level* import candidate: its DAE references every PNG present in the folder, and every referenced PNG is present. It is suitable for the next controlled Godot import test, but it is not yet approved for production. Actual import/rendering still needs to verify material conversion, transparency, UVs, scale, orientation, mesh appearance and performance.


## Additional loose DAE inspection: Nuvema and Accumula House

A structural scan of the two loose COLLADA files currently available as `.dae` files in the repository gives the following comparison:

| Property | Nuvema Town | Accumula House 1 |
|---|---:|---:|
| File size | 848,142 bytes | 25,229 bytes |
| Geometry entries | 81 | 1 |
| Visual scenes | 1 | 1 |
| Node entries | 53 | 1 |
| Material entries | 79 | 4 |
| Effect entries | 79 | 4 |
| Image declarations | 78 | 4 |
| Unique PNG references | 45 | 4 |
| Unit / up-axis metadata | meter / Y_UP | not declared |

Nuvema's DAE contains 162 `polylist` blocks and 6,276 polygon-count entries across those blocks (13,068 polygon corners in total). This is a source-structure count, not a runtime triangle count or performance benchmark. The scene includes named objects for terrain, plants, signs, houses, doors and a laboratory. This supports treating it as a composed location scene rather than a single building asset.

### Accumula House 1 dependency check

The loose file `Buildings - Accumula House 1/t2_house01.dae` references exactly four PNG files:

- `h_mado.png`
- `h_kage.png`
- `t2_house01_01.png`
- `t2_house01_02.png`

All four filenames are present beside the DAE, and no additional PNG files are present in that folder. This is another complete filename-level dependency match. The file is a much smaller, single-geometry building asset with four materials/effects, making it a more focused candidate for testing isolated building import and material handling.

**Import caution:** unlike Nuvema's DAE, the Accumula House DAE does not declare a unit or up-axis in the inspected XML header. Its scale and orientation must therefore be checked in Godot rather than assumed. Neither DAE has yet been opened and rendered in a running Godot 4.x project during this audit.

### Recommended import-test order

1. Test Accumula House 1 as a small isolated asset. This narrows the first import test to one geometry and four textures/materials.
2. Test Nuvema Town as a composed scene. Check terrain, object hierarchy, doors, transparency and the large material set.
3. Only after those tests, decide whether to use the original DAE scenes directly, extract selected meshes, or rebuild the Newark environment from curated pieces.

This sequence reduces debugging ambiguity: if the small house fails, the problem is likely in general COLLADA/material handling; if the house succeeds but Nuvema does not, the additional complexity of the town scene becomes the focus.

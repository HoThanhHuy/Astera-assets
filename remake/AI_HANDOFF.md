# Shared AI Handoff — Astera & Seliana

> Revised on branch `Astera/Claude` (owner decision, 2026-12-22): **Newark is now a copy of an existing Pokémon town (Undella Town, Black 2 / White 2) with a few changes**, instead of an original layout. Everything else from the earlier handoff is kept unless this file says otherwise. The earlier version lives on `Astera/chatgpt`; that branch was not touched.

## Project identity

- Project name: **Astera & Seliana**.
- Goal: a faithful-style Pokémon-inspired adventure remake/project, initially targeting the visual language and gameplay feel of Pokémon Black 2 / White 2.
- Presentation: Nintendo DS-era look, oblique overworld, original-style proportions and framing.
- Engine direction: Godot 4.x with GDScript (production). Browser/WebGL prototypes are allowed as visual experiments only.
- This is a fan project. Pokémon names, characters, designs, game content and the source models/textures in this repository are copyrighted by their owners. They are used here for **private prototyping only** — do not redistribute them or the builds made from them.

## World geography — owner-approved (unchanged)

- **Astera**: eastern continent, most of the main game.
- **Seliana**: western continent, mostly post-game.
- **The Great Blue**: the sea between them.
- The journey begins at the far south-eastern edge of Astera, in the coastal town of **Newark**.

## Newark — NEW design brief: "a copy of Undella Town, with some changes"

**Base:** the model `DS _ DSi - Pokemon Black 2 _ White 2 - Maps - Undella Town.zip` (repo root, read-only). Newark keeps Undella's terrain, boardwalk, beach, sea, buildings, textures and proportions as they are. Earlier variants (Nuvema Town, an original layout, Aspertia City) were tests; the Undella copy replaces them as the working Newark.

### Changes from Undella (what makes it Newark)

1. **Exactly one overland exit, and it leads north.** In the model this is the sandy lane under the north gate (tiles x 48–52, trigger row y 11). It currently shows a "Route 1 comes later" message and sends the player back. Every other edge is sealed: the west end of the dunes is blocked (with rocks), the sea blocks south and east, and the other gate/blue structure is solid. The harbour is **not** an exit.
2. **Harbour:** a wooden pier into the sea in front of the boardwalk, with a **fishing boat** moored beside it.
3. **Lighthouse** on the beach, east of the pier.
4. **Research Centre:** the Pokémon Center building was removed and replaced by a real lab model: `t1_labo_01` (Professor Juniper's lab) with its door `door_t1_02`, taken from `Buildings - Nuvema Town/Nuvema Town.dae`, scaled 0.85 and placed on the old Pokémon Center spot (door tile 57,12). Its mesh and textures are stored in `game/tools/lab_src/` so the build is reproducible (`mods.lab` in `undella_mods.json`). Its interior is still the shared generic room. The Pokémon Center interior/sliding door are no longer used here. Alternative candidate not used: the `d13_house_01` building in `P2 Laboratory.zip`.
5. Name and HUD banner: "Newark".
6. The pier, boat and lighthouse are simple placeholder shapes (boxes and cylinders), not repository assets.

### Known gaps against the old brief

- The old brief wanted about 15 houses. Undella has only 3 enterable houses plus one solid house, because most of its land is boardwalk and beach. Adding more needs new land (changed terrain) — an open design decision.
- All interiors are one shared generic room.
- Paths and layout are Undella's, so the "residential clusters on sandy paths" idea from the old brief is not met.

### Connectivity rule (unchanged)

**There must be exactly one road/path exit from Newark and it must lead north.** Do not add another overland exit. Re-check this after every layout change: flood-fill from the start tile over walkable tiles and confirm the only reachable exit tiles are the north lane tiles.

## Art and map workflow

- World map: parchment/fantasy-map direction (style reference only).
- In-game maps: BW2/DS pixel-art textures on 3D models.
- Show a visual preview for owner review before treating a layout as final.
- A generated concept image is not proof that repository assets were used. Only claim assets that were actually inspected and used.

## Asset repository rules (unchanged)

- Original assets at the repository root are read-only. Keep code, docs and derived data under `remake/` or the contributor's own folder (the browser prototype uses `game/`).
- Record original asset paths when using them. Inspect dimensions, alpha and model formats instead of guessing from filenames.
- Do not replace original assets with generated approximations. Placeholder shapes must be labelled as placeholders.

## Multi-AI collaboration (unchanged)

- One branch per AI/contributor. Do not commit to `main` from an AI work branch. Do not merge another AI's work without the owner's explicit direction.
- If an owner decision conflicts with this file, update it on your own branch and say what changed (this revision does that).

## Technical state of the Newark prototype (branch `Astera/Claude`)

- `game/undella.html` — playable WebGL2 prototype (custom renderer, tilted camera, camera-facing player sprite, doors that open when stepped into, shared interior room).
- `game/undella_data.js` — generated: model geometry grouped by texture, door data, per-tile walkable grid and floor heights. Rebuild with `tools/parse_undella.py` → `tools/build_undella.py` → `tools/plan_undella.py` → `tools/build_undella.py` (changes are in `undella_mods.json`).
- `game/undella/` — textures exported from the model zip.
- Older tests still in the repo: `game/newark.html` (original layout), `game/aspertia.html` (Aspertia City copy), `game/index.html` (Nuvema Town).
- Checked in a headless browser: no console errors, the three doors work, the pier and the lighthouse can be reached, the west edge is sealed and the north lane is the only exit. Not tested on a real GPU or mobile.

## Official technical decision — PC hybrid 2.5D (unchanged)

- Windows PC target; hybrid 2.5D inspired by Black 2 / White 2; Godot 4.x with GDScript.
- 3D world scene for terrain, buildings, water and props; 2D sprite characters as camera-facing billboards; fixed oblique camera; grid-based movement on a constrained ground plane; UI in Godot's 2D layer; nearest-neighbour texture filtering.
- Godot is the production runtime. The browser prototype is a visual experiment and must not be merged or copied without review.

## First priorities

1. Decide how to reach ~15 houses (new terrain vs. accept Undella's count).
2. Replace placeholder pier/boat/lighthouse with proper models and give the Research Centre its own interior.
3. Port the verified layout data (grid, heights, doors) into the Godot project.
4. Expand Astera northwards from the single Newark exit; treat Seliana as post-game.

# Shared AI Handoff — Astera & Seliana

> Read this file before making changes on any AI branch. This is the shared source of truth for the project direction and owner-approved decisions.

## Project identity

- Project name: **Astera & Seliana**.
- Goal: a faithful-style Pokémon-inspired adventure remake/project, initially targeting the visual language and gameplay feel of Pokémon Black 2 / White 2.
- Intended presentation: Nintendo DS-era pixel-art look, top-down/oblique overworld, original-style proportions and framing.
- Engine direction: Godot 4.x with GDScript.
- This is a fan project. Pokémon names, characters, designs, game content and source assets may be protected by copyright/trademark. Do not assume permission to redistribute copyrighted material or assets.

## World geography — owner-approved

The world has two major continents separated by the ocean called **The Great Blue**:

- **Astera** is the eastern/right-hand continent. It contains most of the main-game content.
- **Seliana** is the western/left-hand continent. It is reserved primarily for post-game content.
- **The Great Blue** is the sea between the two continents.
- The journey begins at the far southeastern edge of Astera, in the coastal town of **Newark**.

The owner approved a parchment-style fantasy world-map direction inspired by the overall presentation of the supplied Game of Thrones map reference. Treat that as a style/geography direction, not a requirement to copy its exact coastline or cartography. The agreed relative placement is Seliana left/west, Astera right/east, The Great Blue between them.

## Newark — owner-approved design brief

Newark is a small seaside starting town. The desired atmosphere is relaxed, coastal and lived-in.

Required features:
- Approximately **15 houses**.
- A **Pokémon Research Centre** as a notable landmark.
- Coastal scenery and a clear seaside atmosphere.
- A beach and small harbour/pier are appropriate design elements.
- A lighthouse and fishing boat may be used as supporting landmarks/details, as shown in the approved visual direction.
- The town should use the BW2/DS-inspired pixel-art style for in-game maps.

### Critical connectivity rule

**There must be exactly one road/path exit from Newark, and it must lead north.**

- The single northern exit connects Newark to the next Astera route/area.
- Do not add a second road exit to the west, east or south.
- Paths inside the town may branch between buildings, the plaza, research centre and harbour, but they must not create another exit off the map.
- The harbour is a waterfront destination, not a second overland map exit.

### Approved layout direction

The owner approved a coastal-town concept with:
- residential clusters around internal sandy paths;
- the research centre in a prominent upper/central area;
- a small central plaza;
- a beach and harbour along the coast;
- a lighthouse near the shore;
- forest/greenery and cliffs framing the settlement;
- one northern stair/path through the cliff/forest as the sole town exit.

The latest owner correction was: **keep only one path leading north; the rest of the concept is acceptable.** Preserve this rule in every future Newark revision.

## Art and map workflow

- World map: parchment/fantasy-map visual direction.
- In-game maps: BW2/DS-inspired pixel art.
- The owner describes locations and constraints in natural language.
- AI contributors select appropriate assets from the repository and propose/build maps.
- Show a visual preview for owner review before treating a layout as final.
- A generated concept image is a layout/style reference, not proof that repository assets were used. Keep this distinction clear.
- Do not claim a map uses actual repository assets unless those exact assets were inspected and used in the implementation.

## Asset repository rules

- Original asset collection is stored at repository root.
- Treat original root-level assets as read-only.
- Keep project code, docs and derived metadata under `remake/`.
- Record original asset paths when using them.
- Inspect image dimensions, alpha, animation layout and model formats instead of guessing from filenames.
- Do not replace original assets with generated approximations.

## Multi-AI collaboration

- One branch per AI/contributor. ChatGPT works on `Astera/chatgpt`.
- Other AI branches remain independent.
- Do not commit to `main` from an AI work branch.
- Do not merge another AI's work without the owner's explicit direction.
- Before implementing a new feature, read this handoff and check the current branch for existing work.
- If a new owner decision conflicts with this file, update this file in the contributor's own branch and state what changed.
- Keep commits focused and explain what files changed.

## Current known status

- The repository is primarily an asset collection, not yet a complete, verified playable game.
- The `remake/` directory contains planning docs and an early Newark visual blockout prototype.
- The first blockout uses placeholder house/building shapes and is not yet a final tile-accurate playable map.
- The owner wants to review map concepts in chat alongside GitHub development; Godot is needed for actual runtime/gameplay testing, but not for discussing layout concepts.

## First priorities

1. Audit the repository assets and build a reliable asset catalogue.
2. Refine Newark while preserving the single northern exit.
3. Replace placeholder buildings/terrain with verified repository assets.
4. Establish the Godot project and test a small playable map slice.
5. Expand Astera first; treat Seliana as post-game content.


## Current technical decision — Windows PC, Babylon.js browser-first 2.5D

This section supersedes the earlier Godot-first decision above. On 2026-12-21/22, the owner accepted moving the active ChatGPT implementation to **Babylon.js** after the Godot workflow proved cumbersome to test. The old Godot work remains preserved on its own branch and is not deleted.

The owner-approved direction:
- Target platform: **Windows PC**.
- Active ChatGPT implementation: **Babylon.js**, starting browser-first with WebGL and keeping WebGPU as a possible later rendering path.
- Visual approach: **hybrid 2.5D**, inspired by Pokémon Black 2 / White 2.
- Use a 3D world for terrain, buildings, cliffs, water, bridges, props and lighting.
- Use crisp 2D sprites/billboards for player and NPCs when verified sprite assets are integrated.
- Use a fixed oblique camera, with movement constrained to the ground plane.
- Keep dialogue, menus, battle UI and HUD in 2D UI layers.
- Separate overworld, battle, menus, transitions and data-driven game content into modules.

### Branch isolation
- ChatGPT's active Babylon.js work: `Astera/babylon`.
- ChatGPT's earlier Godot work: `Astera/chatgpt` (preserved; do not overwrite).
- Claude's independent work: `Astera/Claude` (do not overwrite or merge).
- Never commit AI work to `main`; do not merge another contributor's branch without the owner's explicit direction.
- Coordinate through this handoff, while keeping code implementations branch-isolated.

### Babylon.js implementation principles
- Keep the prototype modular: engine/bootstrap, world/map modules, entities, input, UI and game systems should be separated.
- Keep maps data-driven and self-contained so additional Astera/Seliana locations can be added without rewriting core systems.
- Use collision/navigation data separate from decorative geometry.
- Preserve original source assets as read-only; only copy verified assets into derived project folders.
- Test each playable milestone in the owner's browser before treating it as approved.

### Current Babylon prototype status
- Branch `Astera/babylon` contains `babylon-prototype/`.
- Newark has a procedural blockout with 15 placeholder houses, a research centre, internal streets, plaza, greenery, beach, pier and harbour hut.
- The code is being separated into modules under `babylon-prototype/src/`.
- Player movement and basic obstacle collision are prototype-level only.
- This is not yet a final pixel-art map, a complete game architecture, or a verified user-tested build.
- The project should expand incrementally: stabilize Newark movement/camera, integrate verified assets, then build reusable map transitions and game systems.


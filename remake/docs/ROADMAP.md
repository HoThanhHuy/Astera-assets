# Development Roadmap

## Current status

**Planning / asset audit.** No Godot runtime project has been created yet. The repository currently acts as an asset store.

## Phase 0 — Audit before coding
- [ ] Enumerate all files under the existing asset folders.
- [ ] Record image dimensions, alpha channel and file format.
- [ ] Identify candidate overworld tiles, building pieces, player/NPC sprites and UI assets.
- [ ] Inspect the two DAE files and decide whether they are relevant.
- [ ] Determine whether a complete Nuvema Town/early-game asset set is present.
- [ ] Record source paths and confidence in an asset catalogue.

## Phase 1 — Godot foundation
- [ ] Create `remake/project.godot`.
- [ ] Set the measured logical viewport and pixel-art filtering.
- [ ] Add the main scene and input actions.
- [ ] Add a basic scene transition service.
- [ ] Confirm desktop export and window scaling.

## Phase 2 — First overworld slice
- [ ] Build one small test map from verified assets.
- [ ] Implement grid-aware player movement.
- [ ] Implement collision and facing direction.
- [ ] Add camera limits and draw-order/occlusion behavior.
- [ ] Add one NPC and one interactable object.
- [ ] Add a map warp.

## Phase 3 — Game systems
- [ ] Dialogue and event runner.
- [ ] Persistent world flags.
- [ ] Party and Pokémon data.
- [ ] Turn-based battle prototype.
- [ ] Bag, Pokédex and pause menu.
- [ ] Save/load.

## Phase 4 — Content and fidelity
- [ ] Reconstruct maps and connections in a verified order.
- [ ] Add NPC schedules/routes and scripted events.
- [ ] Add trainer battles, wild encounters and story progression.
- [ ] Compare gameplay captures against original references.
- [ ] Test edge cases and save compatibility.

## Working agreement
All ChatGPT-authored changes belong on `Astera/chatgpt`. Keep `main` and other AI branches independent. Use pull requests for any later integration; do not merge automatically.

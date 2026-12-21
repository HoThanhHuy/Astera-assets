# Project Design — Faithful BW2 Remake

## 1. Vision and fidelity target

Reconstruct the experience of Pokémon Black 2 / White 2 rather than reinterpret it. The target is the original Nintendo DS game presentation, including its pixel-art appearance, top-down/oblique overworld composition, grid-oriented movement, dialogue pacing, menus and turn-based battle flow.

This document defines implementation direction. Exact values must be measured from verified source assets or reference captures before implementation.

## 2. Technical baseline

- Engine: Godot 4.x (2D renderer).
- Primary language: GDScript.
- Coordinate model: logical 2D game coordinates, with grid-based movement for overworld navigation.
- Rendering: nearest-neighbour texture filtering; avoid smoothing pixel art.
- Display: a fixed logical viewport matching the measured DS presentation. Scale the viewport to the window while preserving aspect ratio; prefer integer scaling and letterboxing over distortion.
- Input: keyboard first, with configurable bindings. Controller support can follow.
- Data: external resources/data files for maps, encounters, dialogue, items, moves and species so content is not hard-coded into scene scripts.

## 3. Architecture

### Core
- **GameRoot:** owns global scene flow and persistent game state.
- **SceneTransition:** handles fades and map-to-map transitions.
- **SaveManager:** versioned save data, with safe write strategy.
- **InputRouter:** maps physical inputs to game actions.

### Overworld
- **MapScene:** loads a map's visual layers, collision, triggers and connections.
- **PlayerController:** grid-aware movement, facing direction, walk/run state and interaction.
- **NPCController:** stationary and route-based NPC movement.
- **InteractionSystem:** checks the facing tile and resolves signs, people, doors and scripted events.
- **EventRunner:** executes small event commands (dialogue, movement, flags, give item, warp, battle).

### Content/data
- **MapDefinition:** map identifier, dimensions, tiles/layers, collision, warps and events.
- **CharacterDefinition:** sprite references, animation frame metadata and movement settings.
- **DialogueData:** speaker, text pages, choices and event actions.
- **WorldFlags:** persistent story/event flags.
- **EncounterTable:** area, encounter method, species, levels and rates.
- **GameDatabase:** items, species, moves, abilities and trainers.

### Battle
- **BattleController:** turn sequence and battle state.
- **BattleRules:** damage, accuracy, priority, status, stat stages and switching.
- **BattleUI:** command selection, party selection, move selection and messages.
- **BattleData:** species, moves, abilities, held items and trainer parties.

### Menus
- **PauseMenu:** party, bag, Pokédex, trainer card, save and settings.
- **DialogueBox:** original-style text box and text reveal.
- **HUD:** only the contextual indicators present in the relevant original scene.

## 4. Overworld movement specification

Initial implementation should support:
- Four directions.
- Tile/grid-aware movement and collision.
- A consistent movement cadence; exact tile size and timing to be measured.
- Facing direction retained while idle.
- Walk and run states.
- Interaction with the tile directly in front of the player.
- Door/warp triggers and scripted movement locks.
- No diagonal movement unless the reference game behavior for the specific context requires it.

Movement must not drift off-grid after repeated turns. Input buffering and repeat behavior should be tested against reference footage.

## 5. Rendering and camera

- Use original assets without resampling them into a new art style.
- Preserve transparency and native pixel dimensions.
- Use nearest-neighbour filtering.
- Camera framing and map layering must be validated against the supplied reference image and additional reference captures.
- Establish draw-order rules for ground, objects, player, foreground occluders and effects.
- The image supplied by the project owner is a visual reference, not a measurement source for every map.

## 6. Asset pipeline

The current repository is an asset collection, not yet a complete Godot game project. The existing tree contains many PNG files and a small number of DAE files, with folders including seasonal and building collections.

Before using assets:
1. Enumerate file paths, dimensions, color modes, alpha channels and formats.
2. Group assets by likely role: tiles, map pieces, character sprites, portraits, UI, effects and 3D models.
3. Identify animation sheets and determine frame layout from image inspection.
4. Create a catalogue with original path, dimensions, inferred role, confidence and usage notes.
5. Keep original assets untouched; import or reference them from the remake project.
6. Confirm any DAE models' purpose and compatibility before deciding whether they belong in the 2D pipeline.

Do not infer a complete tile atlas or map from filenames alone.

## 7. Build milestones

### M0 — Asset audit
Inventory and classify the available files. Confirm the correct visual assets for the first test map.

### M1 — Runtime foundation
Create the Godot project, logical viewport, input map, scene root and pixel-perfect rendering settings.

### M2 — First overworld slice
Create one small test map, player movement, collision, camera, one NPC interaction and one transition.

### M3 — Event and dialogue framework
Implement dialogue pages, choices, event commands, flags and scripted movement.

### M4 — Battle prototype
Implement a minimal faithful turn-based battle loop with one player Pokémon and one opponent, then expand rules.

### M5 — Data and progression
Add party, bag, save/load, encounters, trainers, healing and map connections.

### M6 — Content reconstruction
Expand maps, NPCs, events and battles in a verified route-by-route order.

### M7 — Fidelity QA
Compare captures side-by-side with the original game; verify movement, timing, layering, UI and battle behavior.

## 8. Definition of done for the first playable slice

- Project opens in Godot 4 without parse errors.
- Logical viewport and aspect ratio are stable.
- Pixel art remains crisp at supported window sizes.
- Player moves on-grid in four directions.
- Collision prevents crossing blocked cells.
- Player can face and interact with one NPC/object.
- A map transition works and returns the player to the expected spawn point.
- No original root-level asset is modified.


## 9. Official platform and rendering architecture

The owner has selected **Windows PC** and **hybrid 2.5D**. The production engine is **Godot 4.x**, using GDScript.

### Scene/rendering split
- 3D environment: terrain, buildings, cliffs, water, docks, props and lighting.
- 2D characters: player and NPC sprites rendered as camera-facing billboards/quads or a dedicated sprite layer. Preserve crisp original pixels.
- Camera: fixed oblique/top-down composition inspired by BW2. Test orthographic versus low-distortion perspective before locking camera parameters.
- Movement: logical grid-based movement constrained to the 3D ground plane; use 3D collision geometry for blocking and elevation.
- UI: 2D CanvasLayer for dialogue, menus, HUD and battle interface.
- Separate scenes for overworld maps, battle, menus and transitions. Keep species, moves, items, dialogue, events and map metadata data-driven.

Browser/WebGL experiments may continue on other AI branches, but Godot is the authoritative production runtime. The first Newark drawing-script blockout is a layout mockup only; it should not be treated as the final map architecture.

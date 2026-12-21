# Pokémon Black 2 / White 2 — Faithful Remake

A fan-made, PC-playable reconstruction project targeting the original Nintendo DS presentation and gameplay feel.

## Project direction

- **Target:** Windows PC.
- **Engine:** Godot 4.x.
- **Language:** GDScript.
- **Presentation:** hybrid 2.5D, inspired by Pokémon Black 2 / White 2: 3D environments, crisp 2D sprite characters, and 2D UI.
- **Source assets:** the repository's existing asset collection. Original asset files at the repository root are treated as read-only; project-specific copies/imports and metadata belong under `remake/`.

## Current playable build: Newark coastal town

The project now opens the **Newark playable blockout** by default. This is a complete first-pass town layout built from temporary 3D geometry so the owner can explore the overall map before individual models are replaced with verified BW2 assets.

1. Open the project folder containing `project.godot` in Godot 4.x.
2. Let Godot finish importing project files.
3. Press **F5** to run Newark.
4. Move with **WASD** or the **arrow keys**.

The blockout includes 15 placeholder homes, a Pokémon Research Centre, the north road exit, central village roads, gardens, trees, a sandy coast, water and a walkable pier. The player is a temporary placeholder. The only intended map exit is north; the harbour is a destination, not an overland exit.

Scene: `remake/scenes/newark_playable.tscn`

Script: `remake/scripts/newark_playable.gd`

This is a layout and movement prototype, not a final art pass. Its temporary geometry is deliberately self-contained so it can be replaced piece by piece without changing the town plan. The project has not been runtime-verified in the assistant environment; the owner should report any Godot errors or visual issues from the first local run.

The earlier Accumula House import test remains available at `remake/scenes/accumula_house_import_test.tscn` and can be run with F6 when that scene is selected.

## Shared design reference

Read [`AI_HANDOFF.md`](AI_HANDOFF.md) before contributing. It records the owner-approved world geography, Newark layout constraints, the single northern exit rule, and collaboration rules for multiple AI contributors.

## First playable milestone

Build a small vertical slice before attempting the full game:
1. Import verified outdoor and building assets.
2. Move the player on a grid with four-directional walking and running.
3. Respect collision and map boundaries.
4. Trigger an interaction in front of the player.
5. Transition between two test scenes.
6. Preserve the original DS-inspired pixel-art presentation.

## Repository layout

```text
/
├── (existing source assets; leave unchanged)
└── remake/
    ├── assets/
    │   └── import_tests/
    ├── scenes/
    ├── scripts/
    └── docs/
```

## Development rules

- Work only on branch `Astera/chatgpt`.
- Do not edit or delete original root-level assets.
- Keep source asset names and provenance in an asset catalogue.
- Do not invent map dimensions, sprite frame layouts or collision data: measure them from the actual files/reference material.
- Build and test one system at a time.
- Keep copyrighted game content and assets out of public releases unless the rights holder has authorized distribution. This repository is a fan project, not an official product.

See `remake/docs/PROJECT_DESIGN.md` for the rendering and scene architecture, and `remake/AI_HANDOFF.md` for the shared contributor rules.

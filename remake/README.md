# Pokémon Black 2 / White 2 — Faithful Remake

A fan-made, PC-playable reconstruction project targeting the original Nintendo DS presentation and gameplay feel.

## Project direction

- **Target:** Windows PC.
- **Engine:** Godot 4.x.
- **Language:** GDScript.
- **Presentation:** hybrid 2.5D, inspired by Pokémon Black 2 / White 2: 3D environments, crisp 2D sprite characters, and 2D UI.
- **Source assets:** the repository's existing asset collection. Original asset files at the repository root are treated as read-only; project-specific copies/imports and metadata belong under `remake/`.

## Current test build: Accumula House 1

The project currently opens the Accumula House 1 import-test scene by default.

1. Download or clone the `Astera/chatgpt` branch.
2. Install/open with Godot 4.x (stable).
3. Open the project folder containing `project.godot`.
4. Let Godot finish importing the DAE and PNG files. The first import may take a little time.
5. Press **F6** to run the currently selected scene, or **F5** to run the project.
6. Inspect the house from the 3D viewport. Check orientation, scale, all visible materials, window transparency, and whether any faces are missing.

Test scene: `remake/scenes/accumula_house_import_test.tscn`

The temporary staging copies are in `remake/assets/import_tests/accumula_house_1/`. They are unchanged copies of five source files from the original `Buildings - Accumula House 1/` folder. The original source assets remain untouched.

If the import test is successful, the next step is to establish a reusable import preset and test the larger Nuvema Town scene. If it fails, report the exact Godot error and a screenshot of the test scene.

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

# Pokémon Black 2 / White 2 — Faithful Remake

A fan-made, PC-playable reconstruction project targeting the original Nintendo DS presentation and gameplay feel.

## Project direction

- **Target:** faithful recreation of Pokémon Black 2 / White 2.
- **Engine:** Godot 4.x.
- **Language:** GDScript.
- **Presentation:** original DS-era pixel-art look, proportions, camera framing and UI layout. The PC window may scale the image using integer scaling where possible; it must not redesign the art.
- **Source assets:** the repository's existing asset collection. Original asset files at the repository root are treated as read-only; project-specific copies/imports and metadata belong under `remake/`.

## Shared design reference

Read [`AI_HANDOFF.md`](AI_HANDOFF.md) before contributing. It records the owner-approved world geography, Newark layout constraints, the single northern exit rule, and collaboration rules for multiple AI contributors.

## First playable milestone

Build a small vertical slice before attempting the full game:
1. Load a test outdoor map using verified repository assets.
2. Move the player on a grid with four-directional walking and running.
3. Respect collision and map boundaries.
4. Trigger an interaction in front of the player.
5. Transition between two test scenes.
6. Preserve the original DS-style viewport and pixel filtering.

## Repository layout

```text
/
├── (existing source assets; leave unchanged)
└── remake/
    ├── README.md
    └── docs/
        ├── PROJECT_DESIGN.md
        └── ROADMAP.md
```

The Godot runtime project files and imported game data will be added after the asset audit and viewport measurements are complete.

## Development rules

- Work only on branch `Astera/chatgpt`.
- Do not edit or delete original root-level assets.
- Keep source asset names and provenance in an asset catalogue.
- Do not invent map dimensions, sprite frame layouts or collision data: measure them from the actual files/reference material.
- Build and test one system at a time.
- Keep copyrighted game content and assets out of public releases unless the rights holder has authorized distribution. This repository is a fan project, not an official product.


## Official platform and engine decision

- Target platform: Windows PC.
- Visual style: hybrid 2.5D, inspired by Pokémon Black 2 / White 2.
- Production engine: Godot 4.x.
- Language: GDScript.
- Rendering: 3D environments + crisp 2D sprite characters + 2D UI.
- Browser/WebGL builds are experimental prototypes only unless the owner changes the decision.

See remake/docs/PROJECT_DESIGN.md for the rendering and scene architecture, and remake/AI_HANDOFF.md for the shared contributor rules.

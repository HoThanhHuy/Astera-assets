# Astera — Newark (Babylon.js browser prototype)

A browser-first prototype on branch `Astera/babylon`. This branch is independent from Claude's work and does not overwrite the preserved Godot experiments on `Astera/chatgpt`.

## Run
1. Download this branch as a ZIP and extract it.
2. Open `babylon-prototype/index.html` in Chrome or Edge.
3. Keep an internet connection for the Babylon.js CDN script.

## Current prototype
- Procedural 3D coastal-town blockout with 15 placeholder houses.
- Pokémon Research Centre, internal streets, plaza, trees, beach, pier and harbour hut.
- Player movement with WASD / arrow keys.
- Fixed oblique camera that follows the player.
- Basic collision against buildings and trees.
- Newark has one intended overland exit: the northern road. The harbour is scenery/destination, not another map exit.

## Code layout
- `index.html`: page shell and Babylon.js loader.
- `src/main.js`: engine, scene, camera, input loop and HUD.
- `src/world/newark.js`: Newark geometry, world bounds and collision data.
- `src/entities/player.js`: player placeholder and movement/collision.

This remains an early prototype, not a finished map or game. Geometry is procedural placeholder art; repository BW2 assets will be integrated only after the layout and runtime have been reviewed.


## Selected map source
See [MAP_SELECTION.md](./MAP_SELECTION.md). Newark now uses Undella Town as its primary source map. Its blue building is planned to become the Pokémon Research Centre; Nuvema is retained as an optional architectural reference.

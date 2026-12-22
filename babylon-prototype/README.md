# Astera — Newark (Undella browser prototype)

This prototype is on branch `Astera/babylon`, isolated from Claude's branch and the preserved Godot experiments.

## Run the map

1. Download this branch as a ZIP and extract it.
2. Open `babylon-prototype/index.html` in Chrome or Edge.
3. Keep an internet connection for the Three.js, ColladaLoader and JSZip CDN scripts.
4. In the page, choose `babylon-prototype/source-maps/Undella Town.zip`.
5. Wait for the DAE scene and textures to load.

The map archive stays unchanged. The browser reads it locally and extracts the DAE and image textures in memory; it does not upload the archive anywhere.

## Newark adaptation

- Undella Town is now the primary map source rather than the old procedural town blockout.
- The loader attempts to identify blue-colored building meshes and restyle them as the Pokémon Research Centre, adding a sign.
- A simple placeholder player can be moved with WASD / arrow keys.
- This is an early visual conversion pass. The Research Centre material detection is heuristic and may need a manual mesh/material adjustment after the first visual review.
- The final Newark constraints still apply: roughly 15 residential buildings, coastal atmosphere, harbour as a destination (not an overland exit), and exactly one overland exit to the north. Those layout edits are not yet complete in this first source-map loading pass.

## Files

- `index.html`: browser shell and library loading.
- `src/undella-loader.js`: ZIP extraction, DAE parsing, texture resolution, scene framing and Research Centre recoloring.
- `source-maps/Undella Town.zip`: untouched source archive.
- `source-maps/Nuvema Town.zip`: optional architectural reference.
- `MAP_SELECTION.md`: source-map rationale and adaptation brief.

This is not yet a finished game or a final Newark layout. Original source archives are preserved byte-for-byte.

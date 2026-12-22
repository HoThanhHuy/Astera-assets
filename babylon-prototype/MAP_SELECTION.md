# Newark map source selection

## Primary choice: Undella Town

The original **Undella Town** archive is now the primary source map for Newark.

Why it fits the approved Newark brief:
- Its coastal setting gives us a much stronger starting point for Newark's seaside identity.
- The shoreline, beach/resort structures, paths and waterfront layout can provide a ready-made foundation.
- We can adapt the town rather than construct the entire environment from procedural primitives.

## Key adaptation: Pokémon Research Centre

The blue building in the Undella source map will be repurposed as Newark's **Pokémon Research Centre**.

Planned treatment:
- Preserve the building's footprint and recognizable architecture where practical.
- Replace/rework its blue exterior treatment, signage and entrance details so it reads clearly as a research facility.
- Add Pokémon Research Centre signage and appropriate scientific details.
- Keep the building accessible from the town's main pedestrian route.

## Newark constraints to preserve

Undella is a source, not a final design. Adapt the scene to the approved Newark brief:
- Small coastal starter town, approximately 15 houses/residential buildings.
- Strong beach, sea and harbour atmosphere.
- The harbour is a destination/scenic area, not an overland map exit.
- Exactly one overland exit: the road to the north.
- Newark is the player's starting location in southeast Astera.

## Source archives

Both source archives remain preserved byte-for-byte in this branch:
- `source-maps/Undella Town.zip` — primary map source.
- `source-maps/Nuvema Town.zip` — retained as an optional architectural/research-lab reference.

The original archives at repository root are untouched. Do not edit the source ZIPs; extract and convert into derived working assets.

## Implementation sequence

1. Extract Undella into a derived working folder and inspect its DAE scene and referenced textures.
2. Convert the scene to Babylon.js-friendly glTF/GLB while preserving source files.
3. Identify the blue building and confirm its mesh/material structure.
4. Re-skin and relabel that building as the Pokémon Research Centre.
5. Adapt the rest of the scene to Newark's north-only exit and starting-town layout.

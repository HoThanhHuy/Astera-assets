# Newark map source selection

## Primary choice: Nuvema Town

The original **Nuvema Town** archive from the repository's `main` branch is the best starting point for Newark.

Why it fits the approved Newark brief:
- Nuvema is a small starter town rather than a large city.
- Its scene contains the professor's laboratory/research-building landmark.
- Its compact residential layout is closer to Newark's intended scale than a resort city.
- It gives us a coherent authored map to adapt instead of hand-building every house and terrain piece.

Newark remains our own setting. We will adapt the source layout and art to the approved brief: about 15 houses, a coastal atmosphere, beach/harbour details, and exactly one overland exit to the north. Do not assume the original Nuvema map already satisfies every Newark constraint.

## Secondary coastal reference: Undella Town

The **Undella Town** archive is included as a secondary reference for coastal/resort scenery and shoreline ideas. It is not the primary layout because its town identity and scale are less suitable for Newark's small research-town starting area.

## Source archives

Both archives were copied byte-for-byte from the repository's `main` branch into this branch:
- `source-maps/Nuvema Town.zip` — primary layout/asset source.
- `source-maps/Undella Town.zip` — coastal reference.

The original ZIPs at repository root are untouched. These copies are working inputs only; no source files have been edited.

## Next implementation step

Inspect and extract the Nuvema archive into a derived working folder, verify the DAE model and all referenced textures, then convert the scene to a Babylon.js-friendly format (preferably glTF/GLB). Preserve source files unchanged. After import, compare the rendered scene with the Newark design brief and adapt only the required differences.

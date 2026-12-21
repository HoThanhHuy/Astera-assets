# Godot Import Test Plan — Accumula House 1

## Purpose

Validate one small, self-contained BW2 building asset in Godot 4.x before attempting a full town import. This is an import/visual-quality test, not a production Newark building placement.

## Source asset (read-only)

Source branch: `main`

Folder: `Buildings - Accumula House 1/`

Required files:
- `t2_house01.dae`
- `h_kage.png`
- `h_mado.png`
- `t2_house01_01.png`
- `t2_house01_02.png`

The DAE references all four PNGs by relative filename. Keep these files together during import. Do not rename, re-encode, or overwrite the originals.

## Structural inspection

The DAE is COLLADA 1.4.1 and contains:
- 1 geometry and 1 visual-scene node.
- 314 position entries, 314 UV entries, 314 normal entries, and 314 vertex-colour entries.
- 4 material slots, each linked to one of the four PNGs.
- 89 polygons in total across the four material groups (2 + 5 + 28 + 54).
- No explicit unit or up-axis declaration in the asset header.

The raw position coordinate range is approximately:
- X: -49.04 to 36.00
- Y: 2.00 to 77.89
- Z: -30.00 to 28.00

These are source coordinate values, not confirmed metres. Do not assume the building is 85 metres wide or 76 metres tall. Establish a sensible in-game scale by comparing it with a known character height or a temporary 1 m reference cube after import.

## Safe staging

The original files are on `main`; this test must not modify them. For local Godot testing, copy the five files unchanged into a dedicated staging folder on the ChatGPT branch or local working copy, for example:

```text
remake/assets/import_tests/accumula_house_1/
  t2_house01.dae
  h_kage.png
  h_mado.png
  t2_house01_01.png
  t2_house01_02.png
```

Do not create this folder by moving the originals. The staging copy is disposable and can be replaced from source.

## Godot test procedure

1. Open the project with Godot 4.x and allow the DAE importer to finish.
2. Create a temporary scene that instances the imported DAE as a child of a `Node3D`.
3. Add a ground plane and a 1 m reference cube. Use a neutral material for both.
4. Add a camera and a simple light. Inspect front, rear, both sides, and roof.
5. Check whether the model imports with the expected orientation. Since the DAE has no declared up-axis, do not bake a corrective rotation into the source file; use a parent node transform in the test scene if needed.
6. Check all four material slots. Verify that window/shadow transparency behaves correctly and that no texture is missing or unexpectedly tinted.
7. Compare nearest filtering against the project's intended BW2-inspired pixel-art presentation. Preserve source textures; tune import settings or material settings in Godot.
8. Record the final scale factor, orientation correction (if any), material/transparency corrections, and any visible mesh defects.

## Acceptance criteria

The asset passes only if:
- Godot imports the DAE without errors.
- All four texture references resolve.
- No faces are missing, flipped, or visibly corrupted from the intended viewpoints.
- The model can be scaled to a believable house size relative to the player.
- Texture filtering and transparency look consistent with the chosen hybrid 2.5D art direction.
- A reusable scene can instance the house without modifying the source files.

## Known limitations

- This is a structural inspection of the DAE XML, not a successful Godot runtime import.
- The numeric coordinate range is not a reliable real-world dimension because the file declares no unit metadata.
- The texture-to-material links are known from the DAE; the exact in-game appearance still needs visual validation in Godot.
- No collision mesh is declared separately. If the building is used in a playable map, create a simple collision shape based on the visible footprint rather than relying on the render mesh.

## Next asset after this test

Proceed to Nuvema Town only after this small building test establishes a repeatable import preset. Nuvema is substantially more complex (81 geometries, 53 nodes, 79 material/effect entries, and 45 unique texture files), so it should be treated as a separate scene-import test rather than combined with this one.

## Test scene now prepared

A dedicated Godot scene and script are now included:
- `remake/scenes/accumula_house_import_test.tscn`
- `remake/scripts/accumula_house_import_test.gd`

The five source files have been copied unchanged into:
`remake/assets/import_tests/accumula_house_1/`

The project startup scene is temporarily set to this import test so the owner can press F5 immediately. The Newark prototype scene and script remain in the repository and are not deleted.

The test scene uses an initial scale factor of 0.05 as a visual starting point only. This is not a final measured scale. It creates a ground plane, reference grid, camera, directional light, and a small on-screen label. Review the result in Godot and adjust the scale/orientation only after seeing the actual import.

Godot's stable documentation lists COLLADA/DAE as a supported 3D scene import format. Godot recommends glTF for new source pipelines, but the existing DAE source can be tested directly without converting or altering it. See the [Godot 3D format support documentation](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html).

## Owner test checklist

- [ ] Project opens without parse/import errors.
- [ ] Accumula House appears in the test scene.
- [ ] Roof, walls, windows, and details have their expected textures.
- [ ] No missing-texture warnings.
- [ ] Model is upright and rests at the expected ground level.
- [ ] Scale looks plausible beside the grid.
- [ ] No major missing faces or transparency artefacts.

If any item fails, capture the full Godot error text and a screenshot before changing import settings. Keep the original staged files unchanged so the issue can be reproduced.

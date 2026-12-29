---
name: tripo-characters
description: "Design a 3D character with front, side and back reference prompts. Guide the user through Tripo modeling, rigging and GLB export for animation."
---

# Design a character for Tripo

Ask at most three questions about the character, distinguishing features and
visual style. Help the user prepare four consistent square images. The user
can operate Tripo Studio in a browser. Use a connected Tripo MCP only with
authorization for the specific operation and any credits it consumes.

## Reference views

Start with this front-view prompt, filling in the character details.

```text
Full-length front view of [character]. [Body, clothing, colors and signature detail].
Strict T-pose. Arms straight out at shoulder height, palms down, feet apart.
Stylized 3D game character with a clear silhouette and simple solid shapes.
Plain white background, soft even lighting, no lettering. Square composition.
```

For a prop, vehicle or drone, replace the pose with an upright neutral view.
Check the image for cropped edges, fused fingers, loose strands, thin straps,
obstructed joints and uneven perspective. Use the approved front view as the
reference for a back view and both side views. Keep proportions, accessories,
color and lighting fixed. Change only viewing direction.

## Model and export

1. Assign the four images to their matching views in Tripo Multi-View.
   Generate the textured model and inspect its untextured geometry for holes
   and merged limbs.
2. Use Smart Mesh to simplify dense geometry. Aim for a manageable mesh
   for animation. For a crowd, target roughly 10,000 to 20,000 triangles.
3. For a humanoid, use automatic humanoid rigging. Test a walk and a wave.
   Check elbows, knees and fingers. Props can remain unrigged.
4. Export a textured, uncompressed GLB. Use a clear filename such as
   `robot.glb`, `grandma.glb` or `drone.glb`. Place it in the project's
   `models/` directory and follow [3D production](../make-3d-video/SKILL.md).

The [sample project](../make-3d-video/kit/example/timeline.js) uses a
robot patrol, a grandmother in a cellar and a drone with a red searchlight.

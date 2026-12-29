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
Plain light gray background, soft even lighting, no lettering. Square composition.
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

## Additional view prompts

Use the front image as a reference with each prompt. In Tripo, the
multi-view control can generate the remaining views automatically.
Use these prompts when the automatic views drift or the front image
came from another tool.

### Back

```text
Show exactly the same character from directly behind. Keep every shape,
color, detail, proportion and the size in frame. Hide the face completely.
Keep the same T-pose, pale gray background and soft lighting. One character,
no text.
```

### Left

```text
Show the same character in a strict 90-degree left profile, facing the
left edge of the image. Match the original shapes, colors, details, proportions
and scale. Turn the head, chest, pelvis and feet together. Keep the T-pose.
The near arm points straight at the camera and the far arm is hidden behind
the body. Same pale gray background and lighting. One character, no text.
```

### Right

```text
Show the same character in a strict 90-degree right profile, facing the
right edge of the image. Match the original shapes, colors, details, proportions
and scale. Turn the head, chest, pelvis and feet together. Keep the T-pose.
The near arm points straight at the camera and the far arm is hidden behind
the body. Same pale gray background and lighting. One character, no text.
```

## Complete example prompts

### Post-apocalyptic robot

```text
Full-length front view of a menacing post-apocalyptic combat robot. Strict
T-pose, arms straight out at shoulder level, palms down, feet slightly apart,
looking into the camera. Heavy, broad shoulders and an exposed mechanical
skeleton with steel ribs, a spine, pistons for tendons and steel fingers.
A battered steel skull mask with two dark red eyes that do not glow.
Armor welded from rusty scrap, mismatched plates, car parts, bolts and chains.
Bullet dents, soot and peeling paint. A heavy machine gun on the right
shoulder and an ammunition belt across the chest. Stylized game character,
clear silhouette, no photorealism. One character, empty hands, no text.
Even light gray background, soft lighting and a margin around the whole body.
```

### Grandmother in the cellar

```text
Full-length front view of a short, stocky Russian grandmother about 75 years
old. Strict T-pose, arms straight out at shoulder level, palms down, feet
slightly apart, looking into the camera. Knee-length purple dress with long
sleeves, dark knitted vest, thick beige stockings and plain black shoes.
Gray hair in a tight round bun drawn as one solid shape with no loose strands.
Round glasses with thin frames and a stubborn, sly smile. Stylized 3D game
character with a clear silhouette. One character, empty hands, no text.
Even light gray background, soft lighting and a margin around the whole body.
```

### Scout drone

```text
Straight-on view of a scout drone with the camera at its height. Symmetrical
square layout, a compact rounded dark steel body and four short thick arms
pointing toward the corners. Each propeller sits entirely inside a thick
circular guard. One large round dark red camera on the front, no glow.
Two short thick antennas above and two short landing supports below.
Big simple forms, scratched paint, no thin parts or exposed wires.
Stylized 3D game prop, one object, no text, pale gray background, soft even
light and room around the edges.
```

## Acceptance checks

Check for separated fingers, clear gaps between legs and arms held away
from the body. Reject ropes, transparent parts and glowing eyes or lights.
Glow can bake into the texture as a dirty patch. Confirm each side view is
exactly 90 degrees and that a bag or weapon stays on its original side.

For a single featured character, aim for 20,000 to 50,000 faces after
quad remeshing. Check the triangle count separately before crowd shots.
The drone, vehicles and furniture can move as rigid objects. See
Tripo Studio at `https://studio.tripo3d.ai/` for the modeling controls.

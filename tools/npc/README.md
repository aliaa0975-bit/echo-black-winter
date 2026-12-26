# ECHO · Offline character pipeline

Run from the project root with a local Python 3.12 environment. No asset tool is needed to play. The static game reads retargeted binary banks from its own origin. Original stock assets stay outside the repository.

```sh
python3 -m venv /tmp/echo-conversion
. /tmp/echo-conversion/bin/activate
python3 -m pip install -r tools/npc/requirements.txt
python3 tools/npc/bake-motion.py /tmp/echo-takes --fetch --dest /tmp/echo-movement.bin
python3 tools/npc/bake-head.py /tmp/echo-portrait --fetch --dest /tmp/echo-art
cmp dist/human/motion.bin /tmp/echo-movement.bin
cmp dist/human/head.bin /tmp/echo-art/head.bin
```

Remove `--fetch` when using a populated cache. Manifests identify every original by SHA-256. On unavailable public mirrors supply the same source under the relative path in the manifest. Unrecognized files stop the build. No dependency is shipped to a player. Consult [licences](../../THIRD_PARTY_LICENSES.md) and preserve the in-game notices.

## Motion

The input consists of the digital performances identified by `cmu-sources.json` in the Hahne MotionBuilder BVH conversion. Each file is named `SUBJECT_TAKE.bvh` under the supplied directory. Forward kinematics follows each joint's own channel order. The conversion removes the extra T pose, rescales captured leg length to 365 + 407.12 mm, and derives joint trajectories relative to the hips and a smoothed heading. The neutral pose is the game's own bind, with local +Y up, +Z forward and +X towards the anatomical left.

For cycles, the three cut indices mark the middle of right support, left support and the next right support. Each half maps to 24 uniformly resampled phase points and a narrow blend matches the seam. For actions, the movement remains on the original clock. Moving actors carry separate displacement samples, original duration, rate and travel distances. The bank stores signed little-endian values in radians, metres and seconds where applicable. Each sample has the 40 fields stored in the header. Clip offsets are indices into the Int16 array, not file bytes. `capture.py DIRECTORY` prints velocities and measured contact intervals for review. Do not ship the source BVHs.

## Portrait

MakeHuman HM08 landmark and eye meshes register the facial movement targets to the licensed head scan. The 28 MPFB target files are real spatial displacements. The build transfers them by distance-weighted neighbourhood, keeps the orbital rims aligned, welds splits at UV seams and computes 112 hemisphere occlusion rays per point. Baked maps include a 256² single-channel AO texture, additional vertex visibility, two reference skin maps already in the game, and an unedited specular map interpreted as roughness by the character shader. In-game expressions are additive. The shared vertex sets are quantized, with higher detail reserved for closer encounters.

Both banks begin with a four-byte little-endian JSON size, UTF-8 schema padded to four bytes, and the payload. Head offsets are in bytes. The three head levels use indexed triangles, Int16 positions in hundredths of a millimetre, normalized UInt16 UVs, byte visibility and signed tenth-millimetre identity and facial deltas. Shape target order is part of the header. The normal, material, shadow and rig setup uses the existing Three.js r160 scene.

## Equipment

The Bake uses the artist's CC0 [Military Character Kit 1.1](https://www.blendswap.com/blend/27959) Blender file. Sign in to BlendSwap for the original only if rebaking. The game includes the fitted, much smaller runtime output. Keep the .blend and intermediate .npz outside the repository. Never enable embedded scripts for import. Tested with Blender 4.3.2.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python tools/npc/kit-import.py -- /tmp/military_character_kit_1.1.blend /tmp/echo-kit.npz
python3 tools/npc/bake-kit.py /tmp/echo-kit.npz --dest /tmp/echo-art/gear.bin
cmp dist/human/gear.bin /tmp/echo-art/gear.bin
```

Each finish is separated before simplification to retain the narrow straps and seam colours. The output contains 3 LODs, 32-ray visibility per vertex, positions in 0.02 mm increments, surface tags and the convex hull support points of both boot designs in hundredths of a millimetre. `kit-fit.json` gives the source object names, source reference coordinates converted to the game coordinate system in millimetres (+Y up, +Z forward), artist-to-actor scale and attachment offsets. The renderer fuses rigid parts and weighted garments on the soldier's existing bone palette. The hanging back load has its own pivot.

## Two doctortex character rigs

Use the supplied Doctortex folder containing the alternate FBX and maps with the 23,543,036-byte original Soldier GLB. Retain the original notices. Never commit the source archives or intermediate JSON. The two author links, rights, credits and roles are in the [asset ledger](../../THIRD_PARTY_LICENSES.md).

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python tools/npc/import-field.py -- "$PACK/Doctortex/DoctortexSoldier.fbx" "$WORK/field.json"
npm install --prefix "$WORK" --no-audit --no-fund @napi-rs/canvas@1.2.1
NODE_PATH="$WORK/node_modules" node tools/npc/bake-uniforms.cjs "$PACK/Doctortex" "$WORK/field.json" "$WORK/soldier.glb" "$WORK/output"
```

Both sources use 68-joint armatures. The FBX input is read in Blender using rest-space transforms and split UV corners. Joint names map to the original ECHO rig. Extra inverse binds for both sleeves follow the existing arm and forearm joints without a second pose writer. The binary stores unsigned short indices, xyz in 1/16000 m, normalized unsigned short UV pairs, byte joint indices and four weights summing to 255. Colour and tangent atlas slots have gutters for mipmapping.

### Cloth visibility and on-device integration checks

After the uniform build, run `python3 tools/npc/bake-folds.py "$WORK/output/body.bin" "$WORK/body.bin"`. Use this final body bank and both JPEG atlases from output in `dist/human/`. The bake takes 96 rays per welded garment vertex in its fitted bind space. The game multiplies each colour by this visibility, without adding a map sampler.

`node tests/human-feet.cjs` uses the existing engine, a minimal DOM/renderer stub, synthetic surfaces and an actual dressed guard. For detailed logs use `node tools/npc/quick.cjs 30,120 walk,switch,stairs /tmp/boots.json`. For the forest and GL run `python3 tools/npc/contacts.py --mesa --out /tmp/contacts --full`. The `trail` case retains the forest terrain. Other paths substitute specified height functions and bypass obstacle steering to isolate contact behaviour. The raw stair finite-difference statistic crosses risers and is reported alongside the upright normal of the actual horizontal treads. Only the latter measures boot alignment on the stair itself. The camera tests in `look.py --full` use the same guard in the game with scripted positions. A separate free patrol run is necessary to exercise tactical decisions.

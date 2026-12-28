# ECHO · Offline character pipeline

Run from the project root with a local Python 3.12 environment. No asset tool is needed to play. The static game reads retargeted binary banks from its own origin. Original stock assets stay outside the repository.

```sh
python3 -m venv /tmp/echo-conversion
. /tmp/echo-conversion/bin/activate
python3 -m pip install -r tools/npc/requirements.txt
python3 tools/npc/bake-motion.py /tmp/echo-takes --fetch --dest /tmp/echo-movement.bin
python3 tools/npc/bake-head.py /tmp/echo-portrait --fetch --dest /tmp/echo-art
python3 tools/npc/bake-accad-back-run.py /path/to/Male2_C7_RunBackwards.bvh /tmp/echo-movement.bin /tmp/echo-v87-motion.bin
cmp dist/human/motion.bin /tmp/echo-v87-motion.bin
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

## Two character rigs

The American Soldier Rigged and Soldier models were supplied as Sketchfab GLBs with licence notices and artist attribution in the embedded asset extras and companion glTF packages. See [credits](../../dist/human/credits.txt) and [ledger](../../THIRD_PARTY_LICENSES.md). Use the 1,039,304-byte American GLB, 23,543,036-byte Soldier GLB and the American body tangent map from its source package. The builder checks content before decoding. The second, smaller Soldier GLB is an alternate export of the same artwork.

```sh
npm install --prefix /tmp/echo-npc-tools --no-audit --no-fund @napi-rs/canvas@1.2.1
NODE_PATH=/tmp/echo-npc-tools/node_modules node tools/npc/bake-uniforms.cjs \
  /tmp/american_soldier_rigged.glb /tmp/soldier.glb /tmp/mott_var01_body_n.tex.jpeg /tmp/echo-art
for f in body.bin uniform.jpg seams.jpg
do
  cmp "dist/human/$f" "/tmp/echo-art/$f"
done
```

The source bodies cover the jacket, sleeves, vest and pants. The conversion resolves the per-skin joint tables in the two files, adjusts physical ankle, knee, hip, shoulder, elbow and wrist offsets in metres, and reweights deformations through the armpit, elbow and boot seam. Source A-pose and T-pose arms remain in those poses in the vertex buffer. Four additional inverse bind matrices use the actual shoulder and elbow transforms from the game's existing skeleton, so both sleeve meshes can bend once from their own rest axes. The gloves, fingers and weapon remain attached to the original ECHO wrist constraint. The head and feet are the portrait and field boots described above. The American stock take has no verified capture provenance and is excluded. All locomotion is retargeted from the recorded library.

The two artist uniforms share the same colour and tangent atlases, with UV gutters. The green trouser material only has a colour map and uses fabric detail normals. The binary bank has the same header convention as the other banks. Each body stores U16 indices, signed xyz in 1/16000 m, normalized U16 UVs, four U8 joints and normalized U8 weights. Do not distribute original personal download links.

## Forest ridge verification

Run `python tools/npc/ridge.py --mesa --out /path/to/private/results --root /path/to/checkout` on a Linux host with Chromium and Python Playwright. The same runner reads each checkout's dist files through an offline browser fixture. No separate HTTP service, remote asset, player save or test UI is needed. Use `--times` with no following numbers to take measurements without pictures. Only the sampling camera, time source, deterministic seed, weather starting state and movement requests are controlled. The actual terrain, collision, loaded skinned guard, solving order and rendering come from the chosen checkout. `field.py` also accepts `--touch` and `--android` for emulation.

At 60 Hz the guard starts at (-48, 689.5) on the unobstructed slope near the existing post. The request is 1.41 m/s for 1.95 seconds, 3.12 m/s until 4.35 seconds and then zero until 6 seconds. Track the rendered points below 43 mm in the reference pose with at least 97% boot weight. Transform them through the skinning palette. The minimum world height over actual ground is compared with 8 mm for the double-flight test. Flat slip compares each identical vertex between consecutive samples with tilt below 0.02 rad and both samples in stance. Rolling slip follows the same low vertex (within 9 mm in both stance samples), including toe-off. Gaps are signed. The root/head spans are maximum changes within 360 ms after removing the elevation of the moving surface. Use the raw track to examine instantaneous samples, stance count and isolated outliers. Large rotation of the airborne leg does not count as skating.

`track.json`, `summary.json` and `browser.json` record the time series, phase measurements, asset/network fixture and renderer. Capture timings include synchronizing pixels with a software renderer. Do not interpret them as a phone's GPU timings. The controlled route does not replace free play or AI tests.

## Reproduce the protected V87 review

Fetch the original radio receiver noise from the owner's V87 publication, then
build into an unused directory. The stage verifies SHA-256 for the radio, HTML
entry and 72 scripts. Add `--baseline` to export the unmodified game. The pilot
adds the licensed NPC package and changes only the five original files needed
to load it, attach well-0 and render its recorded poses and equipment. Game
movement and collision are still resolved by V87. Use the staged `dist` for V87
review. The repository's working `dist` retains the pre-existing development track.

```sh
curl -fsSL 'https://echo-iraq.cappedyew32.chatgpt.site/audio/radio-squelch80.wav?v=80' -o /path/to/radio-squelch80.wav
python3 tools/npc/stage-v87.py /path/to/new-v87-stage --original-radio /path/to/radio-squelch80.wav
python3 tools/npc/ridge.py --root /path/to/new-v87-stage --out /path/to/backward-review --hz 60 --backward --times 4.6
```

For the single-variable control, copy the stage and supply the original
`dist/human/motion.bin` from `a6abe83` to the copy. Use `--reference-backward`
on that copy. The 18-case matrix and the evidence report retain untested cases.

### Recorded running turns

Extract `Male2_C11_RunTurnLeft90.bvh` and `Male2_C14_RunTurnRight90.bvh` from
the same licensed ACCAD archive. Keep raw captures outside tracked game assets.

```sh
python tools/npc/bake-accad-run-turns.py /path/to/accad /path/to/previous-motion.bin /path/to/new-motion.bin
python tools/npc/ridge.py --root /path/to/staged-v87 --out /path/to/left-results --turn --times
python tools/npc/ridge.py --root /path/to/staged-v87 --out /path/to/right-results --turn-right --times
```

The importer checks the source fingerprints and recorded change of direction.
The upper-body turn starts from resolved movement in the forest. Foot
anchors, collision and movement keep their existing authority.

### Running movement pack

The ACCAD C1–C5, C26 and C27 raw captures come from the licensed Male2 BVH archive.
For the eight V106 takes, retrieve Male 1 C03, C07, C22 and Male 2 C6, C8 from the respective BVH archives on the ACCAD page. Extract `ericrun.bvh` from its `sprint_BVH.ZIP` and download `Neutral_FR.bvh` and `Heavyset_FR.bvh` directly from the 100STYLE table. Place these eight BVHs in one untracked source directory. Run `bake-accad-run-pack.py <directory> <existing-motion.bin> <output-motion.bin> --fast-only` to append the takes or verify an already expanded bank against their checksums.
The 100STYLE source files are `Neutral_SR.bvh`, `Crouched_FR.bvh`, `LimpLeft_FR.bvh`,
`LimpRight_FR.bvh` and `BentForward_FR.bvh`. Download via the dataset page, preserve filenames
and keep raw BVH files outside the repository. The importer pins their hashes and cut frames.

```sh
python tools/npc/bake-accad-run-pack.py /path/to/raw-captures /path/to/previous-motion.bin /path/to/new-motion.bin
```

The forward, side, crouch and injured cycles retain their measured pose channels.
Transition recordings supply upper-body cues while the game resolves pelvis height and stance.
Diagonal gaits blend forward or backward posture with the matching lateral capture.

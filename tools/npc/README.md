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

## Reproducing the V89 review

The public source intentionally omits the pre-existing radio WAV. Restore the original from the owner's V87 handoff in dist/audio, locally only. The release verifier checks the original digest. Install Python Playwright and Chromium for a local browser check. The profile in the report used Linux Chromium 156.0.8078.79 and Mesa llvmpipe. Timing measurements require an idle machine without other benchmarks. Tests run against the actual ECHO scripts in a fresh disposable browser profile. This harness never contacts a deployed game, the user's device or a signed-in browser.

```sh
node tools/check.cjs
work=$(mktemp -d)
mkdir -p "$work/tools"
cp tools/serve.py "$work/tools/"
python3 -B tools/npc/release.py --out "$work/dist/forest"
field=(--mesa --root "$work" --route '/forest/?forest=1&v=89')
paths=(rest stroll walk run dash back side sideRun diagonal turn turnRound hook reverse switch halt knee aim blend ramp downhill cross stairs downstairs rock rough runSlope trail seated prone pause restart spinStart)
python3 -B tools/npc/contacts.py "${field[@]}" --out "$work/steps" --full --ids well-0 well-1 --cases "${paths[@]}"
python3 -B tools/npc/postures.py "${field[@]}" --out "$work/poses" --snap --width 740 --height 444 --step .167
python3 -B tools/npc/controls.py "${field[@]}" --out "$work/handset" --isolated --touch --width 844 --height 390 --reload-save
python3 -B tools/npc/controls.py "${field[@]}" --out "$work/keys" --isolated --level 2 --width 820 --height 461 --reload-save
python3 -B tools/npc/assess.py --contacts "$work/steps/contacts.json" --postures "$work/poses/postures.json" --controls "$work/handset" "$work/keys" --out "$work/results.json"
python3 -B tools/npc/offline.py "${field[@]}" --out "$work/cache" --upgrade --width 640 --height 360
python3 -B tools/npc/offline.py "${field[@]}" --out "$work/mobile" --touch --android --level 0 --width 820 --height 386
python3 -B tools/npc/encounter.py "${field[@]}" --out "$work/encounter" --feet --trace --seconds 31 --hz 30
python3 -B tools/npc/indoor.py "${field[@]}" --out "$work/stairs" --id well-0 --hz 30
python3 -B tools/npc/falls.py "${field[@]}" --out "$work/falls" --id well-0 --hz 30 --sequence
python3 -B tools/npc/population.py "${field[@]}" --out "$work/crowd" --render 4 --hz 60 --width 640 --height 360
```

Use Bash for the array variables. The root and the nested route are normally identical except for storage isolation. The nested route reads existing control preferences for defaults. Its own saves and subsequent preference changes are private to the review. The regular root keeps its old slot names. An origin change requires a manual transfer using the existing export/import buttons if a previous checkpoint is wanted.

For the reference use an isolated checkout of `backup/forest-v87-runtime` with its original local audio. Use the same launch settings for both profiles. The measurement driver stubs the recursive scheduling of the main frame, then passes the actual browser RAF timestamps to that same production frame with the built-in benchmark enabled. It also runs controlled pose sweeps, 600 timed simulation steps and 8 synchronous GPU readbacks per view. The input harness controls the update clock separately from DOM events. All these runs use scripted inputs. They are neither a claim about human perception of every transition nor hardware performance estimates.

```sh
profile=(--mesa --width 640 --height 360 --samples 8 --updates 600 --live 46)
python3 -B tools/npc/measure.py "${profile[@]}" --root "$V87" --out "$work/v87"
python3 -B tools/npc/measure.py "${profile[@]}" --out "$work/v89"
python3 -B tools/npc/assess.py --profile "$work/v87" "$work/v89" --out "$work/comparison.json"
```

When intentionally rebuilding an asset, verify its origin, licence, hashes, schema and bone mapping first. Update the byte and SHA-256 pins in `dist/human/people.js`, then use `python3 -B tools/npc/release.py --update`. Current release validation without that flag never changes the source. Each packaged output directory must be new. Retain a verified previous deployment, and check the accessible route and every new bank after publication.

### Investigating the well rotation

Re-use the published-package `field` Bash array above. The Node runner uses the real simulation and data banks on a level, unobstructed strip. The browser runner starts at the original forest spawn and follows the live patrol decisions. On the reference use the same observation harness and the old runtime. These probes print simulated frequencies only.

```sh
node tests/human-walk.cjs
node tests/human-clock.cjs
node tests/human-restart.cjs
node tools/npc/walking.cjs "$work/walk89" 100
node tools/npc/transitions.cjs "$work/restart.json" '{"rates":[20,30,60,120],"poses":["kneel","sit","crawl"],"angles":[-2.5,-1.3,0,1.1,2.32],"holds":[0.25,0.36,0.47,0.57,0.86,1.31]}'
python3 -B tools/npc/watch.py "${field[@]}" --hz 30 --seconds 40 --out "$work/patrol89" --width 640 --height 360
python3 -B tools/npc/reel.py "${field[@]}" --shot rotation --fps 30 --period 1 --frames 213 --skip 582 --width 832 --height 468 --level 2 --out "$work/side89"
python3 -B tools/npc/reel.py "${field[@]}" --shot rotation --fps 60 --period 1 --frames 180 --skip 1302 --width 832 --height 468 --level 2 --follow 1.99 --centre 0.565 --eye 0.78 --out "$work/feet89"
python3 -B tools/npc/watch.py "${field[@]}" --touch --width 852 --height 392 --level 0 --hz 30 --stalls --out "$work/stalls"
```

`--stalls` deliberately includes 100 repeated timestamps, plus gaps up to 0.5 s. `--pts /path/to/timestamps.csv` can instead accept local presentation times in seconds in the first column. This repeats the intervals after a warm-up of 19.4 s at 30 Hz. The game still advances using its own bounded step rules. A timing trace from a recording does not reveal the phone’s actual simulation or display rate. Keep private media and raw traces outside this project.

The reference is `9710886`. Use its clean `dist` and a copy of the current `tests/guard-driver.js`, `tests/simulation.js`, `tools/npc/gait.js` and `tools/npc/walking.cjs` for a matching CPU run. To compare, pass the two output directories and the two patrol JSON files to `gait_metrics.py --before DIR --after DIR --watch-before OLD.json --watch-after NEW.json --out SUMMARY.json`. It compares the same unprompted departure relative to the change of watch. The measured gait may differ after the first waypoint. Place the browser observer only for recorded frames. The game camera is restored before decisions. None of these inspection scripts are part of the release.

### Isolating controller work from the software renderer

Use the same comparison tree as the walk check, including the two-guard test driver. Only supply trusted checkouts, because the probe executes their code. With Node.js 24.22.3 the following command runs the actual well pair in each revision. It alternates execution order. Each timed block is 600 steps at 60 simulated Hz on a flat strip. A block must include motion and finish settled with finite head positions on both actors.

```sh
node tools/npc/pose-cost.cjs "$work/reference88" "$work/pose-cost.json" 24 "$PWD" 20
```

Each reported timing is for both actors together. `process.threadCpuUsage()` covers the JavaScript thread as accounted by the operating system. It excludes time spent waiting for the WebGL renderer. VM scheduling, compiler warmup and memory collection can still affect individual measurements. Inspect the full distribution and compare against independent in-engine checks. `population.py` separately measures groups from 1 to 12 distinct actors, including a ten-second decision exercise. Its visible count refers to actors enabled for rendering. Trees, walls and transient effects still occlude them.

The published V89 measurements are in [the field profiles](../../design/human-evidence/v89-perf.json), [the paired CPU runs](../../design/human-evidence/v89-pose-cost.json), [the population exercise](../../design/human-evidence/v89-population.json) and [the anonymous integrity check](../../design/human-evidence/v89-public.json).

### Measuring boot roll and the run

Use a separate output folder for each revision. Read the same animation bank from each executable. The Node profile uses the real guards on a level strip, in metres per second. Hull gaps are in millimetres. The contact test can check the dense outsole on stairs and ridges. The watch records the hull and original flat-foot checks separately.

```sh
node tools/npc/running.cjs "$work/run" "$PWD" 100
python3 -B tools/npc/run_metrics.py "$work/run"
node tools/npc/roll.cjs "$work/roll.json" "$PWD" 20,30,60,120 .89,.96,1.03,1.15,1.27,1.46,1.64
python3 -B tools/npc/watch.py "${field[@]}" --out "$work/watch" --seconds 130 --hz 30 --roll
python3 -B tools/npc/contacts.py "${field[@]}" --out "$work/boots" --ids well-0 well-1 --full --roll --cases "${paths[@]}"
```

The first runner records both stance flags and independent world coordinates of the lowest of the two boots. The second compares the same material point of the same boot across successive support samples. It follows the point with the smallest combined ground clearance. The measurement includes rolling, which is deliberately absent from the former flat-ankle test. The clocks describe simulated movement, never device FPS.

### Comparing the run and rolling contact

For each revision use one output folder. To isolate the controller, begin with two identical copies of the verified base forest. In the second copy replace only `human/feet.js`, `human/locomotion.js`, `game.js` and `dawn/traces.js` in dist. Keep the same base HTML, scene and simulation seed in this comparison. Measure the full release separately on its own route because new cover changes where the guards run.

```sh
node tools/npc/running.cjs "$work/run" "$root" 20,30,60,100,120
node tools/npc/roll.cjs "$work/roll.json" "$root" 20,30,60,120 .89,.96,1.03,1.15,1.27,1.46,1.64
python3 -B tools/npc/cover-run.py --mesa --level 1 --width 640 --height 360 --root "$root" --route '/?forest=1&v=89' --out "$work/cover"
python3 -B tools/npc/compare-run.py --before "$a/run" "$a/roll.json" "$a/cover/track.json" --after "$b/run" "$b/roll.json" "$b/cover/track.json" --out "$work/comparison.json"
```

The two control folders are comparison inputs only. They must never be published as packages. The tool checks the movement traces at each sample and refuses to pair unlike routes.

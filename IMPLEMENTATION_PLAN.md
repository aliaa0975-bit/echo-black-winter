# ECHO · Human NPC integration plan

The requirement text in [PROJECT_REQUIREMENTS.md](PROJECT_REQUIREMENTS.md) governs this branch. The review target is the existing `?forest=1` entry of the preserved `backup/forest-v87-runtime`. No engine change, map edits, new episodes, purchases, new services or new sign-in.

## Gates

1. **Protect and inspect** (01–06, 19, 22, 25). Identify the working tree, branches, game route and hardware. Verify backup and record the cold launch, rig, perception, interaction, gait and render baseline. Check for local changes before writing.
2. **Select and license assets** (07, 08, 12, 19–21). Trace provenance and permissions. Reject incompatible distribution terms. Inspect proportions, axes, vertex costs, pose reference and motion provenance. Keep imported data reproducible and small.
3. **Single sentry** (02, 07–17). Work on `well-0`, an existing guard at the first forest barrel. Keep other guards on the control path initially. Check portrait geometry, eye contact, body, clothing, lighting and gear. Drive animation from recorded movement and actual collision-resolved travel. Follow with ground contact, body weight, direction changes, layered reactions, limited perception, environmental affordances, physics and recovery.
4. **Accept or repair** (17, 22–25). Measure both weighted soles at 20, 30, 60 and 120 Hz and render the actual sentry. Exercise spotting, sound, occlusion, shooting, threat response, terrain, transitions and death. Compare against the reference. Reject nonfinite transforms, blocked fire through walls, foot drift regressions, missing clips, new cold-start errors or invalid saves. Correct and retest before varying patrols.
5. **Generalize and tune** (07–18, 23–25). Retain a single-patrol-member comparison path. Use shared resources, per-person profiles, active view distance, frame budget and the existing quality controls. Check the whole patrol for synchronization, variation, memory, collisions, re-entry, falls and workload. Preserve story, range and field entry points.
6. **Integration and delivery** (03, 05, 18–27). Run regression checks, compare CPU and whole-frame rendering with the same harness, produce review footage and checklist, record asset and device limits, push the isolated branch and prepare a tested, reversible build at the existing public forest entry for a test build. Keep previous access, original save slots and rollback. No release claim from a build alone. The owner approves merges, final realism and any future change of workstream.

## Ownership

- The existing engine owns control input, camera, navigation, approved movement and weapon outcomes. The character layer receives observations and resolved displacement. Feet are contacts in world space. Clip motion may influence timing, balance, swing and pose and must never apply a second root translation.
- Body control order is observation, intent, constrained travel, animation/contact proposal, balance, pose layers, ground and hand solves, then secondary movement and render detail. Airborne control and death bypass locomotion. Interactions and damage have precedence over optional idle and expression layers.
- Browser renderer, installed engines, licensing, physical hardware and long human playtests are distinct evidence categories. Record gaps in [PROGRESS.md](PROGRESS.md). Each phase must link to code and checks. Keep the whole source specification intact.

## V87 milestones and resumption

The owner's Arabic sections 1–26 follow the preserved original attachment. The numbered workflow in section 24 is the order of execution. Direct project edits live only on `feature/forest-human-v87`. The reference is the manifest-verified published forest, archived on `backup/forest-v87-runtime`. Keep the old development trees and Unity study separate.

| Steps in §24 | Deliverable | Decision |
| --- | --- | --- |
| 1–7 | Inventory, snapshot, Git verification, baseline contact trace and render | Validate 259 V87 entries, mark laptop access separately. |
| 8–12 | Verify CMU takes, body rigs, head, skin, equipment and rights | Reject untraceable originals. Compare repeated bakes. |
| 13–17 | Dress and animate the actual well-0 guard. Record boot and head trajectories | Use only one displacement authority. Check steps and turning at multiple clock rates. |
| 18–22 | Connect responses, observation, environment and physics to the same actor | Exercise interruption, sight loss, cover and death. |
| 23–24 | Compare rendered guard with baseline and repair observed issues | Validate the original scene with a second unmodified peer before wider use. |
| 25–27 | Stable identity and animation variations, culling, per-distance work | Verify patrol pairs, streaming and all existing quality settings. |
| 28–30 | Regression, CPU, memory, render and branch comparison | Preserve audio, controls, world, map, story, weapons and saves. Compare in the same engine and environment. |
| 31–34 | Rebuild offline integrity list, commit, publish a tested review, report | Keep the stable release accessible. Wait for the owner's acceptance before any other episode work. |

The public project source excludes the pre-existing reference radio WAV. Restore it from the owner's original V87 copy against its digest before testing. Review [PROGRESS.md](PROGRESS.md) for current status. Actual hardware testing and subjective acceptance require separate evidence.

## V89 walking review

1. Preserve the published V88 at `backup/forest-v88-9710886`, keep its live parent intact and restrict the comparison to existing well guards. Reproduce the owner's start, side view and stop. Do not embed the recording.
2. Measure both kinematic and dressed sole positions. Extend coverage through an interrupted low stance. Preserve contact authority through turns. Trace capsule, pelvis, knee, helmet and rifle separately.
3. Retarget angular release, cadence, toe rocker and transfer height. Recheck consecutive contacts, front-to-back tracking, knee velocity and head stability. Match a neutral rifle load, preserve the original shooting, reload and aim paths.
4. Use a frozen release package under `/forest/` for field and save tests. Validate offline assets, controls, scripted replay, natural patrol and falls. Compare the unprompted walk from the existing player spawn. Record isolated software render and simulation timings.
5. Preserve versioned Git commits. Publish the review only when these gates pass. Verify anonymous HTTP responses, send the exact playback link and record owner acceptance separately. Keep all other episode work on hold.

### Review status · 27 December 2026

The V89 package in `backup/forest-v89-84baaa7` passed the functional, gait, save and rendering checks and is live on the [existing review route](https://echo-dawn.pro-chatgpt-1330.chatgpt.site/forest/?forest=1&v=89). The stable branch and Site root remain untouched. The V88 source and [V87 reference](https://github.com/aliaa0975-bit/echo-black-winter/tree/backup/forest-v87-runtime) remain available for rollback. The version query is a cache hint on the review route. It does not pin an older deployment.

Acceptance still requires real hardware checks on iOS, Android and Windows and the owner's appraisal of the gait. Track remaining observations in [PROGRESS.md](PROGRESS.md). A follow-up on the foot rolling off the ground must compare both knees, both identities, several update rates, head motion, flat and sloped contact, interruptions and actual unprompted patrol before it can be considered for the public route. Do not change the review build while testing speculative changes.

## V90 · Run, foot contact and the existing forest approach

The owner's 27 December follow-up prioritises a grounded run and authorises a specific addition inside the current forest. Keep the original endpoint, controls, forest entry, equipment, saves, combat rules and other episodes intact. Treat the request for branches as a limited exception to the map freeze. Use the existing rendering engine, Arabic type and in-game materials, at zero cost.

1. Verify the 26 clauses and 34 steps, the V89 backup and current Git state. Reproduce the visible hopping with the actual well guard at steady and changing speeds. Measure complete periods with both feet airborne, landing flexion, hip and helmet travel, support duration, heel roll, velocity and distance. Keep original game files untouched in the reference.
2. Align running stance, release and touchdown to the sampled CMU jog and run cycles. Solve reach for the actor's leg lengths. Keep the collision-resolved route authoritative. Test well-0 before varying body size, stance and pace. Measure both flat support and roll about the closest tread point. Repeat with the second guard, variable frame times, real enemy reactions, grades, steps and run to stop transitions.
3. Inspect the original forest mission, save slots, collisions and patrol paths. Mark the extents of existing objectives and ramps. Build an enclosed approach and two distinct optional discoveries on the same map. Give each branch a reason to explore, a readable blocked end, a return marker and a shared route to the existing endpoint. Use Arabic in-world cues, hostile camps and restrained environmental suspense. Account for visual cover, physical barriers, AI sight, footsteps and route continuity.
4. Verify entry and return along both branches in both orders, old saves, revisit after loot, main route access without optional items, campaign isolation and the original trigger. Capture the actual scene and compare movement. Profile and verify on the packaged nested browser route before publishing. Keep hardware checks and player feedback open.
5. Record the evidence by original section, the package hashes, public route and rollback source. Retain the previous review and stop before any other episode.

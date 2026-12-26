# ECHO · Advanced Human Enemy NPC
The supplied v1.0.0 specification is reproduced below verbatim, including its status vocabulary, evidence policy and full requirements. Budget USD 0. Scope is the existing human characters. The authoritative source attachment SHA-256 is `974abd182674737c5c0e5940412f50771d025f763357ff4ec6470166f109aa9c`. The source is displayed as text and never executed.

````python
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MASTER REQUIREMENTS — ADVANCED AAA REALISTIC HUMAN ENEMY NPC SYSTEM

This is the full, non-condensed master requirements artifact.
The complete requirements are retained verbatim in MASTER_REQUIREMENTS_TEXT.
The index below is for navigation and traceability; it does not replace the
full requirements text.

IMPORTANT:
- This file is a specification, not a Unity/Unreal runtime implementation.
- It does not inspect or modify a game project by itself.
- No requirement is VERIFIED until actual project evidence and test evidence
  are recorded.
"""

from dataclasses import dataclass
from enum import Enum
from typing import Dict, List

class RequirementStatus(str, Enum):
    NOT_STARTED = "NOT_STARTED"
    BLOCKED = "BLOCKED"
    IN_PROGRESS = "IN_PROGRESS"
    IMPLEMENTED_UNVERIFIED = "IMPLEMENTED_UNVERIFIED"
    VERIFIED = "VERIFIED"
    DEFERRED = "DEFERRED"
    NOT_APPLICABLE = "NOT_APPLICABLE"

PROJECT_ID = "ADVANCED_AAA_REALISTIC_HUMAN_ENEMY_NPC"
SPEC_VERSION = "1.0.0"
BUDGET_USD = 0.0
REQUIREMENT_COUNT = 27

SECTION_INDEX: Dict[str, str] = {
    "01": "Professional role and team competencies",
    "02": "Primary objective and five realism pillars",
    "03": "Existing game preservation",
    "04": "Comprehensive project audit",
    "05": "Project protection and GitHub backup",
    "06": "Unity and Unreal Engine 5 integration",
    "07": "Human visual realism",
    "08": "Mandatory real human Motion Capture",
    "09": "Advanced human locomotion",
    "10": "Foot placement and foot locking",
    "11": "Human body mechanics, weight, mass, balance",
    "12": "Motion Capture animation library",
    "13": "Advanced human reaction system",
    "14": "Human-like artificial intelligence",
    "15": "Environmental interaction",
    "16": "Advanced character physics",
    "17": "Unified Human NPC architecture",
    "18": "Cross-platform optimization",
    "19": "Zero-budget development",
    "20": "Free asset and Motion Capture sources",
    "21": "Asset licensing and documentation",
    "22": "Prohibited solutions",
    "23": "Acceptance criteria",
    "24": "Gameplay testing and performance validation",
    "25": "Actual implementation workflow",
    "26": "Final delivery and deployment",
    "27": "Final non-negotiable instructions",
}

PROJECT_DOCUMENTS = [
    "PROJECT_REQUIREMENTS.md",
    "IMPLEMENTATION_PLAN.md",
    "PROGRESS.md",
    "THIRD_PARTY_LICENSES.md",
]

COMPLETION_POLICY = {
    "require_implementation_evidence": True,
    "require_runtime_integration_evidence": True,
    "require_test_evidence": True,
    "require_regression_validation": True,
    "allow_unverified_completion_claims": False,
    "allow_paid_assets_or_services": False,
    "allow_engine_migration_without_approval": False,
    "allow_full_rebuild": False,
    "allow_unverified_release": False,
    "preserve_existing_game": True,
    "preserve_original_project_and_rollback": True,
    "user_acceptance_required_before_unrelated_workstream": True,
}

MASTER_REQUIREMENTS_TEXT = r"""

ADVANCED AAA REALISTIC HUMAN ENEMY NPC SYSTEM
Unity & Unreal Engine 5 – Advanced Motion Capture, Human Animation,
Artificial Intelligence & Environmental Interaction

MASTER REQUIREMENTS SPECIFICATION
VERSION: 1.0.0
BUDGET: 0 USD
SCOPE: MODIFY THE EXISTING GAME ONLY
LANGUAGE: FULL SOURCE REQUIREMENTS PRESERVED IN ARABIC/ENGLISH
COMPRESSION POLICY: NO REQUIREMENT MAY BE SUMMARIZED, DROPPED, OR WEAKENED.
DEDUPLICATION POLICY: ONLY LITERALLY/SEMANTICALLY REPEATED REQUIREMENTS MAY BE
CROSS-REFERENCED; ALL DISTINCT CONDITIONS, QUALIFIERS, EXAMPLES, AND ACCEPTANCE
CONDITIONS MUST REMAIN PRESENT.

=====================================================================
01. PROFESSIONAL ROLE AND REQUIRED TEAM COMPETENCIES
=====================================================================

Work as a complete professional game-development team with expertise in:

- Senior Unity Game Developer.
- Senior Unreal Engine Developer.
- Character Technical Artist.
- Animation Engineer.
- Motion Capture Specialist.
- Game AI Engineer.
- Character Physics Engineer.
- 3D Character Artist.
- Cross-Platform Performance Engineer.
- Game Quality Assurance Engineer.

The task is a comprehensive and deep development of the enemy and human
character system in the user's existing game. The intended transformation is
from artificial, robotic soldiers into realistic, integrated virtual human
characters at the closest technically achievable level to professional AAA
war games, subject to the zero-dollar asset/service budget and the actual
capabilities of the existing project.

=====================================================================
02. PRIMARY PROJECT OBJECTIVE: FIVE INTEGRATED REALISM PILLARS
=====================================================================

Achieve five connected pillars:

1. Human Visual Realism — realistic human appearance.
2. Human Motion Realism — realistic human movement.
3. Human Reaction System — realistic human reactions.
4. Human-Like Artificial Intelligence — believable human-like AI.
5. Environmental Interaction — realistic interaction with the environment.

These systems must not operate as isolated features. They must form one
unified character system.

The enemy should have:
- A convincing human appearance.
- Human-recorded Motion Capture movement.
- Body weight, mass, inertia, and balance.
- Varied reactions.
- Limited and plausible environmental perception.
- Independent, non-repetitive behaviour.

The current defects to investigate and correct at their root include:
- Soldiers look robotic.
- Movement looks artificial.
- Feet slide across the ground as if walking on a treadmill.
- Body weight and balance are not convincing.
- Reactions lack human variation and plausibility.

Do not hide root causes with superficial visual adjustments. The player's
experience should be that of encountering believable virtual humans rather
than a visibly programmable robot.

=====================================================================
03. MANDATORY EXISTING GAME PRESERVATION
=====================================================================

The user already has a working game and is satisfied with its current design,
environment, maps, systems, and functions. The objective is NOT to create a
new game and NOT to rebuild the current game from scratch.

The current and only immediate problem scope is the quality of human
characters/soldiers, their movement, and their interaction with the player,
environment, and in-game events.

Preserve, without unnecessary alteration:

- The existing game itself.
- Existing maps and environments.
- The existing forest level.
- Existing level design.
- Existing terrain, trees, and buildings.
- Existing player control system.
- Existing weapons.
- Existing shooting system.
- Existing camera system.
- Existing user interfaces.
- Existing visual effects.
- Existing audio and sound systems.
- Existing gameplay systems.
- All functions currently working correctly.
- Existing stable project settings.
- Existing build and publishing method.
- Existing game URL at deployment time, whenever technically possible.

Do not modify any system unrelated to character development unless a technical
dependency makes the change necessary. If such a change is necessary:
- Explain why it is necessary.
- Identify the exact affected systems/files.
- Minimize the change.
- Verify that existing functions are not damaged.

Do not migrate the entire game to another engine.
Do not rebuild the game from scratch without the user's explicit approval.
The required result is the SAME existing game, with realistic human characters
instead of robotic characters.

=====================================================================
04. COMPREHENSIVE PROJECT AUDIT BEFORE IMPLEMENTATION
=====================================================================

Before making changes, inspect the actual project in depth, including:

A. Repository and local project:
- GitHub project files.
- Local laptop project files, when accessible.
- Git history.
- Existing branches, commits, remotes, and tags.
- Uncommitted local changes.
- Existing project structure and architecture.

B. Engine and toolchain:
- Engine actually used by the existing game.
- Installed Unity version(s).
- Installed Unreal Engine 5 version(s).
- Installed tools and available build targets.
- Existing build and deployment pipeline.

C. Character and animation systems:
- Existing character systems.
- Existing soldier models.
- Mesh quality and material quality.
- Skeleton and rig structure.
- Existing animation files.
- Animator Controllers.
- Animation State Machines.
- Animation Blend Trees.
- Root Motion configuration.
- Animation import settings and retargeting configuration.

D. Movement, AI, and physics:
- Existing movement systems.
- NavMeshAgent, if used.
- Character Controller, if used.
- Root Motion ownership and movement synchronization.
- AI architecture and decision systems.
- Perception and memory systems.
- Physics and collision systems.
- Existing ragdoll or physical animation systems.
- Environmental interaction systems.
- NPC spawning, pooling, lifecycle, and management.

E. Performance and platform support:
- CPU consumption.
- GPU consumption.
- Memory usage.
- Animation and physics update cost.
- Android compatibility.
- iOS compatibility.
- Windows compatibility.
- Existing browser build compatibility, if the game runs through WebGL
  or another browser technology.

F. Defect diagnosis:
- Actual causes of foot sliding.
- Actual causes of robotic movement.
- Actual causes of weak reactions.
- Actual causes of visual unreality.
- Actual causes of movement/animation desynchronization.
- Actual causes of physics/animation conflicts.
- Actual causes of performance bottlenecks.

Do not guess at root causes. Identify them from project inspection and tests.

Record baseline character quality and performance before development so that
the final state can be compared against the original state.

=====================================================================
05. MANDATORY PROJECT PROTECTION AND GITHUB BACKUP
=====================================================================

Before implementing any modification:

- Create a backup of the current project.
- Inspect Git status and all uncommitted local changes.
- Do not discard any previous user changes.
- Preserve the stable current state on GitHub, when repository access and
  permissions allow.
- Create an independent development branch for the human character system.
- Do not delete the original version.
- Do not replace stable systems unless technically necessary.
- Do not make changes outside the defined scope.
- Maintain a reliable rollback path to the previous version.
- Record changes in an organized Git history.
- Test all changes before merging them into the primary/stable branch.
- Do not run destructive delete, reset, clean, force-push, or overwrite
  operations without explicit user approval.

Suggested branch name:
feature/advanced-human-npc

If GitHub access is unavailable, state the exact limitation and continue
safely with local backup and branch work where possible. Never claim that a
remote backup or commit was created unless it actually was.

=====================================================================
06. UNITY AND UNREAL ENGINE 5 INTEGRATION STRATEGY
=====================================================================

Inspect the engines installed on the laptop and determine which engine is
actually used by the existing game.

Use the current game's engine as the development foundation. Use the other
engine's capabilities, tools, or compatible assets only where appropriate.
Do not move the game to another engine without explicit approval.

UNITY CANDIDATE TECHNOLOGIES — USE ONLY WHEN COMPATIBLE:

- Unity Humanoid Animation System.
- Unity Animation Rigging.
- Real Human Motion Capture.
- Advanced Blend Trees.
- Motion Matching.
- Root Motion.
- Full Body IK.
- Foot Placement IK.
- Foot Locking.
- Aim IK.
- Look-at IK.
- Animation Layers.
- Avatar Masks.
- Procedural Animation.
- Animation Warping.
- Animation Retargeting.
- Turn-in-Place Animations.
- Active Ragdoll.
- Unity Physics.
- Shader Graph.
- Universal Render Pipeline (URP).
- Unity Profiler.
- Memory Profiler.
- Burst Compiler.
- Job System.

If a listed technology is not available as a ready-made free system, use a
compatible open-source library or develop a custom system that provides the
required functionality.

UNREAL ENGINE 5 CANDIDATE TECHNOLOGIES — USE ONLY WHEN COMPATIBLE:

- MetaHuman.
- Control Rig.
- IK Rig.
- IK Retargeter.
- Motion Matching.
- Pose Search.
- Animation Blueprints.
- Full Body IK.
- Motion Warping.
- Distance Matching.
- Pose Warping.
- Animation Layering.
- Physical Animation.
- Chaos Physics.

When Unreal Engine 5 is the existing engine, use suitable UE5 technologies
directly. When Unity is the existing engine, study relevant concepts and
implement equivalent solutions only where appropriate.

For every external asset, package, library, or technology, verify:
- Technical compatibility.
- License terms.
- Asset export capability.
- Material compatibility.
- Animation compatibility.
- Skeleton compatibility.
- Platform support.
- Runtime performance impact.

Do not assume every package or asset can move between Unity and Unreal.
Do not embed two complete game engines into one game without a compelling
technical necessity and explicit approval.
Do not change the primary engine without explicit user approval.

=====================================================================
07. HUMAN VISUAL REALISM — AAA CHARACTER APPEARANCE
=====================================================================

Rework the visual appearance of soldiers comprehensively.

Required character assets and appearance:
- Realistic high-quality 3D human models.
- No cartoon characters as final assets.
- No primitive geometric characters as final assets.
- Natural anatomical proportions for head, torso, and limbs.
- Realistic human faces.
- Natural skin details.
- Detailed eyes and eyelids.
- Improved nose, mouth, and ears.
- Hair, eyebrows, and facial hair where appropriate.
- Physically Based Rendering (PBR) materials.
- Normal Maps.
- Roughness/Smoothness Maps.
- Ambient Occlusion Maps.
- Realistic human skin materials compatible with the active render pipeline.
- Avoid plastic-looking or synthetic skin.
- Improve skin and clothing response to lighting and shadows.
- Detailed military clothing.
- Visible fabric folds and stitching.
- Improved boots, helmets, backpacks, and equipment.
- Equipment must fit the body coherently.
- Avoid conspicuous clothing/equipment penetration through the body.

CHARACTER VARIATION SYSTEM:

Soldiers must not all be identical copies of one character. Provide variation
in:
- Faces.
- Heights.
- Body masses/weights.
- Body builds.
- Hair and beard details.
- Facial features.
- Clothing details.
- Military equipment.
- Idle/standing poses.
- Walking styles.
- Movement speeds.
- Facial expressions.
- Personal behaviour.

Use a Modular Character System when appropriate to reduce memory use and
reuse compatible assets efficiently.

FACIAL ANIMATION:

Add secondary human animation including:
- Facial Rigging.
- Facial Blend Shapes when available.
- Eye movement.
- Natural blinking.
- Eyelid movement.
- Head and neck movement.
- Tension, surprise, and fatigue expressions.
- Breathing.
- Small facial changes according to the character's state.

A character should appear alive even when its primary body locomotion is idle.

=====================================================================
08. MANDATORY REAL HUMAN MOTION CAPTURE
=====================================================================

Real human-recorded Motion Capture, or reliable human movement data, is a
mandatory foundation of the animation system.

Do not generate every human movement procedurally or by code. Procedural
Animation and IK may refine, adapt, and correct real human animation, but
must not replace real human movement data with crude procedural limb motion.

Search for free and appropriately licensed Motion Capture libraries. Prioritize
human movement suitable for military/game characters. Verify that selected
animations are actually based on recorded human motion; do not assume every
ready-made animation is Motion Capture.

APPROVED CANDIDATE SOURCES:

Motion Capture and human animation:
- Adobe Mixamo: https://www.mixamo.com/
- Rokoko Free Motion Capture: https://www.rokoko.com/
- Rokoko free walk/run cycle animations:
  https://www.rokoko.com/resources/rokoko-mocap-16-free-walk-and-run-cycle-animations
- CMU Motion Capture Database: https://mocap.cs.cmu.edu/
- Unity Asset Store: https://assetstore.unity.com/
- Human Basic Motions FREE:
  https://assetstore.unity.com/packages/3d/animations/human-basic-motions-free-154271
- ActorCore: https://actorcore.reallusion.com/
- DeepMotion: https://www.deepmotion.com/

DeepMotion may only be used if a suitable free option exists and its terms
permit the intended commercial use without a subscription or later payment.

IMPORTATION AND INTEGRATION REQUIREMENTS:

- Obtain actual animation files in FBX or another compatible format.
- Download the files.
- Import the files into the existing project.
- Configure a Humanoid Avatar in Unity when Unity is used.
- Validate Bone Mapping.
- Perform Animation Retargeting.
- Correct limb-proportion differences.
- Correct bone-axis and orientation differences.
- Configure Root Transform.
- Clean and correct animation using Blender or available tools when needed.
- Configure animation loops.
- Fix transitions between animations.
- Integrate clips into Animator Controller or Animation Blueprint according
  to the actual engine.
- Connect animations to locomotion.
- Connect animations to AI state and intent.
- Test animations on the actual human models used in the game.

Downloading or adding Motion Capture files is not completion. The files must
be referenced, selected, and played by the actual in-game character system.

=====================================================================
09. ADVANCED HUMAN LOCOMOTION SYSTEM
=====================================================================

Rebuild the soldier locomotion system so characters move like humans.

Use suitable combinations of:
- Humanoid Animation System.
- Motion Capture Animations.
- Motion Matching or Advanced Blend Trees.
- Root Motion.
- Full Body IK.
- Foot Placement IK.
- Foot Locking.
- Animation Rigging.
- Animation Layers.
- Avatar Masks.
- Animation Warping.
- Procedural Animation.
- Aim IK.
- Look-at IK.
- Turn-in-Place Animations.
- Pose Blending.
- Distance Matching when appropriate.
- Active Ragdoll when necessary and stable.

Do not merely move a Transform or NavMeshAgent while playing an unrelated
animation. Actual character movement and animation must be synchronized.

Define a clear movement-authority architecture so animation does not conflict
with NavMeshAgent, Character Controller, or physics.

Required behaviour:
- Natural movement initiation.
- Natural stopping.
- Gradual acceleration and deceleration.
- Smooth walk/run transitions.
- Natural body rotation.
- Natural head, shoulder, and pelvis movement.
- Appropriate step length.
- No sudden rotation around the character's axis.
- No mechanical movement.
- No abrupt pose popping.
- No animation continuing after the character stops.
- No character movement before the corresponding movement animation begins.

=====================================================================
10. ADVANCED FOOT PLACEMENT AND FOOT LOCKING
=====================================================================

Foot sliding is a highest-priority defect and must be corrected at its root.

Implement an integrated system including:
- Foot IK.
- Foot Locking during ground contact.
- Foot Contact Detection.
- Ground Detection.
- Ground Normal Alignment.
- Pelvis Height Adjustment.
- Knee Alignment.
- Step Synchronization.
- Terrain Adaptation.

The system must:
- Detect ground height and surface orientation.
- Adjust foot orientation to the slope.
- Lock the foot during its stance/contact phase.
- Adjust pelvis height according to both feet.
- Align knee bending naturally.
- Prevent feet penetrating the ground.
- Prevent feet floating unnaturally above the ground.
- Prevent stance-foot sliding.
- Synchronize step timing with actual character velocity.
- Handle different foot heights on rocks.
- Improve movement on slopes.
- Improve stair ascent and descent.
- Improve movement on uneven terrain.
- Handle transitions between different surfaces.
- Preserve balance when changing direction.
- Release a locked foot naturally when the next step begins.

Do not treat foot sliding by changing movement speed alone. Correct the
relationship among animation, actual character displacement, and foot-contact
timing. The soldier must not look as if walking on a treadmill or sliding.

=====================================================================
11. HUMAN BODY MECHANICS: WEIGHT, MASS, AND BALANCE
=====================================================================

The soldier must convincingly appear to have a real body with weight, mass,
inertia, and a centre of gravity.

Implement:
- Weight transfer between feet.
- Natural knee flexion.
- Coordinated pelvis and shoulder rotation.
- Body lean while running and turning.
- Inertia simulation.
- Gradual acceleration and deceleration.
- Natural steps during stopping.
- Natural steps during direction changes.
- Turn-in-Place animations.
- Plausible centre-of-mass behaviour.
- Appropriate influence of clothing and equipment weight.
- Pelvis and foot adaptation to terrain.
- Balance recovery after stumbling.
- Natural weight distribution while idle.
- No sudden mechanical rotation.
- No exaggerated or physically implausible movement.

The soldier must not look like a weightless object being moved by code.

=====================================================================
12. ADVANCED MOTION CAPTURE ANIMATION LIBRARY
=====================================================================

Build a broad and varied library of human animations suitable for the game.

A. Basic locomotion:
- Slow walking.
- Normal walking.
- Fast walking.
- Multiple running speeds.
- Gradual acceleration.
- Gradual deceleration.
- Natural start.
- Natural stop.
- Sudden stop with plausible human movement.
- Direction changes.
- Turning while idle.
- Turning while moving.
- Sideways movement.
- Backward movement.
- Walk/run transitions.
- Short and long steps appropriate to context.

B. Body postures:
- Natural standing.
- Leaning.
- Kneeling.
- Crawling.
- Sitting when contextually appropriate.
- Rising from different postures.
- Natural idle posture adjustment.
- Weight transfer between feet.
- Natural transitions between all supported postures.

C. Environmental locomotion:
- Stair ascent and descent.
- Slope movement.
- Obstacle traversal where appropriate.
- Rock interaction.
- Uneven-terrain movement.
- Stumbling.
- Balance recovery.
- Body posture adaptation to the ground.

D. Secondary human movement:
- Breathing.
- Blinking.
- Looking around.
- Head and eye movement.
- Hand-position adjustment.
- Shoulder adjustment.
- Natural idle movement.
- Fatigue movement.
- Varied bodily reactions.

E. Integration with the game's existing combat systems:
- Natural weapon carrying.
- Transitions between weapon-carry poses.
- Coordination of hands, arms, and shoulders.
- Aiming animation.
- Firing animation.
- Reloading animation.
- Body reactions related to existing game events.
- Natural transitions between locomotion and combat animation.
- Compatibility with existing weapons.

Do not change the existing weapon system except where technically required
to connect the new animation system.

ANIMATION VARIATION SYSTEM:

Prevent every soldier from automatically playing the same animation.
Use:
- Animation Variations.
- Animation Blending.
- Different movement start timings.
- Different idle poses.
- Appropriate movement-style differences.
- Appropriate response-speed differences.
- Facial-expression variation.
- Contextual animation selection based on character state.

Variation must not cause foot sliding or break movement synchronization.

=====================================================================
13. ADVANCED HUMAN REACTION SYSTEM
=====================================================================

Develop an integrated human reaction system.

Reactions must depend on:
- Current character state.
- Current body posture.
- Event direction.
- Event type.
- Virtual fatigue.
- Stress level.
- Character properties/profile.
- Current movement.
- Environmental context.

Required reaction categories:
- Surprise.
- Confusion.
- Hesitation.
- Virtual fear.
- Stress.
- Turning toward sounds.
- Reaction to sudden in-game events.
- Reaction to existing explosions and effects.
- Bodily responses linked to the existing damage system.
- Stumbling.
- Balance loss.
- Balance recovery.
- Fatigue movement.
- Appropriate facial-expression changes.
- Head, shoulder, torso, and limb reactions.

Use Reaction Animation Variations to prevent every character repeating the
same reaction. Reaction timing must not be mechanically identical, but all
responses must remain plausible and compatible with gameplay.

Maintain natural transitions among locomotion, reaction animation, and physics.
Avoid exaggerated or non-human motion.

=====================================================================
14. HUMAN-LIKE ARTIFICIAL INTELLIGENCE
=====================================================================

Improve the existing AI system. Do not replace stable gameplay behaviour
without a demonstrated technical need.

Choose the most appropriate architecture from:
- Behavior Trees.
- Hierarchical State Machines.
- Utility AI.
- Perception System.
- Memory System.
- Character Personality Profiles.
- Context-Based Animation Selection.

Do not add every architecture pattern without need. Select and justify the
architecture that fits the actual project.

VIRTUAL HUMAN PERCEPTION:

Each character must have:
- Limited field of view.
- Line-of-sight-dependent visual perception.
- Virtual hearing connected to in-game sound events.
- Limited event memory.
- Attention variation.
- Reaction-speed variation.
- Perception affected by environment and occlusion.

Do not give the enemy magical knowledge of the player's location.
The enemy must not see through walls, rocks, or blocking obstacles.

BEHAVIOUR VARIATION:

Vary virtual character properties:
- Attention.
- Response speed.
- Confidence.
- Hesitation.
- Stress.
- Fatigue.
- Personality.
- In-game experience.
- Reaction style.

Decisions must change according to game context while avoiding mechanical
repetition. Permit carefully controlled virtual human errors that support
believable behaviour and game balance, without making the enemy random or
illogical.

AI AND ANIMATION INTEGRATION:

- Connect character state to appropriate animation.
- Select movement based on speed, direction, and posture.
- Handle transitions between AI states.
- Synchronize decisions with body movement.
- Prevent abrupt transitions.
- Prevent movement without an appropriate animation.
- Prevent walking animation from continuing after stopping.
- Add varied idle and look-around movements.
- Preserve movement continuity when state changes.
- Prevent mechanical repetition.

AI, movement, reactions, physics, and environmental interaction must operate
as one integrated system.

=====================================================================
15. ADVANCED ENVIRONMENTAL INTERACTION
=====================================================================

The environment must not remain merely a visual background over which the
character moves without interaction.

Improve interaction with the existing environment, including:
- Terrain detection.
- Obstacle detection.
- Slope adaptation.
- Rock adaptation.
- Stair adaptation.
- Wall interaction.
- Interaction with existing doors.
- Interaction with existing environmental objects.
- Body-posture adjustment according to available space.
- Head and gaze direction toward surrounding events.
- Sound response.
- Response to existing game effects.
- Prevention of wall/object penetration.
- Prevention of characters passing through one another.
- Natural spacing between characters.
- Improved movement in narrow spaces.
- Natural interaction between soldiers.
- Hand/body IK positioning when interacting with objects, where needed.

Do not redesign or alter existing maps/environment to implement this system
unless technically necessary. If necessary, make the smallest possible change.

=====================================================================
16. ADVANCED CHARACTER PHYSICS
=====================================================================

Use suitable physics systems, including:
- Ragdoll Physics.
- Active Ragdoll.
- Physical Animation.
- Secondary Motion.
- Joint Constraints.
- Character Collision System.

Requirements:
- Smooth animation-to-physics transition.
- Simulation of body weight.
- Simulation of clothing and equipment secondary movement.
- Natural secondary movement for belts.
- Natural secondary movement for backpacks and equipment.
- Anatomically plausible joint movement limits.
- Improved body-part collision.
- Prevention of body penetration through ground and walls.
- Prevention of physics jitter.
- Prevention of implausible object launching.
- Prevention of limb deformation.
- Prevention of exaggerated movement.
- Character stability during environmental interaction.
- Scalable physics quality according to distance and device capability.

Do not use physics in a way that removes animation control or creates
unacceptable performance loss.

=====================================================================
17. UNIFIED HUMAN NPC ARCHITECTURE
=====================================================================

Unify the following systems:
- Character Visual System.
- Character Identity System.
- Motion Capture System.
- Locomotion System.
- Foot Placement System.
- Body Mechanics System.
- Facial Animation System.
- Reaction System.
- AI Perception System.
- AI Decision System.
- Environmental Interaction System.
- Character Physics System.
- Performance Management System.

The systems must not be unrelated add-ons.

Create a maintainable, extensible, reusable architecture.
Define:
- Responsibility of each subsystem.
- Data exchanged between subsystems.
- Update order.
- Ownership of character movement.
- Ownership of bones and animation controls.
- Priority of animation, reactions, and physics.
- Safe transitions between system states.
- Prevention of conflicting control over the same bones or transforms.

Begin with ONE soldier inside the existing forest level. Bring that soldier
to the highest achievable quality across all five realism pillars. The first
soldier must be an actual part of the game, not a separate showcase model.
Only after the first soldier is tested and accepted should the system be
generalized to the remaining soldiers, with character variation.

=====================================================================
18. CROSS-PLATFORM OPTIMIZATION
=====================================================================

Target platforms:
- Android.
- iOS.
- Windows.

If the current game runs in a browser, preserve the current access method as
far as technically possible and inspect compatibility with WebGL or the
current publishing technology.

For Unity, prioritize URP only if appropriate and only after assessing the
risk of changing a stable render pipeline. Do not migrate a stable pipeline
without impact analysis and approval.

Candidate optimization methods:
- Character LOD.
- Optimized Skinned Meshes.
- Animation Culling.
- Adaptive IK Quality.
- Distance-Based Animation Updates.
- Platform-Specific Texture Compression.
- Optimized Bone Counts.
- Texture Streaming.
- GPU Skinning when suitable.
- Object Pooling.
- Occlusion Culling.
- Frustum Culling.
- Adaptive Physics Quality.
- Shared Materials.
- Texture Atlases when suitable.
- Unity Profiler or equivalent engine profiler.
- Memory Profiler.
- Burst Compiler and Job System when necessary.

ADAPTIVE QUALITY LEVELS:

Provide:
- Low.
- Medium.
- High.
- Ultra.

Maintain core human movement realism at all quality levels.

The following may be reduced:
- Texture resolution.
- Polygon detail.
- Secondary clothing detail.
- Shadow quality.
- Facial detail at distant ranges.
- Animation update frequency for distant characters.
- Secondary physics effects.
- Some IK quality for distant characters.

The following must remain coherent:
- Natural human locomotion.
- Step synchronization.
- Foot locking/contact.
- Human balance.
- Core transitions.
- Reactions.
- Believable behaviour.

Nearby soldiers must not become robotic on mobile merely to improve
performance.

Measure performance before and after development using actual tools.
Define suitable targets based on actual devices. Never claim a frame rate or
performance target has been achieved without measurement.

=====================================================================
19. MANDATORY ZERO-BUDGET DEVELOPMENT
=====================================================================

Budget for assets, packages, subscriptions, and external services:

0 USD

Purchases are prohibited for:
- Character models.
- Animation packages.
- Motion Capture libraries.
- Materials and textures.
- Additional tools.
- Subscriptions.
- External services.
- AI packages.
- Physics packages.

Use only:
- Free capabilities included in appropriately licensed engines.
- Free and properly licensed assets.
- Free Motion Capture.
- Open-source libraries.
- Free tools.
- Custom software systems.
- Sources that permit the intended use in commercial games.

Do not use:
- Pirated or stolen assets.
- Assets that prohibit commercial use.
- Temporary trial services that require payment later to keep the game working.
- Assets with unclear or incompatible licensing.

If an asset requires login, manual approval, or user permission:
- Provide its exact source URL.
- State the exact user action required.
- Continue other work that does not require the user's intervention.

If a requirement cannot be met without cost, explain the limitation and
search for the best free alternative. Do not purchase anything.

Do not substitute primitive models for the requested quality merely because
the budget is zero.

=====================================================================
20. MANDATORY FREE ASSET AND MOTION CAPTURE SOURCES
=====================================================================

MOTION CAPTURE AND ANIMATION SOURCES:

Adobe Mixamo:
https://www.mixamo.com/

Rokoko Free Motion Capture:
https://www.rokoko.com/

Rokoko free walk/run cycle animation pack:
https://www.rokoko.com/resources/rokoko-mocap-16-free-walk-and-run-cycle-animations

CMU Motion Capture Database:
https://mocap.cs.cmu.edu/

Unity Asset Store:
https://assetstore.unity.com/

Human Basic Motions FREE:
https://assetstore.unity.com/packages/3d/animations/human-basic-motions-free-154271

ActorCore:
https://actorcore.reallusion.com/

DeepMotion:
https://www.deepmotion.com/

Use only free options whose licenses permit the intended use.

HUMAN AND SOLDIER MODELS:

Fab:
https://www.fab.com/

Sketchfab:
https://sketchfab.com/

Search for realistic rigged human soldier models with compatible skeletons.

Candidate assets to inspect (not automatically approved):
- American Soldier Rigged:
  https://sketchfab.com/3d-models/american-soldier-rigged-5b1967e7f83547be8a1c3ae656ab1ad4
- Soldier – Doctortex:
  https://sketchfab.com/3d-models/soldier-2efdbacef9ca4d45846e16bebba05e03
- Military Character Kit:
  https://sketchfab.com/3d-models/military-character-kit-11-cc0-bf37b98b99534ed2b5eb4507f0564e1d

These are candidates only. Check availability, quality, rig compatibility, and
license before use.

CHARACTER CREATION AND EDITING:

MakeHuman:
https://www.makehumancommunity.org/

Blender:
https://www.blender.org/

Use these free tools where suitable for model editing, faces, bodies, clothing,
rigging, materials, and animation cleanup.

FREE MATERIALS:

Poly Haven:
https://polyhaven.com/

OPEN-SOURCE SYSTEMS:

GitHub:
https://github.com/

Search for free/open-source compatible systems for:
- Motion Matching.
- Foot IK.
- Foot Locking.
- Animation Warping.
- Procedural Animation.
- Character Physics.
- Active Ragdoll.
- Facial Animation.
- AI Systems.
- Character Optimization.

Verify license, quality, engine version compatibility, and platform support
before integration.

Do not stop at the first free asset. Compare available options and select
the best compatible quality/performance/licensing combination.

A source URL or package name is not evidence of integration. Download,
import, configure, reference, and use the selected asset in the game.

=====================================================================
21. ASSET LICENSING AND DOCUMENTATION
=====================================================================

Create this project file:

THIRD_PARTY_LICENSES.md

For every third-party asset or library, record:
- Asset or library name.
- Asset author/rightsholder.
- Source URL.
- Asset version, if available.
- License type and identifier.
- Permission for commercial use.
- Permission for modification.
- Compatibility with the existing engine.
- Attribution requirements.
- Redistribution restrictions.
- Exact project location/use.

Do not integrate assets with unclear license terms until verified.

Check that storing assets in GitHub does not violate the original asset
redistribution terms. Use assets only within their license conditions.

=====================================================================
22. MANDATORY PROHIBITED SOLUTIONS
=====================================================================

The following are prohibited as final solutions:

- Primitive geometric models as final soldiers.
- Cartoon characters as final soldiers.
- Temporary placeholder characters presented as final assets.
- Generating every human animation with code without Motion Capture.
- Character movement without synchronized foot steps.
- One identical animation for every soldier.
- Hiding foot sliding merely by changing movement speed.
- Adding packages that are never actually used.
- Cosmetic improvements that do not address root causes.
- Claiming Motion Capture use without actual integrated motion files.
- Claiming realism without in-game testing.
- Treating successful code execution as proof of realism.
- Treating a successful Build as proof of project completion.
- Creating a separate demo project and delivering it instead of the
  original game.
- Replacing the current game with a new game.
- Changing maps or environment without necessity.
- Deleting stable systems.
- Purchasing assets, packages, or subscriptions.
- Using pirated assets.
- Using assets contrary to their licenses.
- Claiming tests that were not performed.
- Publishing an unstable build as final.

=====================================================================
23. MANDATORY ACCEPTANCE CRITERIA
=====================================================================

The task is not complete merely because packages were added, code was written,
or a Build succeeded.

All criteria must be tested in the actual existing forest level.

VISUAL REALISM:
- Soldiers appear realistic and professionally made.
- Natural anatomical proportions.
- Convincing faces, skin, and clothing.
- Clear variation between characters.
- No cartoon or plastic appearance.

MOTION REALISM:
- Actual Motion Capture animations are integrated.
- No noticeable foot sliding in stance.
- No robotic movement.
- No unnatural floating above ground.
- No feet penetrating terrain.
- No abrupt animation transitions.
- Convincing body weight and balance.
- Natural movement over slopes and terrain.
- Natural turning and rotation.
- Coordinated head, shoulders, pelvis, and limbs.
- Movement variation without loss of synchronization.

REACTION REALISM:
- Varied reactions suitable for in-game events.
- Natural transitions between animation states.
- No mechanically identical reaction for all characters.
- Convincing bodily response.
- Stable physics.

AI REALISM:
- Believable, non-mechanical behaviour.
- Limited and plausible environmental perception.
- No unjustified knowledge of player position.
- Different response speeds and behaviours.
- AI decisions synchronized with body animation.

ENVIRONMENTAL REALISM:
- Natural terrain adaptation.
- Natural movement over rocks and slopes.
- Appropriate obstacle interaction.
- No conspicuous wall/object penetration.
- Natural interaction between characters.
- Convincing response to existing game events and physics.

GAME PRESERVATION AND PERFORMANCE:
- Original maps and environments preserved.
- Original control system preserved.
- Original weapons preserved.
- Original camera and UI preserved.
- Existing stable functions are not damaged.
- Performance remains stable on tested target platforms.
- No crashes or errors that prevent gameplay.

A requirement may only be marked complete after evidence confirms its actual
implementation and testing.

=====================================================================
24. ACTUAL GAMEPLAY TESTING AND PERFORMANCE VALIDATION
=====================================================================

Test the soldiers in the existing forest level under all applicable contexts:

- Near viewing distance.
- Medium viewing distance.
- Far viewing distance.
- Different camera angles.
- Idle/standing.
- Walking.
- Running.
- Turning.
- Stopping.
- Posture changes.
- Terrain interaction.
- Rock and slope interaction.
- Existing game events.
- Multiple soldiers present simultaneously.

Test specifically:
- Foot sliding.
- Object penetration.
- Animation synchronization.
- Animation transitions.
- Physics stability.
- Memory consumption.
- CPU consumption.
- GPU consumption.
- Frame rate and frame time.
- Character loading time.
- Effect of NPC count on performance.
- Compatibility with previous working functions.

Use Unity Profiler or the appropriate profiler for the actual engine.

Compare before/after measurements. Record the actual results.

If Android, iOS, or Windows hardware cannot be physically tested, explicitly
identify the untested platform and prepare a precise test checklist for the
user. Do not claim that a platform was tested when it was not.

=====================================================================
25. MANDATORY ACTUAL IMPLEMENTATION WORKFLOW
=====================================================================

Execute in this order:

01. Inspect the existing project files, local project, and GitHub.
02. Inspect installed engines and versions on the laptop.
03. Identify the engine actually used by the existing game.
04. Create a backup and protect the stable project state.
05. Create an isolated development branch.
06. Diagnose actual causes of robotic movement and visual defects.
07. Record baseline character quality and performance.
08. Search for the best free human models.
09. Search for the best free Motion Capture libraries.
10. Verify licenses and technical compatibility.
11. Download and import selected assets.
12. Configure skeletons, rigs, and animation retargeting.
13. Develop ONE soldier inside the existing game.
14. Improve human appearance and materials.
15. Rebuild the locomotion system.
16. Correct foot sliding.
17. Develop body weight and balance.
18. Develop the reaction system.
19. Develop human-like AI.
20. Develop environmental interaction.
21. Develop character physics.
22. Integrate all systems into one architecture.
23. Test the first soldier in the existing forest level.
24. Fix defects discovered during testing.
25. Generalize the system to the remaining soldiers.
26. Add character, animation, and behaviour variation.
27. Optimize for mobile and desktop platforms.
28. Run regression tests for existing functionality.
29. Compare results before and after development.
30. Fix final defects.
31. Prepare a playable test build.
32. Save changes and document them on GitHub.
33. Prepare deployment using the existing deployment method.

Do not stop at planning, suggestions, or sample code. Implement changes in the
actual project when project files and permissions are available.

If a technical problem occurs, investigate an appropriate solution and
continue with other safe tasks that do not depend on the blocked task.

Do not request user intervention unless access, login, permission, or a
manual action is genuinely required.

Do not stop at the first technical problem if independent work can safely
continue.

Test each phase and resolve its defects before advancing to the next phase.

=====================================================================
26. FINAL DELIVERY AND DEPLOYMENT
=====================================================================

After implementation and testing:

- Verify game stability.
- Verify that existing functions were not damaged.
- Verify that required systems are integrated.
- Verify that selected assets and animations are actually used.
- Verify asset licenses.
- Save validated changes to GitHub when access permits.
- Preserve the original version and rollback capability.
- Prepare an updated playable build.
- Deploy to the existing game URL if the current deployment method supports
  the updated build and the build has passed required validation.
- If the existing URL cannot be preserved due to a technical incompatibility
  in build/deployment technology, explain the reason BEFORE changing it.
- Provide the updated build/link for user testing.

Never replace a stable release with an untested build.

MANDATORY FINAL REPORT:

The final report must identify:
- Problems discovered.
- Actual causes of previous robotic movement.
- Systems developed.
- Main files modified.
- Human models used.
- Motion Capture libraries used.
- Asset and package sources.
- Asset licenses.
- Custom software systems.
- Unity technologies used.
- Unreal Engine 5 technologies used, if any.
- How foot sliding was addressed.
- How body weight and balance were simulated.
- How AI was integrated with movement.
- How reactions were developed.
- How environmental interaction was developed.
- Actual test results.
- Performance profiling results.
- Before/after comparison.
- Platforms physically tested.
- Platforms not tested.
- Remaining problems and limitations.
- Requirements not fully achieved and why.
- Updated game URL/build.
- Tests the user must perform on their own devices.

=====================================================================
27. FINAL NON-NEGOTIABLE EXECUTION INSTRUCTIONS
=====================================================================

The highest priority is the enemy and human character system in the existing
game.

Do not:
- Move on to developing the fourteen episodes.
- Expand the maps.
- Redesign the environment.
- Change weapons, UI, controls, or stable functions without technical need.
- Purchase anything.
- Create a new game.
- Replace the original game with a showcase project.

Use the maximum technically appropriate capabilities available in Unity,
Unreal Engine 5, free tools, and open-source systems, subject to compatibility
and licensing.

The primary success measure is the realism the player actually observes
while encountering enemies during gameplay.

The requested result is not merely:
- A soldier with attractive graphics.
- A soldier with a good animation clip.
- A Bot with a sophisticated AI.

The requested result is a complete virtual human character combining:
1. Human visual realism.
2. Human motion realism.
3. Human reaction realism.
4. Human-like AI.
5. Environmental interaction realism.

The soldier must have convincing weight, mass, and balance; move using real
human movement data; respond to the player, environment, and game events
naturally; and differ from other soldiers in appearance, movement, and
behaviour.

The goal is the best achievable AAA-like human realism under a zero-dollar
asset/package/subscription/external-service budget.

Actual quality and realism take priority over quickly declaring completion.

Do not declare the project complete merely because code compiles, the game
runs, or a Build succeeds.

Do not start the fourteen-episode workstream until the user has tested the
new enemy system and approved the quality of character appearance, movement,
reactions, AI, and environmental interaction in actual gameplay.

The final result must remain the SAME existing game, with the SAME maps,
environment, weapons, and functions, but with realistic human characters
instead of robotic characters.

Create and maintain these files inside the actual project:
- PROJECT_REQUIREMENTS.md
- IMPLEMENTATION_PLAN.md
- PROGRESS.md

Also create and maintain:
- THIRD_PARTY_LICENSES.md

PROJECT_REQUIREMENTS.md must preserve all requirements in this master
specification. IMPLEMENTATION_PLAN.md must divide the work into executable
phases. PROGRESS.md must record completed, pending, blocked, and verified
requirements.

Review the master requirements continuously during implementation. Do not
drop a requirement because the task is long or conversation context changes.

If the session stops or usage limits are reached, all progress details must
remain saved so implementation can resume from the exact last point without
repeating completed work.

Test each phase and fix its errors before moving to the next phase.
A requirement must not be marked complete without actual implementation
evidence and test evidence.

BEGIN by inspecting the actual project and installed engines, then proceed
with direct implementation according to this specification.

=====================================================================
END OF MASTER REQUIREMENTS
=====================================================================


"""

if __name__ == "__main__":
    print("Project:", PROJECT_ID)
    print("Specification:", SPEC_VERSION)
    print("Budget USD:", BUDGET_USD)
    print("Requirement sections:", REQUIREMENT_COUNT)
    print("Indexed sections:", len(SECTION_INDEX))
    print("Full master requirements are stored in MASTER_REQUIREMENTS_TEXT.")
    print("This artifact is a specification, not a project-modifying tool.")

````

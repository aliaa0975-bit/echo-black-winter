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

## متطلبات المالك بتاريخ 26 ديسمبر 2026

Advanced AAA Realistic Human Enemy NPC System

Unity & Unreal Engine 5 – Advanced Motion Capture, Human Animation, Artificial Intelligence & Environmental Interaction

أريد منك العمل بصفتك فريق تطوير ألعاب احترافي متكامل يمتلك خبرة في المجالات التالية:

* Senior Unity Game Developer.

* Senior Unreal Engine Developer.

* Character Technical Artist.

* Animation Engineer.

* Motion Capture Specialist.

* Game AI Engineer.

* Character Physics Engineer.

* 3D Character Artist.

* Cross-Platform Performance Engineer.

* Game Quality Assurance Engineer.

المطلوب هو إجراء تطوير شامل وعميق لنظام العدو والشخصيات البشرية داخل لعبتي الحالية، وتحويل الجنود من شخصيات اصطناعية وروبوتية إلى شخصيات بشرية افتراضية واقعية ومتكاملة، بمستوى قريب قدر الإمكان من ألعاب الحرب الاحترافية AAA.

⸻

1. الهدف الأساسي للمشروع

يجب تحقيق خمسة محاور أساسية مترابطة:

1. Human Visual Realism — واقعية شكل الإنسان.

2. Human Motion Realism — واقعية حركة الإنسان.

3. Human Reaction System — واقعية ردود أفعال الإنسان.

4. Human-Like Artificial Intelligence — واقعية الذكاء الاصطناعي.

5. Environmental Interaction — واقعية التفاعل مع المحيط.

يجب ألا تعمل هذه الأنظمة بصورة منفصلة، بل يجب دمجها داخل نظام موحد ومتكامل للشخصيات البشرية.

أريد عدواً يمتلك مظهراً بشرياً حقيقياً، وحركات Motion Capture مسجلة من البشر، ووزناً وكتلة وتوازناً، وردود أفعال متنوعة، وإدراكاً محدوداً وواقعياً للمحيط، وسلوكاً مستقلاً وغير متكرر.

المشكلة الحالية أن الجنود يبدون مثل الروبوتات، وحركاتهم اصطناعية، وأقدامهم تنزلق على الأرض وكأنهم يمشون فوق جهاز مشي، ولا يظهر وزن الجسم أو التوازن أو التفاعل البشري الطبيعي.

أريد معالجة هذه المشاكل من جذورها، وليس إخفاءها بتحسينات سطحية.

لا أريد أن يشعر اللاعب بأنه يواجه برنامجاً ذكياً أو روبوتاً متحركاً، بل أريد أن يشعر بأنه يواجه إنساناً حقيقياً داخل عالم حرب واقعي.

⸻

2. Mandatory Existing Game Preservation

الحفاظ الإلزامي على اللعبة الأصلية

لدي لعبة موجودة وجاهزة بالفعل، وأنا راضٍ عن تصميمها وبيئتها وخرائطها وأنظمتها ووظائفها الحالية.

لا أريد إنشاء لعبة جديدة، ولا أريد إعادة تصميم اللعبة من الصفر.

المشكلة الأساسية والوحيدة التي أريد معالجتها حالياً هي جودة الشخصيات البشرية والجنود وحركاتهم وتفاعلهم مع اللاعب والبيئة والأحداث داخل اللعبة.

يجب الحفاظ الكامل على:

* اللعبة الحالية نفسها.

* الخرائط والبيئات الحالية.

* مرحلة الغابة الحالية.

* تصميم المراحل.

* التضاريس والأشجار والمباني.

* نظام التحكم.

* الأسلحة الحالية.

* نظام إطلاق النار.

* نظام الكاميرا.

* واجهات المستخدم.

* المؤثرات الحالية.

* الأصوات الحالية.

* أنظمة اللعب الحالية.

* إعدادات اللعبة المستقرة.

* جميع الوظائف الحالية التي تعمل بصورة صحيحة.

* رابط اللعبة الحالي عند النشر، متى كان ذلك ممكناً تقنياً.

لا تغير أي نظام غير مرتبط بتطوير الشخصيات إلا إذا كان ذلك ضرورياً تقنياً لتحقيق التكامل، مع توضيح السبب والتأكد من عدم تضرر الوظائف الحالية.

لا تنقل اللعبة بالكامل إلى محرك آخر، ولا تعِد بناءها من الصفر دون موافقتي الصريحة.

أريد نفس لعبتي الحالية، ولكن بشخصيات بشرية واقعية بدلاً من الشخصيات الروبوتية.

⸻

3. Comprehensive Project Audit

الفحص الشامل قبل التنفيذ

قبل البدء بأي تعديلات، افحص المشروع الحالي بالكامل، بما يشمل:

* ملفات المشروع الموجودة على GitHub.

* ملفات المشروع المحلية على اللابتوب.

* سجل Git والتعديلات السابقة.

* المحرك المستخدم فعلياً في اللعبة الحالية.

* إصدار Unity أو Unreal Engine المستخدم.

* بنية المشروع والمعمارية البرمجية.

* أنظمة الشخصيات الحالية.

* موديلات الجنود الحالية.

* جودة المجسمات والخامات.

* الهيكل العظمي للشخصيات Skeleton وRig.

* ملفات الأنيميشن الحالية.

* Animator Controllers.

* Animation State Machines.

* Animation Blend Trees.

* أنظمة الحركة والتنقل.

* NavMeshAgent.

* Character Controller.

* Root Motion.

* أنظمة الذكاء الاصطناعي.

* أنظمة الفيزياء والتصادم.

* أنظمة التفاعل مع البيئة.

* أنظمة توليد الجنود وإدارتهم.

* أسباب انزلاق الأقدام.

* أسباب الحركة الروبوتية.

* أسباب ضعف ردود الأفعال.

* أسباب ضعف الواقعية البصرية.

* استهلاك المعالج والذاكرة ومعالج الرسومات.

* توافق المشروع مع Android وiOS وWindows.

* آلية البناء والنشر الحالية.

* توافق نسخة المتصفح إن كانت اللعبة تعمل عبر WebGL أو تقنية أخرى.

حدد الأسباب الفعلية للمشاكل، ولا تعتمد على التخمين.

سجل حالة الأداء وجودة الشخصيات قبل التطوير لاستخدامها في المقارنة بعد التنفيذ.

⸻

4. Mandatory Project Protection & GitHub Backup

حماية المشروع قبل التعديل

قبل تنفيذ أي تغييرات:

* احفظ نسخة احتياطية من المشروع الحالي.

* تحقق من حالة Git والتعديلات المحلية غير المحفوظة.

* لا تتخلص من أي تعديلات سابقة تخصني.

* احفظ الحالة المستقرة الحالية على GitHub.

* أنشئ فرع تطوير مستقل لنظام الشخصيات البشرية.

* لا تحذف النسخة الأصلية.

* لا تستبدل الأنظمة المستقرة دون ضرورة تقنية.

* لا تنفذ تغييرات غير مرتبطة بنطاق العمل.

* حافظ على إمكانية الرجوع إلى النسخة السابقة.

* سجل التعديلات بصورة منظمة داخل Git.

* اختبر جميع التعديلات قبل دمجها بالنسخة الأساسية.

* لا تستخدم أوامر حذف أو إعادة ضبط مدمرة للملفات دون موافقتي.

⸻

5. Unity & Unreal Engine 5 Integration Strategy

استغلال المحركات والأدوات المتوفرة على اللابتوب

يتوفر لدي:

* Unity Engine.

* Unreal Engine 5.

افحص المحركات المثبتة على اللابتوب وإصداراتها، وحدد المحرك المستخدم فعلياً في لعبتي الحالية.

استخدم المحرك الحالي كأساس للتطوير، واستفد من إمكانيات المحرك الآخر والأدوات والأصول المتوافقة عند توفر حلول مرخصة ومناسبة.

تقنيات Unity

استفد من التقنيات التالية بحسب توافقها مع المشروع:

* Unity Humanoid Animation System.

* Unity Animation Rigging.

* Real Human Motion Capture.

* Advanced Blend Trees.

* Motion Matching.

* Root Motion.

* Full Body IK.

* Foot Placement IK.

* Foot Locking.

* Aim IK.

* Look-at IK.

* Animation Layers.

* Avatar Masks.

* Procedural Animation.

* Animation Warping.

* Animation Retargeting.

* AI Navigation.

* Turn-in-Place Animations.

* Active Ragdoll.

* Unity Physics.

* Shader Graph.

* Universal Render Pipeline — URP.

* Unity Profiler.

* Memory Profiler.

* Burst Compiler.

* Job System.

عند عدم توفر إحدى التقنيات كنظام جاهز ومجاني، استخدم مكتبة مفتوحة المصدر متوافقة أو طور نظاماً مخصصاً يحقق النتيجة المطلوبة.

تقنيات Unreal Engine 5

ادرس واستفد من التقنيات التالية عندما تكون مناسبة ومتوافقة ومرخصة:

* MetaHuman.

* Control Rig.

* IK Rig.

* IK Retargeter.

* Motion Matching.

* Pose Search.

* Animation Blueprints.

* Full Body IK.

* Motion Warping.

* Distance Matching.

* Pose Warping.

* Animation Layering.

* Physical Animation.

* Chaos Physics.

يمكن الاستفادة من هذه التقنيات بصورة مباشرة داخل Unreal Engine إذا كان هو المحرك الحالي، أو دراسة آلية عملها وتطبيق حلول مكافئة داخل Unity.

لا تفترض أن جميع الحزم والأصول والأنظمة قابلة للنقل بين المحركين.

تحقق من:

* التوافق التقني.

* تراخيص الاستخدام.

* إمكانية تصدير الأصول.

* توافق الخامات والأنيميشن والهياكل العظمية.

* تأثير الأصول على الأداء.

* دعم المنصات المستهدفة.

لا تحاول دمج محركين كاملين داخل اللعبة دون ضرورة، ولا تغير المحرك الأساسي دون موافقتي.

⸻

6. Human Visual Realism

تطوير الشكل البشري بمستوى AAA

أعد تطوير المظهر البصري للجنود بصورة شاملة.

المطلوب:

* استخدام موديلات بشرية ثلاثية الأبعاد واقعية وعالية الجودة.

* منع استخدام الشخصيات الكرتونية والمجسمات الهندسية البدائية.

* تناسب تشريحي طبيعي للرأس والجسم والأطراف.

* وجوه بشرية واقعية.

* تفاصيل طبيعية للجلد.

* تفاصيل العينين والجفون.

* تحسين شكل الأنف والفم والأذنين.

* تحسين الشعر والحواجب واللحية عند الحاجة.

* استخدام خامات PBR.

* استخدام Normal Maps.

* استخدام Roughness/Smoothness Maps.

* استخدام Ambient Occlusion Maps.

* استخدام خامات جلد بشرية واقعية ومتوافقة مع نظام العرض المستخدم.

* منع المظهر البلاستيكي أو الاصطناعي للجلد.

* تحسين تفاعل الجلد والملابس مع الإضاءة والظلال.

* تحسين تفاصيل الملابس العسكرية.

* إظهار تجاعيد الملابس.

* إظهار تفاصيل الأقمشة والخياطة.

* تحسين الأحذية والخوذ والحقائب والمعدات.

* تحسين تناسق المعدات مع الجسم.

* منع اختراق الملابس والمعدات للجسم بصورة ملحوظة.

تنويع الشخصيات البشرية

لا أريد أن يكون جميع الجنود نسخاً متطابقة من شخصية واحدة.

أنشئ نظام Character Variation يسمح بتنويع:

* الوجوه.

* الأطوال.

* الأوزان.

* البنية الجسدية.

* تفاصيل الشعر واللحية.

* ملامح الوجه.

* تفاصيل الملابس.

* المعدات العسكرية.

* وضعيات الوقوف.

* أسلوب المشي.

* سرعة الحركة.

* تعابير الوجه.

* السلوك الشخصي.

استخدم Modular Character System عندما يكون مناسباً لتقليل استهلاك الذاكرة وإعادة استخدام الأصول بصورة احترافية.

Facial Animation

أضف نظاماً للحركات البشرية الثانوية يشمل:

* Facial Rigging.

* Facial Blend Shapes عند توفرها.

* حركة العينين.

* الرمش الطبيعي.

* حركة الجفون.

* حركة الرأس والرقبة.

* تعابير التوتر والمفاجأة والإرهاق.

* حركة التنفس.

* تغيرات بسيطة في تعابير الوجه حسب حالة الشخصية.

يجب أن تبدو الشخصية حية حتى أثناء الوقوف دون حركة رئيسية.

⸻

7. Mandatory Real Human Motion Capture

استخدام حركات بشرية حقيقية — إلزامي

يجب الاعتماد بصورة أساسية على حركات بشرية حقيقية مسجلة باستخدام Motion Capture، أو مبنية على بيانات حركة بشرية موثوقة.

لا تعتمد على توليد جميع الحركات البشرية بالكود أو تحريك الأطراف بصورة اصطناعية بدائية.

ابحث عن مكتبات Motion Capture المجانية والمرخصة من المصادر المحددة في قسم المصادر المجانية.

أعطِ الأولوية للحركات البشرية المتناسقة والمناسبة للشخصيات العسكرية داخل الألعاب.

تحقق من أن الحركات المختارة مبنية فعلياً على بيانات حركة بشرية، ولا تفترض أن كل Animation جاهز هو Motion Capture.

آلية الاستيراد والدمج

* الحصول على ملفات الحركة بصيغة FBX أو صيغة متوافقة.

* تنزيل الملفات واستيرادها فعلياً داخل المشروع.

* إعداد Humanoid Avatar في Unity عند استخدامه.

* التحقق من صحة Bone Mapping.

* تنفيذ Animation Retargeting.

* معالجة اختلاف أطوال الأطراف.

* معالجة اختلاف أحجام الشخصيات.

* تصحيح اتجاهات العظام والمحاور.

* ضبط Root Transform.

* معالجة اختلاف سرعات الحركات.

* تنظيف وتصحيح الحركات باستخدام Blender أو الأدوات المتاحة عند الحاجة.

* ضبط Animation Loops.

* معالجة الانتقالات بين الحركات.

* دمج الحركات داخل Animator Controller أو Animation Blueprint بحسب المحرك.

* ربط الحركات بنظام التنقل.

* ربط الحركات بالذكاء الاصطناعي.

* اختبار الحركات على الموديلات البشرية الفعلية.

لا تعتبر المهمة مكتملة بمجرد تنزيل أو إضافة ملفات Motion Capture إلى المشروع.

يجب استخدام هذه الملفات فعلياً داخل اللعبة.

استخدم Procedural Animation وIK لتحسين الحركات وتكييفها مع البيئة، وليس لاستبدال الحركات البشرية المسجلة بحركات اصطناعية بدائية.

⸻

8. Advanced Human Locomotion System

إعادة بناء نظام الحركة البشرية

أعد تطوير نظام حركة الجنود بحيث يتحركون مثل البشر الحقيقيين.

استخدم التقنيات المناسبة، ومنها:

* Humanoid Animation System.

* Motion Capture Animations.

* Motion Matching أو Advanced Blend Trees.

* Root Motion.

* Full Body IK.

* Foot Placement IK.

* Foot Locking.

* Animation Rigging.

* Animation Layers.

* Avatar Masks.

* Animation Warping.

* Procedural Animation.

* Aim IK.

* Look-at IK.

* Turn-in-Place Animations.

* Pose Blending.

* Distance Matching عند ملاءمته.

* Active Ragdoll عند الحاجة.

لا تعتمد على تحريك Transform أو NavMeshAgent مع تشغيل أنيميشن منفصل وغير متزامن.

يجب أن يكون انتقال الشخصية متزامناً فعلياً مع خطواتها وحركة جسمها.

حدد نظاماً واضحاً للتحكم بالحركة الفعلية للشخصية، بحيث لا تتعارض حركة الأنيميشن مع NavMeshAgent أو Character Controller أو أنظمة الفيزياء.

يجب تحقيق:

* بداية حركة بشرية طبيعية.

* توقف بشري طبيعي.

* تسارع وتباطؤ تدريجيان.

* انتقالات سلسة بين المشي والركض.

* دوران طبيعي للجسم.

* حركة طبيعية للرأس والكتفين والحوض.

* تغير طول الخطوات بصورة مناسبة.

* منع الدوران المفاجئ حول محور الشخصية.

* منع الحركة الميكانيكية.

* منع القفزات المفاجئة بين الوضعيات.

* منع استمرار الأنيميشن بعد توقف الشخصية.

* منع تحرك الشخصية قبل بدء الحركة المناسبة.

⸻

9. Advanced Foot Placement & Foot Locking

معالجة انزلاق الأقدام — أولوية قصوى

مشكلة انزلاق الأقدام الحالية يجب معالجتها من جذورها.

نفذ نظاماً متكاملاً يشمل:

* Foot IK.

* Foot Locking أثناء ملامسة القدم للأرض.

* Foot Contact Detection.

* Ground Detection.

* Ground Normal Alignment.

* Pelvis Height Adjustment.

* Knee Alignment.

* Step Synchronization.

* Terrain Adaptation.

يجب أن يقوم النظام بما يلي:

* اكتشاف سطح الأرض وارتفاعه واتجاهه.

* ضبط زاوية القدم حسب انحدار السطح.

* تثبيت القدم خلال مرحلة ملامستها للأرض.

* تعديل ارتفاع الحوض حسب مستوى القدمين.

* ضبط انحناء الركبتين بصورة طبيعية.

* منع اختراق الأقدام للأرض.

* منع ارتفاع الأقدام عن الأرض بصورة غير طبيعية.

* منع انزلاق القدم أثناء ثباتها.

* مزامنة سرعة الخطوات مع سرعة انتقال الشخصية.

* معالجة اختلاف ارتفاع القدمين فوق الصخور.

* تحسين الحركة فوق المنحدرات.

* تحسين صعود ونزول الدرج.

* تحسين الحركة فوق الأرض غير المستوية.

* معالجة الانتقال بين الأسطح المختلفة.

* الحفاظ على التوازن أثناء تغيير الاتجاه.

* تحرير القدم المثبتة بصورة طبيعية عند بدء الخطوة التالية.

لا تعالج مشكلة الانزلاق بتغيير سرعة الحركة فقط.

يجب معالجة العلاقة بين الأنيميشن والحركة الفعلية للشخصية وتوقيت ملامسة القدم للأرض.

لا أريد أن يظهر الجندي وكأنه يمشي فوق جهاز مشي أو ينزلق فوق الأرض.

⸻

10. Human Body Mechanics

محاكاة الوزن والكتلة والتوازن البشري

يجب أن يشعر اللاعب بأن الجندي يمتلك جسماً حقيقياً له وزن وكتلة ومركز ثقل.

نفذ ما يلي:

* نقل وزن الجسم بين القدمين.

* ثني الركبتين بصورة طبيعية.

* دوران الحوض والكتفين بصورة متناسقة.

* ميل الجسم أثناء الركض والانعطاف.

* محاكاة القصور الذاتي.

* تسارع وتباطؤ تدريجيان.

* خطوات طبيعية عند التوقف.

* خطوات طبيعية عند تغيير الاتجاه.

* Turn-in-Place Animations.

* الحفاظ على مركز ثقل الجسم بصورة مقنعة.

* إظهار تأثير وزن الملابس والمعدات على الحركة.

* تكيف الحوض والقدمين مع التضاريس.

* استعادة التوازن عند التعثر.

* تحسين توزيع الوزن أثناء الوقوف.

* منع الدوران الميكانيكي المفاجئ.

* منع الحركات المبالغ بها وغير الطبيعية.

يجب ألا يبدو الجندي كمجسم خفيف يتحرك برمجياً دون وزن أو توازن.

⸻

11. Advanced Motion Capture Animation Library

مكتبة متكاملة ومتنوعة للحركات البشرية

أنشئ مكتبة واسعة من الحركات البشرية المناسبة للعبة.

الحركة الأساسية

* المشي البطيء.

* المشي الطبيعي.

* المشي السريع.

* الركض بسرعات مختلفة.

* الانطلاق التدريجي.

* التوقف التدريجي.

* التوقف المفاجئ بحركة بشرية طبيعية.

* تغيير الاتجاه.

* الالتفاف أثناء الوقوف.

* الالتفاف أثناء الحركة.

* الحركة الجانبية.

* الحركة الخلفية.

* الانتقال بين المشي والركض.

* خطوات قصيرة وطويلة بحسب الحالة.

وضعيات الجسم

* الوقوف الطبيعي.

* الانحناء.

* الركوع.

* الزحف.

* الجلوس عند ملاءمته للبيئة.

* النهوض من الوضعيات المختلفة.

* تعديل وضعية الجسم أثناء الوقوف.

* نقل الوزن بين القدمين.

* الانتقال الطبيعي بين جميع الوضعيات.

التفاعل الحركي مع البيئة

* صعود ونزول الدرج.

* المشي فوق المنحدرات.

* تجاوز العوائق المناسبة.

* التفاعل مع الصخور.

* الحركة فوق التضاريس غير المستوية.

* التعثر.

* استعادة التوازن.

* تغيير وضعية الجسم حسب طبيعة الأرض.

الحركات البشرية الثانوية

* التنفس.

* الرمش.

* الالتفات.

* النظر حول الشخصية.

* تحريك الرأس والعينين.

* تعديل وضعية اليدين.

* تعديل وضعية الكتفين.

* حركات الانتظار الطبيعية.

* حركات الإرهاق.

* ردود أفعال جسدية متنوعة.

الحركات المرتبطة بأنظمة القتال الحالية داخل اللعبة

* حمل السلاح بصورة طبيعية.

* الانتقال بين وضعيات حمل السلاح.

* تناسق اليدين والذراعين والكتفين.

* أنيميشن التصويب.

* أنيميشن إطلاق النار.

* أنيميشن إعادة التعبئة.

* ردود أفعال الجسم المرتبطة بأحداث اللعبة.

* الانتقال الطبيعي بين الحركة والأنيميشن القتالي.

* الحفاظ على توافق الأنيميشن مع الأسلحة الحالية.

لا تغير نظام الأسلحة الحالي إلا بالقدر الضروري لربط الأنيميشن الجديد به.

Animation Variation System

امنع تكرار نفس الأنيميشن بصورة آلية لجميع الجنود.

استخدم:

* Animation Variations.

* Animation Blending.

* اختلاف توقيتات بدء الحركات.

* اختلاف وضعيات الانتظار.

* اختلافات مناسبة في أسلوب الحركة.

* اختلافات في سرعة الاستجابة.

* اختلافات في تعابير الوجه.

* اختيار حركات متنوعة بحسب حالة الشخصية.

يجب ألا تؤدي هذه الاختلافات إلى انزلاق الأقدام أو فقدان مزامنة الحركة.

⸻

12. Advanced Human Reaction System

واقعية ردود أفعال الإنسان

طور نظاماً متكاملاً لردود الأفعال البشرية داخل اللعبة.

يجب أن تتغير ردود أفعال الشخصية حسب:

* حالة الشخصية الحالية.

* وضعية الجسم.

* اتجاه الحدث داخل اللعبة.

* طبيعة الحدث.

* مستوى الإرهاق الافتراضي.

* مستوى التوتر.

* خصائص الشخصية.

* الحركة الحالية.

* البيئة المحيطة.

أضف ردود أفعال متنوعة تشمل:

* المفاجأة.

* الارتباك.

* التردد.

* الخوف الافتراضي.

* التوتر.

* الالتفات عند سماع الأصوات.

* التفاعل مع الأحداث المفاجئة.

* التفاعل مع الانفجارات والمؤثرات الموجودة داخل اللعبة.

* ردود الأفعال الجسدية المرتبطة بنظام الضرر الحالي.

* التعثر.

* فقدان التوازن.

* استعادة التوازن.

* الانتقال بين الحركة والفيزياء.

* حركات الإرهاق.

* التغيرات المناسبة في تعابير الوجه.

* ردود أفعال الرأس والكتفين والجذع والأطراف.

استخدم Reaction Animation Variations لمنع تكرار نفس ردة الفعل عند جميع الشخصيات.

لا تجعل ردود الأفعال فورية أو متطابقة بصورة آلية.

حافظ على الانتقالات الطبيعية بين الأنيميشن وردود الأفعال والفيزياء، دون مبالغة أو حركات غير بشرية.

⸻

13. Human-Like Artificial Intelligence

تطوير الذكاء الاصطناعي البشري للعدو

لا أريد عدواً يتحرك وفق مجموعة أوامر ثابتة ومتكررة بصورة واضحة.

أريد شخصيات افتراضية مستقلة تمتلك سلوكاً بشرياً مقنعاً ضمن أنظمة اللعبة.

طور نظام الذكاء الاصطناعي الحالي باستخدام الأنظمة المناسبة، مثل:

* Behavior Trees.

* Hierarchical State Machines.

* Utility AI.

* Perception System.

* Memory System.

* Character Personality Profiles.

* Context-Based Animation Selection.

اختر المعمارية الأنسب للمشروع، ولا تضف جميع الأنظمة دون حاجة.

الإدراك البشري الافتراضي

يجب أن تمتلك الشخصية:

* مجال رؤية محدوداً.

* إدراكاً مرتبطاً بخط الرؤية.

* قدرة سمع افتراضية مرتبطة بأحداث اللعبة.

* ذاكرة محدودة للأحداث.

* اختلافات في الانتباه.

* اختلافات في سرعة الاستجابة.

* إدراكاً يتأثر بالبيئة والعوائق.

امنع معرفة العدو بموقع اللاعب بصورة سحرية أو غير مبررة.

لا تجعل العدو يرى من خلال الجدران أو الصخور أو العوائق.

تنويع السلوك البشري

أضف خصائص افتراضية متنوعة للشخصيات، تشمل:

* مستوى الانتباه.

* سرعة الاستجابة.

* مستوى الثقة.

* التردد.

* التوتر.

* الإرهاق.

* اختلافات الشخصية.

* مستوى الخبرة داخل اللعبة.

* تنوع ردود الأفعال.

يجب أن تتغير قرارات الشخصيات وفق حالة اللعبة، مع تجنب التكرار الميكانيكي.

اسمح بأخطاء بشرية افتراضية مدروسة تخدم واقعية اللعب وتوازنه، دون تحويل العدو إلى شخصية عشوائية أو غير منطقية.

دمج الذكاء الاصطناعي مع الحركة

* ربط حالة الشخصية بالأنيميشن المناسب.

* اختيار الحركة حسب السرعة والاتجاه والوضعية.

* معالجة الانتقال بين حالات الذكاء الاصطناعي.

* مزامنة القرارات مع حركة الجسم.

* منع الانتقالات المفاجئة.

* منع تحرك الشخصية دون أنيميشن مناسب.

* منع استمرار حركة المشي بعد التوقف.

* إضافة حركات انتظار والتفات متنوعة.

* الحفاظ على استمرارية الحركة عند تغير الحالة.

* منع تكرار السلوك الحركي بصورة آلية.

يجب أن يعمل الذكاء الاصطناعي والحركة وردود الأفعال والفيزياء كنظام واحد متكامل.

⸻

14. Advanced Environmental Interaction

واقعية التفاعل مع المحيط

يجب ألا تكون البيئة مجرد خلفية رسومية تتحرك الشخصية فوقها دون تفاعل.

طور نظام التفاعل مع البيئة الحالية، بما يشمل:

* اكتشاف التضاريس.

* اكتشاف العوائق.

* التكيف مع المنحدرات.

* التكيف مع الصخور.

* التكيف مع الدرج.

* التفاعل مع الجدران.

* التفاعل مع الأبواب الموجودة.

* التفاعل مع الأجسام الموجودة في البيئة.

* تعديل وضعية الجسم بحسب المساحة المتاحة.

* ضبط اتجاه الرأس والنظر نحو الأحداث المحيطة.

* التفاعل مع الأصوات.

* التفاعل مع المؤثرات الموجودة داخل اللعبة.

* منع اختراق الجدران والأجسام.

* منع مرور الشخصيات من خلال بعضها.

* الحفاظ على مسافات طبيعية بين الشخصيات.

* تحسين الحركة في المساحات الضيقة.

* تحسين التفاعل الطبيعي بين الجنود.

* ضبط وضعيات اليدين والجسم عند التفاعل مع الأجسام، باستخدام IK عند الحاجة.

لا تغير تصميم الخرائط أو البيئة الحالية لتنفيذ هذه الميزة إلا عند الضرورة التقنية وبأقل تغيير ممكن.

⸻

15. Advanced Character Physics

الفيزياء البشرية المتقدمة

استخدم الأنظمة المناسبة لتحقيق تفاعل جسدي طبيعي ومستقر، ومنها:

* Ragdoll Physics.

* Active Ragdoll.

* Physical Animation.

* Secondary Motion.

* Joint Constraints.

* Character Collision System.

المطلوب:

* انتقال سلس بين الأنيميشن والفيزياء.

* محاكاة وزن الجسم.

* محاكاة وزن الملابس والمعدات.

* حركة ثانوية طبيعية للأحزمة.

* حركة ثانوية للحقائب والمعدات.

* ضبط حدود حركة المفاصل بصورة تشريحية طبيعية.

* تحسين تصادم أجزاء الجسم.

* منع اختراق الجسم للأرض والجدران.

* منع اهتزاز الشخصيات بسبب أخطاء الفيزياء.

* منع تطاير الأجسام بصورة غير طبيعية.

* منع تشوه الأطراف.

* منع الحركات المبالغ بها.

* الحفاظ على استقرار الشخصية أثناء التفاعل مع البيئة.

* استخدام الفيزياء بصورة متدرجة حسب المسافة وإمكانيات الجهاز.

لا تستخدم الفيزياء بطريقة تؤدي إلى فقدان السيطرة على الأنيميشن أو انخفاض الأداء بصورة غير مقبولة.

⸻

16. Unified Human NPC Architecture

دمج الأنظمة الخمسة داخل نظام موحد

يجب ألا تكون أنظمة الشكل والحركة والذكاء الاصطناعي وردود الأفعال والفيزياء والتفاعل مع البيئة مجرد إضافات منفصلة.

أنشئ بنية متكاملة تربط بين:

* Character Visual System.

* Character Identity System.

* Motion Capture System.

* Locomotion System.

* Foot Placement System.

* Body Mechanics System.

* Facial Animation System.

* Reaction System.

* AI Perception System.

* AI Decision System.

* Environmental Interaction System.

* Character Physics System.

* Performance Management System.

استخدم بنية قابلة للصيانة والتطوير وإعادة الاستخدام.

امنع تعارض الأنظمة على التحكم بنفس العظام أو حركة الشخصية.

حدد المسؤولية البرمجية لكل نظام، وآلية تبادل البيانات بين الأنظمة، وأولوية الحركة والفيزياء وردود الأفعال.

ابدأ بتطوير جندي واحد داخل مرحلة الغابة الحالية حتى يصل إلى أفضل مستوى ممكن من الواقعية في المحاور الخمسة، ثم عمم النظام على بقية الجنود مع تنويع الشخصيات.

يجب ألا يكون الجندي الأول مجرد نموذج استعراضي منفصل، بل جزءاً فعلياً من اللعبة.

⸻

17. Cross-Platform Optimization

دعم الهاتف والحاسبة وتحسين الأداء

يجب أن يستهدف النظام المنصات التالية:

* Android.

* iOS.

* Windows.

إذا كانت اللعبة الحالية تعمل عبر المتصفح، حافظ على طريقة الوصول الحالية قدر الإمكان، وافحص توافق WebGL أو تقنية النشر الحالية مع الأجهزة المستهدفة.

عند استخدام Unity، أعطِ الأولوية لـ Universal Render Pipeline — URP إذا كان مناسباً للمشروع والمنصات المستهدفة.

لا تغير Render Pipeline مستقراً دون دراسة أثر ذلك على اللعبة الأصلية.

استخدم التقنيات المناسبة، ومنها:

* Character LOD.

* Optimized Skinned Meshes.

* Animation Culling.

* Adaptive IK Quality.

* Distance-Based Animation Updates.

* Platform-Specific Texture Compression.

* Optimized Bone Counts.

* Texture Streaming.

* GPU Skinning عند ملاءمته.

* Object Pooling.

* Occlusion Culling.

* Frustum Culling.

* Adaptive Physics Quality.

* Shared Materials.

* Texture Atlases عند ملاءمتها.

* Unity Profiler.

* Memory Profiler.

* Burst Compiler وJob System عند الحاجة.

مستويات الجودة المتكيفة

أضف مستويات جودة مناسبة لإمكانيات الأجهزة:

* Low.

* Medium.

* High.

* Ultra.

حافظ على واقعية الحركة البشرية الأساسية في جميع المستويات.

يمكن تخفيض:

* دقة الخامات.

* عدد المضلعات.

* تفاصيل الملابس الثانوية.

* جودة الظلال.

* تفاصيل الوجه عند المسافات البعيدة.

* معدل تحديث الأنيميشن للشخصيات البعيدة.

* المؤثرات الفيزيائية الثانوية.

* جودة بعض أنظمة IK للشخصيات البعيدة.

لكن يجب الحفاظ على:

* الحركة البشرية الطبيعية.

* مزامنة الخطوات.

* تثبيت الأقدام.

* التوازن البشري.

* الانتقالات الأساسية.

* ردود الأفعال.

* السلوك البشري المقنع.

خصوصاً للجنود القريبين من اللاعب.

لا تجعل نسخة الهاتف تحتوي على جنود يتحركون بصورة روبوتية بحجة تحسين الأداء.

قارن الأداء قبل التطوير وبعده باستخدام أدوات القياس الفعلية.

حدد أهداف الأداء المناسبة للأجهزة المستهدفة بناءً على إمكانياتها، ولا تدّعِ تحقيق معدل إطارات معين دون قياس فعلي.

⸻

18. Mandatory Zero-Budget Development

الميزانية الإلزامية: صفر دولار

الميزانية المخصصة لشراء الأصول والحزم والاشتراكات والخدمات الخارجية هي:

0 USD

يمنع شراء:

* موديلات الشخصيات.

* حزم الأنيميشن.

* مكتبات Motion Capture.

* الخامات.

* الأدوات الإضافية.

* الاشتراكات.

* الخدمات الخارجية.

* حزم الذكاء الاصطناعي.

* حزم الفيزياء.

استخدم حصراً:

* إمكانيات المحركات المجانية المتاحة ضمن التراخيص المناسبة.

* الأصول المجانية والمرخصة.

* Motion Capture المجاني.

* المكتبات مفتوحة المصدر.

* الأدوات المجانية.

* الأنظمة البرمجية المخصصة.

* المصادر التي تسمح باستخدام الأصول داخل الألعاب التجارية.

لا تستخدم خدمات تجريبية مؤقتة تتطلب الدفع لاحقاً لاستمرار عمل اللعبة.

لا تستخدم أصولاً مقرصنة أو مسروقة أو مستخرجة من ألعاب أخرى دون ترخيص.

لا تستخدم أصولاً تمنع الاستخدام التجاري.

لا تستبدل جودة الشخصيات المطلوبة بمجسمات بدائية بحجة أن الميزانية صفر.

عند عدم توفر نظام احترافي مجاني جاهز، ابحث عن بديل مفتوح المصدر أو طور نظاماً مخصصاً.

إذا احتاج أصل مجاني إلى تسجيل دخول أو موافقة يدوية أو صلاحية تنزيل، حدد الرابط والخطوة المطلوبة مني، واستمر في بقية الأعمال التي لا تتطلب تدخلي.

إذا تعذر تحقيق متطلب معين دون تكلفة، وضح القيد وابحث عن أفضل بديل مجاني، ولا تشترِ أي شيء.

⸻

19. Mandatory Free Asset & Motion Capture Sources

المصادر المجانية المعتمدة للبحث والتنفيذ

لا تقتصر على المصادر المذكورة، وابحث عن مصادر مجانية أفضل عند توفرها.

Motion Capture والأنيميشن البشري

Adobe Mixamo

https://www.mixamo.com/

Rokoko Free Motion Capture

https://www.rokoko.com/

حزمة حركات المشي والركض:

https://www.rokoko.com/resources/rokoko-mocap-16-free-walk-and-run-cycle-animations

CMU Motion Capture Database

https://mocap.cs.cmu.edu/

Unity Asset Store

https://assetstore.unity.com/

Human Basic Motions FREE

https://assetstore.unity.com/packages/3d/animations/human-basic-motions-free-154271

ActorCore

https://actorcore.reallusion.com/

استخدم الأصول المجانية فقط التي تسمح تراخيصها بالاستخدام المطلوب.

DeepMotion

https://www.deepmotion.com/

استخدمه فقط إذا توفرت إمكانية مجانية مناسبة ومرخصة تجارياً، دون اشتراك أو التزام بالدفع.

موديلات الشخصيات البشرية والجنود

Fab

https://www.fab.com/

Sketchfab

https://sketchfab.com/

ابحث عن موديلات الجنود البشرية الواقعية والمجهزة بهياكل عظمية مناسبة للأنيميشن.

أمثلة مرشحة للفحص:

American Soldier Rigged:

https://sketchfab.com/3d-models/american-soldier-rigged-5b1967e7f83547be8a1c3ae656ab1ad4

Soldier – Doctortex:

https://sketchfab.com/3d-models/soldier-2efdbacef9ca4d45846e16bebba05e03

Military Character Kit:

https://sketchfab.com/3d-models/military-character-kit-11-cc0-bf37b98b99534ed2b5eb4507f0564e1d

هذه الأصول مرشحة للفحص وليست إلزامية، ويجب التحقق من توفرها وجودتها وتراخيصها قبل الاستخدام.

تصميم وتعديل الشخصيات

MakeHuman

https://www.makehumancommunity.org/

Blender

https://www.blender.org/

استخدم الأدوات المجانية لتحسين الموديلات وتعديل الوجوه والأجسام والملابس والهياكل العظمية والخامات والأنيميشن.

الخامات المجانية

Poly Haven

https://polyhaven.com/

الأنظمة والمكتبات مفتوحة المصدر

GitHub

https://github.com/

ابحث عن أنظمة مجانية ومفتوحة المصدر مناسبة لـ:

* Motion Matching.

* Foot IK.

* Foot Locking.

* Animation Warping.

* Procedural Animation.

* Character Physics.

* Active Ragdoll.

* Facial Animation.

* AI Systems.

* Character Optimization.

تحقق من تراخيص المكتبات وجودتها وتوافقها مع إصدار المحرك والمشروع قبل دمجها.

لا تكتفِ بأول أصل مجاني تجده، بل قارن بين الأصول المتاحة واختر الأعلى جودة وواقعية والأفضل أداءً.

لا تعتبر مجرد ذكر رابط أو اسم حزمة دليلاً على دمجها.

يجب تنزيل الأصول المناسبة واستيرادها واستخدامها فعلياً داخل اللعبة.

⸻

20. Asset Licensing & Documentation

توثيق الأصول والتراخيص

أنشئ ملفاً داخل المشروع باسم:

THIRD_PARTY_LICENSES.md

يجب أن يتضمن:

* اسم الأصل أو المكتبة.

* اسم صاحب الأصل.

* رابط المصدر.

* إصدار الأصل إن وجد.

* نوع الترخيص.

* السماح بالاستخدام التجاري.

* السماح بالتعديل.

* السماح بالاستخدام داخل المحرك الحالي.

* متطلبات ذكر صاحب الأصل.

* القيود المتعلقة بإعادة التوزيع.

* مكان استخدام الأصل داخل المشروع.

لا تستخدم أي أصل غير واضح الترخيص قبل التحقق منه.

تحقق من أن طريقة حفظ الأصول على GitHub لا تخالف شروط إعادة توزيع الملفات الأصلية.

استخدم الأصول المجانية ضمن الشروط القانونية الخاصة بها.

⸻

21. Mandatory Prohibited Solutions

الحلول الممنوعة بصورة قطعية

يمنع اعتماد الحلول التالية كتنفيذ نهائي:

* استخدام مجسمات هندسية بدائية لتمثيل الجنود.

* استخدام شخصيات كرتونية.

* استخدام شخصيات مؤقتة باعتبارها أصولاً نهائية.

* توليد جميع الحركات البشرية بالكود دون Motion Capture.

* تحريك الشخصية دون مزامنة خطواتها.

* استخدام أنيميشن واحد لجميع الجنود.

* إخفاء مشكلة انزلاق الأقدام بتغيير سرعة الحركة فقط.

* إضافة حزم غير مستخدمة فعلياً.

* تنفيذ تحسينات شكلية دون معالجة المشاكل الأساسية.

* الادعاء باستخدام Motion Capture دون وجود ملفات حركة حقيقية مدمجة.

* الادعاء بتحقيق الواقعية دون اختبارها أثناء اللعب.

* اعتبار نجاح تشغيل الكود دليلاً على نجاح الواقعية.

* اعتبار نجاح عملية Build دليلاً على اكتمال المشروع.

* إنشاء مشروع تجريبي منفصل وتسليمه بدلاً من اللعبة الأصلية.

* استبدال اللعبة الحالية بلعبة جديدة.

* تغيير الخرائط أو البيئة دون ضرورة.

* حذف الأنظمة المستقرة.

* شراء الأصول أو الحزم أو الاشتراكات.

* استخدام أصول مقرصنة.

* استخدام أصول مخالفة للتراخيص.

* الادعاء بإجراء اختبارات لم يتم تنفيذها.

* نشر نسخة غير مستقرة باعتبارها نسخة نهائية.

⸻

22. Mandatory Acceptance Criteria

شروط القبول والاختبار الفعلي

لا أعتبر المهمة مكتملة بمجرد إضافة الحزم أو كتابة الأكواد أو نجاح عملية Build.

يجب تحقيق النتائج التالية داخل مرحلة الغابة الفعلية:

واقعية الشكل

* ظهور الجنود بمظهر بشري واقعي واحترافي.

* تناسب طبيعي لأجزاء الجسم.

* جودة مقنعة للوجوه والجلد والملابس.

* تنوع واضح بين الشخصيات.

* عدم ظهور المظهر الكرتوني أو البلاستيكي.

واقعية الحركة

* استخدام حركات Motion Capture بشرية حقيقية.

* عدم ظهور انزلاق ملحوظ للأقدام.

* عدم ظهور حركة روبوتية.

* عدم ارتفاع الجنود بصورة غير طبيعية عن الأرض.

* عدم اختراق الأقدام للتضاريس.

* عدم وجود انتقالات مفاجئة بين الحركات.

* ظهور وزن الجسم والتوازن بصورة مقنعة.

* حركة طبيعية فوق المنحدرات والتضاريس.

* دوران والتفاف بشريان طبيعيان.

* تناسق حركة الرأس والكتفين والحوض والأطراف.

* تنوع الحركات وعدم تطابقها بين الجنود.

واقعية ردود الأفعال

* ردود أفعال متنوعة ومناسبة لأحداث اللعبة.

* انتقالات طبيعية بين الأنيميشن وردود الأفعال.

* عدم تكرار ردة الفعل نفسها بصورة آلية.

* استجابة جسدية مقنعة.

* استقرار الفيزياء.

واقعية الذكاء الاصطناعي

* سلوك بشري مقنع وغير متكرر بصورة آلية.

* إدراك محدود وواقعي للمحيط.

* عدم معرفة موقع اللاعب بصورة غير مبررة.

* اختلاف سرعة الاستجابة والسلوك بين الشخصيات.

* مزامنة قرارات الذكاء الاصطناعي مع حركة الجسم.

واقعية التفاعل مع المحيط

* تكيف طبيعي مع التضاريس.

* حركة طبيعية فوق الصخور والمنحدرات.

* تفاعل مناسب مع العوائق.

* منع اختراق الجدران والأجسام بصورة ملحوظة.

* تفاعل طبيعي بين الشخصيات.

* تفاعل مقنع مع أحداث اللعبة والفيزياء.

الحفاظ على اللعبة والأداء

* الحفاظ على الخرائط والبيئة الأصلية.

* الحفاظ على نظام التحكم.

* الحفاظ على الأسلحة.

* الحفاظ على الكاميرا والواجهات.

* عدم حدوث تراجع في الوظائف المستقرة.

* استقرار الأداء على المنصات المستهدفة.

* عدم وجود انهيارات أو أخطاء تمنع اللعب.

يجب أن تكون جميع هذه الأنظمة متكاملة أثناء اللعب الفعلي، وليس داخل مشاهد استعراضية منفصلة.

⸻

23. Actual Gameplay Testing & Performance Validation

الاختبارات الفعلية

اختبر الجنود داخل مرحلة الغابة الحالية:

* من مسافات قريبة.

* من مسافات متوسطة.

* من مسافات بعيدة.

* من زوايا مشاهدة مختلفة.

* أثناء الوقوف.

* أثناء المشي.

* أثناء الركض.

* أثناء الالتفاف.

* أثناء التوقف.

* أثناء تغيير الوضعيات.

* أثناء التفاعل مع التضاريس.

* أثناء التفاعل مع الصخور والمنحدرات.

* أثناء أحداث اللعبة.

* أثناء وجود عدة جنود في الوقت نفسه.

اختبر كذلك:

* انزلاق الأقدام.

* اختراق الأجسام.

* مزامنة الأنيميشن.

* انتقالات الحركة.

* استقرار الفيزياء.

* استهلاك الذاكرة.

* استهلاك CPU وGPU.

* معدل الإطارات.

* أوقات تحميل الشخصيات.

* تأثير عدد الجنود على الأداء.

* توافق التعديلات مع الوظائف السابقة.

استخدم Unity Profiler أو أدوات التحليل المناسبة للمحرك المستخدم.

قارن النتائج قبل التطوير وبعده.

سجل نتائج الاختبارات الفعلية، ولا تدّعِ نجاح الاختبارات على أجهزة لم يتم اختبارها.

إذا تعذر اختبار جهاز Android أو iOS أو Windows بصورة فعلية، حدد ذلك بوضوح وجهز قائمة بالاختبارات التي يجب أن أجريها على أجهزتي.

⸻

24. Mandatory Actual Implementation Workflow

ترتيب التنفيذ الإلزامي

نفذ العمل بالترتيب التالي:

1. فحص المشروع الحالي وملفاته المحلية وGitHub.

2. فحص المحركات المثبتة على اللابتوب.

3. تحديد المحرك المستخدم فعلياً.

4. حفظ النسخة الاحتياطية والحالة المستقرة.

5. إنشاء فرع تطوير مستقل.

6. تشخيص أسباب الحركة الروبوتية والمظهر غير الواقعي.

7. تسجيل حالة الشخصيات والأداء قبل التطوير.

8. البحث عن أفضل موديلات بشرية مجانية.

9. البحث عن أفضل مكتبات Motion Capture مجانية.

10. التحقق من التراخيص والتوافق.

11. تنزيل الأصول واستيرادها.

12. إعداد الهياكل العظمية وإعادة استهداف الحركات.

13. تطوير جندي واحد داخل اللعبة الحالية.

14. تحسين الشكل البشري والخامات.

15. إعادة بناء نظام الحركة.

16. معالجة انزلاق الأقدام.

17. تطوير نظام الوزن والتوازن.

18. تطوير نظام ردود الأفعال.

19. تطوير الذكاء الاصطناعي البشري.

20. تطوير التفاعل مع المحيط.

21. تطوير الفيزياء البشرية.

22. دمج جميع الأنظمة الخمسة.

23. اختبار الجندي الأول داخل مرحلة الغابة.

24. معالجة المشاكل المكتشفة.

25. تعميم النظام على بقية الجنود.

26. تنويع الشخصيات والحركات والسلوك.

27. تحسين الأداء للهاتف والحاسبة.

28. إجراء اختبارات عدم تضرر الوظائف السابقة.

29. مقارنة النتائج قبل التطوير وبعده.

30. معالجة المشاكل النهائية.

31. تجهيز نسخة قابلة للعب والاختبار.

32. حفظ التعديلات وتوثيقها على GitHub.

33. تجهيز النسخة للنشر وفق آلية النشر الحالية.

34. تسليم النسخة المحدثة وتقرير الاختبارات.

لا تكتفِ بإعداد الخطط أو تقديم الاقتراحات أو كتابة أمثلة برمجية.

نفذ العمل فعلياً داخل ملفات المشروع باستخدام الأدوات والمحركات المتاحة.

إذا واجهت مشكلة تقنية، ابحث عن حل مناسب واستمر بالأعمال التي تستطيع تنفيذها.

لا تطلب تدخلي إلا عند الحاجة إلى صلاحيات أو تسجيل دخول أو إجراء لا تستطيع تنفيذه بنفسك.

لا تتوقف عند أول مشكلة إذا كان بإمكانك متابعة بقية الأعمال بصورة آمنة.

⸻

25. Final Delivery & Deployment

التسليم والنشر النهائي

بعد اكتمال التنفيذ والاختبارات:

* تحقق من استقرار اللعبة.

* تحقق من عدم تضرر الوظائف السابقة.

* تحقق من دمج جميع الأنظمة المطلوبة.

* تحقق من استخدام الأصول والحركات فعلياً.

* تحقق من تراخيص الأصول.

* احفظ جميع التعديلات على GitHub.

* حافظ على النسخة الأصلية وإمكانية الرجوع إليها.

* جهز نسخة محدثة قابلة للعب.

* انشر النسخة على رابط اللعبة الحالي إذا كانت طريقة النشر الحالية تدعم ذلك، وبعد اجتياز الاختبارات اللازمة.

* إذا تعذر الحفاظ على رابط اللعبة بسبب اختلاف تقنيات البناء أو النشر، وضح السبب قبل تغيير الرابط.

* أرسل لي رابط النسخة المحدثة حتى أختبرها بنفسي على أجهزتي.

لا تستبدل النسخة المستقرة بنسخة غير مختبرة.

تقرير التسليم الإلزامي

قدم تقريراً نهائياً يوضح:

* المشاكل التي تم اكتشافها.

* الأسباب الفعلية للحركة الروبوتية السابقة.

* الأنظمة التي تم تطويرها.

* الملفات الرئيسية التي تم تعديلها.

* الموديلات البشرية المستخدمة.

* أسماء مكتبات Motion Capture المستخدمة.

* مصادر الأصول والحزم.

* تراخيص الأصول.

* الأنظمة البرمجية المخصصة.

* تقنيات Unity المستخدمة.

* تقنيات Unreal Engine 5 التي تمت الاستفادة منها، إن وجدت.

* طريقة معالجة انزلاق الأقدام.

* طريقة محاكاة الوزن والتوازن.

* طريقة دمج الذكاء الاصطناعي مع الحركة.

* طريقة تطوير ردود الأفعال.

* طريقة تطوير التفاعل مع البيئة.

* نتائج الاختبارات الفعلية.

* نتائج تحليل الأداء.

* مقارنة قبل التطوير وبعده.

* المنصات التي تم اختبارها فعلياً.

* المنصات التي لم يتم اختبارها.

* المشاكل والقيود المتبقية.

* أي متطلبات لم يتم تحقيقها بالكامل وأسباب ذلك.

* رابط النسخة المحدثة.

* الأمور التي يجب عليّ اختبارها على أجهزتي.

⸻

26. Final Mandatory Instructions

التعليمات النهائية غير القابلة للتجاوز

الأولوية القصوى هي تطوير العدو والشخصيات البشرية داخل لعبتي الحالية.

لا تنتقل إلى تطوير الحلقات الأربع عشرة.

لا تنتقل إلى توسيع الخرائط.

لا تعِد تصميم البيئة.

لا تغير الأسلحة أو الواجهات أو التحكم أو الوظائف المستقرة دون ضرورة تقنية.

لا تشترِ أي شيء.

لا تنشئ لعبة جديدة.

لا تستبدل اللعبة الأصلية بمشروع استعراضي.

استغل أقصى الإمكانيات المتاحة في Unity وUnreal Engine 5 والأدوات المجانية والمصادر مفتوحة المصدر، ضمن التوافق التقني والتراخيص المناسبة.

يجب أن يكون معيار النجاح الأساسي هو الواقعية التي يلاحظها اللاعب أثناء مواجهة العدو فعلياً.

لا أريد مجرد جندي يمتلك رسومات جميلة.

لا أريد مجرد جندي يمتلك أنيميشن جيداً.

لا أريد مجرد Bot يمتلك ذكاءً اصطناعياً متقدماً.

أريد شخصية بشرية افتراضية متكاملة تجمع بين:

1. واقعية شكل الإنسان.

2. واقعية حركة الإنسان.

3. واقعية ردود أفعال الإنسان.

4. واقعية الذكاء الاصطناعي.

5. واقعية التفاعل مع المحيط.

يجب أن يمتلك الجندي وزناً وكتلة وتوازناً، ويتحرك بحركات بشرية حقيقية، ويتفاعل مع اللاعب والبيئة والأحداث بصورة طبيعية، ويختلف عن بقية الجنود في مظهره وحركته وسلوكه.

الهدف هو تحقيق أفضل مستوى ممكن من الواقعية البشرية القريبة من ألعاب الحرب الاحترافية AAA، ضمن الإمكانيات المجانية المتاحة، مع الحفاظ على استقرار الأداء ودعم الهاتف والحاسبة.

الميزانية المخصصة للأصول والحزم والاشتراكات والخدمات الخارجية: صفر دولار.

الأولوية للجودة الفعلية والواقعية، وليس سرعة إعلان اكتمال العمل.

لا تعتبر المشروع مكتملاً لمجرد نجاح البرمجة أو البناء أو التشغيل.

لا تنتقل إلى تطوير الحلقات الأربع عشرة قبل أن أختبر نظام العدو الجديد وأوافق على جودة الشخصيات والحركة والتفاعل أثناء اللعب الحقيقي.

أريد نفس لعبتي الحالية، بنفس الخرائط والبيئة والأسلحة والوظائف، ولكن بشخصيات بشرية واقعية بدلاً من الشخصيات الروبوتية.

أريد أن يشعر اللاعب بأنه يواجه بشراً حقيقيين داخل عالم حرب واقعي، وليس روبوتات أو مجسمات تتحرك بطريقة اصطناعية.

احفظ جميع المتطلبات الواردة في هذه الرسالة داخل ملف PROJECT_REQUIREMENTS.md في المشروع، وأنشئ ملف IMPLEMENTATION_PLAN.md لتقسيم العمل إلى مراحل تنفيذية، وملف PROGRESS.md لتوثيق التقدم والمتطلبات المكتملة والمتبقية.

راجع المتطلبات الأصلية باستمرار أثناء التنفيذ، ولا تحذف أو تتجاهل أي متطلب بسبب طول المهمة أو تغير سياق المحادثة.

إذا توقفت جلسة العمل أو انتهى حد الاستخدام، يجب أن تكون جميع تفاصيل التقدم محفوظة بحيث يمكن استئناف التنفيذ من آخر نقطة دون إعادة العمل من البداية.

اختبر كل مرحلة وعالج أخطاءها قبل الانتقال إلى المرحلة التالية، ولا تعتبر أي متطلب مكتملاً دون دليل فعلي على تنفيذه واختباره.

ابدأ الآن بفحص المشروع الفعلي والمحركات المثبتة، ثم انتقل إلى التنفيذ المباشر وفق التعليمات أعلاه.

## النص الملصق من المالك · نسخة كاملة

المرفق الأصلي مطابق بايتاً لملف [enemy-npc-owner-spec.txt](design/reference/enemy-npc-owner-spec.txt)، وبصمة SHA-256 له `2f53fedf4ece4ad569570c3da3c55f18436c770aa35e0ee009f2d0a2b7350f08`. يبدأ نصه هنا دون اختصار.

Advanced AAA Realistic Human Enemy NPC System

Unity & Unreal Engine 5 – Advanced Motion Capture, Human Animation, Artificial Intelligence & Environmental Interaction

أريد منك العمل بصفتك فريق تطوير ألعاب احترافي متكامل يمتلك خبرة في المجالات التالية:

* Senior Unity Game Developer.
* Senior Unreal Engine Developer.
* Character Technical Artist.
* Animation Engineer.
* Motion Capture Specialist.
* Game AI Engineer.
* Character Physics Engineer.
* 3D Character Artist.
* Cross-Platform Performance Engineer.
* Game Quality Assurance Engineer.

المطلوب هو إجراء تطوير شامل وعميق لنظام العدو والشخصيات البشرية داخل لعبتي الحالية، وتحويل الجنود من شخصيات اصطناعية وروبوتية إلى شخصيات بشرية افتراضية واقعية ومتكاملة، بمستوى قريب قدر الإمكان من ألعاب الحرب الاحترافية AAA.

⸻

1. الهدف الأساسي للمشروع

يجب تحقيق خمسة محاور أساسية مترابطة:

1. Human Visual Realism — واقعية شكل الإنسان.
2. Human Motion Realism — واقعية حركة الإنسان.
3. Human Reaction System — واقعية ردود أفعال الإنسان.
4. Human-Like Artificial Intelligence — واقعية الذكاء الاصطناعي.
5. Environmental Interaction — واقعية التفاعل مع المحيط.

يجب ألا تعمل هذه الأنظمة بصورة منفصلة، بل يجب دمجها داخل نظام موحد ومتكامل للشخصيات البشرية.

أريد عدواً يمتلك مظهراً بشرياً حقيقياً، وحركات Motion Capture مسجلة من البشر، ووزناً وكتلة وتوازناً، وردود أفعال متنوعة، وإدراكاً محدوداً وواقعياً للمحيط، وسلوكاً مستقلاً وغير متكرر.

المشكلة الحالية أن الجنود يبدون مثل الروبوتات، وحركاتهم اصطناعية، وأقدامهم تنزلق على الأرض وكأنهم يمشون فوق جهاز مشي، ولا يظهر وزن الجسم أو التوازن أو التفاعل البشري الطبيعي.

أريد معالجة هذه المشاكل من جذورها، وليس إخفاءها بتحسينات سطحية.

لا أريد أن يشعر اللاعب بأنه يواجه برنامجاً ذكياً أو روبوتاً متحركاً، بل أريد أن يشعر بأنه يواجه إنساناً حقيقياً داخل عالم حرب واقعي.

⸻

2. Mandatory Existing Game Preservation

الحفاظ الإلزامي على اللعبة الأصلية

لدي لعبة موجودة وجاهزة بالفعل، وأنا راضٍ عن تصميمها وبيئتها وخرائطها وأنظمتها ووظائفها الحالية.

لا أريد إنشاء لعبة جديدة، ولا أريد إعادة تصميم اللعبة من الصفر.

المشكلة الأساسية والوحيدة التي أريد معالجتها حالياً هي جودة الشخصيات البشرية والجنود وحركاتهم وتفاعلهم مع اللاعب والبيئة والأحداث داخل اللعبة.

يجب الحفاظ الكامل على:

* اللعبة الحالية نفسها.
* الخرائط والبيئات الحالية.
* مرحلة الغابة الحالية.
* تصميم المراحل.
* التضاريس والأشجار والمباني.
* نظام التحكم.
* الأسلحة الحالية.
* نظام إطلاق النار.
* نظام الكاميرا.
* واجهات المستخدم.
* المؤثرات الحالية.
* الأصوات الحالية.
* أنظمة اللعب الحالية.
* إعدادات اللعبة المستقرة.
* جميع الوظائف الحالية التي تعمل بصورة صحيحة.
* رابط اللعبة الحالي عند النشر، متى كان ذلك ممكناً تقنياً.

لا تغير أي نظام غير مرتبط بتطوير الشخصيات إلا إذا كان ذلك ضرورياً تقنياً لتحقيق التكامل، مع توضيح السبب والتأكد من عدم تضرر الوظائف الحالية.

لا تنقل اللعبة بالكامل إلى محرك آخر، ولا تعِد بناءها من الصفر دون موافقتي الصريحة.

أريد نفس لعبتي الحالية، ولكن بشخصيات بشرية واقعية بدلاً من الشخصيات الروبوتية.

⸻

3. Comprehensive Project Audit

الفحص الشامل قبل التنفيذ

قبل البدء بأي تعديلات، افحص المشروع الحالي بالكامل، بما يشمل:

* ملفات المشروع الموجودة على GitHub.
* ملفات المشروع المحلية على اللابتوب.
* سجل Git والتعديلات السابقة.
* المحرك المستخدم فعلياً في اللعبة الحالية.
* إصدار Unity أو Unreal Engine المستخدم.
* بنية المشروع والمعمارية البرمجية.
* أنظمة الشخصيات الحالية.
* موديلات الجنود الحالية.
* جودة المجسمات والخامات.
* الهيكل العظمي للشخصيات Skeleton وRig.
* ملفات الأنيميشن الحالية.
* Animator Controllers.
* Animation State Machines.
* Animation Blend Trees.
* أنظمة الحركة والتنقل.
* NavMeshAgent.
* Character Controller.
* Root Motion.
* أنظمة الذكاء الاصطناعي.
* أنظمة الفيزياء والتصادم.
* أنظمة التفاعل مع البيئة.
* أنظمة توليد الجنود وإدارتهم.
* أسباب انزلاق الأقدام.
* أسباب الحركة الروبوتية.
* أسباب ضعف ردود الأفعال.
* أسباب ضعف الواقعية البصرية.
* استهلاك المعالج والذاكرة ومعالج الرسومات.
* توافق المشروع مع Android وiOS وWindows.
* آلية البناء والنشر الحالية.
* توافق نسخة المتصفح إن كانت اللعبة تعمل عبر WebGL أو تقنية أخرى.

حدد الأسباب الفعلية للمشاكل، ولا تعتمد على التخمين.

سجل حالة الأداء وجودة الشخصيات قبل التطوير لاستخدامها في المقارنة بعد التنفيذ.

⸻

4. Mandatory Project Protection & GitHub Backup

حماية المشروع قبل التعديل

قبل تنفيذ أي تغييرات:

* احفظ نسخة احتياطية من المشروع الحالي.
* تحقق من حالة Git والتعديلات المحلية غير المحفوظة.
* لا تتخلص من أي تعديلات سابقة تخصني.
* احفظ الحالة المستقرة الحالية على GitHub.
* أنشئ فرع تطوير مستقل لنظام الشخصيات البشرية.
* لا تحذف النسخة الأصلية.
* لا تستبدل الأنظمة المستقرة دون ضرورة تقنية.
* لا تنفذ تغييرات غير مرتبطة بنطاق العمل.
* حافظ على إمكانية الرجوع إلى النسخة السابقة.
* سجل التعديلات بصورة منظمة داخل Git.
* اختبر جميع التعديلات قبل دمجها بالنسخة الأساسية.
* لا تستخدم أوامر حذف أو إعادة ضبط مدمرة للملفات دون موافقتي.

⸻

5. Unity & Unreal Engine 5 Integration Strategy

استغلال المحركات والأدوات المتوفرة على اللابتوب

يتوفر لدي:

* Unity Engine.
* Unreal Engine 5.

افحص المحركات المثبتة على اللابتوب وإصداراتها، وحدد المحرك المستخدم فعلياً في لعبتي الحالية.

استخدم المحرك الحالي كأساس للتطوير، واستفد من إمكانيات المحرك الآخر والأدوات والأصول المتوافقة عند توفر حلول مرخصة ومناسبة.

تقنيات Unity

استفد من التقنيات التالية بحسب توافقها مع المشروع:

* Unity Humanoid Animation System.
* Unity Animation Rigging.
* Real Human Motion Capture.
* Advanced Blend Trees.
* Motion Matching.
* Root Motion.
* Full Body IK.
* Foot Placement IK.
* Foot Locking.
* Aim IK.
* Look-at IK.
* Animation Layers.
* Avatar Masks.
* Procedural Animation.
* Animation Warping.
* Animation Retargeting.
* AI Navigation.
* Turn-in-Place Animations.
* Active Ragdoll.
* Unity Physics.
* Shader Graph.
* Universal Render Pipeline — URP.
* Unity Profiler.
* Memory Profiler.
* Burst Compiler.
* Job System.

عند عدم توفر إحدى التقنيات كنظام جاهز ومجاني، استخدم مكتبة مفتوحة المصدر متوافقة أو طور نظاماً مخصصاً يحقق النتيجة المطلوبة.

تقنيات Unreal Engine 5

ادرس واستفد من التقنيات التالية عندما تكون مناسبة ومتوافقة ومرخصة:

* MetaHuman.
* Control Rig.
* IK Rig.
* IK Retargeter.
* Motion Matching.
* Pose Search.
* Animation Blueprints.
* Full Body IK.
* Motion Warping.
* Distance Matching.
* Pose Warping.
* Animation Layering.
* Physical Animation.
* Chaos Physics.

يمكن الاستفادة من هذه التقنيات بصورة مباشرة داخل Unreal Engine إذا كان هو المحرك الحالي، أو دراسة آلية عملها وتطبيق حلول مكافئة داخل Unity.

لا تفترض أن جميع الحزم والأصول والأنظمة قابلة للنقل بين المحركين.

تحقق من:

* التوافق التقني.
* تراخيص الاستخدام.
* إمكانية تصدير الأصول.
* توافق الخامات والأنيميشن والهياكل العظمية.
* تأثير الأصول على الأداء.
* دعم المنصات المستهدفة.

لا تحاول دمج محركين كاملين داخل اللعبة دون ضرورة، ولا تغير المحرك الأساسي دون موافقتي.

⸻

6. Human Visual Realism

تطوير الشكل البشري بمستوى AAA

أعد تطوير المظهر البصري للجنود بصورة شاملة.

المطلوب:

* استخدام موديلات بشرية ثلاثية الأبعاد واقعية وعالية الجودة.
* منع استخدام الشخصيات الكرتونية والمجسمات الهندسية البدائية.
* تناسب تشريحي طبيعي للرأس والجسم والأطراف.
* وجوه بشرية واقعية.
* تفاصيل طبيعية للجلد.
* تفاصيل العينين والجفون.
* تحسين شكل الأنف والفم والأذنين.
* تحسين الشعر والحواجب واللحية عند الحاجة.
* استخدام خامات PBR.
* استخدام Normal Maps.
* استخدام Roughness/Smoothness Maps.
* استخدام Ambient Occlusion Maps.
* استخدام خامات جلد بشرية واقعية ومتوافقة مع نظام العرض المستخدم.
* منع المظهر البلاستيكي أو الاصطناعي للجلد.
* تحسين تفاعل الجلد والملابس مع الإضاءة والظلال.
* تحسين تفاصيل الملابس العسكرية.
* إظهار تجاعيد الملابس.
* إظهار تفاصيل الأقمشة والخياطة.
* تحسين الأحذية والخوذ والحقائب والمعدات.
* تحسين تناسق المعدات مع الجسم.
* منع اختراق الملابس والمعدات للجسم بصورة ملحوظة.

تنويع الشخصيات البشرية

لا أريد أن يكون جميع الجنود نسخاً متطابقة من شخصية واحدة.

أنشئ نظام Character Variation يسمح بتنويع:

* الوجوه.
* الأطوال.
* الأوزان.
* البنية الجسدية.
* تفاصيل الشعر واللحية.
* ملامح الوجه.
* تفاصيل الملابس.
* المعدات العسكرية.
* وضعيات الوقوف.
* أسلوب المشي.
* سرعة الحركة.
* تعابير الوجه.
* السلوك الشخصي.

استخدم Modular Character System عندما يكون مناسباً لتقليل استهلاك الذاكرة وإعادة استخدام الأصول بصورة احترافية.

Facial Animation

أضف نظاماً للحركات البشرية الثانوية يشمل:

* Facial Rigging.
* Facial Blend Shapes عند توفرها.
* حركة العينين.
* الرمش الطبيعي.
* حركة الجفون.
* حركة الرأس والرقبة.
* تعابير التوتر والمفاجأة والإرهاق.
* حركة التنفس.
* تغيرات بسيطة في تعابير الوجه حسب حالة الشخصية.

يجب أن تبدو الشخصية حية حتى أثناء الوقوف دون حركة رئيسية.

⸻

7. Mandatory Real Human Motion Capture

استخدام حركات بشرية حقيقية — إلزامي

يجب الاعتماد بصورة أساسية على حركات بشرية حقيقية مسجلة باستخدام Motion Capture، أو مبنية على بيانات حركة بشرية موثوقة.

لا تعتمد على توليد جميع الحركات البشرية بالكود أو تحريك الأطراف بصورة اصطناعية بدائية.

ابحث عن مكتبات Motion Capture المجانية والمرخصة من المصادر المحددة في قسم المصادر المجانية.

أعطِ الأولوية للحركات البشرية المتناسقة والمناسبة للشخصيات العسكرية داخل الألعاب.

تحقق من أن الحركات المختارة مبنية فعلياً على بيانات حركة بشرية، ولا تفترض أن كل Animation جاهز هو Motion Capture.

آلية الاستيراد والدمج

* الحصول على ملفات الحركة بصيغة FBX أو صيغة متوافقة.
* تنزيل الملفات واستيرادها فعلياً داخل المشروع.
* إعداد Humanoid Avatar في Unity عند استخدامه.
* التحقق من صحة Bone Mapping.
* تنفيذ Animation Retargeting.
* معالجة اختلاف أطوال الأطراف.
* معالجة اختلاف أحجام الشخصيات.
* تصحيح اتجاهات العظام والمحاور.
* ضبط Root Transform.
* معالجة اختلاف سرعات الحركات.
* تنظيف وتصحيح الحركات باستخدام Blender أو الأدوات المتاحة عند الحاجة.
* ضبط Animation Loops.
* معالجة الانتقالات بين الحركات.
* دمج الحركات داخل Animator Controller أو Animation Blueprint بحسب المحرك.
* ربط الحركات بنظام التنقل.
* ربط الحركات بالذكاء الاصطناعي.
* اختبار الحركات على الموديلات البشرية الفعلية.

لا تعتبر المهمة مكتملة بمجرد تنزيل أو إضافة ملفات Motion Capture إلى المشروع.

يجب استخدام هذه الملفات فعلياً داخل اللعبة.

استخدم Procedural Animation وIK لتحسين الحركات وتكييفها مع البيئة، وليس لاستبدال الحركات البشرية المسجلة بحركات اصطناعية بدائية.

⸻

8. Advanced Human Locomotion System

إعادة بناء نظام الحركة البشرية

أعد تطوير نظام حركة الجنود بحيث يتحركون مثل البشر الحقيقيين.

استخدم التقنيات المناسبة، ومنها:

* Humanoid Animation System.
* Motion Capture Animations.
* Motion Matching أو Advanced Blend Trees.
* Root Motion.
* Full Body IK.
* Foot Placement IK.
* Foot Locking.
* Animation Rigging.
* Animation Layers.
* Avatar Masks.
* Animation Warping.
* Procedural Animation.
* Aim IK.
* Look-at IK.
* Turn-in-Place Animations.
* Pose Blending.
* Distance Matching عند ملاءمته.
* Active Ragdoll عند الحاجة.

لا تعتمد على تحريك Transform أو NavMeshAgent مع تشغيل أنيميشن منفصل وغير متزامن.

يجب أن يكون انتقال الشخصية متزامناً فعلياً مع خطواتها وحركة جسمها.

حدد نظاماً واضحاً للتحكم بالحركة الفعلية للشخصية، بحيث لا تتعارض حركة الأنيميشن مع NavMeshAgent أو Character Controller أو أنظمة الفيزياء.

يجب تحقيق:

* بداية حركة بشرية طبيعية.
* توقف بشري طبيعي.
* تسارع وتباطؤ تدريجيان.
* انتقالات سلسة بين المشي والركض.
* دوران طبيعي للجسم.
* حركة طبيعية للرأس والكتفين والحوض.
* تغير طول الخطوات بصورة مناسبة.
* منع الدوران المفاجئ حول محور الشخصية.
* منع الحركة الميكانيكية.
* منع القفزات المفاجئة بين الوضعيات.
* منع استمرار الأنيميشن بعد توقف الشخصية.
* منع تحرك الشخصية قبل بدء الحركة المناسبة.

⸻

9. Advanced Foot Placement & Foot Locking

معالجة انزلاق الأقدام — أولوية قصوى

مشكلة انزلاق الأقدام الحالية يجب معالجتها من جذورها.

نفذ نظاماً متكاملاً يشمل:

* Foot IK.
* Foot Locking أثناء ملامسة القدم للأرض.
* Foot Contact Detection.
* Ground Detection.
* Ground Normal Alignment.
* Pelvis Height Adjustment.
* Knee Alignment.
* Step Synchronization.
* Terrain Adaptation.

يجب أن يقوم النظام بما يلي:

* اكتشاف سطح الأرض وارتفاعه واتجاهه.
* ضبط زاوية القدم حسب انحدار السطح.
* تثبيت القدم خلال مرحلة ملامستها للأرض.
* تعديل ارتفاع الحوض حسب مستوى القدمين.
* ضبط انحناء الركبتين بصورة طبيعية.
* منع اختراق الأقدام للأرض.
* منع ارتفاع الأقدام عن الأرض بصورة غير طبيعية.
* منع انزلاق القدم أثناء ثباتها.
* مزامنة سرعة الخطوات مع سرعة انتقال الشخصية.
* معالجة اختلاف ارتفاع القدمين فوق الصخور.
* تحسين الحركة فوق المنحدرات.
* تحسين صعود ونزول الدرج.
* تحسين الحركة فوق الأرض غير المستوية.
* معالجة الانتقال بين الأسطح المختلفة.
* الحفاظ على التوازن أثناء تغيير الاتجاه.
* تحرير القدم المثبتة بصورة طبيعية عند بدء الخطوة التالية.

لا تعالج مشكلة الانزلاق بتغيير سرعة الحركة فقط.

يجب معالجة العلاقة بين الأنيميشن والحركة الفعلية للشخصية وتوقيت ملامسة القدم للأرض.

لا أريد أن يظهر الجندي وكأنه يمشي فوق جهاز مشي أو ينزلق فوق الأرض.

⸻

10. Human Body Mechanics

محاكاة الوزن والكتلة والتوازن البشري

يجب أن يشعر اللاعب بأن الجندي يمتلك جسماً حقيقياً له وزن وكتلة ومركز ثقل.

نفذ ما يلي:

* نقل وزن الجسم بين القدمين.
* ثني الركبتين بصورة طبيعية.
* دوران الحوض والكتفين بصورة متناسقة.
* ميل الجسم أثناء الركض والانعطاف.
* محاكاة القصور الذاتي.
* تسارع وتباطؤ تدريجيان.
* خطوات طبيعية عند التوقف.
* خطوات طبيعية عند تغيير الاتجاه.
* Turn-in-Place Animations.
* الحفاظ على مركز ثقل الجسم بصورة مقنعة.
* إظهار تأثير وزن الملابس والمعدات على الحركة.
* تكيف الحوض والقدمين مع التضاريس.
* استعادة التوازن عند التعثر.
* تحسين توزيع الوزن أثناء الوقوف.
* منع الدوران الميكانيكي المفاجئ.
* منع الحركات المبالغ بها وغير الطبيعية.

يجب ألا يبدو الجندي كمجسم خفيف يتحرك برمجياً دون وزن أو توازن.

⸻

11. Advanced Motion Capture Animation Library

مكتبة متكاملة ومتنوعة للحركات البشرية

أنشئ مكتبة واسعة من الحركات البشرية المناسبة للعبة.

الحركة الأساسية

* المشي البطيء.
* المشي الطبيعي.
* المشي السريع.
* الركض بسرعات مختلفة.
* الانطلاق التدريجي.
* التوقف التدريجي.
* التوقف المفاجئ بحركة بشرية طبيعية.
* تغيير الاتجاه.
* الالتفاف أثناء الوقوف.
* الالتفاف أثناء الحركة.
* الحركة الجانبية.
* الحركة الخلفية.
* الانتقال بين المشي والركض.
* خطوات قصيرة وطويلة بحسب الحالة.

وضعيات الجسم

* الوقوف الطبيعي.
* الانحناء.
* الركوع.
* الزحف.
* الجلوس عند ملاءمته للبيئة.
* النهوض من الوضعيات المختلفة.
* تعديل وضعية الجسم أثناء الوقوف.
* نقل الوزن بين القدمين.
* الانتقال الطبيعي بين جميع الوضعيات.

التفاعل الحركي مع البيئة

* صعود ونزول الدرج.
* المشي فوق المنحدرات.
* تجاوز العوائق المناسبة.
* التفاعل مع الصخور.
* الحركة فوق التضاريس غير المستوية.
* التعثر.
* استعادة التوازن.
* تغيير وضعية الجسم حسب طبيعة الأرض.

الحركات البشرية الثانوية

* التنفس.
* الرمش.
* الالتفات.
* النظر حول الشخصية.
* تحريك الرأس والعينين.
* تعديل وضعية اليدين.
* تعديل وضعية الكتفين.
* حركات الانتظار الطبيعية.
* حركات الإرهاق.
* ردود أفعال جسدية متنوعة.

الحركات المرتبطة بأنظمة القتال الحالية داخل اللعبة

* حمل السلاح بصورة طبيعية.
* الانتقال بين وضعيات حمل السلاح.
* تناسق اليدين والذراعين والكتفين.
* أنيميشن التصويب.
* أنيميشن إطلاق النار.
* أنيميشن إعادة التعبئة.
* ردود أفعال الجسم المرتبطة بأحداث اللعبة.
* الانتقال الطبيعي بين الحركة والأنيميشن القتالي.
* الحفاظ على توافق الأنيميشن مع الأسلحة الحالية.

لا تغير نظام الأسلحة الحالي إلا بالقدر الضروري لربط الأنيميشن الجديد به.

Animation Variation System

امنع تكرار نفس الأنيميشن بصورة آلية لجميع الجنود.

استخدم:

* Animation Variations.
* Animation Blending.
* اختلاف توقيتات بدء الحركات.
* اختلاف وضعيات الانتظار.
* اختلافات مناسبة في أسلوب الحركة.
* اختلافات في سرعة الاستجابة.
* اختلافات في تعابير الوجه.
* اختيار حركات متنوعة بحسب حالة الشخصية.

يجب ألا تؤدي هذه الاختلافات إلى انزلاق الأقدام أو فقدان مزامنة الحركة.

⸻

12. Advanced Human Reaction System

واقعية ردود أفعال الإنسان

طور نظاماً متكاملاً لردود الأفعال البشرية داخل اللعبة.

يجب أن تتغير ردود أفعال الشخصية حسب:

* حالة الشخصية الحالية.
* وضعية الجسم.
* اتجاه الحدث داخل اللعبة.
* طبيعة الحدث.
* مستوى الإرهاق الافتراضي.
* مستوى التوتر.
* خصائص الشخصية.
* الحركة الحالية.
* البيئة المحيطة.

أضف ردود أفعال متنوعة تشمل:

* المفاجأة.
* الارتباك.
* التردد.
* الخوف الافتراضي.
* التوتر.
* الالتفات عند سماع الأصوات.
* التفاعل مع الأحداث المفاجئة.
* التفاعل مع الانفجارات والمؤثرات الموجودة داخل اللعبة.
* ردود الأفعال الجسدية المرتبطة بنظام الضرر الحالي.
* التعثر.
* فقدان التوازن.
* استعادة التوازن.
* الانتقال بين الحركة والفيزياء.
* حركات الإرهاق.
* التغيرات المناسبة في تعابير الوجه.
* ردود أفعال الرأس والكتفين والجذع والأطراف.

استخدم Reaction Animation Variations لمنع تكرار نفس ردة الفعل عند جميع الشخصيات.

لا تجعل ردود الأفعال فورية أو متطابقة بصورة آلية.

حافظ على الانتقالات الطبيعية بين الأنيميشن وردود الأفعال والفيزياء، دون مبالغة أو حركات غير بشرية.

⸻

13. Human-Like Artificial Intelligence

تطوير الذكاء الاصطناعي البشري للعدو

لا أريد عدواً يتحرك وفق مجموعة أوامر ثابتة ومتكررة بصورة واضحة.

أريد شخصيات افتراضية مستقلة تمتلك سلوكاً بشرياً مقنعاً ضمن أنظمة اللعبة.

طور نظام الذكاء الاصطناعي الحالي باستخدام الأنظمة المناسبة، مثل:

* Behavior Trees.
* Hierarchical State Machines.
* Utility AI.
* Perception System.
* Memory System.
* Character Personality Profiles.
* Context-Based Animation Selection.

اختر المعمارية الأنسب للمشروع، ولا تضف جميع الأنظمة دون حاجة.

الإدراك البشري الافتراضي

يجب أن تمتلك الشخصية:

* مجال رؤية محدوداً.
* إدراكاً مرتبطاً بخط الرؤية.
* قدرة سمع افتراضية مرتبطة بأحداث اللعبة.
* ذاكرة محدودة للأحداث.
* اختلافات في الانتباه.
* اختلافات في سرعة الاستجابة.
* إدراكاً يتأثر بالبيئة والعوائق.

امنع معرفة العدو بموقع اللاعب بصورة سحرية أو غير مبررة.

لا تجعل العدو يرى من خلال الجدران أو الصخور أو العوائق.

تنويع السلوك البشري

أضف خصائص افتراضية متنوعة للشخصيات، تشمل:

* مستوى الانتباه.
* سرعة الاستجابة.
* مستوى الثقة.
* التردد.
* التوتر.
* الإرهاق.
* اختلافات الشخصية.
* مستوى الخبرة داخل اللعبة.
* تنوع ردود الأفعال.

يجب أن تتغير قرارات الشخصيات وفق حالة اللعبة، مع تجنب التكرار الميكانيكي.

اسمح بأخطاء بشرية افتراضية مدروسة تخدم واقعية اللعب وتوازنه، دون تحويل العدو إلى شخصية عشوائية أو غير منطقية.

دمج الذكاء الاصطناعي مع الحركة

* ربط حالة الشخصية بالأنيميشن المناسب.
* اختيار الحركة حسب السرعة والاتجاه والوضعية.
* معالجة الانتقال بين حالات الذكاء الاصطناعي.
* مزامنة القرارات مع حركة الجسم.
* منع الانتقالات المفاجئة.
* منع تحرك الشخصية دون أنيميشن مناسب.
* منع استمرار حركة المشي بعد التوقف.
* إضافة حركات انتظار والتفات متنوعة.
* الحفاظ على استمرارية الحركة عند تغير الحالة.
* منع تكرار السلوك الحركي بصورة آلية.

يجب أن يعمل الذكاء الاصطناعي والحركة وردود الأفعال والفيزياء كنظام واحد متكامل.

⸻

14. Advanced Environmental Interaction

واقعية التفاعل مع المحيط

يجب ألا تكون البيئة مجرد خلفية رسومية تتحرك الشخصية فوقها دون تفاعل.

طور نظام التفاعل مع البيئة الحالية، بما يشمل:

* اكتشاف التضاريس.
* اكتشاف العوائق.
* التكيف مع المنحدرات.
* التكيف مع الصخور.
* التكيف مع الدرج.
* التفاعل مع الجدران.
* التفاعل مع الأبواب الموجودة.
* التفاعل مع الأجسام الموجودة في البيئة.
* تعديل وضعية الجسم بحسب المساحة المتاحة.
* ضبط اتجاه الرأس والنظر نحو الأحداث المحيطة.
* التفاعل مع الأصوات.
* التفاعل مع المؤثرات الموجودة داخل اللعبة.
* منع اختراق الجدران والأجسام.
* منع مرور الشخصيات من خلال بعضها.
* الحفاظ على مسافات طبيعية بين الشخصيات.
* تحسين الحركة في المساحات الضيقة.
* تحسين التفاعل الطبيعي بين الجنود.
* ضبط وضعيات اليدين والجسم عند التفاعل مع الأجسام، باستخدام IK عند الحاجة.

لا تغير تصميم الخرائط أو البيئة الحالية لتنفيذ هذه الميزة إلا عند الضرورة التقنية وبأقل تغيير ممكن.

⸻

15. Advanced Character Physics

الفيزياء البشرية المتقدمة

استخدم الأنظمة المناسبة لتحقيق تفاعل جسدي طبيعي ومستقر، ومنها:

* Ragdoll Physics.
* Active Ragdoll.
* Physical Animation.
* Secondary Motion.
* Joint Constraints.
* Character Collision System.

المطلوب:

* انتقال سلس بين الأنيميشن والفيزياء.
* محاكاة وزن الجسم.
* محاكاة وزن الملابس والمعدات.
* حركة ثانوية طبيعية للأحزمة.
* حركة ثانوية للحقائب والمعدات.
* ضبط حدود حركة المفاصل بصورة تشريحية طبيعية.
* تحسين تصادم أجزاء الجسم.
* منع اختراق الجسم للأرض والجدران.
* منع اهتزاز الشخصيات بسبب أخطاء الفيزياء.
* منع تطاير الأجسام بصورة غير طبيعية.
* منع تشوه الأطراف.
* منع الحركات المبالغ بها.
* الحفاظ على استقرار الشخصية أثناء التفاعل مع البيئة.
* استخدام الفيزياء بصورة متدرجة حسب المسافة وإمكانيات الجهاز.

لا تستخدم الفيزياء بطريقة تؤدي إلى فقدان السيطرة على الأنيميشن أو انخفاض الأداء بصورة غير مقبولة.

⸻

16. Unified Human NPC Architecture

دمج الأنظمة الخمسة داخل نظام موحد

يجب ألا تكون أنظمة الشكل والحركة والذكاء الاصطناعي وردود الأفعال والفيزياء والتفاعل مع البيئة مجرد إضافات منفصلة.

أنشئ بنية متكاملة تربط بين:

* Character Visual System.
* Character Identity System.
* Motion Capture System.
* Locomotion System.
* Foot Placement System.
* Body Mechanics System.
* Facial Animation System.
* Reaction System.
* AI Perception System.
* AI Decision System.
* Environmental Interaction System.
* Character Physics System.
* Performance Management System.

استخدم بنية قابلة للصيانة والتطوير وإعادة الاستخدام.

امنع تعارض الأنظمة على التحكم بنفس العظام أو حركة الشخصية.

حدد المسؤولية البرمجية لكل نظام، وآلية تبادل البيانات بين الأنظمة، وأولوية الحركة والفيزياء وردود الأفعال.

ابدأ بتطوير جندي واحد داخل مرحلة الغابة الحالية حتى يصل إلى أفضل مستوى ممكن من الواقعية في المحاور الخمسة، ثم عمم النظام على بقية الجنود مع تنويع الشخصيات.

يجب ألا يكون الجندي الأول مجرد نموذج استعراضي منفصل، بل جزءاً فعلياً من اللعبة.

⸻

17. Cross-Platform Optimization

دعم الهاتف والحاسبة وتحسين الأداء

يجب أن يستهدف النظام المنصات التالية:

* Android.
* iOS.
* Windows.

إذا كانت اللعبة الحالية تعمل عبر المتصفح، حافظ على طريقة الوصول الحالية قدر الإمكان، وافحص توافق WebGL أو تقنية النشر الحالية مع الأجهزة المستهدفة.

عند استخدام Unity، أعطِ الأولوية لـ Universal Render Pipeline — URP إذا كان مناسباً للمشروع والمنصات المستهدفة.

لا تغير Render Pipeline مستقراً دون دراسة أثر ذلك على اللعبة الأصلية.

استخدم التقنيات المناسبة، ومنها:

* Character LOD.
* Optimized Skinned Meshes.
* Animation Culling.
* Adaptive IK Quality.
* Distance-Based Animation Updates.
* Platform-Specific Texture Compression.
* Optimized Bone Counts.
* Texture Streaming.
* GPU Skinning عند ملاءمته.
* Object Pooling.
* Occlusion Culling.
* Frustum Culling.
* Adaptive Physics Quality.
* Shared Materials.
* Texture Atlases عند ملاءمتها.
* Unity Profiler.
* Memory Profiler.
* Burst Compiler وJob System عند الحاجة.

مستويات الجودة المتكيفة

أضف مستويات جودة مناسبة لإمكانيات الأجهزة:

* Low.
* Medium.
* High.
* Ultra.

حافظ على واقعية الحركة البشرية الأساسية في جميع المستويات.

يمكن تخفيض:

* دقة الخامات.
* عدد المضلعات.
* تفاصيل الملابس الثانوية.
* جودة الظلال.
* تفاصيل الوجه عند المسافات البعيدة.
* معدل تحديث الأنيميشن للشخصيات البعيدة.
* المؤثرات الفيزيائية الثانوية.
* جودة بعض أنظمة IK للشخصيات البعيدة.

لكن يجب الحفاظ على:

* الحركة البشرية الطبيعية.
* مزامنة الخطوات.
* تثبيت الأقدام.
* التوازن البشري.
* الانتقالات الأساسية.
* ردود الأفعال.
* السلوك البشري المقنع.

خصوصاً للجنود القريبين من اللاعب.

لا تجعل نسخة الهاتف تحتوي على جنود يتحركون بصورة روبوتية بحجة تحسين الأداء.

قارن الأداء قبل التطوير وبعده باستخدام أدوات القياس الفعلية.

حدد أهداف الأداء المناسبة للأجهزة المستهدفة بناءً على إمكانياتها، ولا تدّعِ تحقيق معدل إطارات معين دون قياس فعلي.

⸻

18. Mandatory Zero-Budget Development

الميزانية الإلزامية: صفر دولار

الميزانية المخصصة لشراء الأصول والحزم والاشتراكات والخدمات الخارجية هي:

0 USD

يمنع شراء:

* موديلات الشخصيات.
* حزم الأنيميشن.
* مكتبات Motion Capture.
* الخامات.
* الأدوات الإضافية.
* الاشتراكات.
* الخدمات الخارجية.
* حزم الذكاء الاصطناعي.
* حزم الفيزياء.

استخدم حصراً:

* إمكانيات المحركات المجانية المتاحة ضمن التراخيص المناسبة.
* الأصول المجانية والمرخصة.
* Motion Capture المجاني.
* المكتبات مفتوحة المصدر.
* الأدوات المجانية.
* الأنظمة البرمجية المخصصة.
* المصادر التي تسمح باستخدام الأصول داخل الألعاب التجارية.

لا تستخدم خدمات تجريبية مؤقتة تتطلب الدفع لاحقاً لاستمرار عمل اللعبة.

لا تستخدم أصولاً مقرصنة أو مسروقة أو مستخرجة من ألعاب أخرى دون ترخيص.

لا تستخدم أصولاً تمنع الاستخدام التجاري.

لا تستبدل جودة الشخصيات المطلوبة بمجسمات بدائية بحجة أن الميزانية صفر.

عند عدم توفر نظام احترافي مجاني جاهز، ابحث عن بديل مفتوح المصدر أو طور نظاماً مخصصاً.

إذا احتاج أصل مجاني إلى تسجيل دخول أو موافقة يدوية أو صلاحية تنزيل، حدد الرابط والخطوة المطلوبة مني، واستمر في بقية الأعمال التي لا تتطلب تدخلي.

إذا تعذر تحقيق متطلب معين دون تكلفة، وضح القيد وابحث عن أفضل بديل مجاني، ولا تشترِ أي شيء.

⸻

19. Mandatory Free Asset & Motion Capture Sources

المصادر المجانية المعتمدة للبحث والتنفيذ

لا تقتصر على المصادر المذكورة، وابحث عن مصادر مجانية أفضل عند توفرها.

Motion Capture والأنيميشن البشري

Adobe Mixamo

Mixamo⁠

Rokoko Free Motion Capture

Motion capture for animation, research & robotics⁠

حزمة حركات المشي والركض:

Rokoko mocap: 16 free walk and run cycle animations⁠

CMU Motion Capture Database

mocap.cs.cmu.edu⁠

Unity Asset Store

Unity Asset Store⁠

Human Basic Motions FREE

Human Basic Motions FREE | 3D Animations | Unity Asset Store⁠

ActorCore

actorcore.reallusion.com⁠

استخدم الأصول المجانية فقط التي تسمح تراخيصها بالاستخدام المطلوب.

DeepMotion

AI Motion Capture & Body Tracking⁠

استخدمه فقط إذا توفرت إمكانية مجانية مناسبة ومرخصة تجارياً، دون اشتراك أو التزام بالدفع.

موديلات الشخصيات البشرية والجنود

Fab

Fab⁠

Sketchfab

sketchfab.com⁠

ابحث عن موديلات الجنود البشرية الواقعية والمجهزة بهياكل عظمية مناسبة للأنيميشن.

أمثلة مرشحة للفحص:

American Soldier Rigged:

AMERICAN SOLDIER RIGGED - Download Free 3D model by RedVeil studio @matheofrelin3⁠

Soldier – Doctortex:

Soldier - Download Free 3D model by doctortex⁠

Military Character Kit:

Military Character Kit 1.1 CC0 - Download Free 3D model by britdawgmasterfunk⁠

هذه الأصول مرشحة للفحص وليست إلزامية، ويجب التحقق من توفرها وجودتها وتراخيصها قبل الاستخدام.

تصميم وتعديل الشخصيات

MakeHuman

www.makehumancommunity.org⁠

Blender

www.blender.org⁠

استخدم الأدوات المجانية لتحسين الموديلات وتعديل الوجوه والأجسام والملابس والهياكل العظمية والخامات والأنيميشن.

الخامات المجانية

Poly Haven

Poly Haven⁠

الأنظمة والمكتبات مفتوحة المصدر

GitHub

GitHub · Change is constant. GitHub keeps you ahead. · GitHub⁠

ابحث عن أنظمة مجانية ومفتوحة المصدر مناسبة لـ:

* Motion Matching.
* Foot IK.
* Foot Locking.
* Animation Warping.
* Procedural Animation.
* Character Physics.
* Active Ragdoll.
* Facial Animation.
* AI Systems.
* Character Optimization.

تحقق من تراخيص المكتبات وجودتها وتوافقها مع إصدار المحرك والمشروع قبل دمجها.

لا تكتفِ بأول أصل مجاني تجده، بل قارن بين الأصول المتاحة واختر الأعلى جودة وواقعية والأفضل أداءً.

لا تعتبر مجرد ذكر رابط أو اسم حزمة دليلاً على دمجها.

يجب تنزيل الأصول المناسبة واستيرادها واستخدامها فعلياً داخل اللعبة.

⸻

20. Asset Licensing & Documentation

توثيق الأصول والتراخيص

أنشئ ملفاً داخل المشروع باسم:

THIRD_PARTY_LICENSES.md

يجب أن يتضمن:

* اسم الأصل أو المكتبة.
* اسم صاحب الأصل.
* رابط المصدر.
* إصدار الأصل إن وجد.
* نوع الترخيص.
* السماح بالاستخدام التجاري.
* السماح بالتعديل.
* السماح بالاستخدام داخل المحرك الحالي.
* متطلبات ذكر صاحب الأصل.
* القيود المتعلقة بإعادة التوزيع.
* مكان استخدام الأصل داخل المشروع.

لا تستخدم أي أصل غير واضح الترخيص قبل التحقق منه.

تحقق من أن طريقة حفظ الأصول على GitHub لا تخالف شروط إعادة توزيع الملفات الأصلية.

استخدم الأصول المجانية ضمن الشروط القانونية الخاصة بها.

⸻

21. Mandatory Prohibited Solutions

الحلول الممنوعة بصورة قطعية

يمنع اعتماد الحلول التالية كتنفيذ نهائي:

* استخدام مجسمات هندسية بدائية لتمثيل الجنود.
* استخدام شخصيات كرتونية.
* استخدام شخصيات مؤقتة باعتبارها أصولاً نهائية.
* توليد جميع الحركات البشرية بالكود دون Motion Capture.
* تحريك الشخصية دون مزامنة خطواتها.
* استخدام أنيميشن واحد لجميع الجنود.
* إخفاء مشكلة انزلاق الأقدام بتغيير سرعة الحركة فقط.
* إضافة حزم غير مستخدمة فعلياً.
* تنفيذ تحسينات شكلية دون معالجة المشاكل الأساسية.
* الادعاء باستخدام Motion Capture دون وجود ملفات حركة حقيقية مدمجة.
* الادعاء بتحقيق الواقعية دون اختبارها أثناء اللعب.
* اعتبار نجاح تشغيل الكود دليلاً على نجاح الواقعية.
* اعتبار نجاح عملية Build دليلاً على اكتمال المشروع.
* إنشاء مشروع تجريبي منفصل وتسليمه بدلاً من اللعبة الأصلية.
* استبدال اللعبة الحالية بلعبة جديدة.
* تغيير الخرائط أو البيئة دون ضرورة.
* حذف الأنظمة المستقرة.
* شراء الأصول أو الحزم أو الاشتراكات.
* استخدام أصول مقرصنة.
* استخدام أصول مخالفة للتراخيص.
* الادعاء بإجراء اختبارات لم يتم تنفيذها.
* نشر نسخة غير مستقرة باعتبارها نسخة نهائية.

⸻

22. Mandatory Acceptance Criteria

شروط القبول والاختبار الفعلي

لا أعتبر المهمة مكتملة بمجرد إضافة الحزم أو كتابة الأكواد أو نجاح عملية Build.

يجب تحقيق النتائج التالية داخل مرحلة الغابة الفعلية:

واقعية الشكل

* ظهور الجنود بمظهر بشري واقعي واحترافي.
* تناسب طبيعي لأجزاء الجسم.
* جودة مقنعة للوجوه والجلد والملابس.
* تنوع واضح بين الشخصيات.
* عدم ظهور المظهر الكرتوني أو البلاستيكي.

واقعية الحركة

* استخدام حركات Motion Capture بشرية حقيقية.
* عدم ظهور انزلاق ملحوظ للأقدام.
* عدم ظهور حركة روبوتية.
* عدم ارتفاع الجنود بصورة غير طبيعية عن الأرض.
* عدم اختراق الأقدام للتضاريس.
* عدم وجود انتقالات مفاجئة بين الحركات.
* ظهور وزن الجسم والتوازن بصورة مقنعة.
* حركة طبيعية فوق المنحدرات والتضاريس.
* دوران والتفاف بشريان طبيعيان.
* تناسق حركة الرأس والكتفين والحوض والأطراف.
* تنوع الحركات وعدم تطابقها بين الجنود.

واقعية ردود الأفعال

* ردود أفعال متنوعة ومناسبة لأحداث اللعبة.
* انتقالات طبيعية بين الأنيميشن وردود الأفعال.
* عدم تكرار ردة الفعل نفسها بصورة آلية.
* استجابة جسدية مقنعة.
* استقرار الفيزياء.

واقعية الذكاء الاصطناعي

* سلوك بشري مقنع وغير متكرر بصورة آلية.
* إدراك محدود وواقعي للمحيط.
* عدم معرفة موقع اللاعب بصورة غير مبررة.
* اختلاف سرعة الاستجابة والسلوك بين الشخصيات.
* مزامنة قرارات الذكاء الاصطناعي مع حركة الجسم.

واقعية التفاعل مع المحيط

* تكيف طبيعي مع التضاريس.
* حركة طبيعية فوق الصخور والمنحدرات.
* تفاعل مناسب مع العوائق.
* منع اختراق الجدران والأجسام بصورة ملحوظة.
* تفاعل طبيعي بين الشخصيات.
* تفاعل مقنع مع أحداث اللعبة والفيزياء.

الحفاظ على اللعبة والأداء

* الحفاظ على الخرائط والبيئة الأصلية.
* الحفاظ على نظام التحكم.
* الحفاظ على الأسلحة.
* الحفاظ على الكاميرا والواجهات.
* عدم حدوث تراجع في الوظائف المستقرة.
* استقرار الأداء على المنصات المستهدفة.
* عدم وجود انهيارات أو أخطاء تمنع اللعب.

يجب أن تكون جميع هذه الأنظمة متكاملة أثناء اللعب الفعلي، وليس داخل مشاهد استعراضية منفصلة.

⸻

23. Actual Gameplay Testing & Performance Validation

الاختبارات الفعلية

اختبر الجنود داخل مرحلة الغابة الحالية:

* من مسافات قريبة.
* من مسافات متوسطة.
* من مسافات بعيدة.
* من زوايا مشاهدة مختلفة.
* أثناء الوقوف.
* أثناء المشي.
* أثناء الركض.
* أثناء الالتفاف.
* أثناء التوقف.
* أثناء تغيير الوضعيات.
* أثناء التفاعل مع التضاريس.
* أثناء التفاعل مع الصخور والمنحدرات.
* أثناء أحداث اللعبة.
* أثناء وجود عدة جنود في الوقت نفسه.

اختبر كذلك:

* انزلاق الأقدام.
* اختراق الأجسام.
* مزامنة الأنيميشن.
* انتقالات الحركة.
* استقرار الفيزياء.
* استهلاك الذاكرة.
* استهلاك CPU وGPU.
* معدل الإطارات.
* أوقات تحميل الشخصيات.
* تأثير عدد الجنود على الأداء.
* توافق التعديلات مع الوظائف السابقة.

استخدم Unity Profiler أو أدوات التحليل المناسبة للمحرك المستخدم.

قارن النتائج قبل التطوير وبعده.

سجل نتائج الاختبارات الفعلية، ولا تدّعِ نجاح الاختبارات على أجهزة لم يتم اختبارها.

إذا تعذر اختبار جهاز Android أو iOS أو Windows بصورة فعلية، حدد ذلك بوضوح وجهز قائمة بالاختبارات التي يجب أن أجريها على أجهزتي.

⸻

24. Mandatory Actual Implementation Workflow

ترتيب التنفيذ الإلزامي

نفذ العمل بالترتيب التالي:

1. فحص المشروع الحالي وملفاته المحلية وGitHub.
2. فحص المحركات المثبتة على اللابتوب.
3. تحديد المحرك المستخدم فعلياً.
4. حفظ النسخة الاحتياطية والحالة المستقرة.
5. إنشاء فرع تطوير مستقل.
6. تشخيص أسباب الحركة الروبوتية والمظهر غير الواقعي.
7. تسجيل حالة الشخصيات والأداء قبل التطوير.
8. البحث عن أفضل موديلات بشرية مجانية.
9. البحث عن أفضل مكتبات Motion Capture مجانية.
10. التحقق من التراخيص والتوافق.
11. تنزيل الأصول واستيرادها.
12. إعداد الهياكل العظمية وإعادة استهداف الحركات.
13. تطوير جندي واحد داخل اللعبة الحالية.
14. تحسين الشكل البشري والخامات.
15. إعادة بناء نظام الحركة.
16. معالجة انزلاق الأقدام.
17. تطوير نظام الوزن والتوازن.
18. تطوير نظام ردود الأفعال.
19. تطوير الذكاء الاصطناعي البشري.
20. تطوير التفاعل مع المحيط.
21. تطوير الفيزياء البشرية.
22. دمج جميع الأنظمة الخمسة.
23. اختبار الجندي الأول داخل مرحلة الغابة.
24. معالجة المشاكل المكتشفة.
25. تعميم النظام على بقية الجنود.
26. تنويع الشخصيات والحركات والسلوك.
27. تحسين الأداء للهاتف والحاسبة.
28. إجراء اختبارات عدم تضرر الوظائف السابقة.
29. مقارنة النتائج قبل التطوير وبعده.
30. معالجة المشاكل النهائية.
31. تجهيز نسخة قابلة للعب والاختبار.
32. حفظ التعديلات وتوثيقها على GitHub.
33. تجهيز النسخة للنشر وفق آلية النشر الحالية.
34. تسليم النسخة المحدثة وتقرير الاختبارات.

لا تكتفِ بإعداد الخطط أو تقديم الاقتراحات أو كتابة أمثلة برمجية.

نفذ العمل فعلياً داخل ملفات المشروع باستخدام الأدوات والمحركات المتاحة.

إذا واجهت مشكلة تقنية، ابحث عن حل مناسب واستمر بالأعمال التي تستطيع تنفيذها.

لا تطلب تدخلي إلا عند الحاجة إلى صلاحيات أو تسجيل دخول أو إجراء لا تستطيع تنفيذه بنفسك.

لا تتوقف عند أول مشكلة إذا كان بإمكانك متابعة بقية الأعمال بصورة آمنة.

⸻

25. Final Delivery & Deployment

التسليم والنشر النهائي

بعد اكتمال التنفيذ والاختبارات:

* تحقق من استقرار اللعبة.
* تحقق من عدم تضرر الوظائف السابقة.
* تحقق من دمج جميع الأنظمة المطلوبة.
* تحقق من استخدام الأصول والحركات فعلياً.
* تحقق من تراخيص الأصول.
* احفظ جميع التعديلات على GitHub.
* حافظ على النسخة الأصلية وإمكانية الرجوع إليها.
* جهز نسخة محدثة قابلة للعب.
* انشر النسخة على رابط اللعبة الحالي إذا كانت طريقة النشر الحالية تدعم ذلك، وبعد اجتياز الاختبارات اللازمة.
* إذا تعذر الحفاظ على رابط اللعبة بسبب اختلاف تقنيات البناء أو النشر، وضح السبب قبل تغيير الرابط.
* أرسل لي رابط النسخة المحدثة حتى أختبرها بنفسي على أجهزتي.

لا تستبدل النسخة المستقرة بنسخة غير مختبرة.

تقرير التسليم الإلزامي

قدم تقريراً نهائياً يوضح:

* المشاكل التي تم اكتشافها.
* الأسباب الفعلية للحركة الروبوتية السابقة.
* الأنظمة التي تم تطويرها.
* الملفات الرئيسية التي تم تعديلها.
* الموديلات البشرية المستخدمة.
* أسماء مكتبات Motion Capture المستخدمة.
* مصادر الأصول والحزم.
* تراخيص الأصول.
* الأنظمة البرمجية المخصصة.
* تقنيات Unity المستخدمة.
* تقنيات Unreal Engine 5 التي تمت الاستفادة منها، إن وجدت.
* طريقة معالجة انزلاق الأقدام.
* طريقة محاكاة الوزن والتوازن.
* طريقة دمج الذكاء الاصطناعي مع الحركة.
* طريقة تطوير ردود الأفعال.
* طريقة تطوير التفاعل مع البيئة.
* نتائج الاختبارات الفعلية.
* نتائج تحليل الأداء.
* مقارنة قبل التطوير وبعده.
* المنصات التي تم اختبارها فعلياً.
* المنصات التي لم يتم اختبارها.
* المشاكل والقيود المتبقية.
* أي متطلبات لم يتم تحقيقها بالكامل وأسباب ذلك.
* رابط النسخة المحدثة.
* الأمور التي يجب عليّ اختبارها على أجهزتي.

⸻

26. Final Mandatory Instructions

التعليمات النهائية غير القابلة للتجاوز

الأولوية القصوى هي تطوير العدو والشخصيات البشرية داخل لعبتي الحالية.

لا تنتقل إلى تطوير الحلقات الأربع عشرة.

لا تنتقل إلى توسيع الخرائط.

لا تعِد تصميم البيئة.

لا تغير الأسلحة أو الواجهات أو التحكم أو الوظائف المستقرة دون ضرورة تقنية.

لا تشترِ أي شيء.

لا تنشئ لعبة جديدة.

لا تستبدل اللعبة الأصلية بمشروع استعراضي.

استغل أقصى الإمكانيات المتاحة في Unity وUnreal Engine 5 والأدوات المجانية والمصادر مفتوحة المصدر، ضمن التوافق التقني والتراخيص المناسبة.

يجب أن يكون معيار النجاح الأساسي هو الواقعية التي يلاحظها اللاعب أثناء مواجهة العدو فعلياً.

لا أريد مجرد جندي يمتلك رسومات جميلة.

لا أريد مجرد جندي يمتلك أنيميشن جيداً.

لا أريد مجرد Bot يمتلك ذكاءً اصطناعياً متقدماً.

أريد شخصية بشرية افتراضية متكاملة تجمع بين:

1. واقعية شكل الإنسان.
2. واقعية حركة الإنسان.
3. واقعية ردود أفعال الإنسان.
4. واقعية الذكاء الاصطناعي.
5. واقعية التفاعل مع المحيط.

يجب أن يمتلك الجندي وزناً وكتلة وتوازناً، ويتحرك بحركات بشرية حقيقية، ويتفاعل مع اللاعب والبيئة والأحداث بصورة طبيعية، ويختلف عن بقية الجنود في مظهره وحركته وسلوكه.

الهدف هو تحقيق أفضل مستوى ممكن من الواقعية البشرية القريبة من ألعاب الحرب الاحترافية AAA، ضمن الإمكانيات المجانية المتاحة، مع الحفاظ على استقرار الأداء ودعم الهاتف والحاسبة.

الميزانية المخصصة للأصول والحزم والاشتراكات والخدمات الخارجية: صفر دولار.

الأولوية للجودة الفعلية والواقعية، وليس سرعة إعلان اكتمال العمل.

لا تعتبر المشروع مكتملاً لمجرد نجاح البرمجة أو البناء أو التشغيل.

لا تنتقل إلى تطوير الحلقات الأربع عشرة قبل أن أختبر نظام العدو الجديد وأوافق على جودة الشخصيات والحركة والتفاعل أثناء اللعب الحقيقي.

أريد نفس لعبتي الحالية، بنفس الخرائط والبيئة والأسلحة والوظائف، ولكن بشخصيات بشرية واقعية بدلاً من الشخصيات الروبوتية.

أريد أن يشعر اللاعب بأنه يواجه بشراً حقيقيين داخل عالم حرب واقعي، وليس روبوتات أو مجسمات تتحرك بطريقة اصطناعية.

احفظ جميع المتطلبات الواردة في هذه الرسالة داخل ملف PROJECT_REQUIREMENTS.md في المشروع، وأنشئ ملف IMPLEMENTATION_PLAN.md لتقسيم العمل إلى مراحل تنفيذية، وملف PROGRESS.md لتوثيق التقدم والمتطلبات المكتملة والمتبقية.

راجع المتطلبات الأصلية باستمرار أثناء التنفيذ، ولا تحذف أو تتجاهل أي متطلب بسبب طول المهمة أو تغير سياق المحادثة.

إذا توقفت جلسة العمل أو انتهى حد الاستخدام، يجب أن تكون جميع تفاصيل التقدم محفوظة بحيث يمكن استئناف التنفيذ من آخر نقطة دون إعادة العمل من البداية.

اختبر كل مرحلة وعالج أخطاءها قبل الانتقال إلى المرحلة التالية، ولا تعتبر أي متطلب مكتملاً دون دليل فعلي على تنفيذه واختباره.

ابدأ الآن بفحص المشروع الفعلي والمحركات المثبتة، ثم انتقل إلى التنفيذ المباشر وفق التعليمات أعلاه.

اضافة اجواء معربه للعبه ومخيفه يعني ك جندي انا يبين انو يمشي بممرات وخنادق يلكه للعدو واماكن تخييم الهم بطريقه لاتخلي الطريق والساحه مفتوحه الى ابعد الحدود   يعني خلي يروح منا ومنا واكثر من طريق بس كل الطرق تؤدي الى روما هههه يعني كلها لمكان واحد
بس مثلاً طريق تخلي بي اشياء مهمه وثاني هم مهمه بس مغلقات بالنهايه لازم يرجع من الطريق الرئيسي حتى يوصل لنقطة النهايه وضيف بعد من يمك شنو تضيف

Mandatory Sequential Multi-Agent Development & Handoff

يعمل المبرمجان بالتناوب على نفس مشروع ECHO ونفس فرع التطوير المشترك develop/echo-realism عبر GitHub، مع الحفاظ على الفرع الأساسي المستقر.

* قبل بدء العمل، اجلب آخر تحديثات الفرع واقرأ PROJECT_REQUIREMENTS.md وIMPLEMENTATION_PLAN.md وPROGRESS.md.
* حدد آخر بند مكتمل وأول بند متبقٍ، واستأنف التنفيذ منه مباشرة دون إعادة العمل من البداية.
* تحقق من التعديلات السابقة وحافظ على ما يعمل بصورة صحيحة.
* بعد كل مرحلة، احفظ التعديلات على GitHub باستخدام Commit واضح وPush ناجح.
* حدّث PROGRESS.md بآخر نقطة وصل إليها العمل، والملفات المعدلة، ونتائج الاختبارات، والأخطاء، والأصول المطلوبة، والخطوة التالية بالتحديد.
* عند قرب انتهاء حصة الاستخدام أو توقف الجلسة، احفظ نقطة الاستكمال فوراً حتى يستطيع المبرمج الآخر متابعة العمل.
* لا يعمل المبرمجان على نفس الفرع في الوقت نفسه. يستلم الثاني بعد حفظ الأول لتعديلاته وتأكيد توقفه.
* لا تحذف أي متطلب من الكليشة، ولا تعتبر أي بند مكتملاً دون دليل على تنفيذه واختباره.
* إذا كانت هناك أصول محلية غير متاحة عبر GitHub، وثّقها ومسار الحصول عليها وترخيصها، ولا تدّعِ اكتمال استيرادها.
* استمر بالتناوب حتى اكتمال جميع المتطلبات والاختبارات وتسليم النسخة القابلة للعب.

المبرمجان ليسا فريقين منفصلين، وإنما يكمل أحدهما عمل الآخر، بنفس المشروع ونفس الأهداف ونفس سجل التقدم.


انت مبرمج الثالث
لاتنسه تدزلي رابط بعد تعديلاتك حتى اجربه ع التلفون 
وتحفظ التعديلات للمبرمجين الباقين حتى يعرفون شسويت ومنين يكملون
## تكليف المبرمج الثاني في هذه الجولة · 28 ديسمبر 2026

تُحفظ نسخة المرفق أعلاه بحروفها، بما فيها تسمية دور زميل آخر في آخرها. التكليف الذي أعطاه المالك لهذه الجلسة يشمل النص أعلاه من العنوان حتى نهاية تعليمات التناوب، ويليه نصّه للمستلم الحالي.

> انت مبرمج الثاني

> من اكلك سلم
> مباشر تكمل حفظ وتسلم للمبرمج الاول وتتوقف عن العمل حتى يكمل وياك وراك تمام؟

> هسه اكو لعبه على المتصفح رابط لنفس اللعبه
> كلشي بيهه تمام ومممتاز
> فقط مشكلتي بالجنود وتفاعلهم ليش ماتعدلون عليهه وتخلون الجنود العدو واقعيين مو افضل ؟

> كمل

> التعديل يكون حسب الكليشه الي ارسلتها الك الخاصه بالجنود ماريد اي نقص منها يتم تطبيقها بدون اي اختصار من الكليشه تمام؟

تبقى البنود الـ26 بكامل تفاصيلها وشروط القبول والأدلة والتراخيص والتسليم مرجعاً. الأولوية لجنود العدو في الغابة نفسها. يبقى طلب الممرات محفوظاً خارج هذا الدور وفق تخصيص المالك الأخير.

## تكليف المالك الأحدث · حماية V87 وحالات الركض الـ18

ECHO – صدى

Advanced AAA Realistic Human Enemy NPC System

Mandatory Original Game Preservation, Sequential Multi-Agent Development & Advanced Human Running System

تعليمات مشتركة وإلزامية للمبرمجين الاثنين

أريد منكما تطوير لعبتي الحالية صدى، وليس إنشاء لعبة جديدة. قبل الانتقال إلى Unity كانت اللعبة ممتازة بالنسبة لي، وكنت راضياً عن البيئة والخرائط والأسلحة والتحكم والكاميرا والأصوات والواجهات وجميع وظائف اللعب. المشكلة الوحيدة التي أريد معالجتها حالياً هي الجنود والشخصيات البشرية وحركتهم وتفاعلهم.

اعتمدا آخر نسخة مستقرة من اللعبة الأصلية قبل الانتقال إلى Unity، وتحققا من تطابق ملفات المشروع معها قبل تعديل أي شيء.

النسخة الأصلية المنشورة للرجوع إليها:
https://echo-iraq.cappedyew32.chatgpt.site/?forest=1&v=87

نسخة الاختبار السابقة للعمل على المحرك:
https://echo-combat-test-v88.cappedyew32.chatgpt.site/?forest=1&v=95

افحصا النسختين وحددا ملفات المصدر الصحيحة، ولا تفترضا أن أي مشروع Unity منفصل يمثل اللعبة الأصلية بالكامل.

آلية العمل المشترك

* يعمل المبرمجان بالتتابع على المشروع نفسه وفرع التطوير نفسه، وليس على لعبتين مختلفتين.
* يبدأ المبرمج الأول بالتنفيذ وفق ترتيب البنود أدناه. عندما يتوقف أو ينتهي رصيده، يحفظ جميع التعديلات على GitHub.
* يسحب المبرمج الثاني آخر تحديث، ويقرأ سجلات التنفيذ، ويواصل من أول نقطة غير مكتملة دون إعادة العمل من البداية.
* قبل كل جلسة: مراجعة Git، وقراءة PROJECT_REQUIREMENTS.md وIMPLEMENTATION_PLAN.md وPROGRESS.md.
* بعد كل مرحلة: اختبار التعديلات، تسجيل Commit واضح، رفعه إلى GitHub، والتحقق من نجاح الرفع.
* يمنع العمل المتزامن على الفرع نفسه بطريقة تسبب تضارباً.
* لا تحذفا أي أصل أو كود إلا بعد التأكد من أنه أصبح غير مستخدم، وأن البديل يعمل، وأن النسخة السابقة محفوظة.
* لا تعتبروا التنزيل أو كتابة الأكواد أو نجاح البناء دليلاً كافياً على اكتمال أي متطلب.
* الميزانية المخصصة للأصول والحزم والخدمات: صفر دولار.

المرجع البصري الأساسي:
Escape from Tarkov – Gameplay Trailer (https://drive.google.com/file/d/1F1fn25E9G4Nda5vnUhmqt34hTvX40EMg/view?usp=drivesdk)

مرجع إضافي للحركة والتفاعل البشري:
BLACK – Gameplay (https://drive.google.com/file/d/1zOXTvMxXvZPSUSYApKymLlNXn3RK_2BK/view?usp=drivesdk)
خصوصاً الدقائق 13–25.

المطلوب استلهام مستوى الواقعية في المراجع، وليس نسخ أصول الألعاب الأخرى أو تغيير هوية لعبتي.

المتطلبات التقنية الإلزامية الـ26

1. الهدف الأساسي للمشروع – Project Objective

العمل بصفتكما فريق تطوير احترافي بخبرة Senior Unity Developer وSenior Unreal Developer وCharacter Technical Artist وAnimation Engineer وMotion Capture Specialist وGame AI Engineer وCharacter Physics Engineer و3D Character Artist وCross-Platform Performance Engineer وQA Engineer.

تحقيق خمسة محاور مترابطة داخل نظام موحد:

1. Human Visual Realism.
2. Human Motion Realism.
3. Human Reaction System.
4. Human-Like Artificial Intelligence.
5. Environmental Interaction.

معالجة الأسباب الجذرية للمظهر الروبوتي والحركات الاصطناعية وانزلاق الأقدام وغياب الوزن والتوازن، وجعل الشخصيات متنوعة ومستقلة ومقنعة أثناء اللعب الفعلي.

إعطاء أولوية خاصة لجميع حالات ركض الجندي، ومعالجتها ضمن نظام الحركة البشري المتكامل، وليس باعتبارها حركة واحدة قابلة للتسريع.

2. الحفاظ الإلزامي على اللعبة الأصلية – Existing Game Preservation

الحفاظ على اللعبة الحالية ومرحلة الغابة والخرائط والتضاريس والأشجار والمباني وتصميم المراحل والأسلحة وإطلاق النار والتحكم والكاميرا والواجهات والمؤثرات والأصوات والإعدادات وجميع الوظائف المستقرة ورابط النشر الحالي متى كان ذلك ممكناً.

لا تغيرا أي نظام غير مرتبط بالشخصيات إلا عند ضرورة تقنية مثبتة وبأقل تعديل ممكن، مع توضيح السبب واختبار عدم تضرر الوظائف السابقة.

لا تعيدا تصميم اللعبة من الصفر، ولا تنقلاها إلى محرك آخر دون موافقتي الصريحة.

3. الفحص الشامل – Comprehensive Project Audit

قبل التنفيذ، افحصا:

* ملفات GitHub والمشروع المحلي وسجل Git والتعديلات السابقة.
* المحرك الفعلي وإصداره وبنية المشروع والمعمارية البرمجية.
* أنظمة الشخصيات والموديلات والخامات وSkeleton وRig.
* ملفات الأنيميشن وAnimator Controllers وState Machines وBlend Trees.
* الحركة والتنقل وNavMeshAgent وCharacter Controller وRoot Motion أو الأنظمة المكافئة في المحرك الحالي.
* الذكاء الاصطناعي والفيزياء والتصادم والتفاعل مع البيئة وتوليد الجنود وإدارتهم.
* أسباب ضعف الواقعية والحركة الروبوتية وانزلاق الأقدام وضعف ردود الأفعال.
* استخدام CPU وGPU والذاكرة.
* توافق Android وiOS وWindows والمتصفح وWebGL.
* آلية البناء والنشر الحالية.
* مكتبة الحركات الحالية ومدى تغطيتها لحالات الركض الـ18 المحددة في البند 11.

سجلا حالة الأداء والمظهر والحركة قبل التطوير للمقارنة الفعلية بعده. لا تعتمدا على التخمين في التشخيص.

4. حماية المشروع – Mandatory Project Protection & GitHub Backup

* حفظ نسخة احتياطية كاملة قبل أي تعديل.
* فحص التعديلات المحلية غير المحفوظة وعدم التخلص منها.
* حفظ الحالة المستقرة على GitHub.
* إنشاء فرع تطوير مستقل لنظام الشخصيات.
* الحفاظ على إمكانية الرجوع إلى النسخة الأصلية.
* عدم حذف الأنظمة المستقرة أو تنفيذ تغييرات خارج النطاق.
* تسجيل التعديلات بصورة منظمة واختبارها قبل دمجها.
* منع أوامر الحذف وإعادة الضبط المدمرة دون موافقتي.
* التحقق من عدم وجود ملفات مكررة أو أصول قديمة غير مستخدمة، مع الحفاظ على النسخة الاحتياطية.

5. استراتيجية المحركات – Unity & Unreal Engine 5

افحصا Unity وUnreal Engine 5 المثبتين على اللابتوب، وكذلك المحرك المستخدم فعلياً في النسخة الأصلية. اعتمدا المحرك الحالي أساساً، واستفيدا من الأدوات الأخرى فقط بحسب التوافق والحاجة والترخيص.

تقنيات Unity المناسبة:

* Humanoid Animation، Animation Rigging، Motion Capture، Advanced Blend Trees، Motion Matching، Root Motion.
* Full Body IK، Foot Placement IK، Foot Locking، Aim IK، Look-at IK.
* Animation Layers، Avatar Masks، Procedural Animation، Animation Warping، Animation Retargeting.
* AI Navigation، Turn-in-Place، Active Ragdoll، Unity Physics.
* Shader Graph، URP، Unity Profiler، Memory Profiler، Burst Compiler، Job System.

تقنيات Unreal Engine 5 المناسبة:

* MetaHuman، Control Rig، IK Rig، IK Retargeter.
* Motion Matching، Pose Search، Animation Blueprints، Full Body IK.
* Motion Warping، Distance Matching، Pose Warping، Animation Layering، Physical Animation، Chaos Physics.

يمكن دراسة هذه التقنيات وتطبيق حلول مكافئة داخل المحرك الحالي. تحققوا من التراخيص وإمكانية التصدير وتوافق الخامات والأنيميشن والهياكل العظمية والأداء والمنصات. لا تفترضا أن كل أصل قابل للنقل بين المحركات، ولا تدمجا محركين كاملين دون ضرورة. استخدما مكتبات مجانية أو حلولاً مخصصة عند عدم توفر ميزة جاهزة.

6. واقعية الشكل البشري – Human Visual Realism

* موديلات بشرية ثلاثية الأبعاد عالية الجودة وواقعية، بتناسب تشريحي طبيعي للرأس والجسم والأطراف.
* تفاصيل الوجه والجلد والعينين والجفون والأنف والفم والأذنين والشعر والحواجب واللحية.
* وجوه مكشوفة وواضحة وتفاصيل طبيعية دون مظهر كرتوني أو بلاستيكي.
* خامات PBR وNormal Maps وRoughness/Smoothness وAmbient Occlusion، متوافقة مع نظام العرض والإضاءة والظلال.
* ملابس عسكرية واقعية بتجاعيد وتفاصيل أقمشة وخياطة وأحذية وخوذ وحقائب ومعدات، دون اختراق ملحوظ للجسم.
* Character Variation لتنويع الوجوه والأطوال والأوزان والبنية الجسدية والشعر واللحية والملابس والمعدات والوقفة والمشية والسرعة والتعبيرات والسلوك.
* Modular Character System عند ملاءمته لتقليل الذاكرة.
* Facial Rigging وBlend Shapes عند توفرها، وحركة العينين والجفون والرمش والرأس والرقبة والتنفس وتعبيرات التوتر والمفاجأة والإرهاق.
* يجب أن تبدو الشخصية حية حتى عندما تكون واقفة.

7. الحركة البشرية المسجلة – Mandatory Real Human Motion Capture

الاعتماد أساساً على تسجيلات حركة بشرية حقيقية أو بيانات حركة بشرية موثوقة ومرخصة، لا على تحريك الأطراف بالكود وحده.

* البحث عن مكتبات مجانية مناسبة والتحقق من مصدر الحركة وترخيصها.
* تنزيل واستيراد FBX أو الصيغ المتوافقة فعلياً.
* إعداد Humanoid Avatar والتحقق من Bone Mapping.
* Animation Retargeting ومعالجة اختلاف الأحجام وأطوال الأطراف.
* تصحيح محاور العظام وRoot Transform والسرعات والLoops.
* تنظيف الحركات وتصحيحها باستخدام Blender عند الحاجة.
* معالجة الانتقالات ودمج الحركات في Animator أو Animation Blueprint أو النظام المكافئ.
* ربط الأنيميشن بالتنقل والذكاء الاصطناعي واختباره على الموديلات الفعلية.
* استخدام Procedural Animation وIK لتحسين الحركة المسجلة وتكييفها، لا لاستبدالها.
* يجب أن تكون التسجيلات مستخدمة فعلياً في اللعبة، وليس مجرد ملفات مستوردة وغير مستخدمة.
* التحقق من مصدر كل حركة ركض وعدم اعتبار كل أنيميشن جاهز تسجيلاً بشرياً حقيقياً.

8. نظام الحركة البشرية – Advanced Human Locomotion

استخدام Motion Matching أو Advanced Blend Trees وRoot Motion وFull Body IK وFoot IK وFoot Locking وAnimation Rigging وAnimation Layers وAvatar Masks وAnimation Warping وPose Blending وDistance Matching وTurn-in-Place عند الملاءمة.

* تحديد نظام واحد مسؤول عن انتقال الشخصية لتجنب تعارض Transform والتنقل والأنيميشن والفيزياء.
* مزامنة الإزاحة الفعلية مع الخطوات.
* بداية وتوقف وتسارع وتباطؤ طبيعي.
* انتقال سلس بين المشي والهرولة والركض والركض السريع.
* دوران طبيعي للجسم والرأس والكتفين والحوض.
* تغير طول الخطوة بحسب الحركة.
* منع الدوران المفاجئ والقفزات بين الوضعيات والحركة الميكانيكية.
* منع تحرك الشخصية قبل بدء حركة الجسم، أو استمرار المشي بعد توقفها.
* استخدام حركات مخصصة للانطلاق والتوقف وتغيير الاتجاه، وعدم الاعتماد على تسريع وتدوير حركة ركض واحدة لتغطية جميع الحالات.

9. تثبيت الأقدام – Advanced Foot Placement & Foot Locking

أولوية قصوى:

* Foot IK، Foot Locking، Foot Contact Detection، Ground Detection، Ground Normal Alignment.
* Pelvis Height Adjustment، Knee Alignment، Step Synchronization، Terrain Adaptation.
* اكتشاف ارتفاع السطح واتجاهه وضبط زاوية القدم بحسب الانحدار.
* تثبيت القدم خلال التلامس وتحريرها طبيعياً عند بدء الخطوة التالية.
* تعديل الحوض والركبتين بما يلائم اختلاف الارتفاعات.
* منع الانزلاق والاختراق والارتفاع غير الطبيعي.
* معالجة الصخور والمنحدرات والدرج والأرض غير المستوية والانتقال بين الأسطح.
* الحفاظ على التوازن أثناء تغيير الاتجاه.

لا تحلا مشكلة الانزلاق بتغيير سرعة الحركة فقط؛ عالجا العلاقة بين الأنيميشن والإزاحة وتوقيت تلامس القدم مع الأرض.

يجب تطبيق النظام أثناء المشي والهرولة والركض السريع والركض الجانبي والخلفي والمنحني وجميع الانتقالات.

10. الوزن والتوازن – Human Body Mechanics

* محاكاة وزن الجسم والكتلة ومركز الثقل.
* نقل الوزن بين القدمين وثني الركبتين طبيعياً.
* دوران متناسق للحوض والكتفين.
* ميل الجسم خلال الركض والالتفاف والقصور الذاتي.
* تسارع وتباطؤ وخطوات توقف وتغيير اتجاه طبيعية.
* Turn-in-Place وتوزيع وزن واقعي أثناء الوقوف.
* مراعاة وزن المعدات والملابس.
* تكييف الحوض والأقدام مع التضاريس.
* التعثر واستعادة التوازن.
* منع الدوران الميكانيكي والمبالغة في الحركات.

يجب أن تظهر فروق الوزن والتعب وسرعة الخطوات في حركات الجنود دون حدوث انزلاق أو قفزات غير طبيعية.

11. مكتبة الحركات البشرية – Advanced Motion Capture Animation Library

الحركة الأساسية:

* المشي البطيء والطبيعي والسريع، والركض بسرعات متنوعة.
* الانطلاق والتوقف التدريجي والمفاجئ بصورة بشرية.
* تغيير الاتجاه والالتفاف أثناء الوقوف والحركة.
* الحركة الجانبية والخلفية والانتقال بين المشي والركض وخطوات قصيرة وطويلة.

Mandatory Advanced Human Running System

حالات الركض البشرية الإلزامية الـ18

يجب إنشاء مكتبة متكاملة تشمل الحالات التالية:

1. Jogging: الهرولة الخفيفة الطبيعية.
2. Normal Run: الركض الطبيعي.
3. Sprint: الركض السريع.
4. Equipped Run: الركض أثناء حمل المعدات والسلاح الموجود داخل اللعبة، مع تناسق الحركة المرئية للجذع والذراعين.
5. Crouched Run: الركض مع انحناء الجسم.
6. Backward Run: الركض إلى الخلف.
7. Lateral Run: الركض الجانبي يميناً ويساراً.
8. Diagonal Run: الركض القطري بجميع الاتجاهات المناسبة.
9. Running Turns: الركض مع الالتفاف وتغيير الاتجاه بصورة طبيعية.
10. Uphill & Downhill Running: الركض صعوداً ونزولاً فوق المنحدرات.
11. Uneven Terrain Run: الركض فوق الصخور والتضاريس غير المستوية.
12. Fatigued Running: تغير شكل الركض عند الإرهاق الافتراضي.
13. Limping Run: الركض مع العرج بعد الإصابة داخل اللعبة.
14. Idle-to-Run: الانتقال من الوقوف إلى الركض.
15. Walk-to-Run & Run-to-Walk: الانتقال الطبيعي بين المشي والركض وبالعكس.
16. Running Stop: التباطؤ والتوقف التدريجي والمفاجئ بحركات بشرية مناسبة.
17. Stumble & Recovery: التعثر واستعادة التوازن أثناء الحركة.
18. Run-to-Crouch/Kneel: الانتقال من الركض إلى الانحناء والركوع.

شروط تنفيذ حالات الركض:

* استخدام تسجيلات Motion Capture حقيقية كأساس، مع مراجعة مصدر كل تسجيل.
* اعتماد مكتبات متعددة عند عدم توفر جميع الحالات في مكتبة واحدة.
* التحقق من وجود حركات انطلاق واستمرار وتوقف وانتقالات حقيقية، وليس Run Loop واحداً.
* تنويع أسلوب الحركة بين الجنود دون فقدان مزامنة القدم مع الإزاحة.
* الحفاظ على التوازن وحركة الحوض والكتفين والرأس والأطراف.
* تكييف الحركة مع التضاريس باستخدام IK وFoot Locking والأنظمة المكافئة.
* استخدام التعديل الإجرائي بوصفه مكملاً للتسجيل البشري، وتوثيق أي حالة تعتمد على دمج تسجيلات متعددة.
* تسجيل حالة كل واحدة من الـ18 داخل PROGRESS.md، ومصدرها وملفها ونتيجة اختبارها. يمنع اعتبار المكتبة مكتملة إذا بقيت حالات غير مغطاة.

وضعيات الجسم:

* الوقوف والانحناء والركوع والزحف والجلوس عندما يلائم البيئة.
* النهوض وتعديل الوقفة ونقل الوزن بين القدمين.
* انتقالات طبيعية بين جميع الوضعيات.

التفاعل الحركي:

* صعود ونزول الدرج والمنحدرات وتجاوز العوائق المناسبة.
* الصخور والتضاريس غير المستوية والتعثر واستعادة التوازن.
* تكييف وضعية الجسم مع الأرض.

الحركات الثانوية:

* التنفس والرمش والنظر والالتفات وتحريك الرأس والعينين.
* تعديل وضعيات اليدين والكتفين والانتظار والإرهاق وردود الأفعال المتنوعة.

الأنيميشن المرئي المرتبط بأنظمة القتال الحالية:

* حمل المعدات والأسلحة الموجودة بصورة متناسقة مع حركة الجسم، والانتقالات بين الوضعيات وحركات التصويب والإطلاق وإعادة التعبئة الموجودة داخل اللعبة.
* الحفاظ على أنظمة الأسلحة الحالية وعدم تغيير وظائفها إلا بالقدر الضروري لربط الأنيميشن.
* Animation Variations وBlending وتوقيتات مختلفة للانتظار والحركة والاستجابة والتعبيرات، دون فقدان مزامنة الخطوات.

12. ردود الأفعال – Advanced Human Reaction System

تطوير ردود أفعال متنوعة مرتبطة بحالة الشخصية ووضعيتها وطبيعة الحدث واتجاهه داخل اللعبة والحركة والتوتر والإرهاق والبيئة.

* المفاجأة والارتباك والتردد والخوف والتوتر الافتراضي.
* الالتفات عند سماع الأصوات والتفاعل مع الأحداث والمؤثرات الحالية.
* ردود الأفعال المرئية المرتبطة بنظام الضرر الحالي.
* التعثر وفقدان التوازن واستعادته.
* الانتقال الطبيعي بين الأنيميشن والفيزياء.
* تعابير الوجه وحركات الرأس والكتفين والجذع والأطراف.
* تنويع ردود الأفعال وتوقيتاتها لتجنب الاستجابات الميكانيكية المتطابقة.
* منع المبالغة والانتقالات المفاجئة.
* الحفاظ على طبيعية ردود الأفعال أثناء الركض والانتقال بين الركض والتوقف والوضعيات المختلفة.

13. الذكاء الاصطناعي البشري – Human-Like AI

اختيار المعمارية المناسبة من Behavior Trees وHierarchical State Machines وUtility AI وPerception وMemory وPersonality Profiles وContext-Based Animation Selection دون إضافة أنظمة لا حاجة إليها.

* إدراك افتراضي محدود بالمحيط وخط الرؤية والسمع وأحداث اللعبة.
* منع معرفة موقع اللاعب دون مبرر أو رؤيته من خلال الجدران والصخور.
* ذاكرة محدودة وانتباه متنوع وسرعة استجابة مختلفة.
* خصائص شخصية متنوعة مثل الثقة والتردد والتوتر والإرهاق والخبرة داخل اللعبة.
* سلوك غير مكرر وأخطاء بشرية افتراضية مدروسة تخدم توازن اللعب.
* مزامنة الحالات والقرارات مع الحركة والأنيميشن وردود الأفعال والفيزياء.
* منع الانتقالات المفاجئة والحركة دون أنيميشن مناسب واستمرار المشي بعد التوقف.
* إضافة وضعيات انتظار والتفات متنوعة.
* ربط اختيار الأنيميشن بسرعة الشخصية واتجاهها ووضعية الجسم وحالتها العامة، دون الانتقال الميكانيكي بين حركات الركض.

14. التفاعل مع المحيط – Advanced Environmental Interaction

* اكتشاف التضاريس والعوائق والتكيف مع المنحدرات والصخور والدرج.
* التفاعل مع الجدران والأبواب والأجسام الحالية.
* تعديل وضعية الجسم بحسب المساحة واتجاه النظر نحو الأحداث.
* التفاعل مع الأصوات والمؤثرات الموجودة في اللعبة.
* منع اختراق الجدران والأجسام ومرور الشخصيات عبر بعضها.
* الحفاظ على مسافات طبيعية بين الشخصيات وتحسين الحركة داخل المساحات الضيقة.
* تحسين التفاعل بين الجنود.
* استخدام IK لضبط اليدين والجسم عند التفاعل مع الأجسام.
* اختبار مختلف سرعات الركض على التضاريس والعوائق الطبيعية الموجودة.
* عدم إعادة تصميم البيئة لإنجاز هذا البند إلا عند ضرورة تقنية وبأقل تغيير ممكن.

15. الفيزياء البشرية – Advanced Character Physics

استخدام Ragdoll وActive Ragdoll وPhysical Animation وSecondary Motion وJoint Constraints وCharacter Collision بحسب الحاجة.

* انتقال سلس بين الأنيميشن والفيزياء.
* محاكاة وزن الجسم والملابس والمعدات.
* حركة ثانوية طبيعية للأحزمة والحقائب.
* حدود مفاصل تشريحية طبيعية وتصادم مناسب لأجزاء الجسم.
* منع اختراق الأرض والجدران والاهتزاز والتطاير وتشوه الأطراف.
* منع المبالغة والحفاظ على الاستقرار.
* تدرج جودة الفيزياء حسب المسافة والجهاز دون فقدان السيطرة على الأنيميشن أو الإضرار بالأداء.

16. المعمارية الموحدة – Unified Human NPC Architecture

دمج الأنظمة التالية داخل بنية موحدة قابلة للصيانة وإعادة الاستخدام:

* Character Visual System.
* Character Identity System.
* Motion Capture System.
* Locomotion System.
* Foot Placement System.
* Body Mechanics System.
* Facial Animation System.
* Reaction System.
* AI Perception System.
* AI Decision System.
* Environmental Interaction System.
* Character Physics System.
* Performance Management System.

تحديد مسؤولية كل نظام وتبادل البيانات والأولوية بين الحركة والأنيميشن والفيزياء وردود الأفعال، ومنع تعارض الأنظمة على العظام أو حركة الشخصية.

ابدآ بجندي واحد داخل مرحلة الغابة الفعلية، وليس مشهداً معزولاً، ثم عمما النظام بعد نجاحه مع تنويع الشخصيات.

يجب أن تكون حالات الركض الـ18 جزءاً من Locomotion System المتكامل، لا إضافة منفصلة عنه.

17. الأداء وتوافق المنصات – Cross-Platform Optimization

دعم Android وiOS وWindows، والمحافظة على طريقة الوصول الحالية عبر المتصفح عندما يكون ذلك ممكناً. تقييم URP عند استخدام Unity وعدم تغيير Render Pipeline مستقراً دون دراسة.

استخدام التقنيات المناسبة:

* Character LOD وOptimized Skinned Meshes وAnimation Culling.
* Adaptive IK وDistance-Based Animation Updates.
* Platform-Specific Texture Compression وOptimized Bone Counts وTexture Streaming وGPU Skinning.
* Object Pooling وOcclusion Culling وFrustum Culling.
* Adaptive Physics Quality وShared Materials وTexture Atlases.
* Profiler وMemory Profiler وBurst وJob System عند الحاجة.

إعداد مستويات Low وMedium وHigh وUltra. يمكن تخفيض دقة الخامات والمضلعات والظلال وتفاصيل الوجه البعيدة والفيزياء الثانوية وتحديث الأنيميشن البعيد، لكن يجب الحفاظ على طبيعية الحركة ومزامنة الخطوات وتثبيت الأقدام والتوازن وردود الأفعال والسلوك الأساسي، خصوصاً للشخصيات القريبة.

قياس الأداء قبل التطوير وبعده، وعدم الادعاء بتحقيق FPS معين دون اختبار حقيقي.

18. الميزانية الإلزامية – Mandatory Zero-Budget Development

الميزانية: 0 USD.

يمنع شراء الموديلات والأنيميشن والخامات والأدوات والحزم والاشتراكات والخدمات الخارجية وحزم الذكاء الاصطناعي والفيزياء.

استخدما الأدوات المجانية والمصادر المفتوحة والأصول المجانية التي تسمح بالاستخدام التجاري، أو طوّرا أنظمة مخصصة عند الحاجة.

يمنع استخدام الأصول المقرصنة أو المستخرجة من ألعاب أخرى دون ترخيص، أو خدمات تجريبية تتطلب الدفع لاحقاً، أو أصول تمنع الاستخدام التجاري.

إذا احتاج أصل مجاني إلى تسجيل دخول أو صلاحية يدوية، حددا الرابط والخطوة المطلوبة واستمرا ببقية الأعمال الآمنة. إذا تعذر تحقيق متطلب مجاناً، وثقا القيد وابحثا عن بديل دون شراء شيء.

19. المصادر المجانية – Mandatory Free Asset & Motion Capture Sources

المصادر ذات الأولوية لحركات الركض

1. Adobe Mixamo
https://www.mixamo.com/ (https://www.mixamo.com/?utm_source=chatgpt.com)

البحث عن الحركات المناسبة باستخدام كلمات البحث Rifle Run وRifle Sprint وRifle Strafe وCrouch Run وغيرها، ومراجعة نتائج البحث الفعلية ومصدر تسجيل كل حركة.

مرجع الترخيص المجاني للاستخدام التجاري:
https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html (https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html?utm_source=chatgpt.com)

2. Rokoko – 16 Free Walk & Run Cycles
https://www.rokoko.com/resources/rokoko-mocap-16-free-walk-and-run-cycle-animations (https://www.rokoko.com/resources/rokoko-mocap-16-free-walk-and-run-cycle-animations?utm_source=chatgpt.com)

حركات مشي وركض بشرية مسجلة فعلياً بصيغة FBX، قابلة لإعادة الاستهداف ومرخصة للاستخدام التجاري.

المكتبة الموسعة:
https://www.rokoko.com/resources/download-263-rokoko-motion-capture-assets (https://www.rokoko.com/resources/download-263-rokoko-motion-capture-assets?utm_source=chatgpt.com)

3. ACCAD – Ohio State University Motion Capture
https://accad.osu.edu/research/motion-lab/mocap-system-and-data (https://accad.osu.edu/research/motion-lab/mocap-system-and-data?utm_source=chatgpt.com)

الأولوية لمجموعات Male 1 Running وMale 2 Running، ومراجعة مجموعات BVH والحركات المسجلة ذات الصلة.

تحتوي المكتبة على تسجيلات للركض والانطلاق والتوقف والالتفاف والركض الخلفي وتغيير الاتجاه والانتقال بين الركض والمشي والانحناء.

قائمة Male 2 Running:
https://accad.osu.edu/sites/accad.osu.edu/files/ACCAD_mocap_Data_Male2_Running.pdf

الترخيص: CC BY 3.0، مع ذكر المصدر.

4. 100STYLE – Ian Mason
https://www.ianxmason.com/100style/ (https://www.ianxmason.com/100style/?utm_source=chatgpt.com)

مكتبة حركات بشرية مسجلة تشمل 100 أسلوب للحركة، بسرعة تسجيل 60 إطاراً بالثانية، مع ملفات BVH للركض الأمامي والخلفي والجانبي والانتقالات.

مجموعات مرشحة: Neutral وCrouched وBentForward وBentKnees وLimpLeft وLimpRight وBalance.

الترخيص: CC BY 4.0 مع ذكر مصدر البيانات.

يجب فحص مكتبة الأصول التي نزّلناها سابقاً قبل إعادة تنزيل أي ملف، وتجنب تكرار الحركات ونماذج الشخصيات.

المصادر الإضافية للحركات البشرية:

* Rokoko: https://www.rokoko.com/
* CMU Motion Capture: https://mocap.cs.cmu.edu/ (https://mocap.cs.cmu.edu/?utm_source=chatgpt.com)
* Unity Asset Store: https://assetstore.unity.com/
* Human Basic Motions FREE: https://assetstore.unity.com/packages/3d/animations/human-basic-motions-free-154271
* ActorCore: https://actorcore.reallusion.com/
* DeepMotion: https://www.deepmotion.com/ (فقط عند توفر خيار مجاني يسمح بالاستخدام التجاري دون اشتراك مدفوع).

الموديلات البشرية والمعدات:

* Fab: https://www.fab.com/
* Sketchfab: https://sketchfab.com/
* American Soldier Rigged: https://sketchfab.com/3d-models/american-soldier-rigged-5b1967e7f83547be8a1c3ae656ab1ad4
* Soldier – Doctortex: https://sketchfab.com/3d-models/soldier-2efdbacef9ca4d45846e16bebba05e03
* Military Character Kit CC0: https://sketchfab.com/3d-models/military-character-kit-11-cc0-bf37b98b99534ed2b5eb4507f0564e1d

الأدوات والخامات:

* MakeHuman: https://www.makehumancommunity.org/
* Blender: https://www.blender.org/
* Poly Haven: https://polyhaven.com/
* GitHub: https://github.com/

ابحثا أيضاً عن مصادر أفضل ومكتبات مفتوحة لـMotion Matching وFoot IK وFoot Locking وAnimation Warping وProcedural Animation وCharacter Physics وActive Ragdoll وFacial Animation وAI وCharacter Optimization.

المصادر المذكورة مرشحة وليست جميع أصولها معتمدة تلقائياً. تحققا من التراخيص والجودة والتوافق والأداء قبل التنزيل والدمج. قارنا البدائل، واستخدما الأصول الموجودة لدينا عندما تكون مناسبة لتجنب التكرار.

لا تفترضا أن كل حالة من حالات الركض متوفرة جاهزة ضمن مصدر واحد. المطلوب فحص التغطية الفعلية والبحث عن تسجيلات بديلة عند وجود نقص.

20. التراخيص والتوثيق – Asset Licensing & Documentation

إنشاء THIRD_PARTY_LICENSES.md داخل المشروع، وتسجيل:

* اسم الأصل أو المكتبة وصاحبها ورابط المصدر والإصدار.
* نوع الترخيص والسماح بالاستخدام التجاري والتعديل والاستخدام في المحرك الحالي.
* متطلبات ذكر صاحب الأصل وقيود إعادة التوزيع.
* مكان استخدام الأصل داخل المشروع.

عدم استخدام أصل غير واضح الترخيص، والتحقق من أن حفظ ملفات الأصول على GitHub مسموح حسب ترخيصها. توثيق طريقة استرجاع الأصول المسموح استخدامها إذا لم يكن رفع ملفاتها الخام مسموحاً.

إنشاء RUNNING_ANIMATION_MATRIX.md لتوثيق حالات الركض الـ18، بحيث يسجل لكل حالة:

* مصدر الحركة واسم ملفها الأصلي.
* الترخيص وإثبات مصدر Motion Capture.
* صيغة الملف والحالة بعد الاستيراد وإعادة الاستهداف.
* ارتباطه بنظام الحركة داخل اللعبة.
* حالة تثبيت الأقدام والتوازن والانتقالات.
* نتيجة الاختبار الفعلي وأي نقص متبقٍ.

21. الحلول الممنوعة – Mandatory Prohibited Solutions

يمنع:

* المجسمات الهندسية البدائية والشخصيات الكرتونية والمؤقتة كحل نهائي.
* الاعتماد على الأنيميشن الاصطناعي وحده دون Motion Capture.
* الحركة دون مزامنة الخطوات أو استخدام حركة واحدة لجميع الجنود.
* تسريع أو تدوير حركة ركض واحدة واعتبارها بديلاً عن جميع حالات الركض.
* إخفاء الانزلاق بتغيير السرعة فقط.
* إضافة حزم غير مستخدمة أو تحسينات سطحية.
* الادعاء بدمج Mocap دون ملفات حركة حقيقية مستخدمة.
* اعتبار نجاح الكود أو البناء أو التشغيل دليلاً على تحقيق الواقعية.
* تسليم مشروع تجريبي منفصل بدلاً من اللعبة الأصلية.
* تغيير الخرائط والبيئة أو حذف الأنظمة المستقرة دون ضرورة.
* شراء أصول أو استخدام أصول مقرصنة أو مخالفة للتراخيص.
* الادعاء بإجراء اختبارات غير منفذة أو نشر نسخة غير مستقرة باعتبارها نهائية.

22. شروط القبول – Mandatory Acceptance Criteria

داخل مرحلة الغابة الفعلية يجب التحقق من:

واقعية الشكل:

* تناسب تشريحي طبيعي ووجوه وجلد وملابس واقعية.
* تنوع ملحوظ وعدم ظهور مظهر كرتوني أو بلاستيكي.

واقعية الحركة:

* Motion Capture حقيقي مستخدم أثناء اللعب.
* عدم وجود انزلاق ملحوظ أو حركة روبوتية أو ارتفاع غير طبيعي أو اختراق للتضاريس.
* انتقالات سلسة ودوران طبيعي ووزن وتوازن مقنع.
* حركة طبيعية على المنحدرات وتناسق الرأس والكتفين والحوض والأطراف.
* عدم تطابق حركة جميع الجنود.
* تغطية حالات الركض الـ18 واختبارها واحدة تلو الأخرى.
* ظهور فرق واضح وطبيعي بين المشي والهرولة والركض والركض السريع.
* انتقالات واقعية عند بدء الركض والتوقف والالتفاف والانحناء والعرج، دون استخدام تغيير سرعة الحركة وحده كحل.

ردود الأفعال:

* تنوع مناسب للأحداث وانتقالات طبيعية واستجابة جسدية مقنعة وفيزياء مستقرة.

الذكاء الاصطناعي:

* سلوك وإدراك مقنعان، وعدم معرفة مكان اللاعب بصورة غير مبررة، وتنوع الاستجابة، ومزامنة القرارات مع حركة الجسم.

التفاعل مع المحيط:

* تكيف مع العوائق والصخور والمنحدرات، وعدم الاختراق الملحوظ، وتفاعل طبيعي بين الشخصيات ومع أحداث اللعبة.

الحفاظ على اللعبة:

* الخرائط والبيئة والأسلحة والتحكم والكاميرا والواجهات مستقرة دون تراجع أو أخطاء تمنع اللعب، مع أداء مناسب للمنصات المستهدفة.

23. الاختبار الفعلي – Actual Gameplay Testing & Performance Validation

اختبار الجنود داخل الغابة من مسافات قريبة ومتوسطة وبعيدة وزوايا مختلفة، أثناء الوقوف والمشي والركض والالتفاف والتوقف وتغيير الوضعيات وأحداث اللعب والتفاعل مع الصخور والمنحدرات والعوائق، ومع عدة جنود في الوقت نفسه.

تنفيذ اختبار منفصل لكل حالة ركض من الحالات الـ18، ثم اختبار الانتقالات بينها داخل اللعب الفعلي.

قياس:

* انزلاق القدم واختراق الأجسام ومزامنة الحركة وانتقالاتها.
* مقدار تحرك القدم أثناء ثباتها على الأرض.
* تطابق الإزاحة الفعلية مع خطوات الركض.
* استقرار الجسم والتوازن والفيزياء فوق الأرض المستوية والمنحدرات والتضاريس غير المستوية.
* CPU وGPU والذاكرة وFPS وأوقات التحميل وتأثير عدد الجنود.
* عدم تضرر الوظائف السابقة.

استخدام أدوات Profiler المناسبة ومقارنة النتائج قبل التطوير وبعده. مقارنة لقطات اللعب الفعلية مع الفيديو المرجعي، لا المشاهد الاستعراضية المعزولة.

عدم الادعاء باختبار منصات لم يتم اختبارها. تجهيز خطوات محددة لاختبار Android وiOS وWindows على أجهزتي عند تعذر الاختبار المباشر.

24. ترتيب التنفيذ الإلزامي – Actual Implementation Workflow

1. فحص المشروع المحلي وGitHub.
2. فحص المحركات المثبتة.
3. تحديد المحرك الفعلي.
4. حفظ النسخة الاحتياطية والحالة المستقرة.
5. إنشاء فرع تطوير مستقل.
6. تشخيص الحركة الروبوتية والمظهر غير الواقعي.
7. تسجيل الحالة والأداء قبل العمل.
8. اختيار الموديلات البشرية المجانية.
9. اختيار مكتبات Motion Capture الحقيقية المجانية، والتحقق من تغطية حالات الركض الـ18.
10. التحقق من التراخيص والتوافق.
11. تنزيل الأصول واستيرادها.
12. إعداد Rig وإعادة استهداف الحركات.
13. تطوير جندي واحد داخل اللعبة الحالية.
14. تحسين الشكل والخامات.
15. إعادة بناء الحركة ودمج حالات الركض والانتقالات المطلوبة.
16. معالجة انزلاق الأقدام.
17. تطوير الوزن والتوازن.
18. تطوير ردود الأفعال.
19. تطوير الذكاء الاصطناعي البشري.
20. تطوير التفاعل مع المحيط.
21. تطوير الفيزياء البشرية.
22. دمج المحاور الخمسة.
23. اختبار الجندي الأول وجميع حالات الركض داخل الغابة.
24. معالجة المشاكل المكتشفة.
25. تعميم النظام على بقية الجنود.
26. تنويع الشخصيات والحركات والسلوك.
27. تحسين الأداء للهاتف والحاسبة.
28. اختبار عدم تضرر الوظائف السابقة.
29. مقارنة قبل التطوير وبعده.
30. معالجة المشاكل النهائية.
31. تجهيز نسخة قابلة للعب.
32. حفظ التعديلات وتوثيقها على GitHub.
33. تجهيز النسخة للنشر بطريقة النشر الحالية.
34. تسليم النسخة المحدثة وتقرير الاختبارات.

لا تكتفيا بالخطط أو الأمثلة البرمجية أو الاقتراحات. نفذا داخل المشروع الفعلي، وعند مواجهة عائق تابعا الأعمال الأخرى التي يمكن تنفيذها بأمان، ولا تطلبا تدخلي إلا عند الحاجة الفعلية لصلاحيات أو إجراء يدوي.

25. التسليم والنشر – Final Delivery & Deployment

بعد اكتمال التنفيذ والاختبارات:

* التحقق من استقرار اللعبة وعدم تضرر الوظائف السابقة.
* التحقق من دمج الأنظمة واستخدام الأصول والحركات فعلياً وصحة تراخيصها.
* حفظ جميع التعديلات على GitHub مع إمكانية الرجوع.
* تجهيز نسخة قابلة للعب ونشرها على الرابط الحالي عند دعم طريقة النشر لذلك واجتياز الاختبارات.
* توضيح السبب إذا تعذر الحفاظ على الرابط قبل تغييره.
* إرسال الرابط لي للاختبار.
* عدم استبدال النسخة المستقرة بنسخة غير مختبرة.

تقرير التسليم يشمل:

* المشاكل وأسباب الحركة الروبوتية.
* الأنظمة والملفات المعدلة والموديلات ومكتبات Motion Capture ومصادرها وتراخيصها.
* الحلول المخصصة وتقنيات المحرك ومعالجة انزلاق القدم والوزن والتوازن.
* طريقة دمج الذكاء الاصطناعي والحركة وردود الأفعال والبيئة.
* نتائج الاختبارات الفعلية والأداء والمقارنة قبل وبعد.
* نتائج اختبار كل حالة من حالات الركض الـ18.
* المنصات المختبرة وغير المختبرة.
* القيود والمتطلبات المتبقية وأسبابها.
* رابط النسخة وما ينبغي عليّ اختباره.

26. التعليمات النهائية الإلزامية – Final Mandatory Instructions

* الأولوية المطلقة هي تطوير نظام الجنود والشخصيات داخل لعبتي الأصلية.
* يمنع إنشاء لعبة جديدة أو تسليم مشروع استعراضي أو نقل اللعبة بالكامل إلى محرك آخر دون موافقتي.
* يمنع تطوير الحلقات أو توسيع الخرائط أو إعادة تصميم البيئة قبل اعتمادي نظام الشخصيات.
* الحفاظ على الأسلحة والواجهات والتحكم والأصوات والوظائف المستقرة.
* منع الشراء والتكرار والأصول غير المرخصة.
* تحقيق المحاور الخمسة متكاملة بأفضل جودة ممكنة ضمن الإمكانيات المجانية ودعم الهاتف والحاسبة.
* جميع حالات الركض الـ18 جزء إلزامي من هذه المواصفات ولا يجوز تجاهل بعضها أو استبدالها بحركة واحدة.
* المرجع النهائي هو جودة الواقع الذي يشعر به اللاعب أثناء اللعب، وليس نجاح الكود وحده.

احفظا هذه الرسالة كاملة في PROJECT_REQUIREMENTS.md.

أنشئا:

* IMPLEMENTATION_PLAN.md لجميع مراحل التنفيذ.
* PROGRESS.md لتسجيل كل متطلب وحالته ودليل تنفيذه ونتيجة اختباره والملفات المعدلة والأخطاء المتبقية وآخر Commit والخطوة التالية الدقيقة.
* RUNNING_ANIMATION_MATRIX.md لتوثيق تغطية واختبار حالات الركض الـ18.
* THIRD_PARTY_LICENSES.md لتوثيق تراخيص جميع الأصول والمكتبات.

لكل متطلب حالة واضحة:

* لم يبدأ.
* قيد التنفيذ.
* منفذ ولم يختبر.
* منفذ ومختبر فعلياً.
* متعذر مع توضيح السبب والبديل.

عند انتهاء جلسة أحد المبرمجين أو نفاد رصيده، يجب أن تكون جميع التفاصيل محفوظة ومرفوعة ليتمكن المبرمج الثاني من المتابعة فوراً من آخر نقطة دون تكرار العمل.

ابدآ بفحص اللعبة الأصلية وحماية النسخة المستقرة، ثم نفذا البنود الـ26 وجميع حالات الركض الـ18 بالتتابع. لا أريد تغيير اللعبة التي أحببتها. أريد نفس صدى، لكن بجنود بشريين واقعيين، يمتلكون وزناً وتوازناً، ويمشون ويركضون ويتفاعلون بطريقة طبيعية في جميع حالات اللعب، وأختبرهم بنفسي قبل الانتقال لأي تطوير آخر.

تم التسليم الك كمل

## ECHO – Professional Game Source Code Research & Human NPC Improvement

أريد منك دراسة الأكواد المصدرية المتاحة رسمياً للألعاب والمحركات الاحترافية، وعدم الاكتفاء بمشاهدة فيديوهات اللعب أو تجربة حلول عشوائية.

اعتمد المصادر التالية كنقطة بداية:

1. DOOM 3 – Source Code
    https://github.com/id-Software/DOOM-3
2. Unreal Engine – Game Animation Sample
    https://dev.epicgames.com/documentation/unreal-engine/game-animation-sample-project-in-unreal-engine
3. Daniel Holden – Motion Matching
    https://github.com/orangeduck/Motion-Matching (https://github.com/orangeduck/Motion-Matching?utm_source=chatgpt.com)
4. Three.js – Soldier Animation & Blending
    https://github.com/mrdoob/three.js/blob/dev/examples/webgl_animation_skinning_blending.html (https://github.com/mrdoob/three.js/blob/dev/examples/webgl_animation_skinning_blending.html?utm_source=chatgpt.com)

المطلوب إلزامياً:

* البحث أيضاً عن مشاريع ألعاب واقعية مفتوحة المصدر ومكتبات احترافية حديثة.
* قراءة الأكواد الفعلية وفهم كيفية بناء أنظمة الشخصيات، وليس الاكتفاء بقراءة وصف المشاريع.
* دراسة Motion Capture وMotion Matching وRoot Motion وFoot Locking وFull Body IK والانتقالات الحركية.
* دراسة حركة الجسم والوزن والتوازن وتنوع ردود الأفعال وسلوك الشخصيات الافتراضية والفيزياء والتفاعل مع البيئة.
* مقارنة هذه الأنظمة بالكود الحالي للعبة صدى وتحديد أسباب ضعف الواقعية والحركة الروبوتية.
* اختيار أفضل الحلول المتوافقة مع المحرك الحالي، وتكييفها ودمجها فعلياً داخل اللعبة الأصلية.
* التحقق من تراخيص الأكواد والأصول والبيانات بصورة منفصلة، وعدم استخدام أكواد مسربة أو أصول غير مرخصة.
* اختبار النتيجة داخل مرحلة الغابة ومقارنتها بالمراجع المرئية السابقة مثل BLACK وEscape from Tarkov.
* الحفاظ على جميع وظائف اللعبة الأصلية، ودعم الهاتف والحاسبة، والالتزام بميزانية صفر دولار.
* حفظ التعديلات ونتائج الاختبارات على GitHub حتى يستطيع المبرمج الثاني متابعة العمل من نفس النقطة.

هذه التعليمات مكملة للكليشة الأساسية ذات الـ26 بنداً وليست بديلاً عنها. أريد الاستفادة من خبرات مطوري الألعاب الاحترافية للوصول إلى أفضل واقعية بشرية ممكنة داخل صدى، دون نسخ الألعاب الأخرى أو تغيير هوية لعبتي.

https://drive.google.com/drive/folders/1pOYPOnEisWXS4oQBREVxG4DogvDdPNH3

هذا رابط بكوكل درايف اذا ماكدرت تشوف المقاطع من روابطها

اريد تنفيذ هل شي وهذا امر الك صارم لاتتوقف اذا ماتنفذ كل الي بهاي الكليشه

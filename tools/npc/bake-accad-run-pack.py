"""Append measured ACCAD and 100STYLE locomotion to the ECHO motion bank."""
import argparse
import json
from pathlib import Path
from runpy import run_path

import numpy as np

from capture import Take

retarget = run_path(str(Path(__file__).with_name("bake-motion.py")))["retarget"]
CAPTURES = {
    "runFromIdle": ("Male2_C1_StandToRun", (50, 105), "d026465c5db9008975563e5adf69a96c50480edffa91ac5817bb5af69acdf11f"),
    "runToIdle": ("Male2_C2_RunToStand", (13, 60), "a5ce87def5ebb74267329b75c1221975efb1834e84bde257534d377d2655d63f"),
    "runAccad": ("Male2_C3_Run", (20, 32, 44), "ef33bc8c0c3472f35cb01f494265bdf383dcff006efbe88d0762ab1572f0021c"),
    "runToWalk": ("Male2_C4_RunToWalk", (13, 50), "aeed23dc64b38ba5e935c75bb67340cca6bae75801ebc03debb36ea9cd929589"),
    "walkToRun": ("Male2_C5_WalkToRun", (26, 65), "329b6dadf6d8e4a10394371a95f349dbd879844da7bbde8c2529e6ef7e487326"),
    "runToCrouch": ("Male2_C26_RunToCrouch", (12, 50), "2d5b5782504e7d89ed9ffd43a3b9c756d9b04f0f0eef831d526c27381f06436a"),
    "crouchToRun": ("Male2_C27_CrouchToRun", (14, 55), "67ad5fb4289d8e90129fbba5b8adb6a44b4d38bc849312b0731e92bd6f1b435b"),
}
STYLE = {
    "sideRunLeft": ("Neutral_SR", (544, 556, 587), "804046d4d29109515fa3f6268f85873bab1dc3d08b87dabbe644eddbf00aec71"),
    "sideRunRight": ("Neutral_SR", (2701, 2728, 2740), "804046d4d29109515fa3f6268f85873bab1dc3d08b87dabbe644eddbf00aec71"),
    "crouchedRun": ("Crouched_FR", (532, 553, 576), "8ec7db28feddd2bb1de3d6ab52a55d5675f76e41c564ff748eb9672c6abf4622"),
    "limpRunLeft": ("LimpLeft_FR", (1546, 1572, 1592), "779c8ea0f1b20e82cdd057e02090abed5fc682ee6b785a43aee607b76a67197d"),
    "limpRunRight": ("LimpRight_FR", (540, 560, 587), "c206f2a64ed8b2ee0cbc5402180703e4deb39b63192e01ff458504eb1ffca6d8"),
    "bentRun": ("BentForward_FR", (476, 499, 518), "41a0af3d005660c307eacbcd7ac957d2c294a255ab037064ea7e519d20ed4213"),
}
FAST_CAPTURES = {
    "runOpen": ("Male1_C03_Run", (10, 20, 30), "90bec698aea33584e4792d581946c1452d7cad0a29a4ee2656df0e04613bb95a"),
    "backRunOpen": ("Male1_C07_RunBack", (23, 32, 39), "2acfe7c5997985404b8b4cf43db08fdf253202361131f2a0a9fe1d0dd328df90"),
    "runLoaded": ("Male1_C22_RunWithBox", (7, 15, 23), "6bf3509f59d9c89ecefd9219886f94fa4bae582b174156ea12d97b41493abeeb"),
    "sprintAccad": ("ericrun", (94, 124, 155), "9e7a6f0af9b93a605b9c5197a4d1b19613fd024ffa6709f70bb19ccd420d499f"),
    "jogNeutral": ("Neutral_FR", (478, 505, 529), "f46ca526027a3654c8939a0123413f6008906fb32125d5e885eafcaa830831cb"),
    "jogLoaded": ("Heavyset_FR", (809, 838, 867), "767ed93875609d9dfe54cf55d42912b2be3d8f5df9cf9ec6c417a2cf18b2fd87"),
    "backFromIdle": ("Male2_C6_StandToRunBackwards", (92, 143), "2949339a5714ace255c245a5749ea24d80cb23b54d31180b225d505c576d42c8"),
    "backToIdle": ("Male2_C8_RunBackwardsToStand", (24, 83), "c7ca309daa8afc3b2e101d87c01512750d08b890c042bdf21bc51b2785f4e180"),
}
STYLE_JOINTS = {"Spine1":"Chest2"}
SPRINT_JOINTS = {"Hips":"root", "Head":"head", "Neck":"neck", "Spine1":"upperback"}
for side in ("Right", "Left"):
    STYLE_JOINTS.update({
        side + canonical: side + captured
        for canonical, captured in zip(
            ("UpLeg", "Leg", "Foot", "ToeBase", "Arm", "ForeArm", "Hand"),
            ("Hip", "Knee", "Ankle", "Toe", "Shoulder", "Elbow", "Wrist")
        )
    })
    SPRINT_JOINTS.update({
        side + canonical: side[0].lower() + captured
        for canonical, captured in zip(
            ("UpLeg", "Leg", "Foot", "ToeBase", "Arm", "ForeArm", "Hand"),
            ("femur", "tibia", "foot", "toes", "humerus", "radius", "hand")
        )
    })



def bake(folder, bank, output, fast_only=False):
    data = bank.read_bytes()
    size = int.from_bytes(data[:4], "little")
    table = json.loads(data[4:4 + size])
    fields = table["fields"]
    if table["schema"] != 1 or table["scale"] != 8192 or len(fields) != 40:
        raise ValueError("Unsupported ECHO bank")
    body = data[4 + size:]
    selections = FAST_CAPTURES if fast_only else CAPTURES | STYLE
    for name, (source, frames, digest) in selections.items():
        style = name in STYLE or name in ("jogNeutral", "jogLoaded")
        joints = SPRINT_JOINTS if name == "sprintAccad" else STYLE_JOINTS if style else None
        take = Take(folder, source, skip_reference=False,
                    ear_axis=(1, 0, 0) if joints else (0, -1, 0),
                    joint_names=joints)
        if take.digest != digest:
            raise ValueError(f"Unexpected recording: {source}")
        across = take.p["LeftUpLeg"] - take.p["RightUpLeg"]
        axis = np.cross(across, take.shoulder - take.hip)
        take.xyz["Hips"] = axis / np.linalg.norm(axis, axis=1)[:, None]
        if len(frames) == 3 and not all(
            any(a <= f < b for a, b in take.contact[i % 2])
            for i, f in enumerate(frames)
        ):
            raise ValueError(f"Unmatched support phase: {source}")
        info, payload = retarget(take, frames)
        info["frames"] = list(frames)
        if not info["loop"]:
            # Keep planted feet and stance height under the live controller.
            # A standing/crouching take can otherwise double-apply hip travel.
            samples = np.frombuffer(payload, dtype="<i2").reshape(-1, len(fields)).copy()
            retained = {"lean", "spine", "shoulderRoll", "chin", "look", "ear"}
            samples[:, [i for i, field in enumerate(fields) if field not in retained]] = 0
            payload = samples.tobytes()
        elif name == "runLoaded":
            # Transfer the loaded gait while keeping the game's rifle grip.
            samples = np.frombuffer(payload, dtype="<i2").reshape(-1, len(fields)).copy()
            samples[:, [i for i, field in enumerate(fields) if "wrist" in field or "elbow" in field]] = 0
            payload = samples.tobytes()
        existing = table["clips"].get(name)
        if existing:
            offset = existing["offset"]
            if existing != {**info, "offset": offset} or body[offset * 2:offset * 2 + len(payload)] != payload:
                raise ValueError(f"Existing bank contains a different {name}")
        else:
            table["clips"][name] = {**info, "offset": len(body) // 2}
            body += payload
        print(json.dumps(table["clips"][name], sort_keys=True))
    header = json.dumps(table, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    output.write_bytes(len(header).to_bytes(4, "little") + header + body)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for argument in ("folder", "bank", "output"):
        parser.add_argument(argument, type=Path)
    parser.add_argument("--fast-only", action="store_true")
    bake(**vars(parser.parse_args()))

"""Append upper-body motion from the two ACCAD Male2 running turns."""
import argparse
import json
from pathlib import Path
from runpy import run_path

import numpy as np

from capture import Take

retarget = run_path(str(Path(__file__).with_name("bake-motion.py")))["retarget"]
# Cuts span the approach step, planted change of direction and exit step.
TURNS = {
    "runTurnLeft": ("Male2_C11_RunTurnLeft90", (13, 49), 1,
                    "e78291c4690cd6ae1f7ce36d58085c03f22509f644cc7ebc84f0531e65c648de"),
    "runTurnRight": ("Male2_C14_RunTurnRight90", (15, 53), -1,
                     "38de8423a49d359a55d6ba90ee9b43ea212cb7d8fd27409d9c2c825f03364b29"),
}


def bake(folder, bank, output):
    data = bank.read_bytes()
    size = int.from_bytes(data[:4], "little")
    table = json.loads(data[4:4 + size])
    fields = table["fields"]
    if table["schema"] != 1 or table["scale"] != 8192 or len(fields) != 40:
        raise ValueError("Unsupported ECHO bank")
    body = data[4 + size:]
    for name, (source, frames, direction, digest) in TURNS.items():
        take = Take(folder, source, skip_reference=False, ear_axis=(0, -1, 0))
        if take.digest != digest:
            raise ValueError(f"Unexpected ACCAD recording: {source}")
        start, end = frames
        if direction * (take.heading[end] - take.heading[start]) < 0.95:
            raise ValueError(f"Expected a captured change of heading: {source}")
        info, samples = retarget(take, frames)
        info["frames"] = list(frames)
        samples = np.frombuffer(samples, dtype="<i2").reshape(-1, len(fields)).copy()
        # The procedural foot solver keeps exclusive control of support.
        # Supply captured changes of torso pitch, twist, bank and head pose.
        joints = {"lean", "spine", "shoulderRoll", "chin", "look", "ear"}
        samples[:, [i for i, field in enumerate(fields) if field not in joints]] = 0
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
    for arg in ("folder", "bank", "output"):
        parser.add_argument(arg, type=Path)
    bake(**vars(parser.parse_args()))

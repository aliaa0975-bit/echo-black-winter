"""Append a calibrated ACCAD backward run without changing any CMU samples."""
import argparse
import json
from pathlib import Path
from runpy import run_path

import numpy as np
from capture import Take

retarget = run_path(str(Path(__file__).with_name("bake-motion.py")))["retarget"]


def bake(source, bank, output):
    take = Take(source.parent,source.stem,skip_reference=False,ear_axis=(0,-1,0))
    if take.digest != "ad18c5b27272e9a344190f0042109f7c8e295cd4d9ac75237906a4a7fa0c35c4":
        raise ValueError("This calibration is for the original ACCAD Male2 C7 recording")
    # ACCAD's pelvis local +Z points across the body. Derive the
    # forward axis from hips and shoulders, keeping the recording in Y-up.
    side = take.p["LeftUpLeg"]-take.p["RightUpLeg"]
    axis = np.cross(side,take.shoulder-take.hip)
    take.xyz["Hips"] = axis/np.linalg.norm(axis,axis=1)[:,None]
    frames = (35,45,56)
    if not all(any(a<=frame<b for a,b in take.contact[i%2]) for i,frame in enumerate(frames)):
        raise ValueError("Expected right, left and right support")
    if np.median(take.delta[frames[0]:frames[-1],2]) > -1.8:
        raise ValueError("Expected sustained backward travel")
    info,samples = retarget(take,frames)
    info["frames"]=list(info["frames"])
    data=bank.read_bytes()
    size=int.from_bytes(data[:4],"little")
    table=json.loads(data[4:4+size])
    if table["schema"]!=1 or table["scale"]!=8192 or len(table["fields"])!=40:
        raise ValueError("Unsupported motion bank")
    body=data[4+size:]
    if "backRun" in table["clips"]:
        existing=table["clips"]["backRun"]
        start=existing["offset"]*2
        if existing!={**info,"offset":existing["offset"]} or body[start:start+len(samples)]!=samples:
            raise ValueError("Existing ACCAD motion differs")
        output.write_bytes(data)
        print(json.dumps(existing,sort_keys=True))
        return
    table["clips"]["backRun"]={**info,"offset":len(body)//2}
    head=json.dumps(table,separators=(",",":")).encode()
    head+=b" "*(-len(head)%4)
    output.write_bytes(len(head).to_bytes(4,"little")+head+body+samples)
    print(json.dumps(table["clips"]["backRun"], sort_keys=True))


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source",type=Path)
    cli.add_argument("bank",type=Path)
    cli.add_argument("output",type=Path)
    bake(**vars(cli.parse_args()))

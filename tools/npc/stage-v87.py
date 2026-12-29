"""Build an isolated forest pilot from the verified original browser package."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tarfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
BASE = "532e42e7c93346292e5f7c370d0ccde1ee20fc7d"
HOOKS = {
    "game.js": [
        (' if(d>=near||screened(other.head.getWorldPosition(observerEye),aimRegion))continue\n',
         ' if(d>=near||screened(other.head.getWorldPosition(observerEye),aimRegion))continue\n if(other.human?.pilotGait&&!expedition.human.witnesses(other,observerEye,aimRegion))continue\n'),
        (' buddy.glanceAt=clock+.091+.081*buddy.voice\n',
         ' buddy.glanceAt=clock+.091+.081*buddy.voice\n if(buddy.human?.pilotGait){\n  const h=buddy.human\n  h.stress=Math.min(1,h.stress+.18+.1*h.caution)\n  h.cueAt=-Infinity\n }\n'),
        (' let focus=a.face||c.position\n let target=Math.atan2(focus.x-a.position.x,focus.z-a.position.z)',
         ' // An unassigned human guard has no bearing on a hidden player.\n const h=a.human\n const focus=a.face||(h&&!a.visibleTarget?null:c.position)\n const listening=h&&!a.visibleTarget&&!a.scanning&&focus===a.memory&&clock-h.cueAt<h.cueLag\n const target=focus&&!listening?Math.atan2(focus.x-a.position.x,focus.z-a.position.z):a.rotation.y'),
        (" let target=((a.salvo||3)-1.8)*a.sweep", " let target=((a.human?.fire?.sweep(a)??(a.salvo||3))-1.8)*a.sweep"),
        (" const r=a.report,index=a.salvo?3-a.salvo:0", " const r=a.report,index=a.human?.fire?.recoilIndex(a)??(a.salvo?3-a.salvo:0)"),
        (" a.magTime=clock+1.94;a.wait=.52;a.salvo=0", " a.magTime=clock+1.94;a.wait=.52;a.salvo=0\n if(a.human?.fire)a.fieldRounds=a.human.fire.capacity"),
        (" // Sweep a short burst across the last sighted position, allowing a dodge.\n if(!a.salvo){\n a.salvo=3;", " // Sweep across the last sighted position. Keep track of rounds if interrupted.\n const sustained=a.human?.fire\n if(!a.salvo){\n a.salvo=sustained?(a.fieldRounds??sustained.capacity):3;"),
        (" let drift=(a.salvo-1.8)*spread*a.sweep", " let drift=((a.human?.fire?.sweep(a)??(a.salvo||3))-1.8)*spread*a.sweep"),
        (" a.salvo--\n a.wait=a.salvo?(a.elite?.101:.114)", " a.salvo--\n if(sustained)a.fieldRounds=a.salvo\n a.wait=a.salvo?(sustained?sustained.interval:a.elite?.101:.114)"),
        (" b.lookAt(target);b.v=dir.clone().multiplyScalar(39);b.shot=true;b.travel=0;b.power=expedition?expedition.bulletPower(a,dist):a.elite?13:7", " b.lookAt(target);b.v=dir.clone().multiplyScalar(39);b.shot=true;b.travel=0\n const power=expedition?expedition.bulletPower(a,dist):a.elite?13:7\n b.power=sustained?power*3/sustained.capacity:power"),
        (" if(a.hp<=n)seeBuddyFall(a)", " if(a.hp<=n){a.human?.fire?.prepareFall(a);seeBuddyFall(a)}"),
        (" const delay=f.intro?f.intro.hold:f.blast?.012:f.leap?.078:a.zone==='head'?.053:f.airway?.162:a.zone==='arm'?.046:.121", " const release=f.intro?f.intro.hold:f.blast?.012:f.leap?.078:a.zone==='head'?.053:f.airway?.162:a.zone==='arm'?.046:.121\n const delay=a.fallingFire&&!f.blast?Math.max(release,.045+a.fallingFire.left*a.human.fire.fallInterval):release"),
        (" for(let a of fallen){fall(a);droppedGun(a,dt)}", " for(let a of fallen){fall(a);droppedGun(a,dt);a.human?.fire?.fall(a)}"),
        (" if(a.bursts%4===0)refillGuard(a)", " if(a.fieldRounds===0||a.bursts%4===0)refillGuard(a)"),
        (" if(a.cover&&rand()<.4)callout(a,'cover')", " if(a.cover&&(!a.human?.fire||!a.salvo)&&rand()<.4)callout(a,'cover')"),
        (" const level=EchoForestAudio.level(G.weather,G.natural(),sheltered,G.prefs.fx,recovery,G.map.sealed)",
         " const level=G.forestEmergency?0:EchoForestAudio.level(G.weather,G.natural(),sheltered,G.prefs.fx,recovery,G.map.sealed)"),
        (" for(const sample of soleSamples[i]){", " for(const sample of a.human?.soles[i]||soleSamples[i]){"),
        (" mountRifle(a,gun,breath,load,loadMag)\n", " mountRifle(a,gun,breath,load,loadMag)\n if(a.human)expedition.human.mount(a,gun,loadMag)\n"),
        (" if(expedition?.dawn&&a.station&&a.characterRig&&!a.jump){\n  // The desired velocity", " if(a.human&&!a.jump&&!a.high)expedition.human.velocity(a,dt,vx,vz,hiding)\n else if(expedition?.dawn&&a.station&&a.characterRig&&!a.jump){\n  // The desired velocity"),
        (" const step=paceInfantry(a,dt,travel,speed,forward,dist)\n", """ if(a.human){
  a.motionDt=dt
  if(!a.jump&&!a.high){expedition.human.walk(a,dt,travel,dist,hiding);return}
  if(!a.human.feet.air)startGait(a)
  a.human.feet.air=true
 }
 const step=paceInfantry(a,dt,travel,speed,forward,dist)
"""),
    ],
    "dawn/patrol.js": [
        ('  a.memory.set(q.x,q.y,q.z);a.heardKind=q.kind;a.lastReport=clock\n',
         '  if(a.human)G.human.hear(a,q)\n  a.memory.set(q.x,q.y,q.z);a.heardKind=q.kind;a.lastReport=clock\n'),
        ('  const v=a.position,heading=a.rotation.y+.58*a.torsoLead+.62*a.lookLead\n',
         '  const v=a.position,heading=a.rotation.y+.58*a.torsoLead+.62*a.lookLead+.62*(a.human?.orient||0)+.58*(a.human?.cueShoulder||0)\n'),
        ("  initGuard(a)\n", "  initGuard(a)\n  if(a.guardId==='well-0'||a.guardId==='well-1')G.human?.attach(a)\n"),
        (" G.noise=noise\n", """ G.noise=noise
 G.forestEmergencyCall=where=>{
  for(const guard of bots)if(guard.station?.id==='well')inform(guard,where,'alarm',45)
 }
"""),
    ],
    "dawn/performers.js": [
        (" const pigment=loader.load('dawn/materials/skin-color.jpg'),relief=loader.load('dawn/materials/skin-relief.jpg')\n",
         " const pigment=loader.load('dawn/materials/skin-color.jpg'),relief=loader.load('dawn/materials/skin-relief.jpg')\n if(G.trial)G.skinMaps={pigment,relief}\n"),
    ],
    "dawn/main.js": [
        (" G.world.init()\n", " if(G.trial)globalThis.EchoPilot?.install(G)\n G.world.init()\n"),
        (" if(G.trial)G.forestMenu()\n", " if(G.trial){dawnForestEmergency(G);G.forestMenu()}\n"),
        (" G.touchInput.reset();G.controls?.reset();G.soundscape.stop()\n",
         " G.touchInput.reset();G.controls?.reset();G.soundscape.stop();G.forestEmergency?.stop()\n"),
        ("  G.film.camp(dt)\n", "  G.film.camp(dt);G.forestEmergency?.update(dt)\n"),
        ("  if(G.overlay)return true\n", "  if(G.overlay){G.forestEmergency?.stop();return true}\n"),
        ("if(fieldOnly)EchoGrove.prepare().then(dawnEpisode).catch(e=>{",
         "if(fieldOnly)Promise.all([EchoGrove.prepare(),EchoGrove.requested&&globalThis.EchoPilot?.load()]).then(dawnEpisode).catch(e=>{"),
    ],
    "dawn/route.js": [
        ("  if(d.follower&&byId[d.follower]?.kind!=='rescue')return false\n",
         "  if(d.forestEmergency!==undefined&&!EchoForestEmergency.valid(d.forestEmergency))return false\n"
         "  if(d.follower&&byId[d.follower]?.kind!=='rescue')return false\n"),
    ],
    "dawn/campaign.js": [
        ("['score',0,1,.42],['speech',0,1,1]", "['score',0,1,.42],['speech',0,1,1],['siren',0,1,.65]"),
    ],
    "dawn/library.js": [
        ("${range('speech','النداءات',0,1)}", "${range('speech','النداءات',0,1)}${G.trial?range('siren','الإنذار العسكري',0,1):''}"),
    ],
}
SCRIPTS = ("appearance", "uniform", "kit", "motion", "feet", "locomotion", "fire", "people")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def hash_file(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def edit(path, pairs):
    text = path.read_bytes().decode("utf-8")
    nl = "\r\n" if "\r\n" in text else "\n"
    for old, new in pairs:
        old, new = old.replace("\n", nl), new.replace("\n", nl)
        require(text.count(old) == 1, f"Unexpected hook in {path}: {old[:80]}")
        text = text.replace(old,new,1)
    path.write_bytes(text.encode("utf-8"))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("output", type=Path, help="New directory outside the source checkout")
    cli.add_argument("--baseline", action="store_true", help="Export the original without the pilot")
    cli.add_argument("--original-radio", type=Path, required=True,
                     help="Unchanged radio-squelch80.wav from the owner's V87 publication")
    args = cli.parse_args()
    out = args.output.resolve()
    require(not out.is_relative_to(ROOT), "Use an isolated output directory")
    out.mkdir()
    with subprocess.Popen(["git","archive",BASE,"dist"],cwd=ROOT,stdout=subprocess.PIPE) as git:
        with tarfile.open(fileobj=git.stdout,mode="r|") as source:
            source.extractall(out,filter="data")
        require(git.wait()==0,"Could not export the protected V87")
    dist = out/"dist"
    manifest = json.loads((ROOT/"design/validation/v87-published-scripts.json").read_text())
    require(len(manifest)==73,"Expected entry and 72 published scripts")
    for url,status,digest in manifest:
        require(status=="exact" and hash_file(dist/urlsplit(url).path)==digest,f"V87 mismatch: {url}")
    print("Verified V87 entry and all 72 published scripts")
    radio = args.original_radio
    require(hash_file(radio)=="aae1ef3ef3f72ce2d4a5a3bad35330f1b6e3ba8e2223582518433ce60426e7ed",
            "Original V87 radio audio does not match the publication")
    destination = dist/"audio/radio-squelch80.wav"
    if not destination.exists():
        shutil.copyfile(radio,destination)
    require(hash_file(destination)==hash_file(radio),"Unexpected archived radio audio")
    if args.baseline:
        return

    original = {p.relative_to(dist): hash_file(p) for p in dist.rglob("*") if p.is_file()}
    pilot = dist/"human"
    require(not pilot.exists(),"Unexpected original character package")
    shutil.copytree(ROOT/"dist/human",pilot)
    emergency = dist/"dawn/forest-emergency.js"
    shutil.copyfile(ROOT/"dist/dawn/forest-emergency.js",emergency)
    edit(pilot/"people.js", [("const EchoPeople=(()=>{", "globalThis.EchoPilot=(()=>{")])
    for name,pairs in HOOKS.items():
        edit(dist/name,pairs)
    scripts_for_hash = [pilot/f"{name}.js" for name in SCRIPTS] + [emergency]
    version = hashlib.sha256(b"".join(path.read_bytes() for path in scripts_for_hash)
                             + json.dumps(HOOKS,sort_keys=True).encode()).hexdigest()[:12]
    scripts = "".join(f'<script src="human/{name}.js?v={version}"></script>\n' for name in SCRIPTS)
    edit(dist/"index.html", [
        ('<script src="game.js?v=87"></script>', f'<script src="game.js?v=87-npc-{version}"></script>'),
        ('<script src="dawn/patrol.js?v=87"></script>', f'<script src="dawn/patrol.js?v=87-npc-{version}"></script>'),
        ('<script src="dawn/performers.js?v=87"></script>', f'<script src="dawn/performers.js?v=87-npc-{version}"></script>'),
        *[(f'<script src="dawn/{name}.js?v=87"></script>', f'<script src="dawn/{name}.js?v=87-{version}"></script>')
          for name in ("campaign","library","route")],
        ('<script src="dawn/main.js?v=87"></script>', f'<script src="dawn/forest-emergency.js?v={version}"></script>\n<script src="dawn/main.js?v=87"></script>'),
        ('<script src="dawn/main.js?v=87"></script>', scripts + f'<script src="dawn/main.js?v=87-npc-{version}"></script>'),
    ])
    changed = {p.as_posix() for p,sha in original.items() if hash_file(dist/p)!=sha}
    require(changed==set(HOOKS)|{"index.html"}, f"Unexpected original changes: {sorted(changed)}")
    print(f"Pilot staged for both well guards. {len(original)-len(changed)} original files unchanged.")


if __name__=="__main__":
    main()

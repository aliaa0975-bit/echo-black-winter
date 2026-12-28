"""Compare one genuine forest guard on a repeatable path, without editing the game."""
import argparse
import base64
import json
import runpy
from functools import partial
from pathlib import Path
from threading import Thread
from shutil import which
from math import ceil
import sys

qa = Path(__file__).resolve().parents[1] / "forest-render-qa.py"
sys.path.insert(0, str(qa.parent))
fixture = runpy.run_path(str(qa))
import serve

SCENARIO = """(hz) => {
 const G=expedition, a=bots.find(actor=>actor.guardId==='well-0');
 if (!a?.human) throw Error('Missing well-0');
 const origin=a.position.clone(), dt=1/hz;
 const floor=(x,z)=>G.floor({x,z,y:origin.y});
 let route=null;
 for(let ox=-40;ox<=40;ox+=4) for(let oz=-40;oz<=40;oz+=4) for(let j=0;j<24;j++){
   const x=origin.x+ox,z=origin.z+oz,yaw=j*Math.PI/12,dx=Math.sin(yaw),dz=Math.cos(yaw);
   const grade=(floor(x+dx*6,z+dz*6)-floor(x,z))/6;
   if(grade<0||grade>.19||route&&Math.abs(grade-.12)>=Math.abs(route.grade-.12)) continue;
   if(!Array.from({length:29},(_,i)=>i*.25).every(d=>{
     const u=x+dx*d,v=z+dz*d,y=floor(u,v);
     return G.world.clear(u,v,y,.45) &&
        Math.abs(floor(u+dx*.25,v+dz*.25)-y)<.075;
   }))continue;
   route={x,z,yaw,dx,dz,grade};
 }
 if(!route) throw Error('No unobstructed segment beside well-0');
 const {yaw,dx,dz,grade}=route;
 origin.set(route.x,floor(route.x,route.z),route.z);
 a.position.copy(origin);
 c.position.copy(origin).add(new V(0,1.35,4));
 a.rotation.y=yaw; a.ready=0; a.canEngage=false; a.scanning=false;
 a.velocity=a.advance=0; G.human.resetMotion(a);
 const previous=[null,null], rows=[], photos={};
 const legOffset=new V(), p=new V();
 const sample=(leg,i)=>{
   const q=leg.step, points=a.human.soles[i].map(v=>{
     p.set(v[0]-.105*q.j,v[1]-.128,v[2]-.01).applyMatrix4(leg.boot.matrixWorld);
     return [p.x,p.y,p.z,p.y-floor(p.x,p.z)];
   });
   const old=previous[i];previous[i]={points,t:q.plantTime,grip:q.grip};
   let slip=null;
   if(old?.grip && q.grip && old.t===q.plantTime) {
     const delta=points.flatMap(([x,y,z,gap],j)=>{
       const p=old.points[j];return Math.abs(gap)<=.012 && Math.abs(p[3])<=.012?
         [Math.hypot(x-p[0],z-p[2])*1000]:[];
     });
     if(delta.length) slip=delta.reduce((sum,d)=>sum+d,0)/delta.length;
   }
   return {grip:q.grip,tilt:q.tilt,slip,gap:Math.min(...points.map(w=>w[3]))*1000};
 };
 const image=(mode)=>{
   c.position.copy(a.position).addScaledVector(legOffset.set(dx,0,dz),mode==='front'?3:0);
   if(mode==='side') c.position.add(legOffset.set(dz*3,0,-dx*3));
   c.position.y+=1.35;
   c.lookAt(legOffset.copy(a.position).add(new V(0,.84,0)));
   G.hideHands=true;G.world.draw();renderEcho();
   return r.domElement.toDataURL('image/webp',.9).split(',')[1];
 };
 for(let i=0;i<4.5*hz;i++){
   const time=i/hz, speed=time<.3||time>=3.1?0:time<1.43?1.26:2.9;
   clock+=dt;
   G.human.velocity(a,dt,dx*speed,dz*speed,false);
   const x=a.position.x,z=a.position.z;
   a.position.x+=a.velocity*dt;a.position.z+=a.advance*dt;
   a.position.y=G.floor(a.position);
   G.human.walk(a,dt,Math.hypot(a.position.x-x,a.position.z-z),3,false);
   a.updateMatrixWorld(true);
   rows.push({time,speed,x:a.position.x,z:a.position.z,hip:a.root.position.y,
     left:sample(a.legs[0],0),right:sample(a.legs[1],1)});
   for(const [name,when] of [['walk',1.1],['run',2.65],['stop',3.45]]) {
     if(hz===60&&i===Math.round(when*hz)) for(const camera of ['front','side'])
       photos[name+'-'+camera]=image(camera);
   }
 }
 return {grade,rows,photos};
}"""

def summary(rows):
    steps=[row["left"] for row in rows]+[row["right"] for row in rows]
    slip=sorted(step["slip"] for step in steps if step["slip"] is not None)
    if not slip:
        raise ValueError("No visible planted sole pairs")
    return {
        "plantedPairs": len(slip),
        "slipP95Mm": slip[ceil(.95*len(slip))-1],
        "slipMaxMm": slip[-1],
        "soleMinMm": min(step["gap"] for step in steps),
        "hipRangeMm": 1000*(max(row["hip"] for row in rows)-min(row["hip"] for row in rows)),
    }

def capture(browser, server, name, target, rates):
    page = browser.new_page(viewport={"width": 640, "height": 360})
    page.add_init_script("""{
      let seed=590305;
      localStorage.clear();
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
      localStorage.setItem('echo.dawn.settings.v2',JSON.stringify({preset:1,adaptive:false}));
    }""")
    try:
        view = next(v for v in fixture["VIEWS"] if v[0] == "post")
        for hz in rates:
            page.goto(f"http://127.0.0.1:{server.server_port}/?forest=1", timeout=90000)
            page.wait_for_function("typeof expedition!=='undefined' && expedition?.trial && expedition.film && !document.documentElement.hasAttribute('data-dawn-loading')", timeout=90000)
            page.locator("#campaign").click()
            page.wait_for_function("run && expedition.started")
            print(name,hz,"forest started",flush=True)
            page.evaluate(fixture["APPLY"], view)
            print(name,hz,"sampling guard",flush=True)
            result = page.evaluate(SCENARIO, hz)
            for label, data in result.pop("photos").items():
                (target / f"{name}-{label}.webp").write_bytes(base64.b64decode(data))
            result["summary"]=summary(result["rows"])
            (target / f"{name}-{hz}.json").write_text(json.dumps(result))
            print(name, hz, round(result["grade"], 4), result["summary"], flush=True)
    finally:
        page.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("roots", nargs="+", type=Path, help="Worktree paths with dist folders")
    parser.add_argument("--hz", nargs="+", choices=[20,30,60,120], default=[60,20,30,120], type=int)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with fixture["sync_playwright"]() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
        try:
            for root in args.roots:
                serve.ROOT = root.resolve() / "dist"
                handler = partial(fixture["Quiet"], directory=str(serve.ROOT))
                with fixture["GameServer"](("127.0.0.1", 0), handler) as server:
                    Thread(target=server.serve_forever, daemon=True).start()
                    try:
                        capture(browser, server, root.resolve().name, args.out, args.hz)
                    finally:
                        server.shutdown()
        finally:
            browser.close()

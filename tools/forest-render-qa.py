"""Render deterministic forest cameras and measure actual draw + GPU readback.
Local-only test fixture for graphics regression. Requires Python Playwright.
No test flags or fixture saves are installed in the public game.
"""
from pathlib import Path
from functools import partial
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
from serve import Assets, GameServer, ROOT
import argparse, json, base64, statistics

class Quiet(Assets):
    def log_message(self,*_):
        pass

VIEWS = [
# Label, x, z, yaw, pitch, weather seconds, local hour, patrol expected
("arrival",-64,686,-1.17,-.093,116,7.06,False),
("post", -31,680,0,-.082,0,6.82,True),
("moss", -29,690,-1.6,-.21,108,7.4,False),
("trunks", -64,687,2.7,-.21,114,8.7,False),
("sunset", -49,706,.47,-.1,329,17.6,False),
("pines", -25,699,-.79,-.041,114,8.1,False),
("embers", -31,677,.05,-.082,113,22.5,True),
("rain", -36,674,-.65,-.092,26,9,True),
("patrol", -29.8,669,.39,-.01,108,7.1,True),
("village", 154,595,0,.108,133,12.45,False),
("creek", 0,750,1.06,-.22,114,10.4,False)
]
APPLY = """([name,x,z,heading,angle,weather,hour,guards])=>{
 const G=expedition
 G.data.atmosphere={at:G.data.activeTime,hour,weather}
 G.travel(x,z);yaw=heading;pitch=angle
 c.rotation.set(angle,heading,0,'YXZ')
 hp=100
 G.refreshClimate(G.data.activeTime,.05)
 for(let i=0;i<7;i++){hp=100;simulate(.05)}
 G.world.draw()
 G.worldTick()
 G.kitStep()
 G.traces.update(.05)
 const valid=G.world.clear(x,z,G.feet)
 return {valid,feet:G.feet,guards:bots.length,rain:G.weather.rain,submitted:G.streamStats.submitted}
}"""
SAMPLE = """([n,showGun])=>{
 const G=expedition,gl=r.getContext(),pixel=new Uint8Array(4)
 r.info.autoReset=false
 const measure=()=>{
  r.info.reset()
  G.hideHands=!showGun
  G.world.draw();pose(.0167);renderCases()
  updateFires(.0167);animateActors();renderEcho()
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 }
 measure()
 let timings=[]
 for(let j=0;j<n;j++){
  const start=performance.now()
  measure()
  timings.push(performance.now()-start)
 }
 const image=r.domElement.toDataURL('image/webp',.94).split(',')[1]
 // A successful GL call is not enough. Catch NaN lighting that can turn
 // the world black while leaving the separately rendered hands intact.
 const scan=document.createElement("canvas");scan.width=32;scan.height=24
 const context=scan.getContext("2d")
 context.drawImage(r.domElement,0,0,32,24)
 const samples=context.getImageData(0,0,30,11).data
 let light=0,lit=0,sum2=0
 for(let k=0;k<samples.length;k+=4){
    const l=samples[k]*.213+samples[k+1]*.715+samples[k+2]*.072
    light+=l;sum2+=l*l;if(l>6)lit++
 }
 const average=light/330,exposure={average,deviation:Math.sqrt(Math.max(0,sum2/330-average*average)),lit}
 const info={w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,exposure,draw:{...r.info.render},
  gpuResources:{...r.info.memory},timings,lens:{...G.lens},glError:gl.getError()}
 r.info.autoReset=true
 return {info,image}
}"""

def run_test(browser,base,opt,level):
    touch=opt.touch
    page=browser.new_page(viewport={"width":opt.width,"height":opt.height},has_touch=touch,is_mobile=touch,
        user_agent=("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1" if touch else None))
    page.set_default_timeout(95000)
    page.add_init_script("""{
      let seed=590305
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      const raf=window.requestAnimationFrame
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
      localStorage.setItem("echo.dawn.settings.v2",JSON.stringify({preset:%d,adaptive:false}))
    }"""%level)
    problems=[]
    page.on('pageerror',lambda exc:problems.append(str(exc.stack or exc)))
    page.on('console',lambda m:problems.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:problems.append(r.url) if r.status>=400 else None)
    page.goto(base+'/?forest=1',wait_until='load')
    page.wait_for_function('expedition?.trial && expedition.film && !document.documentElement.hasAttribute("data-dawn-loading")')
    page.wait_for_load_state('networkidle')
    page.locator('#campaign').click()
    page.wait_for_function('run && expedition.started')
    target=opt.out/('touch' if touch else 'pc')/str(level)
    target.mkdir(exist_ok=True,parents=True)
    try:
        result=[]
        views=VIEWS if opt.route is None else json.loads(opt.route.read_text())
        for view in views:
            if opt.only and view[0] not in opt.only:continue
            state=page.evaluate(APPLY, view)
            report=page.evaluate(SAMPLE,[opt.frames,not opt.clean])
            (target/(view[0]+'.webp')).write_bytes(base64.b64decode(report['image']))
            metrics=report["info"]
            row={"id":view[0],**state,**metrics}
            result.append(row)
            print(view[0],round(statistics.mean(row['timings']),2),row['draw']['calls'],
                  row['draw']['triangles'],row['valid'],flush=True)
            assert not row['glError'],row
            assert not problems,problems[:2]
            assert row['exposure']['lit']>40 and row['exposure']['deviation']>2,row
        client=page.context.new_cdp_session(page)
        client.send('HeapProfiler.collectGarbage')
        memory=client.send('Runtime.getHeapUsage')
        client.detach()
        renderer=page.evaluate("""()=>{const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
            return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}""")
        (target/'measures.json').write_text(json.dumps(dict(renderer=renderer,preset=level,touch=touch,
            browser=browser.version,views=result,memory=memory,errors=problems),indent=2)+'\n')
    finally:
        page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--preset',nargs='+',type=int,default=[2])
    parser.add_argument('--width',type=int,default=900)
    parser.add_argument('--height',type=int,default=510)
    parser.add_argument('--frames',type=int,default=2)
    parser.add_argument('--touch',action='store_true')
    parser.add_argument('--only',nargs='+')
    parser.add_argument('--clean',action='store_true')
    parser.add_argument('--route',type=Path,help="JSON file with custom forest camera poses")
    opt=parser.parse_args()
    handler=partial(Quiet,directory=str(ROOT))
    with GameServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'),
                     args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
        try:
            for level in opt.preset:run_test(browser,'http://127.0.0.1:'+str(server.server_port),opt,level)
        finally:
            browser.close();server.shutdown()

"""Browser QA for ECHO. Never connects to production or writes to a player's save.

Runs an isolated, loopback-only Chromium instance per configuration. The
chapter fixture supplies only the previous unlocks. Every snapshot is a frame
from the game's WebGL canvas. Sampled frame time includes GPU readback and
excludes initial compilation, and heap usage does not include VRAM.
"""
import argparse
import base64
import json
from functools import partial
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from serve import Assets, GameServer, ROOT


class Quiet(Assets):
    def log_message(self, *_):
        pass


FRAME = """(n)=>{
 const G=expedition,gl=r.getContext(),px=new Uint8Array(4)
 r.info.autoReset=false
 const render=()=>{
  r.info.reset()
  frame(performance.now())
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
 }
 render()
 const start=performance.now()
 for(let i=0;i<n;i++)render()
 const delta=performance.now()-start
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 const result={samples:n,ms:delta,meanFPS:n*1000/delta,
   renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
   width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
   draw:{...r.info.render},gpuResources:{...r.info.memory},lens:{...G.lens},
   stream:{...G.streamStats},error:gl.getError(),weather:G.weather.hour}
 r.info.autoReset=true
 return result
}"""

# Aim the first card from the real mine lookout across the valley.
STILL = """()=>{
 const G=expedition
 const [x,z,y,angle,pitchAngle,time,elevation]=G.index===1
  ?[29,70,8,.41,-.2,188,2]:G.map.camera
 G.travel(x,z,y);yaw=angle;pitch=pitchAngle
 G.data.activeTime=time;G.refreshClimate(time,.05)
 G.hideHands=true
 c.position.y+=elevation
 c.rotation.set(pitch,yaw,0,'YXZ')
 for(let i=0;i<3;i++){
  G.world.draw();animateActors();renderEcho()
 }
 return r.domElement.toDataURL('image/webp',.91).split(',')[1]
}"""


def harness(page, host, chapter, preset):
    failures = []
    page.on("pageerror", lambda e: failures.append(e.stack or str(e)))
    page.on("console", lambda m: failures.append(m.text) if m.type == "error" else None)
    page.on("response", lambda res: failures.append(str(res.status) + ' ' + res.url)
            if res.status >= 400 else None)
    page.add_init_script("""{
        const raf=window.requestAnimationFrame
        window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
        if(!sessionStorage.getItem('qaStarted')){
         sessionStorage.setItem('qaStarted','1')
         const cleared={}
         for(let id=1;id<%d;id++)cleared[id]={runs:1,time:5700}
         localStorage.setItem('echo.dawn.season.v1',JSON.stringify({cleared}))
         localStorage.setItem('echo.dawn.settings.v2',JSON.stringify({preset:%d,adaptive:false}))
        }
    }""" % (chapter, preset))
    page.goto(host+f"/?episode=1&chapter={chapter}", wait_until="load", timeout=90000)
    assert page.evaluate("expedition.index") == chapter
    return failures


def start(page, render_intro=False):
    page.locator("#campaign").click()
    page.wait_for_function("run && expedition.film.active")
    if render_intro:
        page.evaluate("expedition.film.direct(4.3); frame(performance.now())")
        assert page.evaluate("!!$('dawnLine').textContent")
    page.locator("#skipDawn").click()
    assert page.evaluate("run && !expedition.film.active")


def regional_test(page):
    path = ROOT.parent / "tests" / "season-browser.js"
    return page.evaluate(path.read_text())


def scenario(browser, url, chapter, preset, options):
    mobile = options.touch
    page = browser.new_page(viewport={"width": 640, "height": 360},
                            is_mobile=mobile, has_touch=mobile)
    try:
        failures = harness(page, url, chapter, preset)
        start(page, render_intro=options.test)
        result = {"chapter": chapter, "preset": preset, "touch": mobile}
        if options.frames:
            if chapter == 1:
                page.evaluate("expedition.travel(-188,-181);yaw=-.19;pitch=0")
            else:
                page.evaluate("""()=>{
                    const G=expedition,q=G.route.all.find(q=>q.unit)||G.route.all[0]
                    G.travel(q.x,q.z+10);yaw=0;pitch=-.06
                }""")
            result["metrics"] = page.evaluate(FRAME, options.frames)
            assert result["metrics"]["error"] == 0
            client = page.context.new_cdp_session(page)
            client.send("HeapProfiler.collectGarbage")
            result["memory"] = client.send("Runtime.getHeapUsage")
            client.detach()
        if options.stills:
            page.set_viewport_size({"width": 768, "height": 456})
            page.evaluate("resize()")
            data = base64.b64decode(page.evaluate(STILL))
            assert data[:4] == b"RIFF" and len(data) > 1024
            options.stills.mkdir(parents=True, exist_ok=True)
            (options.stills / f"{chapter:02d}.webp").write_bytes(data)
            result["still_bytes"] = len(data)
        if options.test and chapter != 1:
            result["test"] = regional_test(page)
        if chapter == 1 and options.test:
            assert not options.stills, "Use a fresh session for physical tests"
            result["test"] = page.evaluate((ROOT.parent / "tests/dawn-world-browser.js").read_text())
        assert not failures, failures[:3]
        return result
    finally:
        page.close()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--chapters", nargs="+", type=int, default=[1])
    p.add_argument("--presets", nargs="+", type=int, default=[2])
    p.add_argument("--frames", type=int, default=0)
    p.add_argument("--touch", action="store_true")
    p.add_argument("--test", action="store_true")
    p.add_argument("--stills", type=Path)
    options = p.parse_args()
    assert not (options.stills and options.test)
    handler = partial(Quiet, directory=str(ROOT))
    with GameServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"), args=[
            "--disable-dev-shm-usage", "--enable-unsafe-swiftshader",
            "--autoplay-policy=no-user-gesture-required"])
        try:
            url = f"http://127.0.0.1:{server.server_port}"
            for chapter in options.chapters:
                for preset in options.presets:
                    report = scenario(browser, url, chapter, preset, options)
                    print(json.dumps(report, ensure_ascii=False), flush=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()

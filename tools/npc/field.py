"""In-engine checks for the existing ECHO forest. No fixture code is shipped.
Use --root with an earlier checkout to compare using exactly the same runner.
The Chromium GPU backend and the actual game canvas size are logged separately.
"""
import argparse, base64, contextlib, json, os, mimetypes
from urllib.parse import urlsplit, unquote
from pathlib import Path
import shutil, time
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
def options():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out', type=Path, required=True)
    cli.add_argument('--root', type=Path, default=ROOT)
    cli.add_argument('--route', default='/?forest=1')
    cli.add_argument('--width', type=int, default=768)
    cli.add_argument('--height', type=int, default=448)
    cli.add_argument('--level', type=int, choices=range(5), default=1)
    cli.add_argument('--touch', action='store_true')
    cli.add_argument('--engine',choices=('chromium','webkit','firefox'),default='chromium')
    cli.add_argument('--x11',action='store_true',help='Firefox on an isolated virtual X server for software GLES')
    cli.add_argument('--android', action='store_true',help='Android Chrome layout in emulation. Requires --touch.')
    cli.add_argument('--mesa', action='store_true', help='Linux headless software GLES for repeatable measurements')
    cli.add_argument('--seed', type=int, default=590305)
    return cli

INIT = """{
 const seedKey=%d
 let v=seedKey
 Math.random=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296)
 const raf=window.requestAnimationFrame
 if(%s)window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)
 if(!localStorage.getItem('echo.dawn.settings.v2'))localStorage.setItem('echo.dawn.settings.v2',
   JSON.stringify({preset:%d,adaptive:false}))
}"""
INFO = """()=>{
 const g=r.getContext(),debug=g.getExtension('WEBGL_debug_renderer_info')
 const names=performance.getEntriesByType('resource').filter(a=>a.name.includes('/human/'))
 const characters=names.filter(a=>a.name.includes('.bin')||a.name.includes('.jpg'))
 return {renderer:debug?g.getParameter(debug.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),
  width:g.drawingBufferWidth,height:g.drawingBufferHeight,quality:expedition.prefs.preset,
  assets:characters.map(e=>({name:e.name.split('/human/')[1],ms:e.duration,bytes:e.decodedBodySize})),
  characters:characters.length?Math.max(...characters.map(x=>x.responseEnd))-Math.min(...characters.map(x=>x.startTime)):0,
  jsHeap:performance.memory?.usedJSHeapSize,gl:g.getError(),
  gpuTimer:!!g.getExtension('EXT_disjoint_timer_query_webgl2'),devices:expedition.device}
}"""
CAPTURE = """([gun,format,quality])=>{
 const G=expedition,gl=r.getContext(),pixel=new Uint8Array(4)
 const previous=G.hideHands,resetBefore=r.info.autoReset
 G.hideHands=!gun
 r.info.autoReset=false;r.info.reset()
 const start=performance.now()
 G.world.draw();pose(.016);renderCases();updateFires(.016);animateActors()
 G.kitStep();G.traces.update(.016);renderEcho()
 const submitted=performance.now()
 gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
 const finished=performance.now()
 const image=format?r.domElement.toDataURL('image/'+format,quality).split(',')[1]:null
 G.hideHands=previous;r.info.autoReset=resetBefore
 const actors=bots.map(a=>({id:a.guardId,visible:a.visible,d:a.position.distanceTo(c.position),
   state:a.activityName,clip:a.human?.clip,look:a.human?.identity,outfit:a.human?.outfit,model:a.human?.model,
   x:a.position.x,z:a.position.z,y:a.position.y,rotation:a.rotation.y,hp:a.hp}))
 return {image,actors,render:{...r.info.render},gpu:{...r.info.memory},glError:gl.getError(),
  submitted:submitted-start,readback:finished-start,t:clock}
}"""
class Scene:
    def __init__(self, args, page):
        self.args,self.page,self.eval,self.errors=args,page,page.evaluate,[]
        self.frames=[]
        self.out=args.out
        self.out.mkdir(parents=True,exist_ok=True)
        page.on('pageerror',lambda e:self.errors.append(str(e.stack or e)[:1300]))
        page.on('console',lambda m:self.errors.append([m.text[:1450],m.location]) if m.type=='error' or 'character data unavailable' in m.text else None)
        page.on('response',lambda r:self.errors.append([r.status,r.url]) if r.status>=400 else None)
        page.on('crash',lambda _:self.errors.append('renderer crashed'))
    def ready(self, button='campaign'):
        self.page.wait_for_function('''() => {
          const loading=document.documentElement.getAttribute("data-dawn-loading");
          return loading==="failed" || (typeof expedition!=="undefined" && expedition?.film && loading===null);
        }''',timeout=90000)
        assert self.page.locator("html").get_attribute("data-dawn-loading")!="failed",self.errors[:3]
        self.page.wait_for_load_state('networkidle')
        self.eval('window.G=expedition;true')
        if button:
            self.page.locator('#'+button).click()
            self.page.wait_for_function('run && G.started && !G.film.active',timeout=60000)
            self.eval('simulate(.016);true')
    def save(self,name,data):
        (self.out/name).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    def shoot(self,name='',gun=False,format='webp',quality=.94):
        d=self.eval(CAPTURE,[gun,format if name else None,quality])
        image=d.pop('image')
        if name:
            (self.out/(name+'.'+format)).write_bytes(base64.b64decode(image))
        if d['glError']:self.errors.append(['GL',name,d['glError']])
        self.frames.append({'id':name,**d})
        assert not self.errors,self.errors[:2]
        return d
    def heap(self):
        if self.page.context.browser.browser_type.name!='chromium':return None
        client=self.page.context.new_cdp_session(self.page)
        try:
            client.send('HeapProfiler.collectGarbage')
            return client.send('Runtime.getHeapUsage')
        finally:
            client.detach()

@contextlib.contextmanager
def game(args,freeze=True,enter=True,extra='',before=None):
    root=args.root.resolve()
    # Offline test fixture only. No extra HTTP server or outside network.
    dist = (root / 'dist').resolve()
    def fixture(route):
        url = urlsplit(route.request.url)
        if url.netloc != "forest.invalid":
            return route.abort()
        path = (dist / unquote(url.path).lstrip('/')).resolve()
        if path.is_dir(): path = path / 'index.html'
        if not path.is_relative_to(dist) or not path.is_file():
            return route.fulfill(status=404, body='')
        kind = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
        if kind.startswith('text/'): kind += '; charset=utf-8'
        return route.fulfill(path=path, content_type=kind)
    with sync_playwright() as pw:
        flags=['--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage','--enable-webgl','--enable-precise-memory-info']
        env=os.environ.copy()
        if args.mesa:
            flags+=['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist']
            env.update(EGL_PLATFORM='surfaceless',LIBGL_ALWAYS_SOFTWARE='1',LP_NUM_THREADS='3')
        else:
            flags+=['--enable-unsafe-swiftshader']
        if args.engine=='chromium':
            browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags,env=env)
        elif args.engine=='webkit':
            browser=pw.webkit.launch(executable_path=pw.webkit.executable_path,env=env,timeout=120000)
        else:
            if args.x11:env.pop('EGL_PLATFORM',None)
            browser=pw.firefox.launch(executable_path=pw.firefox.executable_path,headless=not args.x11,env=env,timeout=120000,firefox_user_prefs={
                'webgl.disabled':False,'webgl.force-enabled':True,'gfx.webrender.software':True})
        android='Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/145.0.0.0 Mobile Safari/537.36'
        assert not args.android or args.touch
        page=browser.new_page(viewport={'width':args.width,'height':args.height},has_touch=args.touch,is_mobile=args.touch and args.engine!='firefox',
            user_agent=android if args.android else ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18 Mobile/15E148 Safari/604.1' if args.touch else None))
        page.route('**/*',fixture)
        page.set_default_timeout(360000)
        page.add_init_script((INIT%(args.seed,'true' if freeze else 'false',args.level))+'\n'+extra)
        g=Scene(args,page)
        page.on('pageerror', lambda ex: print('ERROR',str(ex)[:350],flush=True))
        info={'engine':args.engine,'browser':browser.version,'touchEmulation':args.touch,'androidUA':args.android,'errors':g.errors,'frames':g.frames}
        try:
            if before:before(g)
            t=time.perf_counter()
            page.goto('https://forest.invalid'+args.route,wait_until='load')
            g.ready('campaign' if enter else None)
            info['startMs']=(time.perf_counter()-t)*1000
            info.update(g.eval(INFO))
            print('Started',round(info['startMs']),'ms',info['renderer'],info['width'],info['height'],flush=True)
            assert not g.errors,g.errors[:2]
            yield g
            info['after']=g.heap()
            assert not g.errors,g.errors[:2]
        finally:
            g.save('browser.json',info)
            if g.errors:print('Browser errors:',g.errors[:2])
            browser.close()


if __name__=='__main__':
    args=options().parse_args()
    with game(args) as g:
        print(g.shoot('ingame',gun=True))

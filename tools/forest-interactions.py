"""Local integration checks using actual game input handlers.
Motion, gamepad and haptics are synthetic provider fixtures. No mock is
included in dist. Device certification requires separate on-device checks.
"""
import argparse, json, contextlib, functools, threading, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from serve import GameServer, Assets, ROOT

class Quiet(Assets):
    def log_message(self,*args):
        pass

@contextlib.contextmanager
def harness():
    with GameServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
        try:
            yield browser,'http://127.0.0.1:'+str(server.server_port)
        finally:
            browser.close()
            server.shutdown()

def prepare(browser,base,touch=True,route='/?forest=1',extra='',level=1,freeze=True):
    errors=[]
    page=browser.new_page(has_touch=touch,is_mobile=touch,
       user_agent=('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18 Mobile/15E148 Safari/604.1' if touch else None),
       viewport={'width':844,'height':390} if touch else {'width':990,'height':564})
    page.set_default_timeout(95000)
    page.on('pageerror',lambda exc:errors.append(str(exc.stack or exc)))
    page.on('console',lambda item:errors.append(item.text[:1024]) if item.type=='error' else None)
    page.on('response',lambda response:errors.append(response.url) if response.status>=400 else None)
    script="""{
      const raf=window.requestAnimationFrame
      if(%s)window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn)
      if(!localStorage.getItem('echo.dawn.settings.v2'))
        localStorage.setItem('echo.dawn.settings.v2',JSON.stringify({preset:%d,adaptive:false}))
      %s
    }"""%('true' if freeze else 'false',level,extra)
    page.add_init_script(script)
    page.goto(base+route,wait_until='load')
    ready(page)
    return page,errors

def ready(page):
    page.wait_for_function("expedition?.film && !document.documentElement.hasAttribute('data-dawn-loading')")
    page.wait_for_load_state('networkidle')
    page.evaluate('window.G=expedition;true')

def enter(page,button='campaign'):
    page.locator('#'+button).click()
    page.wait_for_function('run&&G.started&&!G.film.active')
    page.evaluate('simulate(.016)')

def checks(browser,base,dest):
    fixture="""
    window.rumbleTest=[]
    window.padFixture={connected:true,mapping:'standard',index:0,buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[0,0,0,0],
      vibrationActuator:{playEffect:(kind,param)=>{window.rumbleTest.push([kind,param]);return Promise.resolve()}}}
    navigator.getGamepads=()=>[window.padFixture]
    window.testButton=(i,value)=>{padFixture.buttons[i]={pressed:!!value,value:+value};G.controls.tick(.016)}
    window.fakeTilt=()=>window.dispatchEvent(Object.assign(new Event('devicemotion'),{rotationRate:{beta:21,alpha:15,gamma:-14},interval:16}))
    """
    page,errors=prepare(browser,base,extra=fixture)
    E=page.evaluate
    screen=lambda key:page.screenshot(path=dest/(key+'.jpg'),type='jpeg',quality=85)
    def label(key):
        return page.locator('#'+key)
    def click(key):
        label(key).click(timeout=12000)
    try:
        assert E('G.trial && !!G.controls.layout')
        click('deviceSetup')
        click('moveKeys')
        screen('rearrange')
        drag=page.locator('[data-move=fire]')
        xy=drag.bounding_box()
        page.mouse.move(xy['x']+xy['width']/2,xy['y']+xy['height']/2)
        page.mouse.down()
        page.mouse.move(565,142,steps=4)
        page.mouse.up()
        E("""()=>{sizeKey.value='1.1';sizeKey.dispatchEvent(new Event('input'))}""")
        assert not label('keepKeys').is_disabled(),E("Array.from(document.querySelectorAll('.overlap'),b=>b.dataset.move)")
        click('keepKeys')
        page.locator('[name=rumble]').check()
        if page.locator('[name=gyro]').count():page.locator('[name=gyro]').check()
        E("""()=>{const t=document.querySelector('[name=textSize]');t.value='1.2';t.dispatchEvent(new Event('input'))}""")
        click('applyDevice')
        page.wait_for_function("!G.menuOpen")
        assert E('G.prefs.rumble&&G.prefs.textSize===1.2')
        page.reload(wait_until='load');ready(page)
        enter(page)
        E("frame(performance.now())")
        screen('touch-controls')
        print('sensors',E("""()=>({request:typeof window.DeviceMotionEvent?.requestPermission,secure:isSecureContext,
        armed:G.controls.gyro,enabled:G.prefs.gyro,rotation:screen.orientation.angle,visible:!document.hidden,
        gyroSensitivity:G.prefs.gyroLook,btn:$('weapon').textContent,sidearm})"""))
        assert E("$('weapon').textContent.includes(sidearm?'P19':'AK-47')")
        rect=label('fire').bounding_box()
        assert abs(rect['x']+rect['width']/2-565)<3,rect
        assert E('G.prefs.rumble&&G.prefs.textSize===1.2')
        print('layout after reload',rect)
        page.set_viewport_size({'width':390,'height':844})
        page.wait_for_function("!document.getElementById('fire').classList.contains('placedKey')")
        page.set_viewport_size({'width':844,'height':390})
        page.wait_for_function("document.getElementById('fire').classList.contains('placedKey')")
        controls=E("""()=>{
         const start=c.position.clone(),angle=yaw
         padFixture.axes=[.05,-.94,.55,0]
         for(let i=0;i<7;i++){G.controls.tick(.02);simulate(.02)}
         padFixture.axes=[0,0,0,0];G.controls.tick(.02)
         const walked=c.position.distanceTo(start),turned=yaw-angle
         const y=yaw;fakeTilt()
         const gyro=yaw-y
         testButton(1,true);G.controls.tick(.027)
         const low=crouched
         testButton(1,false);testButton(1,true);testButton(1,false)
         const calm=!crouched
         testButton(6,true)
         const ads=zoom
         testButton(6,false)
         const free=!zoom
         const count=rounds
         testButton(7,true);simulate(.045);testButton(7,false)
         padFixture.connected=false;G.controls.tick(.016)
         return {walked,turned,gyro,enabled:G.prefs.gyro,low,calm,ads,free,used:count-rounds,
          reset:!G.controls.trigger&&G.controls.x===0&&!G.controls.gamepad,buzz:rumbleTest.length}
        }""")
        print('controls',controls)
        assert all(controls[k] for k in ['low','calm','ads','free','reset','buzz','turned'])
        assert controls['walked']>.08 and controls['used']==1
        if controls['enabled']:assert controls['gyro']!=0
        E('G.journal()')
        yaw=E('yaw');E('fakeTilt()')
        assert E('yaw')==yaw
        click('closeDawn')
        E('padFixture.connected=true;testButton(9,true)')
        assert E("!run&&mode==='pause'")
        E("testButton(9,false);testButton(9,true);testButton(9,false)")
        page.wait_for_function("run&&G.started")
        # Simulate a suspended tab and a torn latest generation. Verify
        # load from the previous generation after an actual page reload.
        data=E("""()=>{
         const old=G.archive.read().data
         if(!old)throw Error('First checkpoint failed')
         G.data.meds=1;G.save()
         const backup=G.archive.read().data
         G.data.meds=0;G.save()
         const last=G.archive.read().data
         for(const k of ['echo.forest.1.a','echo.forest.1.b']){
          const packet=JSON.parse(localStorage.getItem(k))
          if(packet&&JSON.parse(packet.payload).seq===last.seq)localStorage.setItem(k,'{"format":2,"payload":')
         }
         return {first:old.seq,backup:backup.seq,latest:last.seq,pitch:backup.pitch,rounds:backup.loadout.rounds}
        }""")
        page.reload(wait_until='load')
        ready(page)
        assert E('G.archive.read().recovered && G.read().seq')==data['backup']
        enter(page,'start')
        restored=E('({meds:G.data.meds,pitch,rounds,slot:G.data.seq})')
        print('recovered after reload',data,restored)
        assert restored['meds']==1 and abs(restored['pitch']-data['pitch'])<.01
        assert restored['rounds']==data['rounds']
        assert not errors,errors[:2]
    finally:
        if errors:print('page errors',errors[:3])
        page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True)
    opt=parser.parse_args()
    opt.out.mkdir(exist_ok=True,parents=True)
    with harness() as (browser,base):checks(browser,base,opt.out)
    print('Controller, settings, persistence and rotation checks passed')

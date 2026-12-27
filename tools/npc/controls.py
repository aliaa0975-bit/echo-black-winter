"""Test the original controls with actual browser events on a fresh profile.
Python only injects input. Game accepts input through the normal DOM handlers.
"""
from field import options,game
cli=options()
cli.add_argument('--snap',action='store_true')
cli.add_argument('--reload-save',action='store_true')
cli.add_argument('--isolated',action='store_true',help='Run at the nested review path and prove the parent slots survive.')
args=cli.parse_args()
init=''
if args.isolated:
    assert args.route.startswith('/forest/?forest=1')
    init="""{
      const parentSlots=['echo.forest.1.a','echo.forest.1.b','echo.dawn.camera','echo.forest.touch.v1','echo.dawn.settings.v2']
      if(!localStorage.getItem('echo.forest.1.a')){
       localStorage.setItem(parentSlots[0],'original A')
       localStorage.setItem(parentSlots[1],'original B')
       localStorage.setItem(parentSlots[2],'normal')
       localStorage.setItem(parentSlots[3],'{}')
      }
      window.parentSave=()=>parentSlots.map(k=>localStorage.getItem(k))
      window.untouched=parentSave()
    }"""
with game(args,extra=init) as g:
    page=g.page
    if args.touch:
        dev=page.context.new_cdp_session(page)
        def tp(x,y,idx=1):
            return dict(x=round(x),y=round(y),id=idx,force=1,radiusX=5,radiusY=5)
        def dispatch(event,points):
            dev.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=points))
        def centre(tag):
            box=page.locator('#'+tag).bounding_box()
            assert box,tag+' not visible'
            return box['x']+box['width']/2,box['y']+box['height']/2,box['width']
    def state():
        return g.eval("""()=>({
            run,hp,jx,jy,x:c.position.x,y:c.position.y,z:c.position.z,yaw,pitch,
            rounds,held,sidearm,zoom,loading,volume:G.prefs.volume,quality:G.prefs.preset,
            actors:bots.map(a=>({id:a.guardId,identity:a.human?.identity,clip:a.human?.clip})),
            controls:!!G.controls,clock,seq:G.read()?.seq
        })""")
    def tick(n):
        g.eval('n=>{for(let i=0;i<n;i++)simulate(1/30)}',n)
    tick(14)
    start=state()
    if args.touch:
        x,y,w=centre('pad')
        dispatch('Start',[tp(x,y)])
        dispatch('Move',[tp(x,y-.315*w)])
        move=state()
        assert move['jy']>.4,move
    else:
        page.keyboard.down('w')
    tick(23)
    moved=state()
    if args.touch:
        dispatch('End',[])
        x,y=args.width*.607,args.height*.44
        dispatch('Start',[tp(x,y)])
        dispatch('Move',[tp(x-51,y+12)])
        dispatch('End',[])
    else:
        page.keyboard.up('w')
        page.mouse.move(.57*args.width,.54*args.height)
        page.mouse.move(.59*args.width,.55*args.height,steps=3)
    tick(5)
    looked=state()
    if args.touch:
        x,y,w=centre('fire')
        dispatch('Start',[tp(x,y)])
    else:
        page.mouse.down()
    tick(5)
    if args.touch:
        dispatch('End',[])
    else:
        page.mouse.up()
    tick(2)
    fired=state()
    if args.touch:
        x,y,_=centre('reload')
        page.touchscreen.tap(x,y)
    else:
        page.keyboard.press('r')
    tick(3)
    reloading=state()
    tick(105)
    ready=state()
    if args.touch:
        x,y,_=centre('zoom')
        page.touchscreen.tap(x,y)
    else:
        page.mouse.down(button='right')
    tick(4)
    aimed=state()
    if args.touch:page.touchscreen.tap(x,y)
    else:page.mouse.up(button='right')
    tick(5)
    saved=g.eval('()=>{const ok=G.save(),v=G.read();return {ok,x:v?.x,z:v?.z,seq:v?.seq}}')
    data=dict(start=start,moved=moved,looked=looked,fired=fired,reloading=reloading,
        ready=ready,aimed=aimed,saved=saved)
    g.save('controls.json',data)
    travelled=((start['x']-moved['x'])**2+(start['z']-moved['z'])**2)**.5
    print('travel',travelled,'yaw',looked['yaw']-moved['yaw'],'ammo',start['rounds'],fired['rounds'],ready['rounds'],
          'ADS',aimed['zoom'],'save',saved,'actors',start['actors'],flush=True)
    if args.snap:g.shoot('controls',True)
    assert start['actors'] and all(a.get('identity') is not None for a in start['actors'])
    assert start['quality']==args.level
    assert travelled>.15 and not looked['jy']
    if args.touch:assert abs(looked['yaw']-moved['yaw'])>.001
    assert fired['rounds']<start['rounds'] and not fired['held']
    assert reloading['loading'] and ready['rounds']>fired['rounds']
    assert aimed['zoom'] and saved['ok'] and ready['run']
    if args.isolated:
        protected=g.eval("""()=>{
         const ok=G.savePreferences()
         return {ok,parent:parentSave(),before:untouched,
           keys:Object.keys(localStorage).filter(k=>k.startsWith('review.forest.')).sort()}
        }""")
        assert protected['ok'] and protected['parent']==protected['before']
        assert 'review.forest.echo.dawn.settings.v2' in protected['keys']
        assert 'review.forest.echo.dawn.camera' in protected['keys']
        assert 'review.forest.echo.forest.1.a' in protected['keys']
        data['protectedSlots']=protected
        g.save('controls.json',data)
    if args.reload_save:
        page.reload(wait_until='load')
        g.ready(None)
        assert g.eval('!!G.read()')
        page.locator('#start').click()
        page.wait_for_function('run&&G.started')
        after=state()
        if args.isolated:assert g.eval('parentSave()')==protected['before']
        data['afterReload']=after
        # The first captured state is before the first patrol update.
        # Confirm that streaming from the restored location keeps the actors.
        tick(30)
        resumed=state()
        data['resumed']=resumed
        g.save('controls.json',data)
        identities=lambda row:{a['id']:a.get('identity') for a in row['actors']}
        assert resumed['run'] and identities(start)==identities(resumed), (start,resumed)
        assert all(a.get('clip') for a in resumed['actors'])
        assert resumed['rounds']==ready['rounds']
        assert abs(after['x']-saved['x'])+abs(after['z']-saved['z'])<.05
    if args.touch:dev.detach()

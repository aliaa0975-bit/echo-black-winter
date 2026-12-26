"""Non-CDP smoke test for Linux WebKit / Firefox / Chromium. Launch the
real menu, place the player where the well patrol can be observed, take a
normal shot, sample animation and restore a checkpoint via the other button.
"""
from field import game,options
cli=options()
cli.add_argument('--snap',action='store_true')
args=cli.parse_args()
with game(args) as g:
    page=g.page
    state="""()=>({run,busy:G.busy(),clock,rounds,save:G.read()?.seq,
                 x:c.position.x,z:c.position.z,ua:navigator.userAgent,
                 actors:bots.map(b=>({name:b.guardId,id:b.human?.identity,active:b.human?.clip}))})"""
    original=g.eval(state)
    assert len(original['actors'])==2 and original['save']
    advance='n=>{for(let i=0;i<n;i++)simulate(1/30)}'
    if args.touch:
        page.locator('#fire').tap()
    else:
        page.mouse.down()
        g.eval(advance,3)
        page.mouse.up()
    g.eval(advance,8)
    after=g.eval(state)
    print('Input',args.engine,original['rounds'],after['rounds'],flush=True)
    data=g.eval("""()=>{
      G.travel(-31,675);clock+=.6;G.patrolTick(.033)
      const clips=new Set(),modes=new Set(),ids=new Set(),gl=r.getContext()
      let invalid=0
      for(let j=0;j<150;j++){
        hp=100;simulate(1/30)
        for(const b of bots){
          if(!b.human)throw Error('Legacy fallback instead of human asset')
          modes.add(b.activityName)
          clips.add(b.human.clip)
          ids.add(b.human.identity)
          const h=b.head.getWorldPosition(new V())
          if(!Number.isFinite(h.x+h.y+h.z+b.ready))invalid++
        }
      }
      c.lookAt(-31,1,666);c.updateMatrixWorld(true)
      return {clips:[...clips],modes:[...modes],ids:[...ids],invalid,gl:gl.getError(),version:gl.getParameter(gl.VERSION)}
    }""")
    print(data,flush=True)
    if args.snap:g.shoot('forest',True)
    ok=g.eval('G.save()')
    before=g.eval(state)
    result=dict(original=original,after=after,profile=data,saved=ok,before=before)
    g.save('cross.json',result)
    assert data['gl']==0 and data['invalid']==0 and len(data['clips'])>=3 and len(data['ids'])>=2
    assert ok and before['run'] and after['rounds']<original['rounds']
    page.reload(wait_until='load')
    g.ready(None)
    page.locator('#start').click()
    page.wait_for_function('run&&G.started')
    restored=g.eval(state)
    result['restored']=restored
    g.save('cross.json',result)
    assert abs(restored['x']-before['x'])+abs(restored['z']-before['z'])<.05
    print('Save restored',restored['save'],flush=True)

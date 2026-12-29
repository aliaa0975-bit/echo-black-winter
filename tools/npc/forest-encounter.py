"""Exercise the normal combat loop on V87, without assigning targets or AI states."""
from field import game,options

BEGIN="""()=>{
 G.travel(-31,674.5);yaw=0;pitch=0
 for(let i=0;i<45;i++)simulate(1/60)
 const actors=bots.filter(a=>a.human)
 if(actors.length!==2)throw Error('Missing the well pair')
 const shotTimes=[],steps=[],seen=new Set(),states=new Set(),clips=new Set()
 const old=enemyRound,begin=clock
 enemyRound=(a,...args)=>{
  if(a.human)shotTimes.push([a.guardId,clock-begin,a.visibleTarget,a.canEngage])
  old(a,...args)
 }
 // Stimulate only the existing player fire sound. Preserve target acquisition,
 // movement, damage and combat decisions. No hit or visibility is injected.
 G.fired()
 window.advanceEncounter=n=>{
  for(let i=0;i<n&&run&&hp>0;i++){
   const t=performance.now()
   simulate(1/60)
   steps.push(performance.now()-t)
   for(const a of actors){
    if(a.visibleTarget)seen.add(a.guardId)
    states.add(a.activityName)
    clips.add(a.human.clip)
   }
  }
  return {identified:seen.size,shots:shotTimes.length,health:hp,running:run}
 }
 window.finishEncounter=()=>{
  enemyRound=old
  const sorted=steps.slice().sort((a,b)=>a-b)
  const renderer=r.getContext()
  return {actors:actors.map(a=>a.guardId),visible:[...seen],shots:shotTimes,
   health:hp,states:[...states],clips:[...clips],ticks:steps.length,elapsed:clock-begin,
   msPerSimulationStep:steps.reduce((a,b)=>a+b)/steps.length,p95:sorted[Math.floor(.95*steps.length)],
   gl:renderer.getError(),heap:performance.memory?.usedJSHeapSize,phase:G.data.forestEmergency.phase}
 }
}"""

if __name__=='__main__':
    cli=options()
    cli.add_argument('--frames',action='store_true')
    args=cli.parse_args()
    with game(args) as g:
        g.eval(BEGIN)
        for n in range(1,13):
            state=g.eval('advanceEncounter(60)')
            print(n,state,flush=True)
            if args.frames and n in (1,3,6):
                g.shoot(f'play-{n}',gun=True)
            if not state['running'] or state['health']<=0:break
        result=g.eval('finishEncounter()')
        print(result['states'],result['clips'],flush=True)
        g.save('encounter.json',result)
        assert not g.errors and not result['gl']
        assert result['visible'] and result['shots']
        assert all(visible and can for _,_,visible,can in result['shots'])

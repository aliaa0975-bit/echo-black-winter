"""Verify sustained fire and falling discharge on the actual V87 guard rig."""

from runpy import run_path

from field import HERE, game, options

walk_up = run_path(str(HERE / "forest-emergency.py"))["walk_up"]

CHECK_FIRE = """() => {
 const a=bots.find(b=>b.guardId==='well-0')
 if(!a?.human?.pilotGait)throw Error('Expected the original well guard')
 const shots=[],fallShots=[]
 const original=enemyRound
 enemyRound=(actor,point,dist,lag)=>{
  if(actor===a){
   (actor.hp>0?shots:fallShots).push({at:clock,point:point.toArray()})
  }
  original(actor,point,dist,lag)
 }
 // Use the existing live shot functions with a repeatable line and manually
 // advance the trigger between rounds. The touch approach above uses live AI.
 const fire=()=>{
  const origin=a.flash.getWorldPosition(new V())
  const dir=c.position.clone().sub(origin)
  const dist=dir.length()
  enemyRound(a,origin,dist,0)
  reportGun(a,origin)
  roundsIncoming(a,origin,dir.normalize(),dist)
  return bits.at(-1).power
 }
 a.salvo=0;a.fieldRounds=undefined
 const power=[]
 do{
  power.push(fire())
  if(a.salvo)clock+=a.wait
 }while(a.salvo&&power.length<30)
 const full={count:shots.length,span:shots.at(-1).at-shots[0].at,
  remaining:a.fieldRounds,damageBudget:power.reduce((a,b)=>a+b,0),
  flash:a.flash.visible,cases:bits.filter(b=>b.enemy&&b.spent).length}
 refillGuard(a)
 const reload=a.magTime>clock&&a.fieldRounds===20
 clock=a.magTime+.05
 for(let i=0;i<5;i++){fire();clock+=a.wait}
 wound(a,a.hp,c.position,a.position.clone().add(new V(0,1.31,0)),'chest',1)
 bits=bits.filter(b=>{if(b.shot){s.remove(b);return false}return true})
 const before=hp,remaining=a.fallingFire?.left
 const trial={frames:0,tracers:0,damaging:0}
 for(let i=0;i<45;i++){
  clock+=1/60;fall(a);droppedGun(a,1/60);EchoGuardFire.fall(a)
  if(a.flash.visible)trial.frames++
  trial.tracers=Math.max(trial.tracers,bits.filter(b=>b.allied).length)
  trial.damaging+=bits.some(b=>b.shot)
 }
 enemyRound=original
 return {full,reload,fall:{count:fallShots.length,span:fallShots.at(-1)?.at-fallShots[0]?.at,
  remaining,health:hp-before,stopped:!a.flash.visible&&!a.fallingFire,
  flashFrames:trial.frames,tracers:trial.tracers,damaging:trial.damaging},
  gl:r.getContext().getError()}
}"""


LIVE_LANE = """() => {
 const a=bots.find(b=>b.guardId==='well-0'), oldPatrol=G.patrol
 c.position.set(-48,0,695.5);c.position.y=G.floor(c.position)+1.62
 a.position.set(-48,0,689.5);a.position.y=G.floor(a.position)
 a.rotation.y=0;a.velocity=a.advance=0
 G.human.resetMotion(a)
 Object.assign(a,{duck:0,takeKnee:false,ready:1,wait:0,salvo:0,fieldRounds:20,
  magTime:0,reactAt:-10,struckAt:-10,evadeUntil:-10,under:-10,flinch:0,
  cover:null,patrol:false,scanning:false,turnError:0,torsoLead:0})
 // Hold an acquired target in a known clear lane. Normal aiming,
 // visibility gates, muzzle checks, cooldown and reload remain active.
 G.patrol=(guard,dt)=>{
  if(guard!==a)return oldPatrol(guard,dt)
  Object.assign(guard,{alert:true,canEngage:true,visibleTarget:true,lastSight:clock,
   memory:c.position.clone(),face:c.position.clone(),vector:[0,0]})
 }
 const original=enemyRound, times=[]
 enemyRound=(guard,...args)=>{if(guard===a)times.push(clock);original(guard,...args)}
 for(let i=0;i<145&&a.magTime<=clock;i++){clock+=1/60;updateBots(1/60)}
 enemyRound=original
 G.patrol=oldPatrol
 return {count:times.length,span:times.at(-1)-times[0],reload:a.magTime>clock,
  flash:a.flash.visible,salvo:a.salvo,ready:a.ready}
}"""


if __name__ == "__main__":
    cli = options()
    cli.set_defaults(width=390, height=844, touch=True)
    args = cli.parse_args()
    with game(args) as g:
        approach = walk_up(g)
        assert len(approach["guards"]) == 2 and approach["distance"] > 5, approach
        natural = g.eval("""() => {
          const bursts={}, peakSpeed={}
          const original=enemyRound
          enemyRound=(a,...args)=>{
           if(a.hp>0&&a.human?.fire)(bursts[a.guardId]??=[]).push(clock)
           original(a,...args)
          }
          for(let i=0;i<240&&run;i++){
           simulate(1/60)
           for(const a of bots)if(a.human?.fire)
            peakSpeed[a.guardId]=Math.max(peakSpeed[a.guardId]??0,a.human.feet.speed)
          }
          enemyRound=original
          return {bursts,peakSpeed,health:hp,running:run}
        }""")
        assert natural["running"], natural
        live = g.eval(LIVE_LANE)
        print(live, flush=True)
        assert live["count"] == 20 and live["reload"] and live["flash"], live
        result = g.eval(CHECK_FIRE)
        print(result, flush=True)
        assert result["full"]["count"] == 20 and result["full"]["remaining"] == 0, result
        assert 1.7 < result["full"]["span"] < 1.85 and result["full"]["flash"], result
        assert result["full"]["cases"] > 0 and result["reload"], result
        death = result["fall"]
        assert death["count"] == death["remaining"] == 3 and death["stopped"], result
        assert death["tracers"] > 0 and death["flashFrames"] > 0, result
        assert death["health"] == death["damaging"] == result["gl"] == 0, result
        g.save("guard-fire.json", {"approach": approach, "natural": natural, "liveLane": live, **result})

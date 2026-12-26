// Pure decisions shared by the live patrol and the headless behaviour tests.
// The planner only receives a contact report, never a reference to the player.
const DawnTactics=(()=>{
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const limit=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
 function visibleRange(facing,alert,low,pace){
  // A running silhouette near the edge of vision is easier to notice than
  // someone crouching behind the group. Hearing can turn the lookout around.
  if(facing<(alert?-.19:.22))return 0
  const central=limit((facing+.04)*1.44,.3,1)
  return (alert?50:42)*central*(low?(alert?.79:.57):1)*(1+.11*pace)
 }
 function notice(d,facing,low,pace,alert,elite){
  const delay=.13+.68*limit(d/42,0,1)+.32*(1-Math.max(0,facing))
  return delay*(low?1.57:1)*(1-.32*pace)*(alert?.44:1)*(elite?.81:1)
 }
 // A forest NPC needs a sustained, visible stimulus before it can identify
 // the player. Weather and low light are continuous inputs from the game.
 function forestVisual({distance:d,facing,alert,low,pace=0,weather={},concealment=0,blocked=false}){
  const day=limit(weather.day??1,0,1),fog=limit(weather.fog??0,0,1)
  const visibility=limit(weather.visibility??1,0,1)
  const range=(alert?31:25)*(.42+.58*day)*(.63+.37*visibility)*(1-.52*fog)
   *limit((facing-.12)*1.38,.17,1)*(low?.62:1)*(1+.07*limit(pace,0,1))
   *(1-.68*limit(concealment,0,1))
  const inView=facing>(alert?-.08:.25)
  const sees=!blocked&&inView&&d<range
  const seconds=(.72+1.55*limit(d/25,0,1)+.78*(1-limit(facing,0,1)))
   *(low?1.34:1)*(1+.53*(1-day))*(alert?.61:1)*(1-.19*limit(pace,0,1))
  return {sees,range,seconds}
 }
 function terrainClear(a,b,height){
  const d=distance(a,b),steps=Math.ceil(d/.85)
  for(let i=1;i<steps;i++){
   const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t
   if(height(x,z)>y-.08)return false
  }
  return true
 }
 function hear(listener,noise,blocked,seed){
  const d=distance(listener,noise)
  const radius=noise.radius*(blocked?(noise.kind==='step'?.32:.65):1)
  if(d>=radius||Math.abs(listener.y-noise.y)>radius*.6+1)return null
  const error=(.8+3.5*d/radius)*(blocked?1.5:1)*(noise.kind==='report'?.52:1)
  // Copy coordinates. The report must not move when the source leaves.
  const a=seed*2.39996323
  return {x:noise.x+Math.sin(a)*error,y:noise.y,z:noise.z+Math.cos(a)*error,
   at:noise.at+d/340+.12+.14*(.5+.5*Math.sin(seed)),kind:noise.kind}
 }
 function segmentShielded(a,b,m,extra=0){
  let min=.002,max=.998
  for(const axis of ['x','z','y']){
   const r=m.scale[axis]/2+extra,p=m.position[axis]-a[axis],d=b[axis]-a[axis]
   if(Math.abs(d)<1e-5){if(Math.abs(p)>r)return false;continue}
   const u=(p-r)/d,v=(p+r)/d
   min=Math.max(min,Math.min(u,v));max=Math.min(max,Math.max(u,v))
   if(min>max)return false
  }
  return true
 }
 function selectCover({from,contact,side,retreat,flank,old},covers,valid,occupied){
  // Test the far face on both axes. An actual crouched torso must be
  // shielded. Tall obstacles require a clear side step to see out.
  let best=null,score=Infinity
  const d0=distance(from,contact)
  const nx=(contact.x-from.x)/Math.max(.1,d0),nz=(contact.z-from.z)/Math.max(.1,d0)
  for(const m of covers){
   const b=m.position,size=m.scale
   const d=distance(b,from),top=b.y+size.y/2-from.y
   if(d>17||top<.84||b.y-size.y/2>from.y+.53||occupied(m))continue
   const high=top>1.26
   for(const [axis,cross] of [['x','z'],['z','x']]){
    const toward=Math.sign(b[axis]-contact[axis])
    if(!toward||Math.abs(b[axis]-contact[axis])<size[axis]/2+.1)continue
    const point={x:b.x,y:from.y+.79,z:b.z}
    point[axis]+=toward*(size[axis]/2+.59)
    point[cross]+=limit((from[cross]-b[cross])*.52,-size[cross]*.32,size[cross]*.32)
    const range=distance(point,contact)
    if(range<4.4||!segmentShielded(point,contact,m)||!valid(point.x,point.z))continue
    const lateral=((point.x-from.x)*nz-(point.z-from.z)*nx)*side
    let peek=point,dir=side
    if(high){
     peek=null
     for(const sign of [side,-side]){
      const edge={...point}
      edge[cross]=b[cross]+sign*(size[cross]/2+.71)
      if(distance(point,edge)>3.45||!valid(edge.x,edge.z))continue
      edge.y=from.y+1.36
      if(segmentShielded(edge,contact,m))continue
      peek=edge;dir=sign;break
     }
     if(!peek)continue
    }
    const cost=distance(from,point)+Math.abs(range-17)*.19+(m===old?4:0)
     +(retreat?Math.max(0,d0+1-range)*2.9:0)-(flank?lateral*.72:0)+(high?.8:0)
    if(cost<score){score=cost;best={...point,m,peek,dir,high}}
   }
  }
  return best
 }
 function openLane(origin,target,others){
  const dx=target.x-origin.x,dz=target.z-origin.z,span=dx*dx+dz*dz
  if(span<.01)return true
  for(const b of others){
   const p=b.position
   const t=((p.x-origin.x)*dx+(p.z-origin.z)*dz)/span
   if(t<=0||t>=1)continue
   const y=origin.y+(target.y-origin.y)*t
   if(y<p.y-.1||y>p.y+1.89-.54*(b.duck||0))continue
   if(Math.hypot(origin.x+dx*t-p.x,origin.z+dz*t-p.z)<.53+.14*t)return false
  }
  return true
 }
 // Utility is scored only from observations, local morale and visible
 // squad actions. It has no player coordinates or map-wide alarm access.
 function intent(o){
  const risk=Math.max(o.wound,1-o.morale)
  const scores={
   retreat:(o.range<7.7?2.3:0)+risk*1.74+(o.wound>.65?.54:0),
   screen:o.covering&&!o.pinned&&!o.blocked?1.41+.44*o.morale:0,
   shift:o.flanker&&!o.covering?(.54+(o.backed?.69:0)+.27*o.trait+o.morale*.29):0,
   shelter:.89+(o.pinned?.88:0)+(o.blocked?.46:0)+.24*(1-o.trait)
  }
  let pick='shelter'
  for(const key in scores)if(scores[key]>scores[pick])pick=key
  return pick
 }
 // NPC acting profiles affect animation and response pacing, never awareness.
 // Deterministic per character; no synchronized animation timer for a squad.
 function manner(seed,watch=0){
  const v=limit(seed,0,1)
  return {attention:.18+.19*v,hesitate:.14+.26*(1-v),idle:1.7+.91*v,
   tempo:.85+.32*v,weight:watch%2?-.7-.25*v:.7+.25*v,
   walk:.88+.23*v,reset:2.4+1.65*v,glance:.65+.31*v}
 }
 // When moving along a path, orient the body toward the next waypoint;
 // only a stationary NPC faces its last observed focus. A short sideways
 // animation can retain part of the gaze without skating backwards.
 function moveFacing(origin,waypoint,focus,mode){
  if(!waypoint)return focus
  const dx=waypoint.x-origin.x,dz=waypoint.z-origin.z
  const length=Math.hypot(dx,dz)
  if(length<.07)return focus
  const angle=Math.atan2(dx,dz)
  if(mode==='lean'&&focus){
   const heading=Math.atan2(focus.x-origin.x,focus.z-origin.z)
   const delta=Math.atan2(Math.sin(heading-angle),Math.cos(heading-angle))
   const mix=angle+limit(delta,-.7,.7)
   return {x:origin.x+Math.sin(mix)*6,y:origin.y+1.35,z:origin.z+Math.cos(mix)*6}
  }
  return {x:origin.x+Math.sin(angle)*6,y:origin.y+1.35,z:origin.z+Math.cos(angle)*6}
 }
 // A virtual character's existing impact animation must get an initial
 // reaction beat before returning to ordinary navigation. This does
 // not alter injury/damage calculation or the awareness model.
 function reactionBeat({hitAge,shockAge,zone,flinch=0,shock=0}){
  if(shockAge>=0&&shockAge<(.13+.22*limit(shock,0,1))&&shock>.19)return 'startle'
  const span=zone==='leg'?.31:zone==='abdomen'?.25:.17
  if(hitAge>=0&&hitAge<span&&flinch>.16)return 'impact'
  return null
 }
 // Generic waypoint arrival hysteresis: an actor that reaches a
 // destination stays arrived until genuinely displaced, not just one
 // floating point / animation integration step outside the radius.
 function arrival(previous,position,goal,threshold){
  if(!goal)return {sample:null,arrived:true}
  const d=distance(position,goal)
  const same=previous&&distance(previous,goal)<.18
  const arrived=d<=threshold||!!(same&&previous.arrived&&d<=threshold+.25)
  return {sample:{x:goal.x,z:goal.z,arrived},arrived}
 }
 // Local waypoint motion must slow before an intermediate grid point as
 // well as the final destination. Otherwise the controller can overshoot
 // a cached turn and keep reversing its walk.
 function waypointSpeed(rate,remaining,local){
  return Math.max(0,Math.min(rate,remaining*3.45,local*4.1))
 }
 // A visual movement loop is detected from alternating game waypoints
 // only. No actor awareness, aims, damage or scene objectives are inputs.
 // Keep short histories across brief stationary animation beats, and
 // release a stuck route rather than repeating its motion indefinitely.
 function motionCycle(old,goal,t,enabled=true){
  let history=(old?.history||[]).filter(v=>t-v.at<8.75)
  if(!enabled||!goal)return {history,loop:false}
  const point={x:goal[0],z:goal[1],at:t}
  const last=history.at(-1)
  if(last&&distance(last,point)<.28)return {history,loop:false}
  history=[...history.slice(-5),point]
  const n=history.length
  if(n<4)return {history,loop:false}
  const [a,b,c,d]=history.slice(-4),span=distance(a,b)
  const loop=span>.58&&span<4.1&&distance(a,c)<.34&&distance(b,d)<.34
  return {history:loop?[]:history,loop}
 }
 // Check progress towards a route endpoint, not just movement. A character
 // shuffling back and forth or rubbing against a corner is still stalled.
 function progress(old,position,goal,t){
  if(!goal)return {sample:null,stalled:false}
  const remaining=Math.hypot(position.x-goal[0],position.z-goal[1])
  if(!old||Math.hypot(goal[0]-old.tx,goal[1]-old.tz)>.35)return {sample:{x:position.x,z:position.z,tx:goal[0],tz:goal[1],at:t,best:remaining},stalled:false}
  const best=old.best??Math.hypot(old.x-old.tx,old.z-old.tz)
  if(best-remaining>.27)return {sample:{x:position.x,z:position.z,tx:goal[0],tz:goal[1],at:t,best:remaining},stalled:false}
  return {sample:old,stalled:t-old.at>(Math.hypot(position.x-old.x,position.z-old.z)<.12?1.25:2.4)&&remaining>.77}
 }

 return {visibleRange,notice,forestVisual,terrainClear,hear,segmentShielded,selectCover,openLane,intent,manner,moveFacing,reactionBeat,arrival,waypointSpeed,motionCycle,progress}
})()
if(typeof module!=='undefined')module.exports=DawnTactics

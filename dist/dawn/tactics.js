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
 return {visibleRange,notice,hear,segmentShielded,selectCover,openLane,intent}
})()
if(typeof module!=='undefined')module.exports=DawnTactics

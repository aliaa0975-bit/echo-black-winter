// Occupation patrols are finite. State lives in the field log when a
// streaming tile is unloaded. Contact is based on the eyes, ears and
// last reported position of an individual soldier.
function winterPatrol(G){
 const A=ColdAtlas,p=c.position,range=(a,b)=>a+(b-a)*rand()
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let listenAt=0,cleanAt=0,aimAt=-1,lastThreat=-20,lastPain=-20,lastRadio=-20,foundAt=-20
 let active=new Map(),overflow=[],spotted=new Map()
 const sound=(key,a,priority=3)=>G.speech?.say(key,a,priority)||false
 const choose=(key,n)=>key+(1+Math.floor(rand()*n))
 const horizon=new V(),probe=new V(),up=new V(0,1,0)
 const difficulty=()=>G.level||{health:1,count:1,damage:1,delay:1}
 let positions=[]
 const groups=()=>positions.length?positions:A.encounters
 const fallbackBand=(h)=>Math.max(1,Math.round(h.force*difficulty().count))
 const customGuards=()=>A.encounters.map((h,i)=>{
   const raw=h.force*difficulty().count,whole=Math.floor(raw)
   const force=Math.max(1,whole+(i*53%100<Math.round((raw-whole)*100)?1:0))
   return {...h,force}
 })
 function limit(){return Math.max(3,Math.round((G.low?4:touch?5:7)*difficulty().count))}
 const contains=(o,x,z,r)=>Math.abs(o.position.x-x)<o.scale.x*.5+r&&Math.abs(o.position.z-z)<o.scale.z*.5+r
 // A short raster, rebuilt around an obstructed route at most twice per
 // second. All nodes are at ground height and include the stairs and gates.
 const dim=47,stride=.625
 const open=new Int16Array(dim*dim),via=new Int16Array(dim*dim),ground=new Float32Array(dim*dim)
 function route(a,x,z){
  const o=a.position,k=23,origin=k*dim+k,sx=o.x-stride*k,sz=o.z-stride*k
  const gx=clamp(Math.round((x-sx)/stride),0,dim-1),gz=clamp(Math.round((z-sz)/stride),0,dim-1)
  via.fill(-2)
  for(let b of solid){
   if(b.dead||b.passUnder)continue
   const left=Math.max(0,Math.ceil((b.position.x-b.scale.x*.5-.369-sx)/stride))
   const right=Math.min(dim-1,Math.floor((b.position.x+b.scale.x*.5+.369-sx)/stride))
   if(left>right)continue
   const top=Math.max(0,Math.ceil((b.position.z-b.scale.z*.5-.369-sz)/stride))
   const bottom=Math.min(dim-1,Math.floor((b.position.z+b.scale.z*.5+.369-sz)/stride))
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)
    if(inWay(b,sx+i*stride,sz+j*stride,.365))via[i+j*dim]=-1
  }
  open[0]=origin;via[origin]=origin;ground[origin]=o.y
  let head=0,tail=1,best=origin,bestD=Infinity
  while(head<tail&&head<1460){
   let id=open[head++],i=id%dim,j=(id/dim)|0
   const score=(i-gx)**2+(j-gz)**2
   if(score<bestD){best=id;bestD=score;if(!score)break}
   for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
    let X=i+dx,Z=j+dz,cell=X+Z*dim
    if(X<0||X>=dim||Z<0||Z>=dim||via[cell]!==-2)continue
    if(dx&&dz&&(via[id+dx]===-1||via[id+dz*dim]===-1))continue
    let xx=sx+X*stride,zz=sz+Z*stride
    let y=A.gallery(xx,zz)
    if(A.nearest(xx,zz).reach>-.43||A.onBridge(xx,zz)&&Math.abs(xx)>7.43||Math.abs(ground[id]-y)>.5){via[cell]=-1;continue}
    via[cell]=id;ground[cell]=y;open[tail++]=cell
   }
  }
  const steps=[]
  for(let at=best;at!==origin;at=via[at])steps.push([sx+at%dim*stride,sz+Math.floor(at/dim)*stride])
  return steps
 }
 function canStride(o,x,z){
  let dx=x-o.x,dz=z-o.z
  let n=Math.min(11,Math.ceil(Math.hypot(dx,dz)*2.3))
  if(!n)return true
  let d=Math.max(n,Math.hypot(dx,dz)*2.3)
  for(let i=1;i<=n;i++){
   const u=o.x+dx*i/d,v=o.z+dz*i/d
   if(!G.within(u,v,null,.368,false,false)||Math.abs(A.gallery(u,v)-o.y)>.67)return false
  }
  return true
 }
 G.path=(a,x,z)=>{
  if(!a.leg||a.leg.t<=clock||Math.abs(a.leg.x-x)+Math.abs(a.leg.z-z)>3){
   const line=canStride(a.position,x,z)
   a.leg={x,z,t:clock+(line?.45:.73)+rand()*.11,steps:line?null:route(a,x,z)}
  }
  let plan=a.leg.steps
  if(plan){
   while(plan.length&&Math.hypot(plan.at(-1)[0]-a.position.x,plan.at(-1)[1]-a.position.z)<.378)plan.pop()
   if(plan.length)return plan.at(-1)
  }
  return [x,z]
 }
 G.stepClear=(a,x,z,air)=>G.within(x,z,a.position,.335,false,true)
 function flee(a,o,dist=2.65){
  const x=a.position.x-o.x,z=a.position.z-o.z,len=Math.max(.26,Math.hypot(x,z))
  const place=G.slip({x:a.position.x+x/len*dist,z:a.position.z+z/len*dist},3)
  if(place)a.moveGoal=[place.x,place.z,3.13]
 }
 function towerData(h){
  if(h.kind==='outpost'&&h.stop){
   const s=h.stop,t=A.point(s.e,s.d-4.94,4.62*s.side)
   return {x:t.x,z:t.z+1.16,y:3.43}
  }
  const u=h.site
  if(!u)return null
  if(u.kind==='toll')return {x:u.x-8.683*u.side,z:u.z-4.356,y:4.286}
  if(['lookout','signal','tower'].includes(u.kind))return {x:u.x-6.217*u.side,z:u.z-2.452,y:4.784}
  return null
 }
 function randomSpot(h,i){
  const u=h.site||h.stop,side=u?.side||1
  const q=(h.seed*.0173+i*1.897)%6.283185
  const radius=3.9+((h.seed+71*i)%67)*.062
  let x=h.x+Math.cos(q)*radius,z=h.z+Math.sin(q)*radius
  if(i===0&&h.site?.room){x=u.focus.x+side*1.16;z=u.focus.z+1.85}
  if(i===0&&u?.kind==='grotto'){x=u.focus.x+side*1.04;z=u.focus.z+1.1}
  if(h.lane===6&&A.onBridge(h.x,h.z)){
   x=[2.76,-4.95,.2,4.8][i%4];z=h.z+Math.sin(q)*6
  }
  if(h.backup){x=h.x+Math.cos(q)*2;z=h.z+Math.sin(q)*2}
  if(!G.within(x,z,null,.375,false,false))return G.slip({x,z},6,.379)
  return {x,z}
 }
 function spawnGuard(h,i){
  const id=h.id+'#'+i,mem=G.state.guards[id]
  let point,high,heat
  const u=h.site||h.stop
  if(i===h.force-1&&h.post&&!mem?.landed)high=towerData(h)
  if(!high&&!mem?.moved&&i<2&&u&&['camp','cross','arsenal'].includes(h.kind)){
   const x=h.x+u.side*2.36,z=h.z-1.97
   heat=new V(x,1.06,z)
   const side=i?-1:1
   point=G.slip({x:x+side*1.339,z:z+(i?-.26:.394)},1.4,.39)
  }
  if(high)point=high
  if(!high&&mem?.moved)point=G.slip(mem,3.45)
  if(!point)point=randomSpot(h,i)
  if(!point)return
  const clashing=q=>bots.some(a=>!a.high&&dist(a.position,q)<1.12)
  if(!high&&(clashing(point)||dist(p,point)<3.71)){
   for(let j=0;j<24;j++){
    const r=2+j*.217,t=j*2.399
    const near={x:point.x+r*Math.cos(t),z:point.z+r*Math.sin(t)}
    if(dist(near,p)>4.06&&!clashing(near)&&G.within(near.x,near.z,null,.387,false,false)){point=near;heat=null;break}
   }
   if(clashing(point)||dist(point,p)<2.23)return
  }
  let elite=(h.force>=3||h.lane>3&&h.force>1)&&i===h.force-1&&h.id!=='mess'&&h.id!=='ward'
  if(h.backup&&h.armored)elite=true
  spawn(point.x,point.z,false,elite)
  const a=bots.at(-1)
  a.guardId=id;a.unit=h;a.phase=i;a.watch=i%3
  a.post=a.position.clone()
  a.hp=mem?.hp||Math.round(a.hp*difficulty().health)
  a.maxHP=Math.round(durability(a).max*difficulty().health)
  a.morale=mem?.morale??(elite?.93:.54+rand()*.34)
  a.surrendered=0;a.backed=mem?.backed||0
  G.period?.soldier(a)
  
  a.wait=(.517+rand()*.839)*difficulty().delay
  a.cover=null;a.rallyZ=point.z;a.groundSlot=i%2?1:-1
  if(high){
   a.high=true;a.perch='tower';a.sentry=true;a.lip=point.z+.26;a.position.y=high.y;a.wait=1.43
  }else a.position.y=G.floor(point)
  a.heat=heat
  a.suspicion=0;a.investigateTo=0;a.lastSeen=-100
  a.lastState=-5;a.nextLine=clock+rand()*2.4
  a.marchAt=clock+1.83*rand();a.warmth=heat?1:0;a.gesture=!!heat
  a.rotation.y=heat?Math.atan2(heat.x-point.x,heat.z-point.z):Math.cos(h.seed*.319+i)*2.6
  a.face=heat||new V(point.x+Math.sin(a.rotation.y),1.5,point.z+Math.cos(a.rotation.y))
  a.breathAt=clock+.56+rand()*.87
  a.ready=0;a.patrol=true;a.rested=true;a.spoken=!!G.state.chatter[h.id]
  active.set(id,a)
  if(h.backup||mem?.alert||G.state.alarm&&h.lane===6){
   a.memory.copy(mem?.memory||p);a.investigateTo=clock+10
   a.lastSeen=clock-4;a.marchAt=clock
   if(h.backup)a.order=h.order||null
  }
  return a
 }
 function forget(a,permanent=false){
  if(a.guardId){
   if(!permanent&&a.hp>0){
    const moved=!!(a.alert||a.lastSeen>0||dist(a.position,a.post)>1)
    G.state.guards[a.guardId]={morale:a.morale,backed:a.backed>clock?1:0,x:a.position.x,z:a.position.z,moved,hp:a.hp,landed:!a.high,
     alert:a.alert||a.investigateTo>clock,memory:{x:a.memory.x,y:a.memory.y,z:a.memory.z}}
   }
   active.delete(a.guardId)
  }
  cutVoice(a)
  a.skin.skeleton.dispose()
  s.remove(a)
  for(let list of [bots,fallen]){
   const slot=list.indexOf(a);if(slot>=0)list.splice(slot,1)
  }
 }
 function candidateDistance(h){
  let d=dist(h,p)
  if(d<80||d>210)return d
  for(let i=0;i<h.force;i++){let m=G.state.guards[h.id+'#'+i];if(m?.moved)d=Math.min(d,dist(m,p))}
  return d
 }
 function replenish(force=false){
  if(!force&&clock<cleanAt)return
  cleanAt=clock+.526
  G.cleanup()
  for(let a of bots.slice()){
   if(a.surrendered&&clock-a.surrendered>5){forget(a,true);continue}
   if(dist(a.position,p)>78)forget(a,!!a.surrendered)
  }
  for(let a of fallen.slice())if(dist(p,a.position)>53||fallen.length>6&&clock-a.down>7.92)forget(a,true)
  const maxActive=limit()
  if(bots.length>=maxActive&&!force)return
  if(G.state.field?.peace)return
  const candidates=[...groups().filter(h=>G.field?G.field.patrolAllowed(h):h.lane<=(G.state.lane??7)),...Object.values(G.state.waves)]
   .filter(h=>candidateDistance(h)<60)
   .sort((a,b)=>candidateDistance(a)-candidateDistance(b))
  let budget=force?maxActive:2
  for(let h of candidates)for(let i=0;i<h.force;i++){
   const id=h.id+'#'+i
   if(active.has(id)||G.state.killed[id])continue
   if(bots.length>=maxActive){
    let far=bots.slice().sort((a,b)=>dist(p,b.position)-dist(p,a.position))[0]
    if(!far||dist(far.position,p)<Math.max(28,dist(h,p)+16))return
    forget(far)
   }
   if(spawnGuard(h,i)&&--budget<=0)return
  }
 }
 G.spreadGroup=(name,x,z,lane,size=2,order=null,armored=false)=>{
  if(G.state.waves[name])return
  const u=G.slip({x,z},7)
  if(!u)return
  G.state.waves[name]={id:name,x:u.x,z:u.z,force:size,kind:'backup',lane,seed:G.state.cycle++*1941,order,armored,backup:true}
  cleanAt=0
 }
 G.outstanding=id=>{
  const h=G.state.waves[id]||groups().find(o=>o.id===id)
  if(!h)return 0
  let n=0
  for(let i=0;i<h.force;i++)if(!G.state.killed[id+'#'+i])n++
  return n
 }
 G.enemiesNear=(x,z,d=34)=>bots.filter(a=>!a.surrendered&&Math.hypot(a.position.x-x,a.position.z-z)<d)
 G.inContact=(a,force=false)=>{
  a.lastSeen=clock;a.investigateTo=clock+8.26
  a.patrol=false;a.heat=null
  a.memory.copy(p);lastThreat=clock
  if(a.alert)return
  if(clock-lastRadio>7.16){
   if(sound(G.bridge(p)&&p.y<.1?'warn4':dist(p,a.position)<6?'look8':a.unit.kind==='camp'?'look1':a.unit.site?.room?'look5':a.unit.lane===6?'warn3':a.unit.lane>=4?'look2':'look7',a,5)){a.seen=true;lastRadio=clock}
  }
  for(let b of bots)if(b!==a&&!b.alert&&dist(b.position,a.position)<22){
   b.investigateTo=clock+6.21;b.marchAt=clock+.26+rand()*.71
   b.memory.copy(a.memory);b.suspicion=Math.max(b.suspicion,.36)
  }
  if(clock-foundAt>18&&a.unit&&G.speech){
   G.speech.contact?.(a);foundAt=clock
  }
 }
 G.noise=(pos,radius)=>{
  for(let a of bots){
   if(dist(a.position,pos)>radius||a.alert&&clock-a.lastSeen<.86)continue
   a.memory.set(pos.x,1.24,pos.z)
   a.investigateTo=clock+7.63;a.marchAt=clock+rand()*.486
   a.suspicion=Math.max(.43,a.suspicion)
  }
 }


 function spot(a,d,dt){
  const pos=a.position
  const facing=((p.x-pos.x)*Math.sin(a.rotation.y)+(p.z-pos.z)*Math.cos(a.rotation.y))/Math.max(.1,d)
  const behind=facing<.042&&!a.alert&&!a.high
  let h=a.heat&&a.investigateTo<=clock
  let range=h?(facing>.78?12.27:6.16):behind?5.75:a.alert?48:a.high?46:a.investigateTo>clock?31:27
  range*=(G.weather?.sight??1)
  range*=1-stance*(a.alert?.087:.318)
  if(clock-firedAt<.57&&!quietShot)range=Math.max(46,range)
  const los=d<range&&observes(a)
  if(a.lastReport!==firedAt&&clock-firedAt<.41&&d<(quietShot?(sidearm?6.94:8.71):49)){
   a.lastReport=firedAt;a.memory.copy(p);a.investigateTo=clock+11
   a.suspicion=Math.max(a.suspicion,quietShot?.57:.95)
   a.marchAt=clock+.318
   if(!quietShot&&d<26&&!a.alert)alertSquad(a,true)
  }
  if(!a.alert&&pace>.34&&clock-G.lastFoot<.22&&d<(11.61*pace+1.12)*(1-.56*stance)){
   if(!a.heat||d<7.89){
    a.suspicion=Math.max(a.suspicion,.419)
    a.memory.copy(p);a.investigateTo=clock+4.84
    if(a.heat)a.heat=null
   }
  }
  if(los){
   a.memory.copy(p);a.visibleTarget=true;a.lastSeen=clock
   a.suspicion=Math.min(1.4,a.suspicion+dt/difficulty().delay*(d<4?9:1.21+1.49*pace+Math.max(0,14-d)*.125)*(1-.37*stance))
   if(!a.alert&&a.suspicion>=.965)alertSquad(a,d<6.02)
   if(a.alert){lastThreat=clock;a.lastAim=clock}
  }else{
   a.visibleTarget=false
   a.suspicion=Math.max(0,a.suspicion-dt*.163)
  }
  if(a.alert&&clock-a.lastSeen>13.36&&clock-a.struckAt>9&&!a.unit.backup&&!G.state.alarm){
   a.alert=false;a.seen=false;a.suspicion=.15;a.investigateTo=clock+.613
   a.heard=Infinity;a.plan=null;a.moveGoal=null;a.cover=null
   if(d<19&&clock>lastRadio+4.96&&sound(choose('lost',3),a,2))lastRadio=clock
  }
  if(a.heard<=clock){
   a.heard=Infinity;a.heat=null;a.investigateTo=clock+5.54
   if(!a.alert)a.suspicion=Math.max(.46,a.suspicion)
  }
  if(!a.alert&&a.suspicion>.38&&a.investigateTo>clock&&d<23&&clock>lastRadio+5&&sound(choose('listen',6),a,3))lastRadio=clock
 }
 function cover(a){
  const o=a.position
  let best=17.5,chosen
  for(let b of solid){
   if(!b.takeCover||b.dead||bots.some(m=>m!==a&&m.cover===b))continue
   let q=b.position,d=dist(q,o)
   if(d>9.83||d>best+4||Math.abs(q.y-o.y)>.92)continue
   let len=dist(q,p),nx=(q.x-p.x)/len,nz=(q.z-p.z)/len
   if(len<4.2||!Number.isFinite(nx))continue
   let wx=b.scale.x*.5+.546,wz=b.scale.z*.5+.546
   let depth=Math.min(wx/Math.max(.001,Math.abs(nx)),wz/Math.max(.001,Math.abs(nz)))
   let x=q.x+nx*depth,z=q.z+nz*depth
   if(!G.within(x,z,null,.36,false,false))continue
   let score=d+.29*dist(o,{x,z})+(b.scale.y<.84?1.5:0)+(len<6?2:0)
   if(score<best){best=score;chosen={b,x,z}}
  }
  return chosen
 }
 function action(a,d){
  let o=a.position
  if(a.backed&&clock<a.backed){flee(a,p,6.8);a.marchAt=clock+1.25;return}
  a.marchAt=clock+range(.76,1.91)
  if(a.high||a.jump){a.moveGoal=null;a.takeKnee=false;return}
  let visible=a.visibleTarget
  const pressed=a.under>clock||a.bursts>0&&a.wait>.462||a.magTime>clock||!visible&&a.lastSeen+2>clock
  let safe=a.coverPoint
  if(safe&&(safe.b.dead||!solid.includes(safe.b)||d<5||dist(safe,o)>11))safe=null
  if(pressed&&d>4.54){
   if(!safe||a.bursts!==a.atBurst&&rand()<.26)safe=cover(a)
   if(safe){
    a.coverPoint=safe;a.cover=safe.b
    a.atBurst=a.bursts
    a.duckTo=clock+range(.55,1.4)
    a.moveGoal=[safe.x,safe.z,range(2.88,3.58)]
    a.marchAt=a.duckTo+.15
    return
   }
  }
  a.cover=null;a.takeKnee=false
  if(!visible){
   const goal=clock-a.lastSeen<12?a.memory:a.order||a.memory
   if(dist(o,goal)<1.76){
    a.moveGoal=null
    let u=rand()*Math.PI*2
    a.memory.set(o.x+2.856*Math.cos(u),1.25,o.z+2.856*Math.sin(u))
   }else a.moveGoal=[goal.x,goal.z,2.51+rand()*.67]
   return
  }
  const dx=(p.x-o.x)/Math.max(1,d),dz=(p.z-o.z)/Math.max(1,d)
  if(a.bursts!==a.prevBursts){a.prevBursts=a.bursts;if(rand()<.47)a.flank*=-1}
  if(d<3.35){flee(a,p,1.43);return}
  const shift=(a.unit.lane===6?1.56:range(1.44,3.28))*a.flank
  let advance=(d>19&&a.watch!==1?5.48:d>10?2.8:.4)*(.67+rand()*.49)
  if(a.unit.backup)advance*=1.45
  if(a.watch===1&&d>7&&rand()<.67||a.salvo||a.wait<.26&&d<12){a.moveGoal=null;return}
  const q=G.slip({x:o.x+dx*advance+dz*shift,z:o.z+dz*advance-dx*shift},2.492)
  if(q)a.moveGoal=[q.x,q.z,advance>3?3.04:range(1.15,2.41)]
  else{a.moveGoal=null;a.flank*=-1}
 }
 function peaceful(a,d){
  const o=a.position,search=a.investigateTo>clock
  a.patrol=true;a.takeKnee=false;a.cover=null
  if(search||a.suspicion>.21){
   a.heat=null;a.face=a.memory
   if(!a.high&&search&&clock>a.marchAt){
    const goal=a.order||a.memory
    a.moveGoal=dist(o,goal)>2.43?[goal.x,goal.z,a.unit.backup?3.18:1.78]:null
    a.marchAt=clock+1.33
   }
  }else if(a.heat){
   if(!a.spoken&&d<22.38&&clock>a.nextLine&&a.phase===0&&clock-lastRadio>4.57){
    const pair=1+2*(a.unit.serial%10)
    if(sound('camp'+String(pair).padStart(2,'0'),a,1)){
     let buddy=bots.find(b=>b!==a&&b.heat&&b.unit.id===a.unit.id)
     if(buddy)G.speech?.later('camp'+String(pair+1).padStart(2,'0'),buddy,1,.46,true)
     a.spoken=true;G.state.chatter[a.unit.id]=1;lastRadio=clock
    }
   }
   a.face=a.heat;a.moveGoal=null
  }else if(clock>=a.marchAt){
   a.marchAt=clock+range(2.92,5.58)
   a.routeIndex*=-1
   let t=a.high?clock*.61:a.phase+a.unit.seed*.002
   let q={x:a.post.x+Math.sin(t)*a.routeIndex*range(2,4),z:a.post.z+Math.cos(t)*a.routeIndex*range(2,5)}
   if(!a.high)q=G.slip(q,3)
   a.face=q?new V(q.x,1.6,q.z):a.post
   a.moveGoal=!a.high&&q?[q.x,q.z,.976+rand()*.294]:null
  }
  if(a.moveGoal&&Math.hypot(a.moveGoal[0]-o.x,a.moveGoal[1]-o.z)<.46)a.moveGoal=null
 }
 G.patrol=(a,dt)=>{
  const d=dist(a.position,p)
  if(a.surrendered){
   a.moveGoal=null;a.visibleTarget=false;a.salvo=0;a.alert=false;a.patrol=true;a.flash.visible=false
   a.face=p;a.takeKnee=true;a.gesture=true;a.heat=null
   return
  }
  if(a.alert&&!a.high&&!a.jump&&!a.elite){
   const support=bots.some(b=>b!==a&&!b.surrendered&&dist(b.position,a.position)<14)
   a.morale=clamp(a.morale+dt*(support?.014:a.under>clock?-.128:-.004),0,1)
   if(a.morale<.19&&a.hp<a.maxHP*.69&&!support&&!a.backed){
    a.backed=clock+4.5;flee(a,p,7);sound('opp2',a,6)
   }
   if(a.morale<.24&&a.backed&&a.backed<=clock&&!support&&d<16&&a.visibleTarget){
    a.surrendered=clock||.01;a.unarmed=true;a.gesture=true
    a.salvo=0;a.moveGoal=null;a.patrol=true;a.visibleTarget=false;a.alert=false
    a.wait=999;a.flashUntil=0;a.takeKnee=true;G.state.guards[a.guardId]=null
    G.state.killed[a.guardId]='surrender';G.state.spared++
    G.onSurrender?.(a);sound('opp3',a,6)
    return
   }
  }
  if(clock>=a.scanAt){
   let delta=Math.max(.05,Math.min(.26,clock-(a.lastScan??clock)))
   a.lastScan=clock;a.scanAt=clock+(a.alert?.079:.152)+rand()*.043
   spot(a,d,delta)
  }
  if(!a.alert)peaceful(a,d)
  else{
   a.patrol=false
   a.face=a.visibleTarget?null:a.memory
   if(a.under>clock&&a.under!==a.lastUnder){a.lastUnder=a.under;a.marchAt=clock}
   if(clock>=a.marchAt)action(a,d)
   a.takeKnee=!!(a.cover&&a.coverPoint&&dist(a.coverPoint,a.position)<.87&&(clock<a.duckTo||a.magTime>clock))
   if(a.takeKnee)a.moveGoal=null
  }
  if(a.high)a.moveGoal=null
  const target=a.heat&&!a.alert?1:0
  a.warmth+=clamp(target-a.warmth,-dt*3.55,dt*2)
  a.gesture=a.warmth>.004
 }


 G.sling=a=>{
  if(a.team==='raven'&&a.acting&&!a.castRole){
   if(a.acting==='down'||a.acting==='treat'){
    a.rifle.position.set(-.17,.21,-.24);a.rifle.rotation.set(-.961,-1.42,.47)
   }
   return
  }
  if(!a.heat&&!a.warmth)return
  const t=a.warmth
  a.rifle.position.lerp(probe.set(-.012,.206,.237),t)
  a.rifle.rotation.x*=1-t
  a.rifle.rotation.y=T.MathUtils.lerp(a.rifle.rotation.y,1.208,t)
  a.rifle.rotation.z=T.MathUtils.lerp(a.rifle.rotation.z,-.449,t)
 }
 G.hand=(a,hand,i,b)=>{
  if(a.surrendered){
   hand.position.set(i?.235:-.235,.683+.014*Math.sin(clock*6),.164)
   hand.rotation.set(-1.3,i?.19:-.19,i?.829:-.829)
   return
  }
  if(a.castRole){G.film?.hand(a,hand,i,b);return}
  if(a.acting==='down'||a.acting==='rest'||a.acting==='treat'){
   const swing=Math.cos(a.stride+i*Math.PI)*a.gait,side=i?1:-1
   if(a.acting==='down'){
    hand.position.set(.093*side,.134+.054*side,.198+.063*Math.sin(clock*2.234));hand.rotation.set(-.74,-side*.76,.65)
   }else if(a.acting==='treat'){
    hand.position.set(.127*side,.086+.067*Math.sin(clock*5+.36*side),.413+.058*Math.cos(clock*3.27));hand.rotation.set(-1.642,.117*side,.67)
   }else{
    const run=a.gait>.5,t=clock*1.67+a.home,flinch=G.inBattle?.81:.035
    hand.position.set(side*(.185+.049*swing),.026+.21*flinch+.054*Math.sin(t+i),.176+flinch*.085+.23*swing)
    hand.rotation.set(-1.17+.54*a.gait-.33*swing,-.273*side,.16+.32*side)
   }
   return
  }
  const w=a.warmth,s=i?1:-1,t=clock*3.48+a.home
  const cup=.131+.052*Math.sin(t*.648)
  const face=i&&a.speaking>clock?ease(a.talking,0,.47):0
  const x=.116*s+Math.sin(t)*.024*s,y=.318+.033*b+.023*Math.sin(t+s*.427)+face*.142
  hand.position.lerp(horizon.set(x,y,.346+cup-.16*face+.027*Math.cos(t+s)),w)
  hand.rotation.set(-.483*w,.133*s*w,1.071*s*w)
 }
 G.afterGuard=(a,dt)=>{
  if(!a.high&&!a.jump)a.position.y=G.floor(a.position)
  if(a.warmth){
   a.chest.rotation.x+=.127*a.warmth
   a.head.rotation.x+=.225*a.warmth
   a.head.rotation.y+=.217*Math.sin(clock*.73+a.home)*a.warmth
  }else if(!a.alert&&!a.moveGoal){
   a.head.rotation.y+=.245*Math.sin(clock*1.54+a.home)
   a.chest.rotation.z+=.067*Math.sin(clock*.87+a.home)
  }
  if(clock>a.breathAt&&p.distanceToSquared(a.position)<18*18){
   a.breathAt=clock+range(1.86,3.47)-.43*a.runBlend
   a.head.getWorldPosition(probe)
   const f=Math.sin(a.rotation.y),g=Math.cos(a.rotation.y)
   probe.y-=.032;probe.x+=f*.146;probe.z+=g*.146
   puff(probe.clone(),new V(f*.36,.18,g*.36),.387,.78)
  }
 }
 G.jump=a=>{
  if(a.jump||!a.alert||a.salvo||clock<a.magTime||clock-a.struckAt<.45||clock<a.tryAgain||dist(a.position,p)>19.5)return
  if(!a.contactAt)a.contactAt=clock
  if(clock-a.contactAt<1.52&&clock-a.lastNear>1.68)return
  a.tryAgain=clock+.72
  const o=a.position,up=.463,t=(up+Math.sqrt(up*up+19.62*o.y))/9.81
  for(let n of [2.62,3.33,3.89,2.16]){
   for(let side of [Math.sign(p.x-o.x)*1.29,0,-1.88,1.88]){
    const x=o.x+side,z=o.z+n
    if(!G.stepClear(a,x,z,true)||dist(p,{x,z})<1.43)continue
    if(!G.line(horizon.set(o.x,o.y+.963,o.z+.526),probe.set(x,1.09,z)))continue
    const takeoff=clock+.29
    a.jump={at:clock,takeoff,arrival:takeoff+t,up,flight:t,x,z,from:o.clone(),lead:side<0?1:-1,vx:side/t,vz:(n-.19)/t}
    a.salvo=0;a.cover=a.plan=null;a.wait=.425;a.takeKnee=false;a.startle=-2
    for(let l of a.legs)l.planted=null
    return
   }
  }
 }
 G.scatter=(a,d)=>.798+d*(a.elite?.021:.031)+(a.under>clock?.35:0)+Math.min(1,a.runBlend)*.22
 G.bulletPower=(a,d)=>{
  const raw=a.elite?11.6:6.9
  return Math.round(raw*difficulty().damage*(1-.51*ease(d,9,46)))
 }
 G.hit=n=>{
  lastThreat=clock;lastPain=clock
  if(clock<G.protectedUntil||G.state.field?.peace)return 0
  G.bodyHit?.(n)
  return Math.max(0,Math.round(n))
 }
 G.killed=a=>{
  if(!a.guardId||a.surrendered)return
  for(let other of bots)if(a!==other&&dist(a.position,other.position)<20)other.morale=Math.max(0,other.morale-(a.elite?.40:.24))
  G.state.killed[a.guardId]=1;delete G.state.guards[a.guardId]
  if(a.high)G.speech?.later('warn6',bots.find(b=>b!==a&&dist(a.position,b.position)<22),3,.86)
  G.state.eliminated++
  G.onDeath?.(a)
 }
 G.engaged=()=>clock-lastThreat<5.41
 G.alertNear=()=>bots.some(a=>a.alert&&!a.surrendered&&a.visibleTarget)
 G.withdrawGroup=id=>{
  for(let a of bots.slice())if(a.unit.id===id&&!a.surrendered)forget(a,true)
  delete G.state.waves[id]
 }
 G.guardCap=limit
 G.allGuards=groups
 G.refreshGuards=()=>{positions=customGuards();cleanAt=0}
 G.guardTick=(dt,force=false)=>{
  if(aimAt!==firedAt){
   aimAt=firedAt
   if(!quietShot&&clock-aimAt<.32)lastThreat=clock
  }
  const healLimit=[77,61,44][G.state.axes?.[2]??1]
  if(hp>0&&hp<healLimit&&clock-lastPain>9.48&&!G.engaged()){
   G.healing=(G.healing||0)+dt
   if(G.healing>.235){hp=Math.min(healLimit,hp+1);G.healing-=.235}
  }
  replenish(force)
 }
 G.guardReset=()=>{
  positions=customGuards()
  aimAt=listenAt=cleanAt=-1;lastThreat=lastPain=lastRadio=foundAt=-20
  active.clear();G.protectedUntil=clock+2.79;G.healing=0
 }
 G.recordGuards=()=>{
  for(let a of bots)if(a.guardId&&!a.surrendered){
   const moved=!!(a.alert||a.lastSeen>0||dist(a.position,a.post)>1)
   G.state.guards[a.guardId]={morale:a.morale,backed:a.backed>clock?1:0,x:a.position.x,z:a.position.z,moved,hp:a.hp,landed:!a.high,
    alert:a.alert||a.investigateTo>clock,memory:{x:a.memory.x,y:a.memory.y,z:a.memory.z}}
  }
 }
}


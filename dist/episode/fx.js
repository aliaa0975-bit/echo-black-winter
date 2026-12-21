// The player, helmets, ejected brass, loot and patrols all use the same
// walking surface. The dropped gallery is a ramp, not a scene transition.
function valleyPhysics(G){
 const A=ColdAtlas
 const floor=(x,z)=>A.gallery(x,z)
 const shortAt=()=>false
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let nextBorder=-1,nextSplash=-1,nextRic=-1,stepMetal=0
 const los=new T.Raycaster(),eye=new V(),dir=new V()
 G.floor=p=>floor(p.x,p.z)
 G.line=(from,to,ignoreGlass=false,pad=.17)=>{
  dir.subVectors(to,from)
  const length=dir.length()
  if(length<pad+.01)return true
  los.set(from,dir.normalize());los.far=length-pad
  return !los.intersectObjects(solid,false).some(h=>!h.object.dead&&(!ignoreGlass||h.object.fragile!=='glass'))
 }
 G.within=(x,z,from,r=.36,player=false,avoid=true)=>{
  const h=A.nearest(x,z),y=floor(x,z)
  if(h.reach>-.16||z>8.34||x>36.42&&(z< -338&&z> -748||z< -2075&&z> -2630)) return false
  if(z< -2844&&z> -3287&&Math.abs(x)>7.62)return false
  if(!G.linksOpen()&&shortAt(h)){
   if(player&&nextBorder<clock){kitNote('يفتح الممر بعد إنجاز أحد دروب الغابة');nextBorder=clock+3.45}
   return false
  }
  if(from&&Math.abs(floor(from.x,from.z)-y)>.387)return false
  for(let o of solid)if(inWay(o,x,z,r))return false
  for(let o of dynamic)if(inWay(o,x,z,r))return false
  if(!avoid)return true
  for(let a of bots){
   if(a.position===from||a.high||Math.abs(a.position.y-y)>1.6)continue
   if(!keepingSpace(x,z,a.position,from?.x??x,from?.z??z))return false
  }
  if(G.field&&G.extras)for(let a of G.extras()){
   if(a.position===from||Math.abs(a.position.y-y)>1.6)continue
   const distance=(x-a.position.x)**2+(z-a.position.z)**2
   if(distance<.56**2&&(!from||distance<(from.x-a.position.x)**2+(from.z-a.position.z)**2))return false
  }
  if(!player&&Math.abs(c.position.y-y-1)<1.73&&!keepingSpace(x,z,c.position,from?.x??x,from?.z??z))return false
  return true
 }
 G.slip=(p,l,r=.36)=>{
  if(G.within(p.x,p.z,null,r,false,false))return p
  for(let i=1;i<=l*3;i++){
   for(let j=0;j<16;j++){
    let a=j*2.399963,x=p.x+Math.cos(a)*i/3,z=p.z+Math.sin(a)*i/3
    if(G.within(x,z,null,r,false,false))return {x,z}
   }
  }
  return null
 }
 G.move=dt=>{
  if(G.horizon?.drive(dt))return
  stance+=((crouched?1:0)-stance)*(1-Math.exp(-dt*12))
  let f=jy+(keys.KeyW?1:0)-(keys.KeyS?1:0),l=jx+(keys.KeyD?1:0)-(keys.KeyA?1:0)
  const speed=(zoom?1.817:3.922)*(G.mobility||1)*(1-.482*stance)*dt/Math.max(1,Math.hypot(l,f))
  const p=c.position,co=Math.cos(yaw),si=Math.sin(yaw),x=p.x,z=p.z
  if(f||l){
   let nextX=x+(co*l-si*f)*speed
   if(G.within(nextX,z,p,.333,true))p.x=nextX
   let nextZ=z-(si*l+co*f)*speed
   if(G.within(p.x,nextZ,p,.333,true))p.z=nextZ
  }
  let old=step,travel=Math.hypot(x-p.x,z-p.z)
  if(dt>.0001){
   let k=1-Math.exp(-dt*16)
   playerMotion.x+=((p.x-x)/dt-playerMotion.x)*k
   playerMotion.z+=((p.z-z)/dt-playerMotion.z)*k
  }
  const effort=clamp(travel/Math.max(.001,dt*3.215),0,1)
  settle+=((pace-effort)*.06-settle)*(1-Math.exp(-14*dt))
  pace+=(effort-pace)*(1-Math.exp(-9*dt))
  step+=travel*Math.PI/(.62+.618*effort)
  if(Math.floor(step/Math.PI)>Math.floor(old/Math.PI)){
   if(paneDebris.some(o=>gap(o,p)<1.6))clip('crunch',.271,0,.91+rand()*.2)
   stepSound(G.room(p.x,p.z),Math.floor(step/Math.PI)%2?1:-1,effort)
   G.lastFoot=clock
  }
  p.y=floor(p.x,p.z)+1.62-.67*stance+pace*(Math.sin(step)*.023+.011*Math.sin(2*step-.7))
  G.state.walked+=travel
  if(travel>.003)G.input?.(travel)
 }
 G.foot=(indoor,side,effort)=>{
  const take=(lastStride+1+Math.floor(rand()*5))%6;lastStride=take
  const p=c.position,metal=G.bridge(p)
  G.ambient?.footprint(p,yaw,side)
  const level=.177*(1-.57*stance)*(.49+.51*effort)
  const which=metal?'stride':indoor?'floor':G.onSoil(p)?'leaf':'stride'
  clip(which+take,level*(metal?.69:1),side*.212,.934+rand()*.108,0,indoor?6640:9370)
  if(metal){
   clip('ep_deck'+(stepMetal++%3),level*.93,side*.234,.91+rand()*.1)
   if(p.y<0)clip('ep_deck'+(stepMetal%3),level*.26,-side*.46,.871,.115,3250)
  }else if(!indoor&&nextSplash<clock&&effort>.47){
   const wet=Math.sin(p.x*1.842+p.z*.407)+Math.cos(p.x*.671-p.z*.155)
   if(wet>1.04){
    clip('leaf'+(take+5)%6,level*.38,-side*.225,1.487,.063,7240)
    nextSplash=clock+.361
   }
  }
  return true
 }
 G.fracture=(o,pt,power)=>{
  if(o.dead||!o.visible)return
  const glass=o.episodeFragile==='glass'
  o.health-=power
  if(o.health>0){if(G.state.surface)G.state.surface[o.key]=o.health;return}
  if(G.state.surface)delete G.state.surface[o.key]
  o.dead=true;o.visible=false;G.state.broken[o.key]=1
  const slot=solid.indexOf(o);if(slot>=0)solid.splice(slot,1)
  for(let a of bots)if(a.cover===o)a.cover=null
  for(let m of marks)if(m.surface===o)m.visible=false
  located(glass?'shatter':'woodBreak',pt,glass?.775:.86,.913+rand()*.156)
  let q=o.position,d=o.scale
  for(let i=0;i<(glass?23:16);i++){
   let w=glass?.045+rand()*.15:.076+rand()*.23
   let b=mesh(glass?townGlass:cube,q.x+(rand()-.5)*d.x,q.y+(rand()-.5)*d.y,q.z+(rand()-.5)*d.z,w,glass?w:w*1.56,glass?.08:.044,glass?fragments:wood)
   b.v=new V(rand()*3.63-1.82,rand()*2.04,rand()*3.92-2.04)
   if(c.position.distanceTo(pt)<36)b.v.addScaledVector(pt.clone().sub(c.position).normalize(),rand()*.872)
   b.shard=glass;b.rubble=!glass;bits.push(b)
  }
  if(glass){
   paneDebris.push(q.clone());if(paneDebris.length>21)paneDebris.shift()
   if(!net.broken&&run&&pt.distanceTo(c.position)<4.83){net.broken=true;radio('breach',5,2.7)}
  }else{
   for(let i=0;i<4;i++)puff(pt,new V(rand()-.5,rand(),rand()-.5),.87,.38+rand()*.46)
  }
  G.noise?.(pt,glass?23:19)
 }
 G.impact=(o,pt,n,hard)=>{
  const dist=pt.distanceTo(c.position)
  if(dist>44)return
  const steel=hard||G.bridge(pt)&&o.earth
  if(!o.episodeFragile&&o.episode&&!o.earth)G.ambient?.trace(pt,n,o.coverKind)
  const timber=o.coverKind==='wood'
  const age=clock-nextRic
  if(!o.earth&&dist<26&&age>0){
   const type=steel?'ric':timber?'wood':'chips'
   if(type!=='wood')located('ep_'+type+Math.floor(rand()*3),pt,steel?.297:.229,.882+rand()*.189)
   else located('woodHit',pt,.102,.72+rand()*.05,.09)
   if(steel&&G.room(pt.x,pt.z))located('ep_ric2',pt,.185,.71,.134)
   nextRic=clock+.108
  }
  if(!steel&&!o.earth&&dist<17&&rand()<.58){
   const radius=timber?.059:.135
   const v=new V().crossVectors(n,Math.abs(n.y)<.86?upAxis:new V(1,0,0)).normalize()
   const j=pt.clone().addScaledVector(v,(rand()-.5)*radius)
   puff(j,n.clone().multiplyScalar(.43).add(new V(.081,.93,.101)),timber?.322:.564,.446+rand()*.467)
  }
  G.noise?.(pt,steel?18:11)
 }
 G.cleanup=()=>{
  let count=0,filter=false
  for(let i=bits.length-1;i>=0;i--){
   const b=bits[i]
   if(b.settled&&(b.position.distanceToSquared(c.position)>23*23||++count>72)){s.remove(b);filter=true}
  }
  if(filter)bits=bits.filter(b=>b.parent)
  for(let o of marks)if(o.visible&&o.position.distanceToSquared(c.position)>56*56){
   o.visible=false;o.surface=null
  }
 }
 G.resetFX=()=>{
  G.lastFoot=-20;nextBorder=nextSplash=nextRic=-1;stepMetal=0
  paneDebris.length=0
  for(let m of marks){m.surface=null;m.visible=false}
 }
}


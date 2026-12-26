// A descriptor outlives a streamed tile. A door's collision transform follows
// the hinge, and serialized state is keyed by world position, not draw order.
function dawnProps(G){
 const root=G.world.root,p=c.position,nearby=new Map(),removed=new Set()
 const stairwells=[],shattered=[],shards=[],records=[],references=new Map()
 const dir=new V(),temp=new T.Matrix4(),local=new T.Object3D(),pose=new T.Object3D()
 const finish=G.finish('brown_leather',0xa98c6c,.7)
 const pane=new T.MeshPhongMaterial({color:0x89b8ce,specular:0xdfefff,shininess:86,
  transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide})
 pane.forceSinglePass=true
 const sliver=new T.BufferGeometry()
 sliver.setAttribute('position',new T.Float32BufferAttribute([-.55,-.45,0,.53,-.28,0,-.05,.61,0],3))
 sliver.computeVertexNormals()
 const debris=new T.InstancedMesh(sliver,pane,G.low?48:96)
 debris.count=0;debris.frustumCulled=false;debris.renderOrder=4;root.add(debris)
 const set=new Map()
 function batch(material){
  let m=set.get(material)
  if(!m){
   m=new T.InstancedMesh(cube,material,material===wood?1024:512)
   m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=material!==pane&&G.prefs.shadows>0
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(m);set.set(material,m)
  }
  return m
 }
 const keyOf=d=>d.type+':'+[d.x,d.y,d.z].map(v=>v.toFixed(2)).join('/')
 const storage=()=>G.data.objects??={}
 let dirty=true,shouldReload=true
 function orientation(q,t){
  const {d,box}=q
  q.u=t
  const x=d.x,y=d.y,z=d.z
  const a=d.type==='door'?t*1.529:0,al=box.scale.x*.5
  box.rotation.y=a
  if(d.type==='crate')box.position.y=d.y+q.lift
  else if(d.type==='door')box.position.set(x+al*(Math.cos(a)-1),y,z-al*Math.sin(a))
  else box.position.set(x,y+t*d.h*.91,z)
  box.updateMatrixWorld(true)
  pose.position.copy(box.position);pose.rotation.copy(box.rotation)
  pose.updateMatrix();q.world.copy(pose.matrix)
  if(q.marks)for(const m of q.marks)if(m.node.surface===box){
   temp.multiplyMatrices(q.world,m.offset);temp.decompose(m.node.position,m.node.quaternion,m.node.scale)
  }
  dirty=true
 }
 function make(d,id){
  const glass=d.type==='glass',crate=d.type==='crate'
  const b=new T.Mesh(cube,glass?pane:wood),value=storage()[id]
  b.scale.set(d.w,d.h,d.thick||.116)
  b.position.set(d.x,d.y,d.z)
  b.coverKind=glass?'glass':'wood'
  if(glass)b.episodeFragile=b.fragile='glass'
  if(crate)b.episodeFragile='crate'
  if(crate&&Array.isArray(value)&&value.length===2&&value.every(Number.isFinite)){
   b.position.x=clamp(value[0],d.x-4,d.x+4)
   b.position.z=clamp(value[1],d.z-4,d.z+4)
  }
  const target=value===1||value!==0&&d.open?1:0
  const q={box:b,d,id,world:new T.Matrix4(),target,velocity:0,health:3,lift:0,falling:false,marks:[]}
  nearby.set(id,q);references.set(b,q);orientation(q,target)
  return q
 }
 function part(q,m,x,y,z,w,h,d,tilt=0){
  const group=batch(m)
  if(group.count>=group.instanceMatrix.count)return
  local.position.set(x,y,z);local.rotation.set(0,0,tilt);local.scale.set(w,h,d);local.updateMatrix()
  group.setMatrixAt(group.count++,temp.multiplyMatrices(q.world,local.matrix))
 }
 function draw(){
  if(!dirty)return
  dirty=false
  for(const m of set.values())m.count=0
  for(const q of nearby.values()){
   const d=q.d,w=d.w,h=d.h,t=d.thick||.116
   const close=Math.hypot(d.x-p.x,d.z-p.z)<26
   if(d.type==='glass'){
    part(q,pane,0,0,0,w,h,t)
    if(close){
     part(q,wood,0,0,.01,.047,h,.063)
     part(q,wood,0,.21,.01,w,.052,.054)
    }
   }else if(d.type==='door'){
    part(q,wood,0,0,0,w,h,t)
    if(!close)continue
    for(let j of [-1,1]){
     const z=j*(t*.5+.022)
     part(q,iron,w*.406,-.127,z,.109,.29,.047)
     part(q,iron,w*.371,-.07,z*1.62,.214,.049,.047)
     part(q,finish,0,0,z,.073,h,.026)
     for(let a of [-1,1]){
      part(q,finish,a*(w*.5-.081),0,z,.149,h,.037)
      part(q,wood,0,a*(h*.5-.071),z,w,.142,.059)
      part(q,iron,-w*.48,a*.84,z,.136,.162,.096)
      part(q,wood,a*w*.236,.035,z,w*.413,.173,.071)
     }
    }
   }else if(d.type==='crate'){
    part(q,wood,0,0,0,w,h,t)
    for(let j of [-1,1])for(let a of [-1,1]){
     part(q,iron,a*w*.362,j*h*.5,0,.052,.031,t)
     part(q,iron,a*w*.362,0,j*t*.5,.052,h,.028)
    }
   }
  }
  for(const m of set.values()){
   m.visible=m.count>0
   if(m.visible)m.instanceMatrix.needsUpdate=true
  }
  if(G.prefs.shadows)sun.shadow.needsUpdate=true
 }
 function remove(q){
  const index=solid.indexOf(q.box)
  if(index>=0)solid.splice(index,1)
  for(const m of marks)if(m.surface===q.box)m.visible=false
  nearby.delete(q.id);references.delete(q.box);dirty=true
 }
 function load(list){
  records.length=0;stairwells.length=0;shattered.length=0
  removed.clear()
  for(const k of nearby.keys())removed.add(k)
  for(const d of list){
   const dist=Math.hypot(p.x-d.x,p.z-d.z)
   if(d.type==='stairs'){
    if(dist<82)stairwells.push(d)
    continue
   }
   if(dist>76)continue
   const id=keyOf(d)
   if(storage()[id]===-1){
    if(d.type==='glass'&&dist<19)shattered.push(d)
    continue
   }
   const q=nearby.get(id)||make(d,id)
   removed.delete(id)
   if(solid.indexOf(q.box)===-1)solid.push(q.box)
   if(dist<13)records.push(q)
  }
  for(const id of removed)remove(nearby.get(id))
  dirty=true;draw();shouldReload=false
 }
 function overlap(b,x,z,y,radius){
  const dx=x-b.position.x,dz=z-b.position.z
  if(Math.abs(dx)>3||Math.abs(dz)>3)return false
  if(b.position.y+b.scale.y*.5<=y+.14||b.position.y-b.scale.y*.5>=y+1.77)return false
  const s=Math.sin(b.rotation.y),t=Math.cos(b.rotation.y)
  return Math.abs(dx*t-dz*s)<b.scale.x*.5+radius&&Math.abs(dx*s+dz*t)<b.scale.z*.5+radius
 }
 function blocked(x,z,y,radius){
  for(const q of nearby.values())if(overlap(q.box,x,z,y,radius))return true
  return false
 }
 function floor(q,y){
  for(const a of stairwells){
   const z=q.z-a.z,x=q.x-a.x
   if(Math.abs(x)>a.w||Math.abs(z)>a.d)continue
   const rise=a.rise
   if(x>a.left&&x<a.left+a.width&&z>=a.top&&z<=a.bottom){
    const gap=clamp((a.bottom-z)/(a.bottom-a.top),0,1)
    return a.y+Math.min(a.rise,Math.ceil(gap*a.count)*a.rise/a.count)
   }
   if(q.y>a.y+rise-.55)return a.y+rise
   return a.y
  }
  return y
 }
 function near(){
  let best=null,score=Infinity
  c.getWorldDirection(dir)
  for(const q of records){
   const {d}=q,point=d.type==='crate'?q.box.position:d
   const x=point.x-p.x,z=point.z-p.z,r=Math.hypot(x,z),dot=dir.x*x+dir.z*z
   if(!nearby.has(q.id)||r>2.52||Math.abs(d.y-p.y)>1.28||dot<-.34)continue
   const cost=r-.37*dot
   if(cost>=score||G.world.obstructed(p,Math.atan2(-x,-z),Math.atan2(d.y-p.y,r),Math.max(0,r-.31)))continue
   score=cost;best=q
  }
  if(!best)return null
  const type=best.d.type
  const verb=best.target?'أغلق ':'افتح '
  return {prop:best,text:type==='crate'?'ادفع الصندوق':verb+(type==='glass'?'النافذة':'الباب')}
 }
 function toggle(q,actor=null){
  if(!nearby.has(q.id))return
  if(q.d.type==='crate'){
   q.falling=true;q.velocity=1.5
   q.pushX=Math.sin(yaw)*-1.42;q.pushZ=Math.cos(yaw)*-1.42
   G.soundscape.foley('drop',q.box.position)
   return
  }
  q.target=1-q.target;storage()[q.id]=q.target
  G.soundscape.foley(q.d.type==='glass'?'shutter':'door',q.box.position)
  G.noise?.(q.box.position,'door',9,actor)
  if(!actor)G.motionRig.reach?.()
 }
 // Guard interactions share the existing animated hinge, persistence,
 // sound and obstruction checks. Never operate crates, shutters or locks.
 function npcOpen(actor,q){
  if(!actor?.human||actor.hp<=0||nearby.get(q.id)!==q||q.d.type!=='door'||
    q.target||q.u>.055||q.box.dead||q.d.locked||actor.human.environment.door!==q)return false
  const p=actor.position
  if(Math.hypot(p.x-(q.d.x+.383*q.d.w),p.z-q.d.z)>.93||Math.abs(p.y+1.16-q.d.y)>.49)return false
  toggle(q,actor)
  return q.target===1
 }
 function chip(q){
  const duration=Math.max(1,debris.instanceMatrix.count)
  for(let i=0;i<18;i++){
   if(shards.length>=duration)shards.shift()
   const p=q.box.position.clone()
   p.x+=(rand()-.5)*q.d.w;p.y+=(rand()-.5)*q.d.h
   const size=.047+rand()*.146
   shards.push({p,v:new V(rand()*2-1,rand()*2.3,(rand()-.5)*3),life:6+rand()*7,s:size,angle:rand()*5})
  }
 }
 G.fracture=(box,pos,strength=1)=>{
  const q=references.get(box)
  if(!q)return
  if(q.d.type==='crate'&&(q.health-=strength)>0){q.velocity=1.29;q.falling=true;return}
  if(q.d.type==='glass'){
   G.soundscape.foley('glass',pos);shattered.push(q.d);chip(q)
  }else{burst(pos,18);located('woodBreak',pos,.6)}
  storage()[q.id]=-1;q.box.dead=true;remove(q);draw()
  G.noise?.(pos,'impact',18)
 }
 function update(dt){
  for(const q of records){
   if(q.box.dead)continue
   if(q.falling){
    const b=q.box
    q.velocity-=9.81*dt
    q.lift+=q.velocity*dt
    const x=b.position.x+(q.pushX||0)*dt,z=b.position.z+(q.pushZ||0)*dt
    if((q.pushX||q.pushZ)&&Math.hypot(x-q.d.x,z-q.d.z)<4&&G.world.openCrate(x,z,b)&&
      records.every(other=>other===q||!overlap(other.box,x,z,b.position.y-.51,.53))&&
      bots.every(a=>Math.hypot(x-a.position.x,z-a.position.z)>.86)){
     b.position.x=x;b.position.z=z;storage()[q.id]=[x,z]
    }
    if(q.lift<0){
     q.lift=0;q.velocity*=-.21;q.pushX=q.pushZ=0
     if(q.velocity<.53){q.falling=false;G.soundscape.foley('drop',b.position)}
    }
    orientation(q,q.u)
   }
   if(q.target===q.u)continue
   const old=q.u
   if(!q.marks.length)for(const node of marks)if(node.visible&&node.surface===q.box){
    node.updateMatrix()
    q.marks.push({node,offset:q.world.clone().invert().multiply(node.matrix)})
   }
   orientation(q,q.u+clamp(q.target-q.u,-dt*1.68,dt*1.68))
   const occupied=u=>overlap(q.box,u.x,u.z,u===p?G.feet:u.y,.331)
   if(occupied(p)||bots.some(a=>occupied(a.position))||G.actors.some(a=>occupied(a.position))){
    orientation(q,old);q.target=old<.5?0:1;storage()[q.id]=q.target
    if(occupied(p))G.message('ابتعد خطوة عن الباب',1.6)
   }
   if(q.target===q.u)q.marks=[]
  }
  draw()
  if(shards.length||debris.count){
   debris.count=0
   for(let i=shards.length-1;i>=0;i--){
    const a=shards[i]
    if((a.life-=dt)<0){shards.splice(i,1);continue}
    a.v.y-=9.81*dt;a.p.addScaledVector(a.v,dt)
    const floor=G.floor(a.p)+.069
    if(a.p.y<floor){a.p.y=floor;a.v.set(0,0,0)}
    local.position.copy(a.p);local.rotation.set(a.v.y?clock*11+a.angle:-1.57,a.v.y?clock*6:0,a.angle)
    local.scale.setScalar(a.s);local.updateMatrix();debris.setMatrixAt(debris.count++,local.matrix)
   }
   debris.instanceMatrix.needsUpdate=true
  }
 }
 function reset(){
  for(const q of nearby.values())remove(q)
  records.length=shattered.length=stairwells.length=shards.length=debris.count=0
  shouldReload=true
 }
 const isBrokenGlass=u=>shattered.some(a=>Math.abs(u.x-a.x)<1.12&&Math.abs(u.z-a.z)<1.28)
 G.props={floor,load,reset,update,near,blocked,toggle,npcOpen,isBrokenGlass,nearby,stairwells,get reload(){return shouldReload}}
}

// Isolate upper-body and equipment clearances on production rig and boots.
// Calls walk/afterGuard on the actual avatar. Height values in metres.
({id='well-0',posture='crawl',frames=150,hz=30,seat=null,snap=false,interval=.2,grade=null})=>{
 const a=bots.find(b=>b.guardId===id)
 const at=a.position
 const x=at.x,z=at.z,y=at.y
 const original=G.floor
 if(grade)G.floor=p=>y+(p.x-x)*grade[0]+(p.z-z)*grade[1]
 Object.assign(a,{alert:false,patrol:true,visibleTarget:false,canEngage:false,warm:0,magTime:0,flinch:0,
  turnRate:0,headLead:0,lookLead:0,torsoLead:0,signal:0,fireAt:-8,ready:0,takeKnee:false,
  talking:0,gesture:false,velocity:0,advance:0,wait:0,vector:[0,0],salvo:0,under:0,struckAt:-7,
  lastStartle:-14,contactPoseAt:-14,lastNear:-10,cover:null,duck:0,evadeUntil:0,pressTo:0})
 a.human.posture=null
 a.human.environment.seat=seat
 a.human.seatPosition=a.human.seatHeight=undefined
 a.rotation.y=0
 a.visible=true
 G.human.resetMotion(a)
 const camera=()=>{c.position.set(at.x+1.79,at.y+1.07,at.z+.345);c.lookAt(at.x,at.y+(posture==='crawl'?.47:.81),at.z);c.updateMatrixWorld(true)}
 camera();G.suppressModel(a)
 const dt=1/hz,world=new V()
 const point=obj=>obj.getWorldPosition(world).sub(at).toArray().map(x=>+x.toFixed(4))
 const low=(mesh,skinned=false)=>{
   const v=mesh.geometry.attributes.position
   let gap=Infinity
   for(let k=0;k<v.count;k++){
    world.fromBufferAttribute(v,k)
    if(skinned)mesh.applyBoneTransform(k,world)
    world.applyMatrix4(mesh.matrixWorld)
    gap=Math.min(gap,world.y-G.floor(world))
   }
   return +gap.toFixed(5)
 }
 const rows=[]
 let minGap=Infinity
 for(let i=0;i<frames;i++){
   const t=i/hz,active=t>.32&&t<3.62,move=posture==='crawl'&&t>1.45&&t<3.27
   a.human.posture=active&&posture!=='kneel'?posture:null
   a.takeKnee=active&&posture!=='sit'
   a.vector=[0,move?.48:0]
   clock+=dt
   walk(a,dt);G.afterGuard(a,dt);a.updateMatrixWorld(true)
   if(i%Math.max(1,Math.round(interval*hz))&&i!==frames-1)continue
   const face=low(a.human.face.face),pack=low(a.human.pack),body=low(a.skin,true)
   let rifle=Infinity
   for(const bit of a.parts)if(bit.gun&&bit.m.geometry)rifle=Math.min(rifle,low(bit.m))
   minGap=Math.min(minGap,face,pack,body,rifle)
   rows.push({t,clip:a.human.clip,root:point(a.root),head:point(a.head),left:point(a.hands[0]),right:point(a.hands[1]),
    elbows:a.elbows.map(point),knees:a.legs.map(l=>point(l.knee)),boots:a.legs.map(l=>point(l.boot)),
    chest:a.chest.rotation.x,face,pack,body,rifle,speed:a.human.feet.speed,walk:a.human.feet.step})
 }
 if(snap)camera()
 G.floor=original
 return {id,grade,posture,rows,minGap,travel:Math.hypot(at.x-x,at.z-z)}
}

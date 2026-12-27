// Gait lab for ECHO's original forest rig. Use the same sensor from Node
// on a clear strip or Chrome on patrol. A foot's secondary toe-tip marker
// follows the boot mesh rigidly. Sole validation uses contacts.js/livefeet.js.
()=>{
 const ws=p=>p.matrixWorld.elements
 const vec=new V(),euler=new T.Euler(),quat=new T.Quaternion()
 const degree=180/Math.PI
 const point=(p,x,y,z)=>vec.set(x,y,z).applyMatrix4(p.matrixWorld)
 const round=n=>Math.round(n*1e5)/1e5
 function read(a,t){
  a.updateMatrixWorld(true)
  const h=a.human,f=h.feet,o=a.position,p=a.root,ang=a.rotation.y
  const cs=Math.cos(ang),sn=Math.sin(ang)
  const fields={t,clip:h.clip,mode:a.activityName,speed:f.speed,heading:ang,rate:f.rate,first:f.first,phase:f.phase,tick:f.tick,
   px:o.x,py:o.y,pz:o.z,transfer:f.move,load:f.load,forward:f.forward,side:f.side,hip:p.position.y,sway:p.position.x,
   fore:p.position.z,twist:p.rotation.y*degree,lean:p.rotation.x*degree,roll:p.rotation.z*degree,head:ws(a.head)[13]-o.y,
   sourceY:h.motion.body[0],sourceX:h.motion.body[1],sourceYaw:h.motion.body[3]*degree,shoulderYaw:h.motion.body[6]*degree}
  for(const [key,joint] of [['head',a.head],['chest',a.chest],['carry',a.rifle]]){
   joint.getWorldQuaternion(quat)
   const e=euler.setFromQuaternion(quat,'YXZ')
   fields[key+'Pitch']=degree*e.x
   fields[key+'Yaw']=degree*Math.atan2(Math.sin(e.y-ang),Math.cos(e.y-ang))
   fields[key+'Roll']=degree*e.z
  }
  const tip=point(a.rifle,0,0,.59)
  fields.muzzle=tip.y-o.y
  for(let i=0;i<2;i++){
   const l=a.legs[i],q=l.step,foot=ws(l.boot),knee=ws(l.knee),k=i?'L':'R',j=16+12*i,pose=h.motion.cycle
   fields[k+'Support']=Number(q.grip)
   fields[k+'Flat']=Number(q.grip&&Math.abs(q.tilt)<.02)
   fields[k+'Phase']=q.phase
   fields[k+'Sole']=q.rise
   fields[k+'Roll']=q.tilt*degree
   fields[k+'Knee']=l.knee.rotation.x*degree
   fields[k+'Pad']=knee[13]-o.y
   fields[k+'Ankle']=foot[13]-o.y
   fields[k+'Toe']=point(l.boot,0,-.116,.211).y-o.y
   fields[k+'Heel']=point(l.boot,0,-.121,-.078).y-o.y
   fields[k+'Z']=(foot[14]-o.z)*cs+(foot[12]-o.x)*sn
   fields[k+'X']=(foot[12]-o.x)*cs-(foot[14]-o.z)*sn
   fields[k+'DZ']=foot[14]
   fields[k+'DX']=foot[12]
   fields[k+'RefKnee']=pose[j+5]*degree
   fields[k+'RefAnkle']=pose[j+1]+pose[13]
   fields[k+'RefZ']=pose[j+2]
   fields[k+'RefRoll']=degree*(pose[j+3]-.376)
   fields[k+'RefWeight']=pose[j+7]
  }
  for(const key in fields)if(typeof fields[key]==='number')fields[key]=round(fields[key])
  return fields
 }
 function strip(a,speed,hz=60,duration=5,observe){
  const h=a.human,dt=1/hz
  const save={floor:G.floor,step:G.stepClear,clock,position:a.position.clone(),eye:c.position.clone()}
  G.floor=()=>0;G.stepClear=()=>true
  try{
   clock=18
   Object.assign(a,{takeKnee:false,magTime:0,advance:0,velocity:0,lastNear:-10,lastStartle:-10,wait:0,
    flinch:0,lookLead:0,torsoLead:0,signal:0,warm:0,talking:0,evadeUntil:0,gesture:false,fireAt:-5,
    under:0,pressTo:0,canEngage:false,visibleTarget:false,alert:false,patrol:true,duck:0,ready:0,
    activityName:'patrol',startle:-6,struckAt:-6,salvo:0,changeAt:Infinity,cover:null})
   a.position.set(-28,0,650);a.rotation.set(0,0,0);a.root.rotation.set(0,0,0);a.root.scale.y=1
   Object.assign(h,{posture:null,limp:0,fatigue:0,seatPosition:undefined,seatHeight:undefined})
   G.human.resetMotion(a)
   const out=[]
   for(let frame=-Math.round(.6*hz);frame<Math.round((duration+1.5)*hz);frame++){
    const t=frame/hz
    a.vector=[0,t>=0&&t<duration?speed:0]
    c.position.set(a.position.x+3.85,1.54,a.position.z+.25)
    clock+=dt
    walk(a,dt);G.afterGuard(a,dt)
    if(observe)observe(a,t)
    out.push(read(a,t))
   }
   return out
  }finally{
   // The second actor must not detour around the first one's end mark.
   G.floor=save.floor;G.stepClear=save.step;clock=save.clock
   a.position.copy(save.position);c.position.copy(save.eye)
  }
 }
 return {read,strip}
}

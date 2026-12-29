// Loaded by ridge.py only. Sample actual skinning weights. Footstep scheduling,
// terrain, leg IK, the guard mesh, the rifle and collision all belong to ECHO.
// Only the movement request and the measuring camera follow a repeatable path.
({x,z,side,id='well-0',hz=60,angle='side',lens=39,range=3.45,backward=false,turn=0,cut=false,pace=3.12,startRunning=false})=>{
 G.travel(-31,680)
 G.patrolTick(.016);clock+=.5;G.patrolTick(.016)
 const a=bots.find(b=>b.guardId===id)
 if(!a?.human)throw Error('Missing guard '+id+' in '+bots.map(b=>b.guardId))
 const h=a.human,p=a.position,dt=1/hz,grid=G.floor
 p.set(x,grid({x,z,y:0}),z)
 Object.assign(a,{takeKnee:false,magTime:0,advance:0,velocity:0,lastNear:-10,lastStartle:-10,
  wait:0,flinch:0,lookLead:0,torsoLead:0,signal:0,warm:0,talking:0,evadeUntil:0,gesture:false,
  fireAt:-5,under:0,pressTo:0,canEngage:false,visibleTarget:false,alert:false,patrol:true,duck:0,
  ready:0,activityName:'watch',startle:-6,struckAt:-6,salvo:0,changeAt:Infinity,cover:null})
 a.rotation.y=0
 a.root.scale.y=1
 Object.assign(h,{posture:null,limp:0,fatigue:0})
 G.human.resetMotion(a)
 const setCamera=(view)=>{
  const theta=view==='front'?0:view==='back'?Math.PI:view==='quarter'?side*.82:side*Math.PI*.5
  c.position.set(p.x+range*Math.sin(theta),p.y+1.03,p.z+range*Math.cos(theta))
  c.lookAt(p.x,p.y+.94,p.z)
  c.fov=lens;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 }
 setCamera(angle);a.visible=true;G.suppressModel(a);a.updateMatrixWorld(true)
 const skin=a.skin
 const geometry=skin.geometry,{position:xyz,skinIndex:index,skinWeight:weights}=geometry.attributes
 const points=[[],[]]
 for(let k=0;k<xyz.count;k++){
  if(xyz.getY(k)>.043)continue
  for(let j=0;j<2;j++){
   let grip=0
   for(let q=4*k;q<4*k+4;q++)if(index.array[q]===7+3*j)grip+=weights.array[q]
   if(grip>.97)points[j].push(k)
  }
 }
 if(!points.every(a=>a.length>3))throw Error('Missing skinned soles')
 const prior=points.map(()=>({flat:false,support:false,points:[]}))
 const v=new V(),n=new V(),orientation=new V()
 function contact(l,j){
  const step=l.step,prev=prior[j],swing=step.swing
  const flat=!swing&&Math.abs(step.tilt)<.02
  let gap=Infinity,slide=0,pair=Infinity,rollSlip=0,height=0
  for(let r=0;r<points[j].length;r++){
   const k=points[j][r]
   skin.applyBoneTransform(k,v.fromBufferAttribute(xyz,k)).applyMatrix4(skin.matrixWorld)
   height=1000*(v.y-grid({x:v.x,y:p.y,z:v.z}))
   gap=Math.min(gap,height)
   const b=prev.points[r]??={}
   const displacement=1000*Math.hypot(v.x-b.x,v.z-b.z)
   if(prev.flat&&flat)slide=Math.max(slide,displacement)
   if(prev.support&&!swing&&Math.max(height,b.y)<pair){
    pair=Math.max(height,b.y)
    rollSlip=displacement
   }
   b.x=v.x;b.z=v.z;b.y=height
  }
  const m=l.boot.matrixWorld.elements
  const stable=prev.flat&&flat,ankle=stable?1000*Math.hypot(m[12]-prev.x,m[14]-prev.z):null
  Object.assign(prev,{flat,support:!swing,x:m[12],z:m[14]})
  const knee=l.knee.getWorldPosition(n).clone().sub(p)
  return {swing,flat,tilt:step.tilt,phase:step.phase,ankle,gap,slide:stable?slide:null,
   roll:pair<9?rollSlip:null,kneeBend:l.knee.rotation.x,knee:knee.toArray(),heel:[m[12]-p.x,m[13]-p.y,m[14]-p.z]}
 }
 let last=-Math.round(hz*.6)
 const originalTime=clock,frames=[]
 window.ridgeTick=(end,view)=>{
  while(last<=end){
   const t=last/hz
   const target=t<0?0:t<1.95?(startRunning?0:1.41):t<4.35?pace:0
   if(cut){
    const fade=T.MathUtils.smoothstep
    const heading=1.53*(fade(t,2.12,2.35)-fade(t,2.63,2.91))+
     .58*(fade(t,2.63,2.91)-fade(t,3.22,3.46))-
     1.38*(fade(t,3.22,3.58)-fade(t,3.86,4.18))
    a.vector=[target*Math.sin(heading),target*Math.cos(heading)]
   }else if(turn){
    const arc=turn*(T.MathUtils.smoothstep(t,2.42,3.3)-T.MathUtils.smoothstep(t,3.39,4.27))
    const heading=1.02*arc
    a.rotation.y=.22*arc
    a.vector=[target*Math.sin(heading),target*Math.cos(heading)]
   }else a.vector=[0,backward?-target:target]
   clock=originalTime+(last+Math.round(hz*.6)+1)*dt
   setCamera(angle)
   walk(a,dt);G.afterGuard(a,dt)
   setCamera(angle)
   G.suppressModel(a)
   a.updateMatrixWorld(true)
   if(skin.geometry!==geometry)throw Error('LOD changed under the contact tracker')
   const relative=obj=>obj.getWorldPosition(n).clone().sub(p).toArray()
   const yaw=part=>{
    part.getWorldDirection(orientation)
    return Math.atan2(orientation.x,orientation.z)
   }
   const {a:primary,b:secondary,mix,action,strength}=h.motion
   if(last>=0)frames.push({t,p:p.toArray(),target,speed:h.feet.speed,clip:h.clip,
    sources:{primary,secondary,mix,action:strength>.025?action?.key:null},
    carry:{pitch:-Math.asin(clamp(a.rifle.getWorldDirection(orientation).y,-1,1)),
     reach:a.arms.map((arm,i)=>arm.position.distanceTo(a.hands[i].position)-a.elbows[i].upperLength-a.elbows[i].lowerLength)},
    transition:{offset:h.motion.torso?.entry||0,score:h.motion.torso?.cost,reference:h.motion.torso?.base,
     index:h.motion.torso?.searches||0,action:strength,spine:h.motion.body[6],overlay:h.motion.overlay[6],
     turn:h.runningTurn?.strength,turnYaw:h.runningTurn?.pose?.[6],chest:a.chest.rotation.y,root:a.root.rotation.y},
    capturedTurn:h.runningTurn?.strength>.11?h.runningTurn.key:null,root:relative(a.root),
    head:relative(a.head),yaw:{body:a.rotation.y,pelvis:yaw(a.root),chest:yaw(a.chest),head:yaw(a.head)},ready:a.ready,grip:relative(a.rifle),feet:a.legs.map(contact),steps:h.feet.step,
    standing:h.feet.settled,clear:G.world.clear(p.x,p.z,p.y,.32)})
   last++
  }
  setCamera(view)
  return [frames.at(-1)?.clip,frames.at(-1)?.speed]
 }
 window.ridgeData=()=>({id,hz,x,z,side,lens,range,pointCounts:points.map(v=>v.length),
  outfit:h.outfit,boot:h.boot,scale:a.scale.toArray(),frames})
 return [id,h.identity,h.model,points.map(p=>p.length)]
}

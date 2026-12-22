// Procedural first-person performance. The sight ray, inventory and player
// heading belong to the simulation. Only the render pass borrows the view.
function dawnHandling(G){
 const original=new T.Quaternion(),offset=new T.Euler(0,0,0,'YXZ'),delta=new T.Quaternion()
 const target=new V(),pivot=new V(),oldPivot=new V()
 const p=c.position
 let previousYaw=yaw,previousPitch=pitch,lastStance=0,brake=0,oldPace=0
 let moving=0,side=0,turn=0,breath=0,adrenaline=0,wall=0,wallTest=0,near=false
 let start=0,since=0,next=4.3,index=0,action='',weight=0,stage=0,manual=false
 let glance=0,inspect=0,shift=0,scan=0,lookX=0,lookY=0,bank=0,applied=false
 let quiet=false,ready=0,raised=0,reaching=-4
 const reach=()=>{cancel(true);reaching=clock}
 const smooth=(from,to,rate,dt)=>from+(to-from)*(1-Math.exp(-rate*dt))
 const interval=(t,a,b,d,e)=>ease(t,a,b)-ease(t,d,e)
 const schedule=['ground','inspect','survey','grip','ground','survey','inspect','grip']
 const duration={ground:2.13,inspect:3.1,survey:2.67,grip:1.96}
 function cancel(hard=false){
  since=clock
  next=4.25
  if(action&&action!=='ground')index=0
  if(action==='ground')index=1
  action='';manual=false
  if(hard)weight=glance=inspect=shift=scan=lookX=lookY=bank=0
 }
 function reset(){
  cancel(true);previousYaw=yaw;previousPitch=pitch
  moving=side=turn=adrenaline=wall=brake=oldPace=lastStance=raised=0
  near=false;wallTest=0;index=0
 }
 function begin(id){
  action=id;start=clock;stage=weight=0
 }
 function request(){
  if(!kitFree()||held||queued||zoom||G.hideHands||G.inCombat()||clock-firedAt<.83||pace>.12)return
  stopCheck();cancel(true);begin('inspect');manual=true;return true
 }
 // A deliberate look, strafe or shot must never wait for a flourish.
 function stepMotion(dt,working){
  const ay=Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw))
  const looking=Math.abs(ay)+Math.abs(pitch-previousPitch)>.00012
  previousYaw=yaw;previousPitch=pitch
  const lateral=(playerMotion.x*Math.cos(yaw)-playerMotion.z*Math.sin(yaw))*.2
  const speed=clamp(pace,0,1)
  const danger=G.inCombat()||pressure>.16||hurt>.08||G.data.battle
  const busy=loading||inAction()||swapping()||zoom||held||queued||clock-firedAt<.86||
   clock-checkAt<(sidearm?clips.p19Check:clips.akCheck)[1]||working||G.hideHands
  const input=speed>.048||looking||Math.abs(stance-lastStance)>.018||Math.abs(jx)+Math.abs(jy)>.08||
   keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD
  lastStance=stance
  quiet=!busy&&!danger&&!input
  if(!quiet)cancel(!!busy||!!danger)
  if(quiet&&!action&&clock-since>next){
   begin(schedule[index++%schedule.length])
  }
  if(action){
   stage=clock-start
   const end=duration[action]
   weight=interval(stage,0,action==='inspect'?.53:.48,end-.62,end)
   if(stage>=end){
    since=clock;next=action==='ground'?1.26:4.9+1.84*(1+Math.sin(clock*.81))
    action='';weight=0;manual=false
   }
  }else weight=0
  const amount=manual?1:G.prefs.reduced?.42:1
  const blend=(before,kind)=>action===kind?weight*amount:smooth(before,0,16,dt)
  glance=blend(glance,'ground');inspect=blend(inspect,'inspect')
  shift=blend(shift,'grip');scan=blend(scan,'survey')
  // Damped weight transfer follows actual travel. Pushing into a wall does
  // not play the running cycle. The rifle folds inward in tight quarters.
  if(clock>=wallTest){
   wallTest=clock+.096
   const reach=(sidearm?.56:.94)+(muted()?.21:0)
   near=G.world.obstructed(p,yaw,pitch,reach)
  }
  const combat=danger?1:0
  adrenaline=smooth(adrenaline,Math.max(combat,speed*.74,(100-hp)*.008,1-G.state.body.stamina),danger?4.9:1.1,dt)
  wall=smooth(wall,near&&!busy?1:0,near?10:15,dt)
  moving=smooth(moving,speed,12,dt)
  side=smooth(side,lateral,8,dt)
  turn=smooth(turn,clamp(ay/Math.max(.002,dt),-2.4,2.4),10,dt)
  brake=brake*Math.exp(-7.5*dt)+Math.max(0,oldPace-speed)
  oldPace=speed
  breath+=dt*(1.78+adrenaline*1.55)
  ready=smooth(ready,combat||busy?1:0,combat||busy?13:2.48,dt)
  raised=1-ease(ads,.03,.72)
  const motion=G.motion*raised,inhale=Math.sin(breath)
  const groundRoom=clamp((pitch+1.02)/.43,0,1)
  const rollStep=Math.sin(step-.28)*moving
  lookX=motion*(-.284*glance*groundRoom-.077*inspect-.028*shift
     +.0026*inhale*(1+.51*adrenaline)+.009*moving*Math.sin(2*step-.36)-.025*brake)
  lookY=motion*(.052*glance-.061*inspect+.139*scan*Math.cos(stage*1.6-.7)
     +.0031*rollStep+.0018*Math.sin(breath*.57))
  bank=motion*(-.017*rollStep-.022*side+.014*turn+.031*inspect-.026*glance-.013*scan)
  if(zoom||held||queued||clock-firedAt<.2)lookX=lookY=bank=0
 }
 function carry(rig){
  if(loading||swapping()||inAction()||clock-checkAt<(sidearm?clips.p19Check:clips.akCheck)[1])return
  const k=(1-ads)*raised
  if(k<.0001)return
  const small=1-ease(c.aspect,.62,1.51),short=sidearm?.64:1
  const hurry=ease(moving,.31,.97)*(1-ready*.66)
  const close=Math.max(wall*(1-ready*.81),.77*interval(clock-reaching,0,.17,.32,.54))
  const free=(1-ready)*(1-.8*inspect)*(1-.9*close)
  const rest=free*(1-.9*hurry)
  const sway=Math.sin(step-.46)*moving*G.motion
  const rise=Math.sin(2*step-.92)*moving*G.motion
  const under=Math.sin(breath)*G.motion
  const angle=ease(stage,.79,1.54)-ease(stage,2.02,2.77)
  // Preserve the stock/hand contact by changing the pose about the web of
  // the trigger hand, then solve both elbow directions in that same frame.
  pivot.copy(sidearm?pistol.hand.position:ak.firing.position)
  oldPivot.copy(pivot).applyQuaternion(rig.quaternion)
  rig.rotation.x+=k*(-.002*rest-.089*hurry-.27*close-.105*glance+.114*shift+
    inspect*(sidearm?.27-.071*angle:.246-.146*angle)+.004*under+.022*rise-.045*brake)
  rig.rotation.y+=k*(.053*rest+.37*hurry+.39*close+.078*scan+.113*shift+
    inspect*(sidearm?.55+.21*angle:.44+.16*angle)+.036*turn+.021*sway)
  rig.rotation.z+=k*(-.061*rest-.25*hurry-.44*close-.111*glance-.263*shift+
    inspect*(sidearm?-.52+.72*angle:-.55+.68*angle)-.049*side+.033*sway)
  rig.position.addScaledVector(oldPivot,1).sub(pivot.applyQuaternion(rig.quaternion))
  rig.position.x+=k*short*(1-.44*small)*(-.064*rest-.063*hurry-.058*close+.028*glance
    +(sidearm?-.106:-.136)*inspect-.044*shift+.009*sway+.012*turn)
  rig.position.y+=k*short*(.034*rest+.001*hurry-.029*close-.039*glance+.033*shift+
    (sidearm?.179-.008*angle:.131+.017*angle)*inspect+.0033*under+.005*rise-.016*brake)
  rig.position.z+=k*short*(.025*hurry+.062*close+.006*rest+.018*shift
    +inspect*(.019-.055*small)+.014*brake)
 }
 function press(){
  return inspect*interval(stage,1.32,1.58,1.81,1.96)
 }
 function grip(palm,digits){
  const forward=interval(clock-reaching,0,.21,.34,.56)
  if(forward>0&&!loading&&!held){
   palm.position.y+=.042*forward;palm.position.z-=.119*forward;palm.position.x-=.096*forward
   palm.rotation.z-=.61*forward;palm.rotation.y+=.29*forward
   for(let f of digits)f.rotation.z-=.67*forward
  }
  const stretch=inspect*interval(stage,.61,1.14,2.1,2.61)
  const adjust=shift*interval(stage,.09,.56,1.12,1.8)
  if(stretch+adjust<.001)return
  const gap=Math.sin(Math.PI*stretch)
  if(sidearm){
   target.set(-.034,-.036,.009+.014*press())
   palm.position.lerp(target,stretch)
   palm.position.x-=.037*gap+.018*adjust+.006*stretch
   palm.position.y+=.009*adjust-.011*gap+.014*stretch
   palm.rotation.z-=.64*stretch+.16*adjust
   palm.rotation.x-=.38*stretch
  }else{
   target.set(-.096,-.018,ak.carrier.position.z-.064)
   palm.position.lerp(target,stretch)
   palm.position.x-=.079*gap+.031*adjust
   palm.position.y+=.063*gap-.043*adjust
   palm.position.z+=.118*adjust
   palm.rotation.z-=.76*stretch+.12*adjust
   palm.rotation.x+=.62*adjust-.115*stretch
  }
  for(const [i,f] of digits.entries()){
   const slip=interval(stage,.14+i*.054,.42+i*.054,.74+i*.041,1.45+i*.042)
   f.rotation.z-=shift*slip*.48+.273*gap+.099*stretch
  }
 }
 function view(){
  if(!run||G.busy()||applied)return
  original.copy(c.quaternion);applied=true
  c.quaternion.multiply(delta.setFromEuler(offset.set(lookX,lookY,bank)))
 }
 function restore(){
  if(applied){c.quaternion.copy(original);applied=false}
 }
 G.motionRig={step:stepMotion,carry,press,grip,reach,view,restore,request,cancel,reset,
  get name(){return action||(wall>.5?'close':moving>.3?'moving':ready>.5?'ready':'rest')},
  get blur(){return G.low||G.prefs.reduced?0:inspect*.39}}
}

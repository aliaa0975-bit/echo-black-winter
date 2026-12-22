// The device layer returns axes and button edges, never mission commands.
// Gamepad and motion inputs share the same view limits as touch and mouse.
const EchoControls=(()=>{
 const buttons={pad:'حركة',fire:'إطلاق',zoom:'تقريب',reload:'تلقيم',swap:'تبديل',crouch:'انحناء',grenade:'قنبلة',mute:'كاتم',use:'تفاعل'}
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
 function stick(x,y,dead=.16){
  if(!Number.isFinite(x)||!Number.isFinite(y))return [0,0]
  const r=Math.hypot(x,y)
  if(r<=dead)return [0,0]
  const factor=Math.min(1,(r-dead)/(1-dead))/r
  return [x*factor,y*factor]
 }
 function motion(beta,alpha,gamma,rotation,interval){
  if(!Number.isFinite(beta)||(!Number.isFinite(alpha)&&!Number.isFinite(gamma)))return [0,0]
  const a=rotation*Math.PI/180
  const q=limit(interval,.003,.056)
  const horizontal=Number.isFinite(gamma)?gamma:alpha
  const filter=v=>Math.abs(v)<.59?0:limit(v,-245,245)*q*Math.PI/180
  // Pitch/yaw rates in the screen's axes, neutral independent of the
  // initial orientation. No compass or geographic bearing is needed.
  return [filter(horizontal*Math.cos(a)+beta*Math.sin(a)),filter(beta*Math.cos(a)-horizontal*Math.sin(a))]
 }
 function layout(value){
  const valid={}
  for(const id of Object.keys(buttons)){
   const v=value?.[id]
   if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))continue
   valid[id]=[limit(v[0],0,1),limit(v[1],0,1),limit(v[2],.7,1.65)]
  }
  return valid
 }
 function fit(id,slot,width,height,inset){
  const [left,top,right,bottom]=inset
  const nominal=id==='pad'?104:id==='fire'?74:id==='use'?106:54
  const w=limit(nominal*slot[2],43,Math.max(43,Math.min(width*.42,height*.46)))
  const h=id==='use'?limit(43*slot[2],41,62):w
  return {x:limit(slot[0]*width,left+w/2+3,width-right-w/2-3),
   y:limit(slot[1]*height,top+h/2+3,height-bottom-h/2-3),w,h}
 }
 function overlap(a,b){
  return (a.w+b.w)/2-Math.abs(a.x-b.x)>7&&(a.h+b.h)/2-Math.abs(a.y-b.y)>7
 }
 return {stick,motion,buttons,layout,fit,overlap}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoControls

function dawnControls(G){
 const api={x:0,y:0,trigger:false,gyro:false,gamepad:false}
 G.controls=api
 const options=G.prefs
 let previous=[],activeIndex=null,wasZoom=false,lastClick=0,lastPulse=-1,lastSensor=0
 let pad=null,menuLast=0,sensorActive=false
 const reset=()=>{
  api.x=api.y=0;api.trigger=false
  if(wasZoom&&zoom)focusGun(false)
  wasZoom=false
 }
 const detach=()=>{reset();api.gamepad=false;pad=null;activeIndex=null;previous=[]}
 const safePad=()=>{
  let pads
  try{pads=navigator.getGamepads?.()}catch{return}
  if(!pads)return
  if(activeIndex!=null&&pads[activeIndex]?.connected)return pads[activeIndex]
  for(const val of pads)if(val?.connected&&val.mapping==='standard')return val
 }
 function buzz(kind){
  const now=performance.now()
  if(!options.rumble||now-lastPulse<48||document.hidden||!run)return
  lastPulse=now
  const [duration,gain]=kind==='damage'?[82,.84]:kind==='reload'?[19,.21]:[31,.45]
  const actuator=pad?.vibrationActuator
  const vibrate=()=>{if(touch)try{navigator.vibrate?.(duration)}catch{}}
  if(actuator?.playEffect){
   try{
    const t=actuator.playEffect('dual-rumble',{startDelay:0,duration,strongMagnitude:gain*.66,weakMagnitude:gain})
    t?.catch(vibrate);return
   }catch{}
  }
  vibrate()
 }
 function menu(pressed,edge){
  const root=document.querySelector('dialog[open]:last-of-type')||document.querySelector('dialog[open]')||
   (G.overlay?$('dawnPanel'):$('menu'))
  if(!root)return
  if(edge(1)||edge(9)){
   if(G.overlay)G.closePanel()
   else if(root.tagName==='DIALOG')root.close()
   else if(mode==='pause')$('start').click()
   return
  }
  const buttons=[...root.querySelectorAll('button,a,input,select,summary')].filter(n=>!n.disabled&&n.getClientRects().length)
  const i=buttons.indexOf(document.activeElement)
  if(!buttons.length)return
  const direction=(pressed[13]?1:0)-(pressed[12]?1:0)
  const adjust=(pressed[15]?1:0)-(pressed[14]?1:0)
  const now=performance.now()
  if(direction&&(edge(12)||edge(13)||now-menuLast>310)){
   const next=i<0?(direction>0?0:buttons.length-1):(i+direction+buttons.length)%buttons.length
   buttons[next].focus();menuLast=now
  }
  if(adjust&&i>=0&&(edge(14)||edge(15)||now-menuLast>182)){
   const n=buttons[i]
   if(n.tagName==='SELECT')n.selectedIndex=clamp(n.selectedIndex+adjust,0,n.options.length-1)
   else if(n.type==='range'){if(adjust>0)n.stepUp();else n.stepDown()}
   else return
   n.dispatchEvent(new Event('input',{bubbles:true}));menuLast=now
  }
  if(edge(0)&&now-lastClick>200){lastClick=now;buttons[i<0?0:i].click()}
 }
 function tick(dt){
  if(!options.gamepad||document.hidden){if(pad)detach();return}
  const o=safePad()
  if(!o){if(pad)detach();return}
  if(o.index!==activeIndex){detach();activeIndex=o.index}
  pad=o;api.gamepad=true
  const pressed=o.buttons.map(t=>t.pressed||t.value>.55)
  const edge=i=>pressed[i]&&!previous[i]
  if(G.film?.active&&run){
   if(edge(9)||edge(0))$('skipDawn').click()
   previous=pressed;return
  }
  if(G.busy()||graphicsLost){
   reset()
   if(!graphicsLost)menu(pressed,edge)
   previous=pressed;return
  }
  if(edge(9)||edge(8)){
   reset()
   if(edge(9))finish('pause');else G.journal()
   previous=pressed;return
  }
  const [dx,dy]=EchoControls.stick(o.axes[0],o.axes[1],options.deadzone)
  const [rx,ry]=EchoControls.stick(o.axes[2],o.axes[3],options.deadzone)
  api.x=dx;api.y=-dy
  const handling=dx||dy||rx||ry||pressed.some((s,i)=>s&&!previous[i])
  if(handling)G.input()
  if(rx||ry){
   const speed=options.padLook*878*Math.min(.054,dt)
   look(rx*speed,ry*speed*(options.invertPad?-1:1))
  }
  const scope=!!pressed[6]
  if(wasZoom&&!scope)focusGun(false)
  if(scope&&!zoom&&!inAction())focusGun(true)
  wasZoom=scope
  api.trigger=!!pressed[7]
  for(const [key,id] of [[0,'use'],[1,'crouch'],[2,'reload'],[3,'swap'],[4,'mute'],[5,'grenade'],[12,'dawnMeds'],[13,'dawnInspect']]){
   if(edge(key)&&!G.busy())$(id).onclick?.()
  }
  previous=pressed
 }
 function tilt(e){
  if(!sensorActive||!options.gyro||!run||G.busy()||graphicsLost||document.hidden)return
  const data=e.rotationRate
  if(!data)return
  const time=performance.now(),dt=lastSensor?(time-lastSensor)/1000:(e.interval||16)/1000
  lastSensor=time
  const rotation=screen.orientation?.angle??window.orientation??0
  const [dx,dy]=EchoControls.motion(data.beta,data.alpha,data.gamma,rotation,dt)
  if(!dx&&!dy)return
  const gain=options.gyroLook
  look(dx*gain/.0029,dy*gain/.0026)
  G.input()
 }
 function startSensor(){
  if(sensorActive)return
  window.addEventListener('devicemotion',tilt)
  sensorActive=api.gyro=true;lastSensor=0
 }
 function stopSensor(){
  if(sensorActive)window.removeEventListener('devicemotion',tilt)
  sensorActive=api.gyro=false;lastSensor=0
 }
 api.ask=async()=>{
  const m=window.DeviceMotionEvent
  if(!m||!isSecureContext)return false
  try{
   if(typeof m.requestPermission==='function'&&(await m.requestPermission())!=='granted')return false
   startSensor();return true
  }catch{return false}
 }
 // Re-enter permission flow from a launch gesture after a fresh page.
 // Safari may persist the setting while dropping the event registration.
 api.resumeSensor=()=>{
  if(!options.gyro||sensorActive||!touch)return
  api.ask().then(ok=>{
   if(!ok)G.message('الميل غير متاح حالياً. راجع إذن مستشعر الحركة.',4)
  })
 }
 api.apply=()=>{
  if(!options.gamepad)detach()
  if(!options.gyro)stopSensor()
  else if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission!=='function'&&isSecureContext)startSensor()
  const style=document.documentElement.style
  style.setProperty('--echo-reading',options.textSize)
  api.layout?.apply()
 }
 Object.assign(api,{tick,reset,buzz})
 window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===activeIndex)detach()})
 window.addEventListener('blur',detach)
 window.addEventListener('pagehide',detach)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)detach()})
 if(touch)api.layout=dawnTouchLayout(G)
 api.apply()
}

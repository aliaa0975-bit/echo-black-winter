// Every finger owns its original control until release. Mobile WebKit does
// not synthesise a click for every finger during a multi-touch gesture.
function rangeTouch(G){
 const hud=$('hud'),canvas=r.domElement,contacts=new Map(),shots=new Set()
 const binds=new Set(['crouch','zoom','grenade','reload','swap','mute','use','pause'])
 const gear=new Set(['grenade','reload','swap','mute'])
 const pressed=new Map(),recent=new Map(),protectPause=!!G.dawn
 let walking=null,aiming=null,pending=null,lastTouch=-Infinity
 const active=()=>run&&!G.busy()&&!graphicsLost
 const atButton=node=>node?.closest?.('button,#pad')||null
 function highlight(node,d){
  if(node===canvas)return
  const n=Math.max(0,(pressed.get(node)||0)+d)
  if(n)pressed.set(node,n)
  else pressed.delete(node)
  node.classList.toggle('pressing',n>0)
 }
 function clearPending(){
  if(pending)pending.classList.remove('waiting')
  pending=null
 }
 function tap(button){
  const id=button.id
  // An action may need the same hands as a magazine change. Remember one
  // deliberate tap until those hands are free, never repeat the same action.
  if(gear.has(id)&&!kitFree()){
   if(G.horizon.riding||id==='swap'&&(!kit.rifle||swapping())||
      id==='grenade'&&(!kit.grenades||handling?.type==='throw')||
      id==='mute'&&handling?.type==='thread'||id==='reload'&&loading)return
   clearPending()
   pending=button
   button.classList.add('waiting')
   return
  }
  if(gear.has(id))clearPending()
  button.onclick?.()
 }
 function disarmPause(){
  for(const f of contacts.values())if(f.action==='pause')f.pauseArmed=false
 }
 function start(id,node,x,y){
  if(contacts.has(id))return
  lastTouch=performance.now()
  const action=node===canvas?'look':node.id
  // Pause must be an intentional single-finger tap, not a second control.
  if(contacts.size)disarmPause()
  const f={action,node,x,y,startX:x,startY:y,pauseArmed:protectPause&&action==='pause'&&!contacts.size}
  contacts.set(id,f)
  highlight(node,1)
  if(action==='pad'){
   if(walking===null){
    walking=id
    f.box=node.getBoundingClientRect()
    move(id,x,y)
   }
  }else if(action==='look'){
   if(aiming===null)aiming=id
  }else if(action==='fire'){
   shots.add(id)
   held=true
   if(kitFree())queued=true
  }else if(binds.has(action)){
   recent.set(node,performance.now())
   if(action!=='pause'||!protectPause)tap(node)
  }
 }
 function move(id,x,y){
  const f=contacts.get(id)
  if(!f)return
  lastTouch=performance.now()
  if(f.pauseArmed&&Math.hypot(x-f.startX,y-f.startY)>12)f.pauseArmed=false
  if(id===walking){
   // Toolbar/viewport changes while moving must not invalidate this finger.
   const b=f.node.getBoundingClientRect(),radius=Math.max(1,b.width*.326)
   const dx=x-b.left-b.width*.5,dy=y-b.top-b.height*.5
   const length=Math.max(radius,Math.hypot(dx,dy))
   jx=dx/length;jy=-dy/length
   $('stick').style.transform='translate('+jx*radius+'px,'+(-jy*radius)+'px)'
  }else if(id===aiming||aiming===null&&shots.values().next().value===id){
   // A dedicated look finger has priority. Dragging Fire alone also aims.
   look(x-f.x,y-f.y)
  }
  f.x=x;f.y=y
 }
 function end(id,cancel=false,x=null,y=null){
  const f=contacts.get(id)
  if(!f)return
  lastTouch=performance.now()
  let deliberatePause=false
  if(f.pauseArmed&&!cancel&&contacts.size===1&&active()){
   const b=f.node.getBoundingClientRect(),px=x??f.x,py=y??f.y
   deliberatePause=Math.hypot(px-f.startX,py-f.startY)<=12&&px>=b.left&&px<=b.left+b.width&&py>=b.top&&py<=b.top+b.height
  }
  contacts.delete(id);highlight(f.node,-1)
  if(binds.has(f.action))recent.set(f.node,performance.now())
  if(id===walking){walking=null;jx=jy=0;$('stick').style.transform=''}
  if(id===aiming)aiming=null
  if(shots.delete(id)&&!shots.size){
   held=false
   if(cancel||!kitFree())queued=false
  }
  if(cancel&&pending===f.node)clearPending()
  if(deliberatePause)tap(f.node)
 }
 function reset(){
  for(const id of contacts.keys())end(id,true)
  clearPending()
 }
 function step(){
  if(!active())return
  if(G.horizon.riding){clearPending();return}
  if(pending&&kitFree()){
   const button=pending
   clearPending()
   button.onclick?.()
  }
  // The weapon animation may have cleared held. Only a finger which is
  // still on Fire can restart firing after a throw, swap or reload.
  if(shots.size&&kitFree())held=true
 }
 const block=e=>{
  if(e.cancelable)e.preventDefault()
  e.stopPropagation()
 }
 function hit(target){
  if(target===canvas)return canvas
  const node=atButton(target)
  return node&&hud.contains(node)&&(node.id==='fire'||node.id==='pad'||binds.has(node.id))?node:null
 }
 const opts={capture:true,passive:false}
 function suppressGesture(e){
  if(!active())return
  const fingers=Array.from(e.touches||e.changedTouches||[])
  const multi=fingers.length>1||e.type.startsWith('gesture')
  const pinned=G.screenPin?.active?.()
  if(!contacts.size&&!fingers.some(t=>hit(t.target))&&!hit(e.target)&&!(pinned&&multi))return
  if(multi)disarmPause()
  if(e.cancelable)e.preventDefault()
  // This only suppresses page events. Host-app screen-sheet gestures
  // are native and outside the page's authority.
  if(pinned&&multi)e.stopPropagation()
 }
 for(const name of ['gesturestart','gesturechange','gestureend'])
  document.addEventListener(name,suppressGesture,opts)
 if(window.PointerEvent){
  // iOS WebKit may still recognise native gestures after a PointerEvent.
  // Cancel them at the TouchEvent layer without dispatching controls twice.
  for(const name of ['touchstart','touchmove','touchend'])
   document.addEventListener(name,suppressGesture,opts)
  document.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'||!active())return
   if(contacts.size)disarmPause()
   const node=hit(e.target)
   if(!node)return
   block(e)
   try{node.setPointerCapture(e.pointerId)}catch{}
   start(e.pointerId,node,e.clientX,e.clientY)
  },opts)
  document.addEventListener('pointermove',e=>{
   if(!contacts.has(e.pointerId))return
   block(e)
   if(active())move(e.pointerId,e.clientX,e.clientY)
  },opts)
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
   document.addEventListener(name,e=>{
    const f=contacts.get(e.pointerId)
    if(!f||name==='lostpointercapture'&&f.node!==e.target)return
    block(e);end(e.pointerId,name!=='pointerup',e.clientX,e.clientY)
   },opts)
  }
 }else{
  for(const name of ['touchstart','touchmove','touchend','touchcancel']){
   document.addEventListener(name,e=>{
    let used=false
    if(e.touches?.length>1)disarmPause()
    for(const t of Array.from(e.changedTouches)){
     const id=t.identifier
     if(name==='touchstart'){
      const node=hit(t.target)
      if(!node||!active())continue
      start(id,node,t.clientX,t.clientY)
     }else if(!contacts.has(id))continue
     else if(name==='touchmove')move(id,t.clientX,t.clientY)
     else end(id,name==='touchcancel',t.clientX,t.clientY)
     used=true
    }
    if(used)block(e)
   },opts)
  }
 }
 // Ignore compatibility clicks only. Mouse and keyboard keep their normal
 // actions, including accessibility clicks with detail zero.
 hud.addEventListener('click',e=>{
  const node=atButton(e.target)
  if(!node||node.id==='pinScreen'||node.id==='unpinScreen')return
  if(e.pointerType==='touch'||e.pointerType==='pen'||e.sourceCapabilities?.firesTouchEvents||
     e.detail>0&&!e.pointerType&&performance.now()-(recent.get(node)??-Infinity)<850)block(e)
 },true)
 window.addEventListener('blur',()=>{if(document.hidden||!active()||!touch||!G.dawn)reset()})
 window.addEventListener('pagehide',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
 return {step,reset,interacting:()=>contacts.size>0,recentInteraction:()=>contacts.size>0||performance.now()-lastTouch<650}
}

// An embedded browser can reserve additional space for its own toolbar.
// Measure the visible viewport after rotation and whenever the toolbar moves.
function rangeViewport(G){
 if(!touch||!document.body.style)return
 const v=window.visualViewport,style=document.body.style
 let request=0,previous=''
 function fit(){
  request=0
  const w=Math.floor(Math.min(innerWidth,v?.width||innerWidth))
  const h=Math.floor(Math.min(innerHeight,v?.height||innerHeight))
  if(w<1||h<1||v?.scale>1.02&&G.touchInput?.interacting())return
  const next=w+'x'+h
  if(next===previous)return
  const [pw,ph]=previous.split('x').map(Number)
  const rotated=previous&&((pw>ph)!==(w>h))
  G.screenPin?.viewport?.(w,h,pw,ph,performance.now(),G.touchInput?.interacting())
  previous=next
  if(rotated||!G.touchInput?.interacting())G.touchInput?.reset()
  style.setProperty('--play-height',h+'px')
  style.setProperty('--play-width',w+'px')
  document.body.classList.toggle('widePhone',w>h)
  document.body.classList.toggle('shortPhone',h<335)
  document.body.classList.toggle('tinyPhone',h<275)
  resize()
 }
 const schedule=()=>{if(!request)request=requestAnimationFrame(fit)}
 window.addEventListener('resize',schedule)
 window.addEventListener('orientationchange',schedule)
 window.addEventListener('pageshow',schedule)
 v?.addEventListener('resize',schedule)
 fit()
}

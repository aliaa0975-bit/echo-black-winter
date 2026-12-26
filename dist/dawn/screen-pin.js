// A webpage can ask its browser for fullscreen and orientation lock, but
// cannot pin or stop native gestures of the app that embeds the webpage.
const EchoScreenPin=(()=>{
 function create({doc,win,screen,changed=()=>{},notice=()=>{}}){
  const root=doc.documentElement,orientation=screen?.orientation
  const standalone=()=>!!win.navigator?.standalone||!!win.matchMedia?.('(display-mode: standalone)')?.matches||!!win.matchMedia?.('(display-mode: fullscreen)')?.matches
  const actual=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)
  const state={active:false,fullscreen:actual(),standalone:standalone(),orientation:false,pending:false}
  let epoch=0,owned=false,ownedOrientation=false,inflight=false,locking=false,lastShrink=-Infinity
  const update=()=>{
   state.fullscreen=actual();state.standalone=standalone()
   if(state.active)root.setAttribute('data-screen-pinned','')
   else root.removeAttribute('data-screen-pinned')
   changed({...state})
  }
  function describe(){
   if(state.fullscreen&&state.orientation)return 'تم تثبيت ملء الشاشة والاتجاه الأفقي.'
   if(state.fullscreen)return 'تم ملء الشاشة؛ تثبيت الاتجاه حسب دعم الجهاز.'
   if(state.standalone)return state.orientation?'اللعبة مفتوحة كتطبيق مستقل وتثبّت الاتجاه.':'اللعبة مفتوحة كتطبيق مستقل؛ الاتجاه حسب إعدادات الجهاز.'
   return 'تثبيت اللمس داخل اللعبة فقط. نافذة ChatGPT يتحكّم بها التطبيق. افتح اللعبة في Safari وأضفها للشاشة الرئيسية.'
  }
  async function lockOrientation(own){
   if(locking||ownedOrientation||!(actual()||standalone())||!orientation?.lock)return
   locking=true
   try{
    await orientation.lock('landscape')
    if(own!==epoch||!state.active||!(actual()||standalone())){try{orientation.unlock?.()}catch{};return}
    ownedOrientation=true;state.orientation=true
   }catch{}finally{locking=false}
  }
  async function pin(){
   if(state.active||state.pending||inflight)return false
   const own=++epoch
   inflight=true;state.active=true;state.pending=true;update()
   // Call fullscreen synchronously inside the user's trusted click.
   if(!actual()&&!standalone()){
    const request=root.requestFullscreen||root.webkitRequestFullscreen
    if(request&&(doc.fullscreenEnabled!==false||doc.webkitFullscreenEnabled)){
     try{await Promise.resolve(request.call(root));owned=actual()}catch{}
    }
   }else owned=actual()
   if(own!==epoch){
    if(owned&&actual()){const exit=doc.exitFullscreen||doc.webkitExitFullscreen;try{await Promise.resolve(exit?.call(doc))}catch{}}
    owned=false;inflight=false;state.pending=false;update();return false
   }
   // Lock landscape only while in a fullscreen/standalone context; Safari
   // iPhone often lacks the capability entirely, or rejects this promise.
   await lockOrientation(own)
   inflight=false;state.pending=false
   if(own!==epoch){update();return false}
   update();notice(describe());return true
  }
  async function unpin(){
   if(!state.active&&!state.pending)return false
   ++epoch;state.active=false;state.pending=inflight
   if(ownedOrientation){try{orientation?.unlock?.()}catch{}}
   ownedOrientation=false;state.orientation=false;update()
   if(owned&&actual()){
    const exit=doc.exitFullscreen||doc.webkitExitFullscreen
    try{await Promise.resolve(exit?.call(doc))}catch{}
   }
   owned=false;update();notice('أُلغي تثبيت الشاشة والتحكم.');return true
  }
  function nativeChange(){
   const previous=state.fullscreen
   if(previous&&!actual()){
    owned=false
    if(ownedOrientation){try{orientation?.unlock?.()}catch{}}
    ownedOrientation=false;state.orientation=false
   }
   update()
   if(!previous&&state.fullscreen&&state.active){
    // Prefixed implementations may report the actual fullscreen state
    // after their request returned. Do not lose the matching exit action.
    owned=true
    if(!inflight&&!state.pending){const own=epoch;lockOrientation(own).then(()=>{if(own===epoch&&state.active){update();notice(describe())}})}
   }
   if(previous&&!state.fullscreen&&state.active&&!state.pending)notice(describe())
  }
  function viewport(w,h,pw,ph,t,interacting){
   if(!state.active||!interacting||!pw||!ph||w>=pw*.86||h>=ph*.86||t-lastShrink<4000)return false
   lastShrink=t
   notice('صغرت نافذة التطبيق من خارج اللعبة. افتحها كتطبيق مستقل من Safari لمنع تصغير العارض.')
   return true
  }
  update()
  return {state,pin,unpin,nativeChange,viewport,describe}
 }
 return {create}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoScreenPin

function dawnScreenPin(G){
 const pinHUD=$('pinScreen'),unpinHUD=$('unpinScreen'),pinMenu=$('full'),unpinMenu=$('unfull')
 const help=$('screenPinStatus')
 const render=state=>{
  if(pinHUD){pinHUD.hidden=state.active;pinHUD.disabled=state.pending;pinHUD.setAttribute('aria-pressed',String(state.active))}
  if(unpinHUD){unpinHUD.hidden=!state.active;unpinHUD.disabled=state.pending;pinHUD.setAttribute('aria-pressed',String(state.active))}
  if(pinMenu){pinMenu.hidden=state.active;pinMenu.disabled=state.pending;pinMenu.textContent='تثبيت الشاشة'}
  if(unpinMenu)unpinMenu.hidden=!state.active
  if(help){
   const mode=state.fullscreen?'ملء الشاشة':state.standalone?'تطبيق مستقل':'داخل النافذة'
   help.textContent=state.active?'التثبيت: '+mode:''
   help.hidden=!state.active
  }
 }
 const notify=text=>{
  if(run&&!G.busy())G.message(text,4.5)
  else if(help){help.hidden=false;help.textContent=text}
 }
 const controller=EchoScreenPin.create({doc:document,win:window,screen:typeof screen==='undefined'?null:screen,changed:render,notice:notify})
 const toggle=(action)=>()=>{
  if(G.touchInput?.interacting?.()){notify('ارفع أصابعك عن عصا المشي والتدوير أولاً.');return}
  return action==='pin'?controller.pin():controller.unpin()
 }
 if(pinMenu)pinMenu.onclick=toggle('pin')
 if(unpinMenu)unpinMenu.onclick=toggle('unpin')
 if(pinHUD)pinHUD.onclick=toggle('pin')
 if(unpinHUD)unpinHUD.onclick=toggle('unpin')
 const refresh=()=>{controller.nativeChange();resize()}
 document.addEventListener('fullscreenchange',refresh)
 document.addEventListener('webkitfullscreenchange',refresh)
 G.screenPin={...controller,active:()=>controller.state.active}
 return G.screenPin
}

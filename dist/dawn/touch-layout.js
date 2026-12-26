// Positions are relative to the visible viewport, with a distinct profile
// for portrait and landscape. Use the real game buttons after editing.
function dawnTouchLayout(G){
 const E=EchoControls,ids=Object.keys(E.buttons),key='echo.forest.touch.v1'
 const db={portrait:{},landscape:{}}
 try{
  const record=JSON.parse(EchoCampaign.storage.getItem(key)||'{}')
  for(const name of Object.keys(db))db[name]=E.layout(record?.[name])
 }catch{}
 const inset=document.createElement('i')
 inset.id='touchInsets';inset.setAttribute('aria-hidden','true')
 document.body.append(inset)
 function area(){
  const w=Math.round(Math.min(window.visualViewport?.width||innerWidth,innerWidth))
  const h=Math.round(Math.min(window.visualViewport?.height||innerHeight,innerHeight))
  const p=getComputedStyle(inset)
  const safe=[p.paddingLeft,p.paddingTop,p.paddingRight,p.paddingBottom].map(x=>parseFloat(x)||0)
  return {w,h,safe,axis:w>=h?'landscape':'portrait'}
 }
 function place(n,rect){
  n.style.setProperty('--key-x',rect.x+'px')
  n.style.setProperty('--key-y',rect.y+'px')
  n.style.setProperty('--key-w',rect.w+'px')
  n.style.setProperty('--key-h',rect.h+'px')
 }
 function apply(){
  const view=area(),current=db[view.axis]
  for(const id of ids){
   const node=$(id),slot=current[id]
   node.classList.toggle('placedKey',!!slot)
   if(slot)place(node,E.fit(id,slot,view.w,view.h,view.safe))
  }
 }
 function edit(){
  const root=document.createElement('dialog')
  root.id='touchLayout';root.dir='rtl';root.setAttribute('aria-label','رتّب أزرار اللمس')
  root.innerHTML='<div class="positions"></div><header><button id="keepKeys">حفظ</button><button id="undoKeys">إلغاء</button><button id="clearKeys">تصفير</button><label for="sizeKey"></label><input type="range" dir="ltr" id="sizeKey" min="0.7" max="1.65" step="0.05"><output id="sizeValue"></output></header><p id="touchHint" role="status">اسحب الزر لمكانه أو حرّكه بالأسهم.</p>'
  const user=area().axis
  const draft=E.layout(db[user])
  const hud=$('hud'),before=hud.style.cssText
  const view=area(),base={},preview={},rects={}
  hud.style.display='block';hud.style.visibility='hidden'
  const fallback=[[.16,.76],[.86,.75],[.87,.49],[.70,.83],[.7,.6],[.88,.24],[.11,.43],[.24,.43],[.5,.58]]
  // Measure the stock controls on this device. Hidden context commands
  // (such as interaction) have an independent sensible starting position.
  ids.forEach((id,i)=>{
   const r=$(id).getBoundingClientRect()
   base[id]=r.width&&r.height?[(r.x+r.width*.5)/view.w,(r.y+r.height*.5)/view.h,1]:[...fallback[i],1]
  })
  hud.style.cssText=before
  document.body.append(root)
  let selected='fire',drag=null,reset=false
  const slider=$('sizeKey'),label=root.querySelector('label')
  function refresh(){
   const a=area()
   for(const id of ids){
    const slot=draft[id]||base[id]
    const bounds=E.fit(id,slot,a.w,a.h,a.safe)
    place(preview[id],bounds)
    rects[id]=bounds
    preview[id].setAttribute('aria-pressed',String(selected===id))
    preview[id].classList.remove('overlap')
   }
   let overlap=false
   if(!reset)for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++){
    const x=ids[i],y=ids[j]
    if(!draft[x]&&!draft[y])continue
    if(!E.overlap(rects[x],rects[y]))continue
    overlap=true;preview[x].classList.add('overlap');preview[y].classList.add('overlap')
   }
   slider.value=(draft[selected]||base[selected])[2]
   label.textContent=E.buttons[selected]
   $('sizeValue').textContent=Math.round(Number(slider.value)*100)+'%'
   $('keepKeys').disabled=overlap
   $('touchHint').textContent=overlap?'بعّد الأزرار المحدّدة بالأحمر حتى تگدر تحفظ.':'اسحب أي زر وغيّر حجمه من الشريط.'
  }
  function change(id,fields){
   if(reset){for(const k of ids)delete draft[k];reset=false}
   if(!draft[id])draft[id]=[...base[id]]
   Object.assign(draft[id],fields);refresh()
  }
  for(const id of ids){
   const el=preview[id]=document.createElement('button')
   el.className='locationKey';el.textContent=E.buttons[id];el.dataset.move=id
   root.querySelector('.positions').append(el)
   el.onpointerdown=e=>{
    if(drag)return
    el.setPointerCapture(e.pointerId);selected=id
    drag={id,key:e.pointerId,x:e.clientX-rects[id].x,y:e.clientY-rects[id].y}
    refresh()
   }
   el.onpointermove=e=>{
    if(drag?.key!==e.pointerId)return
    const {w,h}=area()
    change(id,{0:(e.clientX-drag.x)/w,1:(e.clientY-drag.y)/h})
   }
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.key===e.pointerId)drag=null}
   el.onclick=()=>{selected=id;refresh()}
   el.onkeydown=e=>{
    const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
    const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
    if(!dx&&!dy)return
    e.preventDefault();e.stopPropagation()
    selected=id;change(id,{0:(rects[id].x+dx*5)/view.w,1:(rects[id].y+dy*5)/view.h})
   }
  }
  slider.oninput=()=>change(selected,{2:Number(slider.value)})
  $('clearKeys').onclick=()=>{
   for(const id of ids)delete draft[id]
   reset=true;refresh()
  }
  $('undoKeys').onclick=()=>root.close()
  $('keepKeys').onclick=()=>{
   const change=reset?{}:E.layout(draft)
   try{EchoCampaign.storage.setItem(key,JSON.stringify({...db,[user]:change}))}
   catch{$('touchHint').textContent='تعذّر الحفظ على الجهاز.';return}
   db[user]=change;apply();root.close()
  }
  const resize=()=>{if(area().axis!==user)root.close();else refresh()}
  window.addEventListener('resize',resize)
  root.onclose=()=>{window.removeEventListener('resize',resize);root.remove();apply()}
  root.addEventListener('keydown',e=>e.stopPropagation())
  root.showModal();refresh()
 }
 window.addEventListener('resize',apply)
 window.visualViewport?.addEventListener('resize',apply)
 window.addEventListener('pageshow',apply)
 return {apply,edit}
}

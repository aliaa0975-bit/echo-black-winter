'use strict';
(()=>{
 const $=id=>document.getElementById(id),status=$('status'),bar=$('bar'),size=$('size'),prepare=$('prepare'),remove=$('remove'),mode=$('mode')
 let worker=null,busy=false,readyMode=null
 const mb=n=>(n/1048576).toFixed(1)+' MB'
 function message(m){
  if(m.type==='progress'){status.textContent='تم التحقق من '+m.done+' من '+m.total+' ملفاً';bar.max=m.totalBytes;bar.value=m.bytes;size.textContent=mb(m.bytes)+' / '+mb(m.totalBytes)}
  else if(m.type==='ready'){busy=false;readyMode=m.mode;status.textContent='الحزمة '+m.version+' جاهزة: '+m.files+' ملفاً';bar.max=1;bar.value=1;size.textContent=mb(m.bytes);prepare.disabled=true;remove.disabled=false;mode.value=m.mode;mode.disabled=m.mode==='full'}
  else if(m.type==='empty'||m.type==='partial'){busy=false;readyMode=null;status.textContent=m.type==='partial'?'تنزيل جزئي موجود. تكدر تستأنف أو تحذف الملفات الجزئية.':'الحزمة غير منزّلة.';bar.max=1;bar.value=0;size.textContent='المحمول أخف من الحزمة الكاملة';prepare.disabled=false;remove.disabled=m.type==='empty';mode.disabled=false}
  else if(m.type==='error'){busy=false;status.textContent=m.message;prepare.disabled=false;remove.disabled=false;mode.disabled=false}
 }
 function send(type){const channel=new MessageChannel();channel.port1.onmessage=e=>message(e.data);worker.postMessage({type,mode:mode.value},[channel.port2])}
 mode.onchange=()=>{if(!busy)prepare.disabled=readyMode===mode.value||readyMode==='full'}
 prepare.onclick=()=>{if(!worker||busy)return;busy=true;prepare.disabled=remove.disabled=mode.disabled=true;status.textContent='جاري التنزيل والتحقق…';send('prepare')}
 remove.onclick=()=>{if(!worker||busy)return;send('remove')}
 mode.value=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)?'mobile':'full'
 if(!('serviceWorker' in navigator)||!crypto.subtle){status.textContent='التخزين المحلي الآمن غير متاح في هذا المتصفح.';return}
 async function correctWorker(){
  const registration=await navigator.serviceWorker.register('forest-sw.js')
  const expected=new URL('forest-sw.js',location.href).href
  return new Promise((resolve,reject)=>{
   const started=Date.now()
   function check(){
    const active=registration.active
    if(active?.scriptURL===expected&&active.state==='activated'){resolve(active);return}
    if(Date.now()-started>15000){reject(Error('Worker activation timeout'));return}
    setTimeout(check,150)
   }check()
  })
 }
 correctWorker().then(w=>{worker=w;send('status')}).catch(()=>{status.textContent='تعذر تهيئة الحزمة. جرّب تحديث الصفحة أو متصفحاً يدعم العمل دون إنترنت.'})
})()

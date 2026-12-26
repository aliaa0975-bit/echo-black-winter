// Shot in the real refuge with the same skeleton, P19 and radio as play.
function dawnIntro(G){
 const set=new T.Group(),people=[],p=c.position
 s.add(set)
 let t=0,active=true,index=0
 const lead=G.actor(-1.23,916.86,'raven',0),miller=G.actor(1.59,917.59,'raven',1),daniel=G.actor(2.93,917.63,'raven',2)
 people.push(lead,miller,daniel)
 for(const a of people){a.castRole='intro';a.gesture=true;a.rotation.y=0}
 lead.takeKnee=true;lead.duck=1
 const gun=joint(lead.hands[0],0,.066,.023)
 gun.rotation.set(-.37,Math.PI,-.31);gun.scale.setScalar(1.117)
 let slide
 for(let k of ['frame','slide','mag','trigger','pipe','brass']){
  let part=pistol[k].clone()
  part.traverse(o=>{if(o.isMesh)o.material=new T.MeshPhongMaterial({color:k==='slide'?0x485058:k==='brass'?0xa98242:0x202528,specular:0x697278,shininess:31})})
  part.visible=true;gun.add(part)
  if(k==='slide')slide=part
 }
 const rag=mesh(new T.IcosahedronGeometry(.5,1),0,.047,.016,.138,.061,.12,0xbba689,lead.hands[1])
 const table=joint(set,2.21,.95,918.19)
 box(0,0,0,2.81,.1,1.06,wood,table)
 for(let x of [-1.26,1.26])for(let z of [-.4,.4])box(x,-.48,z,.109,.93,.109,wood,table)
 const paper=tex(dawnChart,512)
 const chart=box(.44,.061,0,1.01,.016,.84,new T.MeshLambertMaterial({map:paper}),table)
 const roll=cyl(.53,.11,0,.089,.86,.089,0xc3b681,table);roll.rotation.x=1.57
 const radioSet=joint(table,1.19,.211,0)
 box(0,0,0,.34,.32,.28,0x414836,radioSet)
 for(let i=0;i<5;i++)box(-.089+i*.025,.062,.146,.013,.11,.012,0x0c151b,radioSet)
 cyl(.12,.39,0,.009,.69,.009,iron,radioSet)
 const lamp=box(.09,.068,.15,.075,.03,.015,new T.MeshBasicMaterial({color:0xffaf44}),radioSet)
 const handset=box(0,0,0,.06,.21,.082,0x202729,daniel.hands[1])
 const pack=box(-.82,.183,0,.74,.28,.49,0x51553c,table)
 for(let a of [-1,1])box(.29*a,0,0,.123,1.03,1.04,0x3e3c2b,pack)
 const lid=joint(table,-.82,.33,-.245);box(0,0,.25,.75,.043,.51,0x707557,lid)
 const ammo=box(-.06,.03,.007,.08,.12,.16,0x484e4c,miller.hands[0])
 dawnRefuge(G,set,radioSet,pack,lid,table)
 const glow=new T.PointLight(0xffac58,3.24,5,1.7);glow.position.set(2.24,1.89,919);set.add(glow)
 const rim=new T.PointLight(0xb0daff,12.1,6.86,1.8);rim.position.set(-2,2.65,915);set.add(rim)
 lead.activity=(h,i)=>{
  const lift=ease(t,4.36,5.63),wipe=.081*Math.sin(t*6.07)
  h.position.set(i?.021+wipe*(1-lift):-.057,.27+.183*lift+i*.064,.413+.032*i+.04*Math.sin(t*2.66+i))
  h.rotation.set(i?.13:-.16+.074*lift,i?-.96:.36+.31*lift,i?.39:-.2-.26*lift)
  if(i&&lift)h.position.x+=.093*lift
 }
 miller.activity=(h,i)=>{
  const load=.5+.5*Math.cos(t*3.14)
  h.position.set(i?.148:-.107,.35-(i?.025:load*.123),.43+.067*load);h.rotation.set(.52,0,0)
 }
 daniel.activity=(h,i)=>{
  let a=ease(t,11.8,13.1)
  h.position.set(i?.197:-.065-.32*ease(t,8,11),.093+(i?.546*a:0),.49-(i?.451*a:0));h.rotation.set(.47-i*a*.4,.3,.31)
 }
 const cues=[[1.5,'fabric'],[3.1,'fabric'],[5.02,'p19Check'],[7.6,'stock'],[9.3,'fabric'],[11.96,'receiver'],[12.41,'truck1'],[13.24,'receiver'],[14.41,'holdB'],[15.02,'receiver'],[16.88,'radioYes1']]
 function direct(dt){
  t+=dt
  while(index<cues.length&&t>=cues[index][0]){
   let key=cues[index++][1],net=lineTimes[key]
   let src=clip(key,net?.96:.57,.09,1,0,net?2100:11000)
   if(src?.stop&&key==='truck1')src.stop(ctx.currentTime+.82)
  }
  lead.period.soft.rotation.x=-.17
  slide.position.z=.039*(ease(t,5,5.21)-ease(t,5.27,5.36))
  gun.rotation.z=-.31+.76*(ease(t,4.5,5.6)-ease(t,6.4,7.1))
  gun.rotation.y=Math.PI+.18*ease(t,4.33,5.58)-.43*ease(t,5.87,6.93)
  // Rotate the pistol about the centre of the closed palm.
  gun.position.set(.004,-.059,.025).applyQuaternion(gun.quaternion).multiplyScalar(-1.117)
  rag.visible=t<4.81
  const unfurl=ease(t,8.53,11.17)
  chart.scale.x=.07+.94*unfurl;chart.position.x=.91-.47*unfurl;roll.position.x=.89-.97*unfurl
  lid.rotation.x=-2.41*(1-ease(t,8.1,9.33));ammo.visible=t<8.21
  lamp.visible=t<11.8||Math.sin(t*32)>.15
  for(const a of people){
   walk(a,dt);a.head.rotation.x+=a===daniel&&t>12?.03:a===lead?.138-.196*ease(t,5.24,6.82):.21
   if(a===lead)a.head.rotation.y+=.23*ease(t,5.27,6.69)+.54*ease(t,12.16,13.63)
   if(a===miller)a.head.rotation.y+=.81*ease(t,12.04,13.09)
   if(a===daniel)a.head.rotation.y-=.924*ease(t,13.48,15.63)
  }
  lead.talking=t>16.8&&t<18||t>3.82&&t<5.69?1:0
  miller.talking=t>8&&t<10.7?1:0
  daniel.talking=t>13.91&&t<16.4?1:0
  const cam=(a,b,f,x,y,z)=>{p.fromArray(a).lerp(new V(...b),f);c.lookAt(x,y,z)}
  let line=''
  if(t<3.4){
   cam([.42,1.18,920.97],[-.448,.77,919.34],t/3.4,-1.16,.776,917.41)
   line='٠٤:١٧  ·  قبل الفجر     /     غابة الصنوبر'
  }else if(t<7.4){
   cam([-1.853,.84,917.73],[-1.702,.889,917.786],(t-3.4)/4,-1.23,.899,917.221)
   line='مورغان  ·  الفجر قريب. ما عدنا وقت.'
  }else if(t<11.8){
   cam([1.33,1.83,919.344],[2.71,2.06,919.039],(t-7.4)/4.4,2.395,1.144,918.109)
   line='ميلر  ·  العدّة جاهزة. هاي آخر نقطة وصلتنا من القافلة.'
  }else if(t<16.69){
   cam([3.96,1.69,919.11],[3.58,1.53,918.84],(t-11.8)/4.89,2.99,1.42,917.75)
   line=t<13.9?'القافلة  ·  الطريق مسدود… يسـ… [انقطاع]':'دانيال  ·  اسمع! الإشارة جاية من ثلاث جهات.'
  }else{
   cam([.66,1.65,920.47],[0,1.62,920],ease(t,16.69,20),0,1.54,909)
   line='مورغان  ·  ابقوا عالخط. أطلع وحدي.'
  }
  $('dawnLine').textContent=line
  if(t>20)finishFilm()
 }
 function finishFilm(fresh=true){
  if(!active)return
  active=false;G.hideHands=false
  G.removeActor(lead)
  chart.scale.x=1.01;chart.position.x=.44;roll.position.x=-.08
  lid.rotation.x=0;ammo.visible=false
  t=20
  $('dawnFilm').hidden=true
  p.set(0,1.62,920);yaw=0;pitch=-.018
  c.rotation.set(pitch,yaw,0,'YXZ')
  G.beginWalk(fresh)
 }
 function camp(dt){
  const near=p.z>888&&Math.abs(p.x)<28
  set.visible=near
  if(!near)return
  t+=dt
  for(let a of [miller,daniel]){
   walk(a,dt);a.head.rotation.x+=a===miller?.34:.02
  }
  lamp.visible=Math.sin(4*t)>.2
 }
 return {get active(){return active},direct,skip:finishFilm,camp}
}

// The last radio call is played inside the saved destination. Advancing
// the camera does not advance the active-play or combat timers.
function dawnFinale(G){
 const R=G.route,end=R.all.at(-1),p=c.position
 const saved=p.clone(),view=c.quaternion.clone(),first=!G.seasonMode&&G.index===1
 const o=G.map,film=G.film,group=new T.Group()
 const exit=first?{x:0,z:-773}:end
 let t=0,active=true,call=0
 s.add(group)
 G.showHud(false);$('hud').style.display='none';$('dawnFilm').hidden=false
 G.touchInput.reset();G.hideHands=true
 if(document.pointerLockElement)document.exitPointerLock?.()
 keys={};held=queued=false;jx=jy=0;focusGun(false)
 const den=first?G.horizon.get('coach'):null
 const helper=G.actor(exit.x+2,exit.z-5,'raven',2)
 helper.gesture=true;helper.rotation.y=.39
 helper.activity=(h,i)=>{
  const f=ease(t,.26,1.13)-ease(t,3.85,4.57)
  h.position.set(i?.208:-.246,i?.11+.435*f:.22,.28-(i?.214*f:0))
  h.rotation.set(.22+i*f*.57,.31,.23)
 }
 const radio=box(0,0,0,.074,.172,.079,0x313731,helper.hands[1])
 cyl(.013,.16,0,.009,.19,.009,iron,radio)
 const cues=first?['دانيال  ·  آخر سيارة عبرت. تلقّينا تأكيد من الضفّة.','مورغان  ·  توقيع الضابط على الورقة… هذا مات قبل الشتاء.','إيلينا  ·  دور على الشاحنة الثامنة. أنتظرك عند المنارة.']:o.endingLines
 const loc=exit
 function direct(dt){
  t+=dt
  const above=(x,z)=>G.floor({x,z,y:0})
  const x=loc.x,z=loc.z,v=above(x,z)
  const shot=t<4.7?0:t<9.2?1:2
  if(call<=shot){clip(['receiver','fabric','radioYes1'][shot],.52);call=shot+1}
  helper.talking=shot===0?.83:0
  walk(helper,Math.min(.05,dt))
  if(first){
   den.visible=t<5
   den.position.set(-1.6,0,z+10-t*5.5);den.rotation.y=0
  }
  if(shot===0){
   p.set(x+4.5-.49*t,v+2.05-.156*t,z+.31*t-.64)
   c.lookAt(x+1.21,v+1.29,z-5)
  }else if(shot===1){
   p.set(x+2.6,v+1.76,z-3.35-.094*(t-4.7))
   c.lookAt(x+2,v+1.45,z-5)
  }else{
   const u=ease(t,9.2,15)
   p.set(x+4+3*u,v+2.28+6*u,z+4+4*u);c.lookAt(x,v+1.55,z-15)
  }
  G.world.load()
  $('dawnLine').textContent=cues[shot]
  if(t>15.1)skip()
 }
 function skip(){
  if(!active)return
  active=false;G.removeActor(helper);group.removeFromParent()
  if(den)den.visible=false
  $('dawnFilm').hidden=true
  p.copy(saved);c.quaternion.copy(view)
  G.world.load()
  finish('won')
 }
 G.film={get active(){return active},direct,skip,camp:film.camp,ending:true}
 direct(0)
}
function dawnSeasonIntro(G){
 const start=G.map.startPoint,mark=G.map.entryFacing||G.map.stages[0],p=c.position
 let active=true,t=0,played=false
 const lines=[G.map.location+' · '+G.map.title,G.map.setting,G.map.dialogue,G.map.stages[0].title]
 function direct(dt){
  t+=dt
  const f=Math.min(1,t/11),x=start.x+Math.sin(f*2.1)*.72,z=start.z-8.5*f
  const floor=G.floor({x,z,y:0})
  p.set(x,floor+1.8+Math.cos(f*1.7)*.5,z)
  c.lookAt(mark.x,G.floor({x:mark.x,z:mark.z,y:0})+1.6,mark.z)
  G.world.load()
  $('dawnLine').textContent=lines[Math.min(lines.length-1,Math.floor(t/3.5))]
  if(!played&&t>7){played=true;clip('receiver',.43)}
  if(t>14.1)skip()
 }
 function skip(fresh=true){
  if(!active)return
  active=false;$('dawnFilm').hidden=true
  G.travel(start.x,start.z)
  yaw=Math.atan2(start.x-mark.x,start.z-mark.z);pitch=-.025;c.rotation.set(pitch,yaw,0,'YXZ')
  if(fresh){Object.assign(kit,{rifle:true,ak:120,pistol:48,grenades:3});sidearm=swapTo=false;stored=P19.capacity;rounds=AK.capacity}
  G.beginWalk(fresh)
 }
 return {get active(){return active},direct,skip,camp(){}}
}

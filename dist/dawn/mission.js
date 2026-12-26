function dawnMission(G){
 const R=G.route,p=c.position,W=G.world
 const dist=q=>Math.hypot(p.x-q.x,p.z-q.z)
 const storeKey=G.trial?'echo.forest.1.':EchoCampaign.chapterKey(G.index,G.seasonMode,G.previewMode),clampTime=()=>performance.now()/1000
 let lastSave=-60,action=null,helper=null,previous=0,watch=0,inputAt=-100,memory=null,saveError=false
 let near=null,lead=null,lookTime=0,exitTimer=0,threat=null
 const boxes=['a','b']
 const archive=(G.trial||G.seasonMode)?EchoArchive.make({
  getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)
 },storeKey,d=>R.valid(d)&&(!G.trial||d.chapter==null)&&(!G.seasonMode||d.preview===G.previewMode)):null
 let replacing=false
 if(archive){
  G.archive=archive
  G.exportForest=()=>{
   const data=latest()
   if(!data)return false
   try{
    const blob=new Blob([EchoArchive.encodeTransfer(data,d=>R.valid(d)&&(!G.trial||d.chapter==null)&&(!G.seasonMode||d.preview===G.previewMode))],{type:'application/json'})
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url;a.download=G.seasonMode?'echo-chapter-'+G.index+'.save.json':'echo-forest.save.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),800)
    return true
   }catch{return false}
  }
  G.inspectForestImport=text=>EchoArchive.decodeTransfer(text,d=>R.valid(d)&&(!G.trial||d.chapter==null)&&(!G.seasonMode||d.preview===G.previewMode))
  G.importForest=data=>{
   if(run||!EchoArchive.wellFormed(data,d=>R.valid(d)&&(!G.trial||d.chapter==null)&&(!G.seasonMode||d.preview===G.previewMode)))return false
   try{const copy=JSON.parse(JSON.stringify(data));archive.put(copy,false);memory=copy;replacing=false;G.noStorage=false;return true}catch{return false}
  }
  const suspend=()=>{
   if(!G.started||!run||G.film?.active||G.inCombat()||hp<=0||action)return
   if(clock-lastSave>.1)G.save()
  }
  window.addEventListener('pagehide',suspend)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 }
 function latest(){
  if(archive){
   if(replacing)return memory
   const rec=archive.read()
   G.recovered=rec.recovered
   if(memory&&memory.seq>=(rec.data?.seq||0))return memory
   return rec.data
  }
  const list=[memory]
  for(let key of boxes){
   try{list.push(JSON.parse(localStorage.getItem(storeKey+key)))}catch{}
  }
  return list.filter(d=>R.valid(d)).sort((a,b)=>b.seq-a.seq)[0]
 }
 G.read=latest
 G.save=(paused=false)=>{
  if(!G.started||G.film?.active||hp<=0||(!run&&!(paused&&mode==='pause')))return false
  rememberKit()
  const d=G.data
  Object.assign(d,{x:p.x,z:p.z,yaw,hp,feet:G.feet,loadout:savedKit,seq:(d.seq||0)+1})
  if(G.trial||G.seasonMode)d.pitch=pitch
  if(helper&&d.follower)d.friend=[helper.position.x,helper.position.z]
  memory=JSON.parse(JSON.stringify(d));lastSave=clock
  try{
   if(archive){
    d.seq=archive.put(memory,replacing)
    replacing=false;saveError=false;G.noStorage=false
   }else{
    const key=storeKey+boxes[d.seq%2]
    localStorage.setItem(key,JSON.stringify(memory))
    if(JSON.parse(localStorage.getItem(key)).seq!==d.seq)throw Error('write')
   }
   G.savedUntil=clock+2.5
   return true
  }catch{
   if(!saveError)G.message('تعذّر الحفظ على الجهاز. تبقى النقطة بهالجلسة فقط.',6)
   saveError=true;G.noStorage=true;return false
  }
 }
 G.resetSlots=()=>{
  memory=null
  if(archive){replacing=true;return}
  for(let key of boxes)try{localStorage.removeItem(storeKey+key)}catch{}
 }
 G.travel=(x,z,y=0)=>{
  p.set(x,y,z);W.load();G.feet=G.floor(p);p.y=G.feet+1.62
  s.updateMatrixWorld(true)
 }
 G.placeFriend=()=>{
  if(helper){G.removeActor(helper);helper=null}
  if(!G.data.follower)return
  const [x,z]=G.data.friend||[p.x+1,p.z+.6]
  const identity=R.byId[G.data.follower]
  helper=G.actor(x,z,'civil',(R.all.indexOf(identity)+1)%3)
  Object.assign(helper,{gesture:true,trail:[],fear:0,alarm:new V(),dangerAt:-40,tryCover:0,refuge:null})
 }
 G.restore=d=>{
  if(G.seasonMode&&R.migrate)d=R.migrate(d)
  G.data=d;savedKit=d.loadout;setup(0,true)
  woods=city=true;wave=2
  action=near=null;G.battleHint='';lookTime=0;G.resetPatrol();G.traces.reset();G.props.reset()
  G.refreshClimate(d.activeTime);G.travel(d.x,d.z,d.feet||0);hp=d.hp;yaw=d.yaw;pitch=(G.trial||G.seasonMode)?(d.pitch??-.02):-.02
  // Old saves may land in a newly furnished room or inside an old door
  // swing. Recover locally on the same storey before trying a safe start.
  if(!W.clear(p.x,p.z,G.feet)){
   const x=p.x,z=p.z,y=G.feet
   let ok=false
   for(let n=1;n<=640;n++){
    const a=n*2.3999632,r=.37*Math.sqrt(n)
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a),h=G.floor({x:u,z:v,y})
    if(Math.abs(y-h)>.62||!W.clear(u,v,h))continue
    G.travel(u,v,h);ok=true;break
   }
   if(!ok){const q=G.trial?{x:-64,z:686}:R.fresh();G.travel(q.x,q.z)}
  }
  G.placeFriend()
 }
 G.locomotion=(dt,f,l)=>{
  const body=G.state.body
  const walk=keys.ShiftLeft||keys.ShiftRight
  const exert=pace>.71&&!crouched&&!zoom&&!walk
  const slope=clamp((G.floor({x:p.x-Math.sin(yaw)*f,z:p.z-Math.cos(yaw)*f,y:G.feet})-G.feet),-.27,.42)
  body.stamina=clamp(body.stamina+dt*(exert?-.021*(1+.46*slope):.105),0,1)
  const wading=(G.trial||G.seasonMode&&G.map.biome==='forest')&&EchoCreek.contains(p.x,p.z)&&G.weather.settled<.68
  const goal=(walk?.57:1)*(wading?.84:1)*(1-.126*Math.pow(1-body.stamina,3))*(1-.49*slope)*(1-.096*G.weather.settled)
  G.stride=(G.stride??goal)+(goal-(G.stride??goal))*(1-Math.exp(-dt*10))
  return G.stride
 }
 G.translate=(dx,dz)=>{
  const x=p.x,z=p.z
  function test(x,z){
   return W.clear(x,z,G.feet)&&bots.every(a=>keepingSpace(x,z,a.position,p.x,p.z))
  }
  if(test(x+dx,z))p.x+=dx
  if(test(p.x,z+dz))p.z+=dz
  G.feet=G.floor({x:p.x,z:p.z,y:G.feet})
  G.data.walked+=Math.hypot(p.x-x,p.z-z)
  W.load()
 }
 G.targets=()=>{
  if(G.trial)return []
  const d=G.data
  if(d.battle)return [R.byId[d.battle.id]]
  if(d.follower&&R.byId[d.follower].key!=='support')return [R.next(d,R.byId[d.follower].key)]
  return R.active(d)
 }
 G.target=()=>{
  const goals=G.targets()
  return G.seasonMode?(goals.find(q=>q.id===G.data.selected)||goals[0]):goals.find(q=>q.key===G.data.selected)||goals.sort((a,b)=>dist(a)-dist(b))[0]
 }
 function medical(){
  const d=G.data
  if(hp>=99||!d.meds){G.message(!d.meds?'ما عندك ضمادات':'الصحة كاملة',1.7);return}
  d.meds--;hp=Math.min(100,hp+55);clip('fabric',.61)
  G.message('استخدمت ضمادة',1.55)
 }
 G.medical=medical
 function supplies(q){
  const d=G.data
  if(q.kind==='heal'||q.kind==='supply'||q.kind==='escort'){
   d.meds=Math.min(6,d.meds+2);hp=100
  }
  if(q.kind==='clear'||q.kind==='hold'||q.kind==='escort'){
   const amount=G.seasonMode?({easy:1.5,normal:1,hard:.7}[d.difficulty]||1):1
   kit.pistol+=Math.min(Math.round(24*amount),600-totalAmmo())
   if(kit.rifle)kit.ak+=Math.min(Math.round(60*amount),600-totalAmmo())
   kit.grenades=Math.min(12,kit.grenades+1)
   if(q.kind==='hold')d.meds=Math.min(6,d.meds+1)
  }
 }
 G.complete=q=>{
  const d=G.data
  if(!q||d.done[q.id]||d.extras?.[q.id]||!R.active(d).includes(q))return
  if(q.kind==='hold')d.battle=null
  if(q.key==='support'){
   d.support++
   // A later round is a new group of arrivals, with its own guards.
   const next=R.calls[d.support%R.calls.length]
   for(let i=0;i<next.unit;i++)delete d.defeated[next.id+'-'+i]
  }else if(q.optional){d.extras??={};d.extras[q.id]=true}else if(q.repeat){
   d.eventActive=null;d.stageEvents[q.stage]++;const future=R.active(d)[0];if(future?.repeat)for(let j=0;j<future.unit;j++)delete d.defeated[future.id+'-'+j]
   for(const k of Object.keys(d.defeated))if(k.startsWith('wave-'+q.id+'-'))delete d.defeated[k]
  }else d.done[q.id]=true
  action=null
  if(q.kind==='rescue'){
   d.follower=q.id;d.friend=[q.x+1,q.z];G.placeFriend()
  }
  if(q.kind==='escort'){d.follower=d.friend=null;G.placeFriend()}
  if(q.kind==='cross'&&!d.route)d.route=G.feet<0?'ممر الصيانة':'سطح الجسر'
  G.award(q,d)
  supplies(q)
  d.selected=G.seasonMode?R.active(d)[0]?.id||q.id:q.key
  G.message(q.story,7);clip('receiver',.33)
  // Each report follows a completed in-game event. Never use a
  // location-specific legacy line at a different chapter's location.
  if(G.seasonMode){
   const report=q.id==='s1-0'&&G.map.biome==='harbor'?'port':
    ['rescue','escort','supply','puzzle','read'].includes(q.kind)?'radioYes':
    ['clear','hold'].includes(q.kind)?'steady':null
   if(report&&clock>=(G.nextMissionRadio??-1)){radio(report,3,8);G.nextMissionRadio=clock+14}
  }else{
   if(q.id==='alarm'||q.id==='road')radio('bridge',6,3)
   if(q.id==='platform')radio('evac',4,4)
  }
  if(q.id==='gateB'){G.openGate();if(d.activeTime<R.minimum)G.message('فتحت الطريق. القافلة بعدَها بالطريق. ساعد العائلات خلال تقدّمها.',7)}
  if(q.id==='road')G.alarm()
  G.save()
  if(q===R.all.at(-1)){if(G.season.finish(d))G.conclude();return}
 }
 function shortcut(q){
  const d=G.data
  if(d.follower||d.battle){G.message('أكمل المرافقة أو الدفاع قبل دخول الممر',3);return}
  if(!d.opened[q.id]){
   if(!q.far){G.message('القفل من الجهة المقابلة',3);return}
   d.opened[q.id]=true
   if(Object.keys(d.opened).length===3)G.unlock('passages')
   clip('cCatch',.58);G.message('انفتح '+q.name+' بالاتجاهين. '+({shaft:'وصلت الفرقة للغرب. راح تصد موجة عنك.',drain:'سلك المسعفون الممر. قلّت قوة الحاجز.',lift:'أخذنا عربة الخشب. راح يتأخر الاحتياط.'}[q.id]),5);G.save()
   return
  }
  const to=W.cuts.find(a=>a.id===q.id&&a.far!==q.far)
  G.travel(to.x,to.z+1.8);yaw=Math.PI;G.save()
  G.message('عبرت '+q.name,2)
 }
 function prompt(q){
  if(q.prop)return q.text
  if(q.cache)return 'تزوّد بالذخيرة والضماد'
  if(q.far!==undefined)return G.data.opened[q.id]?'اعبر '+q.name:q.far?'افتح '+q.name:'مغلق من الجهة الثانية'
  if(q.kind==='hold')return 'بدء الدفاع'
  if(q.kind==='look')return 'قرّب نحو الجسر'
  if(q.kind==='clear'||q.kind==='rescue')return G.guardsLeft(q)?'باقي '+G.guardsLeft(q)+' من الحرس':q.kind==='rescue'?'حرّر الأسير':'ثبّت الموقع'
  if(q.kind==='escort'&&helper&&dist(helper.position)>7)return 'انتظر المرافق'
  return q.title
 }
 G.perform=()=>{
  if(G.busy())return true
  if(!near)return false
  const q=near
  if(q.prop){G.props.toggle(q.prop);return true}
  if(q.cache){
   const d=G.data
   if(d.used[q.id])return true
   kit.pistol+=Math.min(36,600-totalAmmo())
   if(kit.rifle)kit.ak+=Math.min(60,600-totalAmmo())
   d.meds=Math.min(6,d.meds+1);d.used[q.id]=true
   clip('stock',.57);G.message('أخذت مؤن الدورية',2);G.save()
   return true
  }
  if(q.far!==undefined){shortcut(q);return true}
  if(action)return true
  if(!G.targets().includes(q)||dist(q)>4)return false
  if((q.kind==='clear'||q.kind==='rescue')&&G.guardsLeft(q)){
   G.message('اتبع الإشارة الحمراء إلى الحارس المتبقّي',2.5);return true
  }
  if(q.kind==='look'){focusGun(true);return true}
  if(q.kind==='escort'&&helper&&dist(helper.position)>7){G.message('انتظر المرافق عند نقطة الأمان',2.4);return true}
  if(q.kind==='hold'){G.defend(q);return true}
  if(['repair','signal','cut','puzzle'].includes(q.kind)){G.puzzle(q);return true}
  action={q,time:0,duration:q.kind==='heal'?3.2:q.kind==='read'?1.4:.85}
  clip('fabric',.61)
  return true
 }
 // Keep a short trail of clear footfalls. A companion rounds the same
 // corners as the player rather than trying to cut across a house.
 function follow(dt){
  if(!helper)return
  const a=helper,u=a.position,d=dist(u),trail=a.trail
  const gap=(v,w)=>Math.hypot(v.x-w.x,v.z-w.z)
  if(!trail.length||gap(trail.at(-1),p)>.93){
   trail.push({x:p.x,z:p.z})
   if(trail.length>42)trail.shift()
  }
  while(trail.length>1&&gap(trail[0],u)<1.25)trail.shift()
  // Discard earlier knots in a path that the player doubled back over.
  for(let i=trail.length-1;i>0;i--)if(gap(trail[i],u)<1.1){trail.splice(0,i);break}
  const shooter=bots.find(b=>b.visibleTarget&&clock-b.report.at<1.21&&gap(u,b.position)<43)
  if(shooter){
   a.dangerAt=clock
   a.alarm.copy(shooter.position);a.alarm.y+=1.35
  }
  const bang=shells.find(f=>f.active&&gap(u,f.shell.position)<6)
  if(bang){a.dangerAt=clock;a.alarm.copy(bang.shell.position)}
  const unsafe=clock-a.dangerAt<2.65
  if(!unsafe||d>7.8){a.refuge=null;a.tryCover=0}
  if(unsafe&&clock>a.tryCover&&d<7.6){
   a.tryCover=clock+1.1
   a.refuge=DawnTactics.selectCover({from:u,contact:a.alarm,side:-1,retreat:true},
    W.covers,(x,z)=>Math.hypot(x-p.x,z-p.z)<6.25&&W.clear(x,z,u.y,.38),
    m=>bots.some(b=>b.cover===m))
  }
  const cover=a.refuge
  const behind=cover&&gap(u,cover)<.48
  const move=cover&&!behind?cover:d>2.2&&!behind?(trail.length>=3?trail[0]:p):null
  a.moveGoal=move?[move.x,move.z,cover?3.74:Math.min(5.36,1.23+.69*d)]:null
  a.takeKnee=unsafe&&!move
  a.fear+=((unsafe?1:0)-a.fear)*(1-Math.exp(-dt*(unsafe?8:2.4)))
  a.face=move?null:unsafe?a.alarm:p
  a.vector=patrolVelocity(a)
  trackTarget(a,dt);walk(a,dt);a.position.y=G.floor(u)
  // Recover only behind the player's shoulder, never in the view frustum.
  if(d>42&&clock>exitTimer){
   exitTimer=clock+1
   const ahead=-(u.x-p.x)*Math.sin(yaw)-(u.z-p.z)*Math.cos(yaw)
   if(ahead>0)return
   for(let i=0;i<20;i++){
    const x=p.x+Math.sin(yaw+i*.07-.7)*9,z=p.z+Math.cos(yaw+i*.07-.7)*9
    if(W.clear(x,z,G.feet)&&bots.every(b=>Math.hypot(b.position.x-x,b.position.z-z)>1.1)){
     u.set(x,G.feet,z);a.hop=null;a.trail=[];break
    }
   }
  }
 }
 function tasks(dt){
  const d=G.data
  if(!d.done.cross&&d.done.counter&&Math.abs(p.z)<26)d.route=G.feet<0?'ممر الصيانة':'سطح الجسر'
  const goals=G.targets(),q=goals.find(q=>dist(q)<(q.kind==='cross'?13:3.45))
  if(q&&(q.kind==='walk'||q.kind==='cross'&&p.z<=-44)){G.complete(q);return}
  if(q?.kind==='look'&&G.feet>7.6){
   const v=c.getWorldDirection(new V()),target=new V(0,1,0).sub(p).normalize()
   if(zoom&&v.dot(target)>.949){lookTime+=dt;if(lookTime>2){focusGun(false);G.complete(q);lookTime=0;return}}
   else lookTime=0
  }
  if(action){
   if(action.q!==q){action=null;G.message('ابقَ قريباً لإكمال المهمة',1.3)}
   else if((action.time+=dt)>=action.duration){G.complete(q);return}
  }
  near=d.battle||G.trial?null:W.cuts.find(k=>dist(k)<3.4)||(!['walk','cross'].includes(q?.kind)?q:null)
  if(!near&&!offer)near=G.props.near()
  if(!near&&!offer&&!d.battle){
   const camp=W.camps.find(o=>!d.used[o.q.id]&&Math.hypot(p.x-o.x-3,p.z-o.z+2)<2.68)
   if(camp)near={cache:true,id:camp.q.id}
  }
  if(!near&&!offer)$('use').hidden=true
  if(near){
   $('use').hidden=false;$('actionText').textContent=action?'جارٍ العمل  '+Math.round(100*action.time/action.duration)+'٪':prompt(near)
  }
  let target=G.target()
  lead=target
  if(target?.kind==='look'&&!G.atLookout()&&(p.z<76||Math.abs(p.x-29)>2.5))lead={x:29,z:98}
  if(target?.kind==='cross'){
   if(p.z>41&&Math.abs(p.x)>7)lead={x:0,z:62}
   else if(p.z<61)lead={x:G.feet<0?4:-1.5,z:-62}
  }
  if(target?.kind==='look'&&G.atLookout()&&G.feet>7.6)lead={x:0,z:0}
  const guard=bots.filter(a=>a.station?.q===target&&!a.reinf).sort((a,b)=>dist(a.position)-dist(b.position))[0]
  threat=null
  if(guard&&['clear','rescue'].includes(target?.kind)&&dist(target)<26)threat=guard
  if(d.battle)threat=bots.filter(a=>a.reinf).sort((a,b)=>dist(a.position)-dist(b.position))[0]
  if(threat)lead=threat.position
  if(G.atLookout()&&target?.kind!=='look')lead={x:29,z:99}
  if(G.trial)G.compass({kind:'trial'},p,false,0,0)
  else if(lead)G.compass(target,lead,!!threat,helper?dist(helper.position):0,lookTime)
 }
 G.timerStart=()=>{watch=previous=clampTime();inputAt=watch}
 G.input=()=>{watch=clampTime();inputAt=watch;G.motionRig.cancel()}
 function timing(){
  const now=clampTime(),elapsed=now-previous;previous=now
  if(pace>.05||clock-firedAt<.5||G.inCombat()||action||lookTime>0)watch=now
  if(now-watch>3||elapsed>2||elapsed<0||document.hidden)return
  if(G.seasonMode&&pace<=.05&&clock-firedAt>=.45&&now-inputAt>=2.2&&!action)return
  const early=G.data.activeTime<R.minimum
  G.data.activeTime+=elapsed
  if(early&&G.data.activeTime>=R.minimum&&G.data.done.gateB){
   G.message('وصلت القافلة إلى أطراف البلدة. أمّن طريق خروجها.',6)
   G.save()
  }
  if(G.seasonMode){
   R.creditCombat(G.data,elapsed,{engaged:G.inCombat(),active:pace>.05||clock-firedAt<.45||now-inputAt<2.2,hidden:document.hidden,busy:G.busy()})
  }else if(G.inCombat())G.data.combat+=elapsed
 }
 G.step=dt=>{
  G.touchInput.step();timing();G.props.update(dt)
  G.patrolTick(dt)
  if(!run)return
  follow(dt);tasks(dt)
  G.motionRig.step(dt,!!action)
  if(clock-lastSave>40&&!G.inCombat()&&!action&&!G.data.battle&&run)G.save()
 }
}

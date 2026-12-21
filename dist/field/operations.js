// Sandbox interactions. E and the contextual touch button always resolve
// the same nearby object. All distances are in world metres.
function fieldOperations(G){
 const A=ColdAtlas,R=HavenRules,F=FieldSim,B=HavenBrief,p=c.position
 const L=(a,b)=>G.text(a,b),gap=(u,v=p)=>Math.hypot(u.x-v.x,u.z-v.z)
 const site=()=>A.byId[G.state.field.region]
 const doors=[],probe=new V()
 let scan=0,quietUntil=0,nextNews=0,saveAt=0,desk=null,sign=null
 if(G.native){
  // Native levels keep their existing doors, ammunition and action target.
  G.supply=supply;G.field={useGear,weather,bike,idle}
  return
 }
 function canUse(o,range=2.65,y=1.13){
  return o&&gap(o)<range&&Math.abs(p.y-G.floor(o)-1.37)<1.3&&G.line(p,probe.set(o.x,G.floor(o)+y,o.z),true,.74)
 }
 function outfit(){
  const q=site(),candidate={x:q.x+(q.kind==='deck'?2.9:-q.side*3.1),z:q.z+2.2}
  desk=G.slip(candidate,4,.62)||G.slip(q,5,.55)
  if(!sign){
   sign=new T.Group()
   // Field desk, folded map, first aid tin and battery receiver.
   box(0,.44,0,1.18,.78,.59,0x574432,sign)
   for(const j of [-1,1]){
    box(.45*j,.44,0,.067,.82,.64,0x272e2b,sign)
    box(0,.64,.301*j,1.16,.052,.023,0x211d17,sign)
   }
   box(-.19,.848,0,.62,.014,.49,0xd6c08e,sign).rotation.y=.083
   box(.35,1.05,-.04,.39,.414,.29,0x3b4a3d,sign)
   for(let n=0;n<6;n++)box(.35,1+n*.035,.111,.303,.018,.017,0x19241e,sign)
   box(.485,1.52,-.09,.015,.75,.015,0x212526,sign)
   box(.265,.933,.116,.068,.039,.02,0xffb457,sign)
   box(-.55,1.79,-.22,.045,2.32,.046,0x493c34,sign)
   box(-.28,2.71,-.22,.53,.39,.027,0xe3d8bc,sign)
   for(let k of [1,-1])box(-.28,2.71,-.22,k===1?.08:.265,k===1?.27:.08,.036,0xa43124,sign)
   s.add(sign)
  }
  sign.visible=!!desk&&!G.training.on
  if(desk)sign.position.set(desk.x,G.floor(desk),desk.z)
 }
 function bike(){
  const a=yaw+.75
  const spot=G.slip({x:p.x-2.2*Math.sin(a),z:p.z-2.2*Math.cos(a)},3.6,.65)
  if(!spot||G.room(spot.x,spot.z))return false
  return G.horizon.park(spot,yaw)
 }
 function supply(scale=1,medical=true){
  const st=G.state,amount=R.supplies(st)*scale*(.72+.12*st.services[st.lane])
  const available=Math.max(0,carryLimit-totalAmmo())
  const side=Math.min(available,Math.ceil(amount*18))
  kit.pistol+=side
  if(kit.rifle)kit.ak+=Math.min(available-side,Math.ceil(amount*69))
  kit.grenades=Math.min(12,kit.grenades+Math.round(amount))
  if(medical){
   for(const id of Object.keys(st.gear))st.gear[id]=Math.min(6,st.gear[id]+1)
   G.cast.medicate(14)
  }
  pickupNoise('ammo')
  G.notice(L('وصلت الذخيرة والمؤن','Supplies replenished'),2.2,'good')
 }
 function useGear(id){
  const st=G.state,b=st.body
  if(!st.gear[id])return false
  if(id==='med'){
   if(hp>=99&&b.injury<.04){G.notice(L('لا تحتاج ضماداً الآن','No dressing needed'));return false}
   G.cast.medicate(45)
  }else if(id==='water'){b.thirst=0;b.stamina=clamp(b.stamina+.44,0,1)}
  else if(id==='ration'){b.hunger=0;b.stamina=1;b.cold*=.76}
  else if(id==='cloth'){b.dirt=0;b.wet*=.14;b.cold*=.44}
  else return false
  st.gear[id]--;clip('ep_rustle',.57);G.input()
  G.notice(L('استخدمت من الإمدادات','Used field supplies'),1.8)
  return true
 }
 function interaction(){
  if(!run||G.busy())return null
  if(G.training.on)return G.training.offer()
  if(G.horizon.riding)return G.horizon.offer()
  const a=G.cast.closestDown()
  if(a)return {type:'revive',a,text:L('أسعف ','Help ')+G.crewName(a)}
  const ev=G.state.direct.event
  if(ev&&!ev.working&&canUse(ev,4)&&!['spot','flank','counter','relief'].includes(ev.id)){
   return {type:'incident',text:G.local(B.incidents.find(b=>b.id===ev.id).title)}
  }
  for(const o of solid)if(o.doorId&&!o.dead&&canUse(o.position,2.32)){
   const facing=(o.position.x-p.x)*Math.sin(yaw)+(o.position.z-p.z)*Math.cos(yaw)
   if(facing<.27)return {type:'door',o,text:L('افتح الباب','Open door')}
  }
  if(canUse(desk,2.8))return {type:'desk',text:L('افتح مركز الإمداد','Open supply post')}
  if(offer&&!kit.rifle)return {type:'rifle',text:L('التقط بندقية الغراب','Pick up rifle')}
  const ride=G.horizon.offer()
  if(ride)return ride
  for(const item of A.crates)if(!G.state.crates[item.id]&&canUse(item,2.65,.62))
    return {type:'crate',item,text:L('اجمع المؤن','Collect supplies')}
  return null
 }
 function perform(){
  const v=interaction()
  if(!v||!kitFree()&&v.type!=='mount')return true
  G.input();held=queued=false
  if(v.type==='mount')G.horizon.use(v)
  if(v.type==='revive')G.cast.revive(v.a,'alex')
  if(v.type==='incident')G.director.useEvent()
  if(v.type==='drill')G.training.use()
  if(v.type==='desk'){G.state.field.focus='zone';G.show('desk')}
  if(v.type==='rifle')pickupWeapon(offer.owner)
  if(v.type==='crate'){
   G.state.crates[v.item.id]=1;G.land.invalidate();supply(v.item.medical?1:1.3,!!v.item.medical)
  }
  if(v.type==='door'){
   const o=v.o
   G.state.broken[o.key]='open';o.dead=true
   doors.push({o,x:o.position.x,z:o.position.z,t:clock,side:A.byId[o.doorId].side})
   solid.splice(solid.indexOf(o),1);located('ep_chain',o.position,.29,1.27)
   G.noise(o.position,9)
  }
  return true
 }
 function residents(list){
  if(G.training.on)return
  const q=site(),st=G.state,f=st.field
  if(gap(q)>48)return
  if(q.id==='home'){
   list.push({key:'camp/supper',type:'raven',id:'home',x:-1.83,z:1.48,n:0},
    {key:'camp/letter',type:'raven',id:'home',x:-3.73,z:-1.36,n:1})
   if(!G.low)list.push({key:'camp/radio',type:'raven',id:'home',x:2.48,z:.18,n:2})
  }else if(st.fronts[st.lane]!==3&&q.kind!=='deck'){
   const n=st.services[st.lane]>1&&!G.low?2:1
   for(let j=0;j<n;j++)list.push({key:'passer'+j,type:st.lane===1||st.lane===5?'sailor':'civil',id:q.id,x:q.x+j*2-1,z:q.z+5,n:j})
  }
 }
 function idle(a){
  const t=clock+a.member*3.13
  a.moveGoal=null;a.unarmed=true;a.takeKnee=G.engaged()
  a.face=new V(a.member===2?2.48:-2.8,1.14,a.member===2?-1.25:a.position.z)
  a.acting='rest';a.gesture=true
  if(!a.trinket){
   const hand=a.hands[1]
   if(a.member===0){
    a.trinket=cyl(0,.03,.04,.094,.111,.094,0xab9c83,hand)
    cyl(0,.088,.04,.084,.003,.084,0x452d1c,hand)
   }else if(a.member===1){
    a.trinket=box(0,.01,.074,.147,.009,.226,0xdccb9f,hand)
    box(.027,.01,.06,.009,.147,.009,0x654a25,a.hands[0])
   }else a.trinket=box(0,0,0,.067,.178,.066,0x292d27,hand)
  }
  a.warmth=.65+.33*Math.sin(t)
 }
 function outcome(m,won){
  const st=G.state,f=st.field
  if(m.id==='family'||m.id==='treat')F.civilian(st,m.uid,won?'safe':'left')
  if(won){f.standing+=2;f.relief++;G.capture.record('rescue',m.id)}
  saveAt=clock+.32
 }
 function patrolAllowed(h){
  const st=G.state
  if(st.field.peace||h.lane!==st.lane)return false
  // Protect the arrival point from spawning static patrols underneath it.
  return gap(h,site())>24
 }
 function canAttack(){
  const st=G.state
  return !st.field.peace&&st.played>=quietUntil
 }
 function control(current,actual,contact){
  if(G.state.field.peace)return current
  if(actual>=2&&hp<38)return 3
  if(actual||contact&&G.engaged()){if(current===4)G.state.field.held=0;return 2}
  return current
 }
 function setControl(n){
  const st=G.state
  if(n&&st.fronts[st.lane]!==n){
   st.fronts[st.lane]=n;G.frontChanged(st.lane,n)
   if(n===4){quietUntil=st.played+21;saveAt=clock+.33}
  }
 }
 function outcomeReport(){
  const st=G.state,q=site(),n=st.fronts[st.lane]
  const id=st.field.round++
  R.add(st,'tour/'+id,q.id,'وصول قوة جديدة إلى '+q.name,'Reinforcements at '+q.english)
  if(n===4||n===1)st.field.held=0
  setControl(2);G.director.deploy(st,true);G.horizon.send(id%2?'coach':'relief',q)
  G.speech.later('task5',null,6)
 }
 function weather(key,value){
  if(!Object.hasOwn(key==='phase'?F.phases:F.climates,value))return
  G.state.field[key]=value;G.weather=F.weather(G.state)
  G.capture.record('weather',G.weather.code)
 }
 function peace(on){
  const st=G.state
  if(st.mode!=='field')return
  st.field.peace=on
  if(on){
   G.recordGuards()
   clearTroops();G.guardReset();G.horizon.release('armour')
   for(const b of bits)if(b.shot)s.remove(b)
   bits=bits.filter(b=>b.parent)
   setControl(1)
  }else{
   st.field.held=0;setControl(2);G.protectedUntil=clock+3
   G.director.deploy(st,true)
  }
 }
 function transport(kind){
  const q=site()
  if(kind==='bike')return bike()
  if(kind==='armour'&&G.state.field.peace)return false
  if(G.horizon.things.has(kind))G.horizon.release(kind)
  G.horizon.send(kind,q)
  return true
 }
 function reset(){
  scan=saveAt=0;doors.length=0
  const st=G.state
  quietUntil=st.played+6;nextNews=st.played+17
  outfit()
  if(G.training.on)return
  if(!st.vehicles.bike&&!G.room(p.x,p.z))bike()
  if(!st.field.peace&&Object.keys(st.waves).length===0&&st.field.zoneTime===0){
   G.director.deploy(st,true)
  }
  if(st.field.zoneTime===0){
   const arrival={1:'relief',4:'train',5:'boat',6:'second',7:'coach'}[st.lane]
   if(arrival)G.horizon.send(arrival,site())
  }
 }
 function tick(dt){
  const st=G.state,f=st.field,q=site()
  for(let i=doors.length-1;i>=0;i--){
   const {o,x,z,t,side}=doors[i],arc=ease(clock-t,0,.68)*1.496
   o.rotation.y=side*arc;o.position.x=x+side*.799*Math.sin(arc);o.position.z=z-.8*(1-Math.cos(arc))
   o.updateMatrixWorld(true)
   if(clock-t>.68||!o.parent)doors.splice(i,1)
  }
  if(clock>=scan){
   scan=clock+.44
   for(const v of A.places)if(v.name&&gap(v)<43)st.seen[v.id]=true
   const closest=A.places.filter(o=>o.name).reduce((a,b)=>gap(a)<gap(b)?a:b)
   if(closest!==q&&gap(closest)<24&&gap(q)>33){
    if(st.lane!==closest.lane){
     st.lane=closest.lane;f.visits[st.lane]++
     if(!st.fronts[st.lane]){st.fronts[st.lane]=2;st.services[st.lane]=1}
    }
    f.region=closest.id;f.held=0;outfit();G.cast.refreshPeople()
   }
  }
  if(st.field.peace&&st.direct.event)G.director.resolve(false)
  const v=F.local(st,dt,{near:gap(q)<18,clear:!G.inBattle&&!G.enemiesNear(q.x,q.z,18).length,active:G.activity,
    outnumbered:G.strength>=3&&hp<38})
  setControl(v)
  if(st.played>=f.transportAt){
   let kind=['ambulance','flyover','coach','relief'][Math.floor(R.roll(st)*4)]
   if(!f.peace&&f.round%3===0&&!G.bridge(p)&&!G.shelter(p))kind='armour'
   if(!f.peace||kind!=='flyover')G.horizon.send(kind,q)
   f.transportAt=st.played+39+R.roll(st)*47
  }
  if(st.played>=f.nextTour&&!f.peace&&G.activity){
   f.nextTour=st.played+(st.mode==='endless'?54:107)+R.roll(st)*17
   if(st.mode==='endless')outcomeReport()
  }
  if(st.played>nextNews){
   nextNews=st.played+55
   if(!G.inBattle&&st.roster.miller.joined)G.speech.later(st.body.cold>.66?'m17':st.roster.reed.morale<.43?'m13':'m4',null,3)
  }
  if(saveAt&&clock>=saveAt){saveAt=0;G.save('objective')}
 }
 function locate(){
  if(G.training.on)return G.training.locate()
  const st=G.state,ev=st.direct.event,m=G.cast.wounded()[0]
  let point=site(),label=G.text(point.name,point.english),progress=0
  if(m){point=m.position;label=L('أسعف ','Revive ')+G.crewName(m)}
  else if(st.field.focus==='desk'&&desk){
   point=desk;label=L('مركز الإمداد','Supply post')
  }else if(ev){
   const task=B.incidents.find(e=>e.id===ev.id)
   point=ev;label=G.local(task.aim);progress=ev.used/ev.need
  }else if(st.field.peace){
   point=desk||point;label=L('تفقّد مركز الإمداد','Visit the supply post')
  }else if(st.fronts[st.lane]===4||st.fronts[st.lane]===1){
   label=L('ثبّت السيطرة على القطاع','Hold the sector')
  }else{
   progress=st.field.held/12
   label=gap(point)>18?L('تقدّم نحو ','Reach ')+label:G.inBattle?L('احمِ المنطقة مع الفرقة','Defend the area with Raven'):L('أمّن محيط الراية','Secure the flag perimeter')
  }
  return {point,ahead:point,distance:gap(point),label,progress}
 }
 G.supply=supply;G.perform=perform
 G.field={site,control,canAttack,patrolAllowed,tick,reset,weather,peace,transport,interaction,locate,useGear,outcome,residents,idle,
  get desk(){return desk}}
}

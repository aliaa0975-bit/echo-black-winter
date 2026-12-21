// Checkpoints for the three existing ECHO maps. The episodes and the older
// valley test have different coordinates and never share a save slot here.
const EchoRange=((R,F)=>{
 'use strict'
 const sites=[
  ['pines','غابة الصنوبر','Pine forest',0,188.7,'campaign'],
  ['station','أطلال المحطّة','Station ruins',0,143.97,'campaign'],
  ['watch','غرفة الحراسة','Guardroom',0,105.7,'district'],
  ['street','شارع المحطّة','Station street',2.19,97.3,'district'],
  ['square','ساحة البريد','Postal square',2.2,68.7,'district'],
  ['yard','ساحة المرفأ 07','Port 07',0,3,'start'],
  ['depot','المخزن','Warehouse',0,-39,'start'],
  ['quay','الاتصالات والرصيف','Radio & quay',0,-57,'start']
 ].map(([id,name,english,x,z,entry],lane)=>({id,name,english,x,z,lane,entry}))
 const byId=Object.fromEntries(sites.map(q=>[q.id,q]))
 const lane=(map,g,d,h)=>map==='campaign'?Number(g>=2):map==='district'?2+Math.min(d,2):5+Math.min(h,2)
 const sector=()=>lane(woods?'campaign':city?'district':'start',groveStep,cityStep,stage)
 const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
 const int=(v,min,max)=>Number.isInteger(v)&&num(v,min,max)
 const row=(a,min,max,test)=>Array.isArray(a)&&int(a.length,min,max)&&a.every(test)
 const point=a=>a&&num(a.x,-17,17)&&num(a.z,-95,201)
 const vector=a=>row(a,3,3,v=>num(v,-260,260))
 const poseOK=v=>row(v,7,7,x=>num(x,-255,255))&&num(Math.hypot(...v.slice(3)),.97,1.03)
 const bodyKeys=['injury','dirt','heat','fear','hunger','thirst','stamina','wet','cold']
 const types=['armour','relief','coach','ambulance','boat','truck']
 function visit(st,i){
  const q=sites[i],f=st.field
  st.lane=i;f.region=q.id;f.visits[i]++;f.zoneTime=0;f.focus='zone';f.held=0
  st.seen[q.id]=true
  if(!st.fronts[i])st.fronts[i]=f.peace?1:2
  st.services[i]=Math.max(st.services[i],1)
  for(const [id] of R.squad){
   const a=st.people[id]
   if(st.roster[id].joined&&!a.visits.includes(i))a.visits.push(i)
  }
  R.add(st,'range/'+q.id+'/'+f.visits[i],q.id,'وصول · '+q.name,'Arrived · '+q.english)
 }
 function fresh(name,o,index=0,seed=39){
  if(name==='drill')index=0
  const st=F.fresh(name,[o.combat,o.puzzle,o.realism],0,seed)
  st.rangeVersion=1;st.seen={};st.ledger={};st.journal=[];st.serial=0
  st.fronts.fill(0);st.services.fill(0);st.field.visits.fill(0)
  st.field.peace=name==='drill'||name==='field'&&!!o.quiet
  st.field.climate=o.climate;st.field.phase=o.phase
  st.field.squad=false
  for(const [id] of R.squad){st.roster[id].joined=false;st.people[id].visits=[]}
  st.services[index]=2;visit(st,index)
  const q=sites[index]
  st.start={x:q.x,y:1.62,z:q.z,pitch:-.03,yaw:0,crouched:false}
  return st
 }
 function valid(st){
  try{
   if(st?.rangeVersion!==1||!F.valid(st,sites)||!st.inventory)return false
   const m=st.mission,i=st.inventory,k=i.kit,q=sites[st.lane],p=st.start
   if(!m||m.map!==q.entry||st.lane!==lane(m.map,m.groveStep,m.cityStep,m.stage))return false
   if(!int(m.groveStep,0,3)||!int(m.cityStep,0,3)||!int(m.stage,0,3)||!int(m.wave,1,2)||
      !int(m.groveSave,0,1)||![0,2].includes(m.citySave)||!num(m.gateOpen,0,1)||!num(m.hold,0,1.55))return false
   if(!num(p.x,-7.75,7.75)||!num(p.y,.5,2.5)||!num(p.pitch,-1.4,1.4)||Math.abs(p.yaw)>1e7)return false
   if(!(m.map==='campaign'?num(p.z,108.49,190.61):m.map==='district'?num(p.z,20.99,109.41):num(p.z,-85.76,6.01)))return false
   if(![m.ambushed,m.lastStand,p.crouched,k.canP,k.canAK,k.rifle,i.sidearm,st.field.peace,st.field.squad].every(x=>typeof x==='boolean'))return false
   if(!row(i.lockers,14,14,v=>int(v,0,12))||k.grenades>12||i.rounds>(i.sidearm?12:60)||i.stored>(i.sidearm?60:12)||
      k.ak+k.pistol+i.stored+i.rounds>600||!k.rifle&&(!i.sidearm||i.stored))return false
   if(!row(m.enemies,0,20,a=>point(a)&&int(a.hp,1,500)&&num(a.wait,0,9)&&num(a.turn,-1e5,1e5)&&
     [false,'tower','trail','balcony'].includes(a.perch)&&int(a.voice,0,2)&&int(a.watch,-1,2)&&num(a.react,0,8)&&typeof a.elite==='boolean'))return false
   if(!row(m.props,0,26,a=>point(a)&&typeof a.boom==='boolean'&&int(a.hp,1,4)))return false
   if(!row(m.panes,0,1024,a=>int(a,0,5))||!row(m.posts,0,50,a=>int(a,0,1))||!row(m.walls,21,21,v=>int(v,0,5)))return false
   if(!row(m.trim,0,3000,a=>row(a,2,2,n=>int(n,0,65535))&&a[1]<=2))return false
   if(!row(m.decals,0,96,v=>poseOK(v.pose)&&int(v.id,-1,4096)&&int(v.trim,-1,65535)&&num(v.radius,.01,.8)&&['earth','wood','metal','stone','brick'].includes(v.kind)))return false
   if(!row(m.burns,0,7,b=>vector(b.pos)&&vector(b.size)&&num(b.angle,-30,30)))return false
   if(!row(m.fallen,0,18,a=>poseOK(a.body)&&poseOK(a.rifle)&&typeof a.elite==='boolean'&&row(a.bones,0,168,poseOK)&&
     [null,'ak'].includes(a.weapon)&&int(a.ak,0,92)&&int(a.pistol,0,36)&&int(a.frag,0,2)))return false
   if(!row(m.pending,0,20,a=>vector(a.pos)&&num(a.delay,0,8)))return false
   for(const [id] of R.squad){
    const a=st.roster[id]
    if(typeof a.joined!=='boolean'||a.joined!==st.field.squad||a.at&&!point(a.at)||a.halted&&!point(a.halted))return false
    if(!row(st.people[id].visits,0,8,n=>int(n,0,7)))return false
   }
   if(!bodyKeys.every(k=>num(st.body[k],0,1))||!['water','med','cloth','ration'].every(k=>int(st.gear[k],0,12)))return false
   if(!st.choices||!st.evidence||!int(st.field.round,1,1e8)||!num(st.field.zoneTime,0,1e10)||!num(st.played,0,1e10))return false
   if(st.vehicles.riding&&!st.vehicles.bike)return false
   if(st.vehicles.bike&&(!point(st.vehicles.bike)||!num(st.vehicles.bike.angle,-1e7,1e7)))return false
   for(const [id,a] of Object.entries(st.vehicles.active||{})){
    if(!types.includes(id)||id!==a.type||!point(a)||!num(a.y,-5,8)||!num(a.at,0,st.played)||
      !num(a.duration,0,400)||!num(a.yaw,-8,8)||!num(a.health,0,64)||!num(a.travel,0,180))return false
   }
   if(st.direct.event&&(!point(st.direct.event)||!num(st.direct.event.used,0,360)||![1,8].includes(st.direct.event.need)||typeof st.direct.event.uid!=='string'))return false
   if(!row(st.dispatch,0,70,v=>v&&int(v.i,0,2)&&int(v.target,0,4)&&typeof v.clip==='string'))return false
   if(!row(st.journal,0,420,v=>v&&typeof v.ar==='string'&&typeof v.en==='string'))return false
   if(!row(st.recording,0,66,v=>v&&typeof v.type==='string'&&typeof v.site==='string'))return false
   if(!row(st.news,0,18,v=>v&&typeof v.ar==='string'&&typeof v.en==='string'))return false
   if(Object.values(st.field.civilians).some(v=>!int(v.lane,0,7)))return false
   return true
  }catch{return false}
 }
 function slot(db,mode='field',type='auto'){
  return R.storage(db,'echo.range.v1.'+mode+'.'+type,a=>a.mode===mode&&valid(a),'ECHO.RANGE.1')
 }
 const pose=o=>[...o.position.toArray(),...o.quaternion.toArray()].map(x=>Math.round(x*1e5)/1e5)
 function setPose(o,v){o.position.fromArray(v);o.quaternion.fromArray(v,3).normalize()}
 function enemy(a){
  const touchdown=a.jump&&!a.jump.grounded?a.jump:null
  return {x:touchdown?.x??a.position.x,z:touchdown?.z??a.position.z,turn:a.rotation.y,elite:!!a.elite,hp:Math.ceil(a.hp),
   perch:!touchdown&&a.high?a.perch||'balcony':false,watch:a.watch??-1,voice:a.voice,alert:!!a.alert,seen:!!a.seen,
   flank:a.flank<0?-1:1,wait:clamp(a.wait||0,0,9),react:clamp((a.reactAt||0)-clock,0,8),rushing:!!a.rushing}
 }
 function remains(a){
  const pending=!!a.drop,loot=a.loot,scale=rangeSystems.level.supply
  return {body:pose(a),rifle:pose(a.rifle),elite:!!a.elite,bones:a.landed&&!pending?[a.root,...a.skin.skeleton.bones].map(pose):[],
   weapon:pending?'ak':loot?.weapon||null,ak:loot?.ak??(pending?Math.round((a.elite?48:30)*scale):0),frag:loot?.frag??(pending&&a.elite?1:0),
   pistol:loot?.pistol??(pending?Math.round((a.elite?12:6)*scale):0)}
 }
 function surfaces(){return [...fragile,...watchGlass,...sections,...shutters,shutterGate]}
 function snapshot(st){
  const track=surfaces()
  const m=st.mission={
   map:woods?'campaign':city?'district':'start',stage,groveStep,groveSave,gateOpen,cityStep,citySave,hold,wave,ambushed,lastStand,
   enemies:bots.map(enemy),props:dynamic.map(a=>({x:a.position.x,z:a.position.z,hp:a.hp,boom:a.boom})),
   panes:fragile.map(a=>a.visible?Math.max(0,a.health):0),posts:watchGlass.map(a=>a.visible?1:0),
   walls:sections.map(a=>a.visible?Math.max(0,a.integrity):0),
   trim:breakableTrim.flatMap((a,i)=>a.damage?[[i,a.damage]]:[]),
   decals:marks.filter(a=>a.visible).map(a=>({pose:pose(a),radius:a.scale.x,kind:a.echoKind||(a.material===metalScar?'metal':'stone'),
     id:track.indexOf(a.surface),trim:breakableTrim.indexOf(a.trim)})),
   burns:burns.filter(a=>a.visible).map(a=>({pos:a.position.toArray(),size:a.scale.toArray(),angle:a.rotation.z})),
   fallen:fallen.slice(-18).map(remains),pending:pendingBlasts.map(a=>({pos:a.pos.toArray(),delay:clamp(a.at-clock,0,8)}))
  }
  st.hp=hp
  st.start={x:c.position.x,y:c.position.y,z:c.position.z,yaw,pitch,crouched}
  rememberKit()
  st.inventory=R.copy(savedKit)
  return m
 }
 function unseat(a){
  const i=solid.indexOf(a)
  if(i>=0)solid.splice(i,1)
 }
 function restoreEnemy(mem){
  townSpawn(mem.x,mem.z,mem.perch,mem.elite)
  const a=bots.at(-1)
  a.position.x=a.home=a.dest=mem.x;a.position.z=a.rallyZ=mem.z
  if(mem.watch>=0)a.watch=mem.watch
  a.alert=!!mem.alert;a.seen=!!mem.seen;a.rushing=!!mem.rushing
  a.wait=mem.wait;a.reactAt=clock+mem.react;a.hp=mem.hp;a.flank=mem.flank<0?-1:1
  a.voice=mem.voice;a.rotation.y=mem.turn
  a.cover=a.high?null:findCover(a)
 }
 function restoreRemains(mem){
  spawn(mem.body[0],mem.body[2],false,mem.elite)
  const a=bots.pop()
  setPose(a,mem.body)
  a.hp=0;a.down=clock-20;a.landed=true
  a.flash.visible=a.halo.visible=a.shadow.visible=false
  for(const p of a.footShade)p.visible=false
  const joints=[a.root,...a.skin.skeleton.bones]
  if(mem.bones.length===joints.length){
   joints.forEach((o,i)=>setPose(o,mem.bones[i]))
  }else{
   // A checkpoint can be crossed mid-fall. Settle the body and rifle on
   // the floor instead of restoring an incomplete animation in the air.
   a.position.y=0;a.root.rotation.x=-Math.PI*.5
   a.root.position.y=.19
  }
  a.add(a.rifle);setPose(a.rifle,mem.rifle)
  if(!mem.bones.length){
   a.rifle.rotation.set(0,0,Math.PI*.5)
   a.rifle.position.set(.59,.09,.21);restWeapon(a.rifle)
  }
  a.updateMatrixWorld(true)
  armDrop(a)
  Object.assign(a.loot,{weapon:mem.weapon,ak:mem.ak,pistol:mem.pistol,frag:mem.frag})
  syncLoot(a);fallen.push(a)
 }
 function restore(st){
  const m=st.mission
  clearTroops()
  stage=checkpoint=m.stage;groveStep=m.groveStep;groveSave=m.groveSave;gateOpen=m.gateOpen
  cityStep=m.cityStep;citySave=m.citySave;hold=m.hold;wave=m.wave
  ambushed=m.ambushed;lastStand=m.lastStand
  for(let i=0;i<shutters.length;i++)shutter(i,!city&&stage>i,true)
  if(woods){
   shutterGate.position.y=1.41+3.04*ease(gateOpen,0,1)
   if(gateOpen>.71)unseat(shutterGate)
  }
  const damage=(list,values)=>list.forEach((a,i)=>{
   if(values[i]===undefined)return
   a.health=values[i];a.visible=a.health>0
   if(!a.visible){
    unseat(a)
    if(a.fragile==='glass')paneDebris.push(a.position.clone())
   }
  })
  if(city)damage(fragile,m.panes)
  if(woods)damage(watchGlass,m.posts)
  sections.forEach((a,i)=>{
   a.integrity=m.walls[i]
   if(a.integrity<=0){a.visible=false;unseat(a)}
  })
  for(const [i,v] of m.trim)if(breakableTrim[i])setTrimDamage(breakableTrim[i],v)
  const track=surfaces()
  cursor=0
  for(const v of m.decals){
   let a=marks[cursor]
   if(!a){a=new T.Object3D();marks.push(a)}
   a.surface=track[v.id];a.trim=breakableTrim[v.trim];a.echoKind=v.kind
   a.material=rangeSystems.scar(v.kind);a.visible=true;setPose(a,v.pose)
   a.scale.set(v.radius,v.radius,1);cursor=(cursor+1)%rangeSystems.markLimit
  }
  for(const b of m.burns){
   const patch=burns[burnIndex++%burns.length]
   patch.visible=true;patch.position.fromArray(b.pos);patch.scale.fromArray(b.size);patch.rotation.z=b.angle
  }
  for(const b of m.pending)pendingBlasts.push({at:clock+b.delay,pos:new V().fromArray(b.pos)})
  for(const o of m.props){prop(o.x,o.z,o.boom);dynamic.at(-1).hp=o.hp}
  for(const a of m.enemies)restoreEnemy(a)
  for(const a of m.fallen)restoreRemains(a)
  const p=st.start
  c.position.set(p.x,p.y,p.z);yaw=p.yaw;pitch=p.pitch;crouched=p.crouched;stance=Number(crouched)
  hp=st.hp;savedKit=R.copy(st.inventory)
  issueKit(true)
  // Preserve an empty kit. A manual save cannot be used to create ammo.
  if(!savedKit.rounds&&!savedKit.stored&&!kit.pistol&&!kit.ak){
   sidearm=swapTo=savedKit.sidearm;rounds=0
  }
  c.rotation.set(pitch,yaw,0,'YXZ')
  $('crouch').textContent=crouched?'انهض':'انحنِ'
  s.updateMatrixWorld(true)
 }
 return {sites,byId,types,fresh,visit,sector,lane,valid,slot,snapshot,restore}
})(typeof HavenRules==='undefined'?require('../episode/rules.js'):HavenRules,
 typeof FieldSim==='undefined'?require('./simulation.js'):FieldSim)
if(typeof module!=='undefined'&&module.exports)module.exports=EchoRange

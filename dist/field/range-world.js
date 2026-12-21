// Native ECHO coordinates. Port Haven geometry and the episode director
// never load here. Additional drills and actions use the same scene & clock.
function rangeWorld(G){
 const L=G.text,U=G.local,R=HavenRules,F=FieldSim,C=EchoRange,p=c.position
 const beam=new T.Raycaster(),dir=new V(),dst=new V()
 const site=()=>C.sites[G.state.lane],dist=(a,b=p)=>Math.hypot(a.x-b.x,a.z-b.z)
 const bounds=()=>woods?[108.5,190.6]:city?[21,109.4]:[-85.75,6]
 const cameraClear=(x,z,r=.36)=>!solid.some(o=>inWay(o,x,z,r))&&!dynamic.some(o=>inWay(o,x,z,r))
 G.floor=()=>0
 G.bridge=()=>false
 G.onSoil=q=>woods&&q.z>142
 G.room=(x,z)=>inside(z,x)
 G.shelter=q=>winter.inCover(q)||inside(q.z,q.x)
 G.line=(a,b,light=false,tolerance=.09)=>{
  const len=dir.subVectors(b,a).length()
  if(len<=tolerance)return true
  beam.set(a,dir.divideScalar(len));beam.far=len-tolerance;beam.near=.025
  for(const list of [solid,dynamic]){
   for(const h of beam.intersectObjects(list,false)){
    if(light&&h.object.fragile==='glass')continue
    return false
   }
  }
  return true
 }
 G.within=(x,z,from=null,r=.37,checkBots=false)=>{
  if(Math.abs(x)>(woods?7.55:7.7))return false
  const [lo,hi]=bounds()
  return z>=lo&&z<=hi&&cameraClear(x,z,r)&&(!checkBots||bots.every(a=>a.high||Math.hypot(a.position.x-x,a.position.z-z)>.91))
 }
 G.slip=(q,reach=4,rad=.38)=>{
  if(!q)return null
  const [lo,hi]=bounds(),cx=clamp(q.x,-7.1,7.1),cz=clamp(q.z,lo+.45,hi-.45)
  for(let i=0;i<=reach+.001;i+=.44){
   const n=1+Math.ceil(i*8.15)
   for(let j=0;j<n;j++){
    let t=j*6.28318/n,x=cx+Math.sin(t)*i,z=cz+Math.cos(t)*i
    if(G.within(x,z,null,rad,true))return {x,z}
   }
  }
  return null
 }
 G.stepClear=(a,x,z)=>{
  if(!G.within(x,z,a,.344,true)||!keepingSpace(x,z,p,a.position.x,a.position.z))return false
  for(const group of [G.cast.alive,G.cast.guests])for(const b of group.values()){
   if(b===a)continue
   const d=Math.hypot(b.position.x-x,b.position.z-z)
   if(d<.77&&d<dist(a.position,b.position))return false
  }
  return true
 }
 // A short forward sweep selects a free shoulder of the native obstacles.
 // Keeping a turn for several ticks avoids alternating between two sides.
 G.path=(a,x,z)=>{
  const o=a.position,dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz)
  if(d<.25)return [x,z]
  if(a.detour&&a.repath>clock&&dist(a.detour,o)>.31)return [a.detour.x,a.detour.z]
  let best=Infinity,target=null
  const base=Math.atan2(dx,dz)
  for(let k of [0,.58,-.58,1.03,-1.03,1.51,-1.51,1.97,-1.97]){
   const angle=base+k,ux=Math.sin(angle),uz=Math.cos(angle)
   let step=Math.min(d,1.94),px=o.x+ux*step,pz=o.z+uz*step
   if(!G.stepClear(a,o.x+ux*.29,o.z+uz*.29))continue
   if(!G.within(o.x+ux*step*.56,o.z+uz*step*.56)||!G.within(px,pz))continue
   const cost=Math.hypot(x-px,z-pz)+Math.abs(k)*.09+(k*a.divert<0?.46:0)
   if(cost<best){best=cost;target={x:px,z:pz,side:Math.sign(k)}}
   if(!k)break
  }
  a.detour=target;a.repath=clock+.28
  if(!target)return [x,z]
  a.divert=target.side
  return [target.x,target.z]
 }
 G.afterGuard=(a,dt)=>{
  if(a.ally?.down||a.civil){
   a.rifle.visible=false
   a.unarmed=true
  }else{a.unarmed=false;a.rifle.visible=true}
  if(!a.alert&&!a.moveGoal&&!a.ally?.down)a.head.rotation.y+=.156*Math.sin(clock*.94+a.home)
  if(a.civil){
   a.chest.rotation.x+=.18
   for(const [i,h] of a.hands.entries())h.position.set(i?.22:-.22,.02+.05*Math.sin(clock*2+i),.2)
  }
 }
 G.readyGuard=a=>{
  if(G.restoring)return
  a.hp=Math.round(a.hp*G.level.health)
  a.wait*=G.level.delay
  a.freshGuard=true
 }
 G.squad=join=>{
  if(!G.active||G.training.on)return false
  if(G.cast.wounded().length){G.ui.alert(L('أسعف المصاب قبل مغادرة الفرقة','Help the wounded before dismissing the squad'));return false}
  const st=G.state
  st.field.squad=join;st.order=2;st.post=null
  for(const [id] of R.squad){
   const a=st.roster[id]
   a.joined=join;a.at=a.halted=null
   const visited=st.people[id].visits
   if(join&&!visited.includes(st.lane))visited.push(st.lane)
  }
  G.cast.restore();updateFlag()
  if(join)G.speech.later('m1',null,3,.32)
  return true
 }
 G.hit=n=>{
  if(G.training.on||G.state.field.peace||clock<G.protectedUntil)return 0
  const value=Math.max(1,Math.round(n*G.level.damage))
  G.bodyHit(value);G.lastEnemyShot=clock
  return value
 }
 G.killed=a=>{
  const st=G.state
  st.eliminated++;G.capture.record('contact')
  if(a.lastContact)G.lastBattle=clock
 }
 G.engaged=()=>G.inBattle
 G.enemiesNear=(x,z,r)=>bots.filter(a=>a.hp>0&&!a.surrendered&&Math.hypot(a.position.x-x,a.position.z-z)<r)
 G.input=()=>{if(run&&!G.busy())G.userActiveUntil=clock+3.1}
 G.foot=(indoor,side,effort)=>{
  if(!indoor&&effort>.15)G.ambient.footprint(p,yaw,side)
 }
 G.radioBusy=()=>{
  if(!G.active||!coldBank)return false
  if(G.speech.queue.length){
   const card=voiceCard
   G.traffic()
   if(card!==voiceCard)return true
  }
  return false
 }
 let nextScan=0,nextCheck=0,lastAim=0,lastPitch=0
 let post=null
 G.land={hearths:[],lamps:[],visibility(){}}
 function locate(){
  if(G.training.on)return G.training.locate()
  const st=G.state,ev=st.direct.event,ally=G.cast.wounded()[0]
  let point=site(),label=L(point.name,point.english),progress=0
  if(ally){point=ally.position;label=L('أسعف ','Revive ')+G.crewName(ally)}
  else if(st.field.focus==='desk'&&post){point=post;label=L('الإمدادات','Supply post')}
  else if(ev){
   point=ev;label=U(HavenBrief.incidents.find(b=>b.id===ev.id).aim)
   progress=ev.used/Math.max(.1,ev.need)
  }else if(bots.length){
   point=bots.reduce((a,b)=>dist(a.position)<dist(b.position)?a:b).position
  }else if(marker.visible)point=marker.position
  return {point,ahead:point,label,distance:dist(point),progress}
 }
 function recruit(preferred=true,centre=null){
  const [lo,hi]=bounds(),cap=G.low?5:8
  if(bots.length>=cap)return false
  let spot=null
  for(let i=0;i<22&&!spot;i++){
   const sign=i%4>2?1:-1
   const q=centre||{x:(rand()-.5)*11,z:clamp(p.z+sign*(10+rand()*10),lo+1,hi-1)}
   const h=G.slip(q,3.38,.398)
   if(!h||dist(h)<6||bots.some(b=>dist(b.position,h)<1.59))continue
   // Never put a reinforcement behind a locked mission shutter.
   if(!city&&stage<3&&h.z<shutters[stage].position.z+1)continue
   if(woods&&h.z<111.15||city&&!woods&&h.z>99.12)continue
   if(!city&&stage>0&&h.z>shutters[stage-1].position.z-1)continue
   spot=h
  }
  if(!spot)return false
  const elite=!preferred&&rand()<.24
  if(woods)beginWatch(spot.x,spot.z,bots.length%3,false,elite)
  else townSpawn(spot.x,spot.z,false,elite)
  const a=bots.at(-1)
  a.freshGuard=false;a.unit={backup:true,lane:G.state.lane}
  if(woods)alertSquad(a,false)
  return true
 }
 function balance(){
  const group=bots.filter(a=>a.freshGuard)
  for(let a of group)a.freshGuard=false
  if(!group.length)return
  const diff=Math.round(group.length*G.level.count)-group.length
  if(diff>0)for(let i=0;i<diff;i++)recruit(true)
  if(diff<0){
   const remove=group.filter(a=>!a.high&&!a.elite&&!a.rushing).slice(diff)
   for(const a of remove){
    if(bots.length<=1)break
    G.cast.remove(a);bots.splice(bots.indexOf(a),1)
   }
  }
 }
 function deploy(st,notify=false){
  if(G.training.on||st.field.peace)return false
  const n=Math.max(1,Math.round((G.endless?3:2)*G.level.count))
  let sent=0
  for(let j=0;j<n;j++)sent+=Number(recruit(false))
  if(sent){
   st.field.round++;st.field.sorties++
   st.direct.waveAt=st.played+24+R.roll(st)*20
   if(notify)G.notice(L('تحرّكت دورية','Patrol inbound')+'  ·  '+sent)
  }else if(notify)G.notice(L('لا يوجد مدخل مفتوح لدورية أخرى','No free approach for another patrol'))
  return !!sent
 }
 function incident(st,notify=false){
  if(G.training.on||st.field.peace)return
  if(st.direct.event){G.notice(locate().label);return}
  const idx=HavenWar.select(st)
  const [low,high]=bounds()
  let spot=null
  const start=Math.atan2(-Math.sin(yaw),-Math.cos(yaw))
  for(let j=0;j<16&&!spot;j++){
   const angle=start+j*.78,d=j<8?6.1:3.8
   const x=p.x+Math.sin(angle)*d,z=clamp(p.z+Math.cos(angle)*d,low+.33,high-.33)
   if(dist({x,z})<2||!G.within(x,z,null,.48,true))continue
   if(G.line(p,dst.set(x,1.2,z),false,.03))spot={x,z}
  }
  if(!spot)spot=G.slip({x:p.x-1,z:p.z-1},2,.43)
  if(!spot)return G.notice(L('تقدّم إلى مكان مفتوح','Move into a clear space'))
  const ev=st.direct.event={id:idx.id,uid:'local/'+(++st.direct.serial),...spot,
   expires:st.played+79,need:['relief','flank','counter'].includes(idx.id)?8:1,used:0}
  if(ev.id==='light')st.noPower=true
  if(ev.id==='wire')st.signalDown=true
  if(ev.id==='flank'||ev.id==='counter')recruit(true)
  st.direct.eventAt=st.played+105+R.roll(st)*29
  G.horizon.marker(ev);G.cast.refreshPeople()
  R.add(st,ev.uid+'/open',site().id,...idx.title)
  G.speech.later(idx.cue,null,4)
  if(notify)G.notice(U(idx.aim),3.4)
 }
 function resolve(ok){
  const st=G.state,ev=st.direct.event
  if(!ev)return
  const task=HavenBrief.incidents.find(q=>q.id===ev.id)
  st.direct[ok?'completed':'missed']++
  st.direct.event=null;st.noPower=st.signalDown=false
  if(['family','treat'].includes(ev.id))F.civilian(st,ev.uid,ok?'safe':'left')
  if(ok){
   st.support++;st.field.standing+=2;st.field.relief++
   st.gear.med=Math.min(6,st.gear.med+1)
   for(const a of Object.values(st.roster))if(a.joined)a.morale=Math.min(1,a.morale+.06)
   G.capture.record('rescue',ev.id)
  }
  R.add(st,ev.uid,site().id,task.title[0]+(ok?' · تم':' · فات الوقت'),task.title[1]+(ok?' · done':' · expired'))
  G.horizon.marker(null);G.cast.refreshPeople()
  G.notice(ok?L('اكتمل الإسناد','Assistance complete'):L('انتهى وقت الإسناد','Support window closed'),2,ok?'good':'')
  if(ok)G.queueSave()
 }
 G.director={incident,deploy,resolve}
 function interaction(){
  if(G.training.on)return G.training.offer()
  if(G.horizon.riding)return G.horizon.offer()
  if(offer&&!kit.rifle)return null
  const down=G.cast.closestDown()
  if(down)return {type:'help',ally:down,text:L('أسعف ','Revive ')+G.crewName(down)}
  const ev=G.state.direct.event
  if(ev&&ev.need===1&&dist(ev)<3.1&&G.line(p,dst.set(ev.x,1,ev.z),true,.38)){
   return {type:'incident',text:U(HavenBrief.incidents.find(t=>t.id===ev.id).title)}
  }
  const ride=G.horizon.offer()
  if(ride)return ride
  if(post&&dist(post)<2.05&&G.line(p,dst.set(post.x,.94,post.z),true,.64))return {type:'desk',text:L('الإمدادات','Supply post')}
  return null
 }
 G.perform=()=>{
  if(!run||G.overlay)return true
  const v=interaction()
  if(!v)return false
  if(!kitFree()&&v.type!=='mount')return true
  if(v.type==='drill')G.training.use()
  else if(v.type==='help')G.cast.revive(v.ally,'alex')
  else if(v.type==='incident')resolve(true)
  else if(v.type==='mount')G.horizon.use()
  else if(v.type==='desk'){G.state.field.focus='zone';G.show('desk')}
  G.input()
  return true
 }
 function peace(on){
  const st=G.state
  st.field.peace=on;G.inBattle=false
  if(on){
   for(let a of bots){a.salvo=0;a.flash.visible=false}
   for(let b of bits)if(b.shot)s.remove(b)
   bits=bits.filter(b=>b.parent)
  }else G.protectedUntil=clock+1.3
 }
 function updateFlag(){
  G.flagSpot=(G.endless||G.state.field.squad)&&post?G.slip({x:post.x+1.2,z:post.z-1.45},1.86,.23):null
 }
 function nextSector(index,moving=false){
  const st=G.state
  if(moving){
   if(st.direct.event)resolve(false)
   // The old mission creates the next squad before reporting its objective.
   // An enemy you meet in the next sector does not revoke the one you cleared.
   if(index>st.lane)liberate(st.lane)
   C.visit(st,index)
  }
  const q=site()
  const place=lockers.filter(r=>r.zone===(woods?'wood':city?'town':'port')).sort((a,b)=>dist(a.pos,q)-dist(b.pos,q))[0]
  post=place?.pos
  updateFlag()
  const fires=woods?[]:burnSites.filter(a=>a.group?.position).map(a=>a.group.position)
  G.land.hearths=fires;G.land.lamps=[]
  if(moving){G.capture.record('flag',index);G.queueSave()}
  nextCheck=nextScan=0
 }
 function liberate(i){
  const st=G.state
  if(st.fronts[i]===4)return
  st.fronts[i]=4;st.field.cleared++
  if(!st.liberated.includes(i))st.liberated.push(i)
  st.services[i]=Math.min(3,st.services[i]+1)
  R.add(st,'secured/'+i,C.sites[i].id,'تأمين '+C.sites[i].name,C.sites[i].english+' secured')
 }
 // Keep recent and nearby pickups usable, even during extended patrol runs.
 // Settled bodies outside the player's reach are retired first.
 function trimFallen(){
  const limit=G.low?7:12
  while(fallen.length>limit){
   let worst=-1,candidate=-1
   for(let i=0;i<fallen.length;i++){
    const a=fallen[i]
    if(!a.landed||a.drop||offer?.owner===a)continue
    const d=dist(a.loot?.pos||a.position)
    if(d<3.1&&fallen.length<=limit+3)continue
    const score=(a.loot?.weapon?0:22)+Math.min(36,d)+Math.min(clock-a.down,90)*.78
    if(score>worst){worst=score;candidate=i}
   }
   if(candidate<0)break
   G.cast.remove(fallen.splice(candidate,1)[0])
  }
 }
 function update(dt){
  const st=G.state,f=st.field
  if(clock<nextScan-.6){nextScan=nextCheck=0}
  if(!G.training.on){
   balance()
   trimFallen()
  }
  if(Math.abs(lastAim-yaw)+Math.abs(lastPitch-pitch)>.022){G.input();lastAim=yaw;lastPitch=pitch}
  G.activity=clock<G.userActiveUntil
  if(clock>=nextScan){
   G.strength=bots.filter(a=>dist(a.position)<29&&(a.seen||a.alert||a.visibleTarget)).length
   const heard=clock-Math.max(G.lastSquadShot,G.lastEnemyShot)<2.7
   G.inBattle=!f.peace&&(heard||G.strength>0||clock-G.lastPlayerShot<1.8&&bots.some(a=>dist(a.position)<25))
   nextScan=clock+.22
  }
  if(G.training.on)return
  st.played+=dt
  if(G.inBattle&&G.activity){st.elapsed[st.lane]+=dt;G.time+=dt}
  const before=st.fronts[st.lane]
  const gained=F.local(st,dt,{clear:!bots.length&&!G.inBattle,near:true,active:G.activity,outnumbered:G.strength>=3&&hp<36})
  if(gained)st.fronts[st.lane]=gained
  else if(!f.peace&&G.inBattle&&before!==2)st.fronts[st.lane]=2
  if(before!==st.fronts[st.lane])G.capture.record('flag',st.fronts[st.lane])
  if(f.peace&&st.direct.event)st.direct.event.expires+=dt
  if(!f.peace){
   HavenWar.distant(st,(key,ar,en)=>{
    if(st.roster.daniel.joined&&!st.noPower)G.speech.later(key,null,3,1.3)
    if(!G.inBattle)G.ui.news(L(ar,en))
   })
   const ev=st.direct.event
   if(ev){
    if(st.played>ev.expires)resolve(false)
    else if(ev.need>1&&dist(ev)<9&&G.activity){
     ev.used+=dt
     if(ev.used>=ev.need)resolve(true)
    }
   }
   if(G.endless){
    if(!bots.length&&st.played>=st.direct.waveAt){deploy(st,true);st.direct.waveAt=st.played+18}
    if(!st.direct.event&&st.played>=st.direct.eventAt&&G.activity){incident(st,true);st.direct.eventAt=st.played+90}
   }
  }
  if(clock>=nextCheck){
   nextCheck=clock+.3
   if(st.played>=f.nextTour){
    f.nextTour=st.played+101
    if(G.endless)G.queueSave()
   }
  }
 }
 Object.assign(G.field,{site,interaction,locate,peace,balance,update,nextSector,liberate,
  residents(){},getPost:()=>post})
 rangeTransport(G)
}

// Place test vehicles along unobstructed sections of the original roads.
// The water strip lies beyond z=-87. No vehicle may spawn in the guardroom.
function rangeTransport(G){
 G.transportRoute=kind=>{
  const p=c.position
  if(kind==='boat'){
   if(city||stage<2)return null
   return {x:15,z:-94.1,y:-1.14,yaw:Math.PI/2,travel:30,duration:14}
  }
  if(!['armour','relief','coach','ambulance','truck'].includes(kind))return null
  const heavy=kind==='armour',radius=heavy?1.53:1.19
  const lo=woods?111:city?22:stage<3?shutters[stage].position.z+1:-85
  const hi=woods?190:city?99:stage?shutters[stage-1].position.z-1:6
  let best=null,score=-Infinity
  for(let x=-5.5;x<=5.501;x+=.55){
   let start=null
   for(let z=Math.max(lo,p.z-34);z<=Math.min(hi,p.z+34)+.6;z+=.5){
    if(z<=hi&&G.within(x,z,null,radius)&&!G.room(x,z)&&Math.hypot(x-p.x,z-p.z)>radius+1.1){
     start??=z
     const travel=z-start-7.6
     if(travel<1.7)continue
     const far=Math.abs(z-p.z)>Math.abs(start-p.z)?z-3.8:start+3.8
     const cost=Math.min(12,travel)-.76*Math.abs(x-p.x)-.37*Math.abs((start+z)*.5-p.z)
     if(cost>score){
      score=cost;best={x,z:far,y:0,yaw:far<(start+z)*.5?Math.PI:0,travel:heavy?Math.min(4,travel*.42):travel}
     }
    }else start=null
   }
  }
  return best
 }
 G.field.transport=id=>{
  if(id==='bike')return G.field.bike()
  if(id==='flyover'){
   if(front.flight)return false
   G.horizon.send(id,G.field.site());return true
  }
  if(G.horizon.things.has(id)){
   if(id==='armour'&&G.horizon.things.get(id).health<=0)G.horizon.release(id)
   else return false
  }
  if(id!=='boat'&&[...G.horizon.things.keys()].some(t=>t!=='boat'))return false
  return !!G.horizon.send(id,G.field.site())
 }
}

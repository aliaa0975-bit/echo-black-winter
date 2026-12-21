// Raven & the evacuation parties. Soldiers share the legacy skinned IK rig
// and the same path/raycast code as the patrols, with separate target lists.
function havenCast(G){
 const A=ColdAtlas,R=HavenRules,B=HavenBrief,p=c.position
 const alive=new Map(),guests=new Map(),cue=new V(),eye=new V(),other=new V()
 const from=(o,h=1.34)=>eye.set(o.x,o.y+h,o.z),to=(o,h=1.23)=>other.set(o.x,o.y+h,o.z)
 const dist=(x,y)=>Math.hypot(x.x-y.x,x.z-y.z)
 const l=(ar,en)=>G.text(ar,en)
 const apparel=new Map()
 let assistAt=-1,scanAt=-1,nextCry=-20,nearby=null,civTick=-1
 function make(id,point,role='raven',n=0){
  const floor=G.floor(point)
  spawn(point.x,point.z)
  let a=bots.pop()
  a.idTag=id;a.team=role;a.civil=role==='civil'||role==='sailor';a.unarmed=a.civil
  a.escortRole=role;a.member=n;a.face=p;a.alert=false;a.patrol=true;a.ready=0
  a.position.y=floor;a.rotation.y=Math.PI
  a.anchorWorld=a.position.clone();a.groundSlot=n%2?1:-1
  a.breathAt=clock+.63+rand();a.nextAction=0;a.reactAt=-1;a.wait=0
  a.warmth=0;a.tries=0;a.target=null;a.order=2;a.loc=new V()
  a.healAt=-1;a.nextStep=0;a.travelStart=clock
  a.moveGoal=null;a.gesture=false;a.vector=[0,0];a.stillSince=0;a.footprints=0
  const tone=a.civil?[0xb6a187,0x9095a7,0x8c6d5e][n%3]:[0xa1b493,0x8faba1,0xb0b096][n%3]
  if(!apparel.has(tone)){
   let m=uniforms[n%3].clone()
   m.color.setHex(tone);m.onBeforeCompile=uniforms[n%3].onBeforeCompile
   apparel.set(tone,m)
  }
  a.skin.material=apparel.get(tone)
  a.updateMatrixWorld(true)
  G.period?.soldier(a,role,n)
  return a
 }
 function remove(a){
  if(!a)return
  if(a.phrase)cutVoice(a)
  a.skin?.skeleton?.dispose()
  a.parent?.remove(a)
 }
 function clear(){
  for(let m of [guests,alive]){for(let a of m.values())remove(a);m.clear()}
  assistAt=scanAt=civTick=-1;nextCry=-20;nearby=null
 }
 G.extras=()=>[...alive.values(),...guests.values(),...(G.film?.actors||[])]
 // Never materialise the three returning soldiers on the captain's camera.
 // Keep clear of the doorway and use reachable points on the same floor.
 function flankSlot(i,preferred,ignore=null){
  const free=h=>h&&dist(h,p)>1.28&&Math.abs(G.floor(h)-G.floor(p))<.55&&
    ![...alive.values(),...guests.values()].some(a=>a!==ignore&&dist(h,a.position)<1.04)
  if(free(preferred))return preferred
  for(let ring=0;ring<4;ring++)for(let k=0;k<12;k++){
   const a=yaw+[-1.25,1.18,-.16][i]+k*2.399963,r=2.5+ring*.8
   const h={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r}
   if(free(h)&&G.within(h.x,h.z,null,.37,false,false)&&G.line(p,other.set(h.x,G.floor(h)+1.4,h.z)))return h
  }
  return G.slip({x:p.x+Math.sin(yaw)*3.2,z:p.z+Math.cos(yaw)*3.2},4)||preferred
 }
 function createMate(q,joined=true){
  let i=R.squad.findIndex(o=>o[1]===q.id)
  if(i<0)return
  const [id]=R.squad[i],member=G.state.roster[id]
  let o=member.at||(G.native?p:q.focus)
  if(joined&&dist(o,p)>45&&!member.down&&![1,4].includes(G.state.order))o=p
  let spot=G.slip(o,5,.38)||o
  if(G.field&&joined)spot=flankSlot(i,!member.at||dist(spot,p)<1.3?p:spot)
  let a=alive.get(id)
  if(!a){
   a=make(id,spot,'raven',i)
   a.ally=member;a.facingTime=0
   alive.set(id,a)
  }
  if(member.halted)a.halted={...member.halted}
  a.reunited=joined
  a.acting=joined?'':'waiting'
  a.hp=Math.max(1,member.hp)
  return a
 }
 function join(q){
  let a=createMate(q,true)
  if(!a)return
  let member=a.ally
  member.joined=true;member.at={x:a.position.x,z:a.position.z}
  member.relationship++
  R.meet(G.state,member.id,q.id,1)
  a.reunited=true;a.face=p;a.takeKnee=false;a.gesture=false
  if(member.id==='reed'){G.state.gear.med++;medicate(18);G.speech.later('b03',a,6)}
  if(member.id==='daniel')G.speech.later('b05',null,6)
  if(member.id==='miller')G.speech.later('m1',a,5)
  G.notice(l('التحق بالفرقة','Joined Raven')+'  ·  '+R.squad[a.member][G.prefs.lang==='en'?3:2])
 }
 function medicate(n){
  hp=Math.min(100,hp+n)
  G.state.body.injury=Math.max(0,G.state.body.injury-n*.0125)
 }
 function revive(a,by){
  if(!a)return false
  const o=a.ally
  if(!o?.down)return false
  o.hp=by==='reed'?72:54;o.down=0;o.help=0;o.rescues++;o.morale=clamp(o.morale+.21,0,1)
  a.hp=o.hp;a.acting='';a.takeKnee=false
  G.state.people[o.id].status='contact'
  R.add(G.state,'up/'+o.id+'/'+o.rescues,R.current(G.state)?.id||'home','إسعاف '+R.squad[a.member][2],R.squad[a.member][3]+' is back on his feet')
  G.speech.later(['m10','m9','m11'][a.member],a,7)
  clip('ep_rustle',.36)
  G.notice(l('استعاد الجندي وعيه','Back on his feet')+' · '+G.crewName(a))
  return true
 }
 function wounded(){
  return [...alive.values()].filter(a=>a.ally.down>0).sort((a,b)=>a.ally.down-b.ally.down)
 }
 function closestDown(){
  return wounded().find(a=>dist(a.position,p)<3.1&&G.line(p,to(a.position,.77),true,.65))
 }
 function exposeMate(a,n){
  if(!a||a.ally.down||!a.reunited||clock<G.protectedUntil||G.busy()||a.lastHurt>clock)return
  const o=a.ally
  a.lastHurt=clock+.47
  o.hp=Math.max(0,o.hp-n);o.morale=clamp(o.morale-.034,.06,1)
  a.hp=Math.max(1,o.hp);a.flinch=.89;a.under=clock+.71
  a.struckAt=clock;a.struckSide=a.flank;a.lowStrike=false;a.directHit=false
  a.zone=rand()<.63?'chest':'leg';a.salvo=0
  if(o.hp>0)return
  o.down=([62,51,41][G.state.axes[0]]);o.injuries++
  a.target=null;a.flash.visible=false
  a.takeKnee=true;a.gesture=true;a.acting='down'
  const st=G.state
  st.people[o.id].status='wounded'
  const who=a.member===1?alive.get('miller'):a.member===0?alive.get('daniel'):alive.get('miller')
  G.speech.say(['m7','m6','m8'][a.member],who&&!who.ally.down?who:null,9,true)
  R.add(st,'down/'+o.id+'/'+o.injuries,R.current(st)?.id||'home','إصابة '+R.squad[a.member][2],R.squad[a.member][3]+' wounded')
  G.notice(G.crewName(a)+' · '+l('بحاجة لإسعاف عاجل','needs urgent care'),4.1,'danger')
 }
 // Select an exposed partner for one whole hostile burst, keeping the
 // projectile sweep against cover. Hidden defenders are never targeted.
 function aimOf(a){
  if(a.salvo&&a.focused?.parent&&a.focused.ally?.hp>0)return to(a.focused.position,1.287).clone()
  a.focused=null
  const targetable=clock>G.protectedUntil&&rand()<(G.state.order===6?.5:.34)
  if(!targetable)return p
  let best=31
  for(let m of alive.values()){
   if(!m.reunited||m.ally.down||m.roleTask||dist(m.position,p)>12)continue
   const o=m.position,d=dist(o,a.position),view=dist(a.position,p)
   if(d>=best||d>view+4.2)continue
   const dx=o.x-a.position.x,dz=o.z-a.position.z
   if((dx*Math.sin(a.rotation.y)+dz*Math.cos(a.rotation.y))/d<.72)continue
   if(!G.line(from(a.position),to(o,1.29-.45*m.duck),false))continue
   a.focused=m;best=d
  }
  return a.focused?to(a.focused.position,1.287-.45*a.focused.duck).clone():p
 }
 function intercept(b,start,dir,length){
  for(let m of alive.values()){
   if(!m.reunited||m.ally.down||m.position.distanceToSquared(start)>17)continue
   let o=to(m.position,1.19-.43*m.duck)
   let t=clamp(cue.subVectors(o,start).dot(dir),0,length)
   if(cue.copy(start).addScaledVector(dir,t).distanceToSquared(o)>.447*.447)continue
   exposeMate(m,Math.max(2,Math.round((b.power||7)*.64)))
   located('impactBody',m.position,.26)
   return true
  }
  return false
 }
 function setOrder(i){
  const st=G.state
  if(i<0||i>7||!Number.isInteger(i))return
  const prev=st.order
  st.order=i;st.orderCount++
  let z=[-9.4,0,0,9.7,0,0,0,0][i]
  let spot=G.slip({x:p.x+Math.sin(yaw)*z,z:p.z+Math.cos(yaw)*z},4)||p
  st.post={x:spot.x,z:spot.z,yaw}
  let n=0
  for(let m of alive.values())if(m.reunited){
   m.halted={x:m.position.x,z:m.position.z};m.order=i;m.nextStep=0;m.healAt=-1
   if(!m.ally.down)n++
  }
  if(!n)G.notice(l('اعثر على أحد رفاقك أولاً','Find a member of Raven first'))
  else{
   G.speech.say('order'+(i+1),null,8,true)
   let speaker=[...alive.values()].find(m=>m.reunited&&!m.ally.down)
   let reply=i===7&&alive.get('reed')?.reunited?'m3':i===2?'m4':speaker.member===1?'m2':'m1'
   G.speech.later(reply,null,6,.86)
   G.notice(l('أمر الفرقة','Squad order')+' · '+G.local(R.orders[i]))
  }
  if(i===7&&!wounded().length&&hp>84){st.order=prev;G.notice(l('لا إصابات تستدعي الإسعاف','No casualties need treatment'))}
  G.input(1);G.training?.achieve('order')
 }
 function contact(a){
  if(G.native&&G.state.field.peace)return null
  let closest=null,value=a.ally?.id==='reed'?23:40
  for(let b of bots){
   if(b.hp<=0||b.surrendered)continue
   const d=dist(a.position,b.position),isThreat=b.alert||b.under>clock||b.unit?.backup||G.native&&!woods&&b.seen
   if(!isThreat||d>value||d>28*(G.weather?.sight||1)+8)continue
   if(!G.line(from(a.position,1.37-.39*a.duck),to(b.position,1.3-.41*b.duck),false))continue
   closest=b;value=d
  }
  return closest
 }

 function setDestination(a,o,velocity=3){
  if(!o||dist(a.position,o)<.94){a.moveGoal=null;return}
  const h=a.position
  if(a.nextStep<clock||!a.moveGoal){
   const rect=dist(h,o)>16?{x:h.x+(o.x-h.x)*14/dist(h,o),z:h.z+(o.z-h.z)*14/dist(h,o)}:o
   let spot=G.slip(rect,3.7,.346)||o
   a.moveGoal=[spot.x,spot.z,velocity]
   a.nextStep=clock+.43+.09*a.member
  }
 }
 function position(a){
  const st=G.state,n=a.member,order=st.order
  if(order===4)return a.halted||a.ally.at||a.position
  if(order===1||order===3||order===0){
   if(st.post){
    if(order===0&&dist(p,st.post)>17)return p
    return {x:st.post.x+[-2.4,0,2.4][n],z:st.post.z+[0,1.5,0][n]}
   }
  }
  let shift=[-1.94,1.63,.85][n],lag=[.86,2.15,3.19][n]
  if(order===6){shift*=1.46;lag-=2}
  if(order===5){shift*=.81;lag*=.71}
  if(G.shelter(p)){shift*=.44;lag*=.68}
  return {x:p.x+Math.cos(yaw)*shift+Math.sin(yaw)*lag,z:p.z-Math.sin(yaw)*shift+Math.cos(yaw)*lag}
 }
 function shootFrom(a,foe){
  if(a.wait>0||clock<a.magTime||a.ready<.41||Math.abs(a.turnError-a.torsoLead)>.26||
   a.duck>.17||clock-a.struckAt<.48)return
  let pos=foe.position,q=to(pos,1.32-.43*foe.duck),barrel=a.flash.getWorldPosition(eye)
  if(!G.line(barrel,q,false,.22)){a.wait=.27;return}
  const d=q.distanceTo(barrel)
  if(d>.1&&d<40){
   if(!a.salvo)a.salvo=2+Math.floor(rand()*2)
   enemyRound(a,barrel,d,0)
   reportGun(a,barrel)
   let shot=mesh(oval,...barrel.toArray(),.012,.012,.66,tracerMaterial)
   let chance=(.65-d*.009)*(.69+a.ally.morale*.35)*(G.state.order===6?1.165:.92)
   let good=rand()<chance
   if(!good){q.x+=rand()*2-1;q.y+=rand()*1.7-.64}
   shot.v=q.clone().sub(barrel).normalize().multiplyScalar(109)
   shot.lookAt(q);shot.allied=clock+Math.max(.019,d/109);bits.push(shot)
   a.salvo--;a.ally.shots++;a.wait=a.salvo?.129:.97+rand()*.89
   if(a.ally.shots%23===0){a.salvo=0;refillGuard(a)}
   if(good){
    const n=durability(foe).ak
    wound(foe,n,a.position,null,'chest',a.flank)
    if(foe.hp<=0)a.target=null
   }else foe.under=clock+.44
   G.lastSquadShot=clock
  }
 }
 function castWalk(a,dt){
  a.vector=a.moveGoal?patrolVelocity(a):[0,0]
  a.flash.visible=clock<a.flashUntil&&a.target&&!a.ally?.down||false
  if(a.target&&!a.patrol)a.face=a.target.position
  trackTarget(a,dt)
  walk(a,dt)
  G.afterGuard(a,dt)
  if(a.civil)a.flash.visible=false
  let d=dist(a.position,a.anchorWorld)
  if(d<.28&&a.moveGoal)a.stillSince+=dt
  else{a.stillSince=0;a.anchorWorld.copy(a.position)}
 }
 function rendezvous(a,forced=false){
  if(dist(a.position,p)<5&&!forced)return false
  const behind=new V(p.x+Math.sin(yaw)*3.54,p.y,p.z+Math.cos(yaw)*3.54)
  let point=G.slip({x:behind.x+(a.member-1)*1.47,z:behind.z},3.54)||G.slip(p,2.17)
  if(G.field)point=flankSlot(a.member,point,a)
  if(!point)return false
  a.position.set(point.x,G.floor(point),point.z);a.leg=null;a.stillSince=0
  a.velocity=0;a.advance=0
  for(let leg of a.legs)leg.planted=null
  return true
 }
 function treat(m,casualty,dt){
  const q=casualty?casualty.position:p
  if(dist(q,m.position)>2.23||!G.line(from(m.position),to(q,casualty?.73:-.584),true,.56)){
   m.roleTask=true;m.target=null;m.patrol=true;m.takeKnee=false;m.gesture=false
   setDestination(m,q,3.86)
   if(m.stillSince>5&&dist(q,m.position)>9){m.leg=null;m.nextStep=0}
   return
  }
  m.acting='treat';m.takeKnee=true;m.moveGoal=null;m.target=null;m.gesture=true;m.face=q;m.patrol=true
  if(casualty){
   let o=casualty.ally
   o.help+=dt*(m.ally.id==='reed'?1:.55)
   if(o.help>=3.34){revive(casualty,m.ally.id);m.ally.aid++;m.ally.relationship++;G.state.order=2}
  }else{
   if(m.healAt<0){m.healAt=clock+2.65;G.speech.later('m5',m,6)}
   if(m.healAt<=clock){
    medicate(44);m.ally.aid++;G.state.order=2;m.healAt=-1;assistAt=clock+39
    G.notice(l('ضمد ريد إصابتك','Reed dressed your wound'))
   }
  }
 }
 function tickMate(a,dt,scan,injured){
  let o=a.ally,st=G.state
  a.gesture=false;a.acting='';a.roleTask=false;a.takeKnee=false;a.wait=Math.max(0,a.wait-dt)
  if(o.down>0){
   a.target=null;a.face=p;a.acting='down';a.patrol=true;a.takeKnee=true;a.gesture=true;a.moveGoal=null
   o.down=Math.max(0,o.down-dt)
   if(!o.down){G.fail('mate',G.crewName(a));return}
   castWalk(a,dt)
   a.chest.rotation.x+=.54;a.chest.rotation.z+=.41;a.head.rotation.x+=.32
   return
  }
  if(!a.reunited){
   a.face=p;a.patrol=true;a.moveGoal=null;a.takeKnee=G.engaged();a.acting='waiting'
   castWalk(a,dt);return
  }
  if((dist(p,a.position)>39||a.stillSince>6.6&&dist(p,a.position)>10)&&
     ![1,4].includes(st.order)&&(!a.visible||dist(p,a.position)>33))rendezvous(a)
  if(![1,4].includes(st.order)&&a.position.distanceTo(p)>90)rendezvous(a)
  const m=o.id==='reed',second=!(st.roster.reed.joined&&st.roster.reed.hp>0)
  let rescue=injured&&(m||second&&st.order===7&&o.id!=='reed'&&(!alive.has('miller')||alive.get('miller')?.ally.down||o.id==='miller'))
  let bandage=m&&hp<85&&assistAt<clock&&st.order===7&&!injured
  if((rescue&&(st.order===7||!G.engaged()||injured.ally.down<23))||bandage){
   treat(a,injured,dt);castWalk(a,dt)
   if(a.acting==='treat')a.chest.rotation.x+=.32+.082*Math.sin(clock*4.83)
   return
  }
  if(scan)a.target=contact(a)
  if(a.target?.hp<=0||a.target?.surrendered||!a.target?.parent)a.target=null
  let target=a.target
  a.visibleTarget=!!target;a.alert=!!target;a.patrol=!target
  const dest=position(a),d=dist(dest,a.position)
  let flee=st.order===3||o.morale<.21,hold=st.order===1||st.order===4
  if(!target||flee||d>10&&st.order!==6||hold&&d>2.1){
   setDestination(a,dest,st.order===0||flee?3.79:d>8?4.37:2.67)
   a.face=target&&!flee?target.position:a.moveGoal?to(dest,0).clone():p
   if(!Number.isFinite(a.face.y))a.face.y=G.floor(dest)+1.21
   if(flee||d>10){a.patrol=true;a.visibleTarget=false}
   if(!target&&hold&&!a.moveGoal)a.takeKnee=true
  }else{
   a.face=target.position;a.moveGoal=null
   a.takeKnee=clock<a.under&&a.wait>.27||a.magTime>clock&&a.under>clock-1
  }
  if(!target&&a.reunited&&!a.moveGoal&&dist(a.position,p)<1.27){
   let n=a.member-1
   setDestination(a,{x:p.x+(n||-1)*1.91,z:p.z+1.7},2)
  }
  if(!a.patrol&&target&&!a.takeKnee)shootFrom(a,target)
  castWalk(a,dt)
  o.morale=clamp(o.morale+dt*(a.under>clock?-.024:dist(p,a.position)<7?.008:.0008),.09,1)
  if(o.morale<.36&&clock>nextCry&&a.member===1){G.speech.later('m14',a,5);G.speech.later('m15',null,4,2.4);nextCry=clock+94}
  if(!G.engaged()&&o.hp<70)o.hp=Math.min(70,o.hp+dt*.482)
 }

 function startEscort(q){
  const st=G.state,destination=A.lanes[q.lane][q.order+1]
  if(!destination)return false
  const from=guests.get('goal')?.position||q.focus
  st.escort={from:q.id,to:destination.id,x:from.x,z:from.z,hp:100,panic:0,down:false,steps:0}
  st.rescue[q.id]='travelling'
  G.notice(G.local(B.roles[q.id])+' · '+l('ابقَ قريباً حتى تصلوا','Stay close all the way'),4)
  return true
 }
 function refreshPeople(){
  const st=G.state,q=R.current(st),list=[]
  if(G.field)G.field.residents(list)
  else if(q&&q.verb==='join'&&dist(p,q)<51)createMate(q,false)
  if(!G.field&&q&&['rescue','escort'].includes(q.verb)&&(st.escort||dist(p,q)<49)){
   let n=q.verb==='escort'&&G.low!==true?2:1
   for(let i=0;i<n;i++){
    const anchor=st.escort||q.focus
    list.push({key:i?'tail':'goal',type:q.lane>=5&&q.lane<7?'sailor':'civil',id:q.id,x:anchor.x+1.256*i,z:anchor.z+.37*i,n:i})
   }
  }
  const ev=st.direct.event
  if(ev&&['family','treat','repair'].includes(ev.id)&&dist(p,ev)<48)list.push({key:'extra',id:ev.uid,type:'civil',x:ev.x,z:ev.z,n:2})
  const at=A.byId.port
  if(!G.field&&!st.optional.witness?.done&&dist(p,at)<43){
   let r=G.story.sidePoint(B.optional.find(o=>o.id==='witness'))
   if(r)list.push({key:'otto',id:'witness',type:'sailor',x:r.x,z:r.z,n:0})
  }
  // Civilian foot traffic changes with service closures, crowding and curfew.
  if(!G.field&&q&&q.lane>=1&&q.lane!==6&&q.lane!==3&&st.fronts[q.lane]!==3&&dist(p,q)<40&&list.length<2&&!G.low){
   let n=q.lane===2||q.lane===4?2:1
   for(let i=0;i<n;i++){
    const k='passer'+i
    let x=q.x-3.87*q.side+i*1.79,z=q.z+4.112
    list.push({key:k,id:q.id,type:'civil',x,z,n:i+1})
   }
  }
  for(let [name,a] of guests)if(!list.some(o=>o.key===name&&o.id===a.location)){
   remove(a);guests.delete(name)
  }
  for(let item of list)if(!guests.has(item.key)){
   const point=G.slip(item,4.1,.36)
   if(!point)continue
   const a=make(item.key,point,item.type,item.n)
   a.location=item.id;a.acting='rest';a.gesture=true;a.isPassenger=item.key==='goal'||item.key==='tail'
   guests.set(item.key,a)
  }
 }
 function evac(dt){
  const st=G.state,esc=st.escort,ev=st.direct.event
  let lead=guests.get('goal')
  for(let a of guests.values()){
   let h=a.position
   a.face=p;a.takeKnee=false;a.acting='rest';a.patrol=true;a.gesture=true
   if(a.isPassenger&&esc){
    let d=dist(h,p)
    if(esc.down){a.takeKnee=true;a.moveGoal=null;a.acting='down'}
    else if(d>(a===lead?1.74:2.3)){
     let destination=a===lead?p:{x:p.x+Math.cos(yaw)*1.15,z:p.z-Math.sin(yaw)*1.15}
     if(A.onBridge(h.x,h.z)&&A.onBridge(p.x,p.z)&&Math.abs(G.floor(h)-G.floor(p))>1.7){
      let landing=[2961,3081,3201].sort((a,b)=>Math.abs(a+h.z)-Math.abs(b+h.z))[0]
      destination={x:h.x< -2.35?-4.25:.45,z:-landing}
     }
     setDestination(a,destination,d>9?3.96:G.engaged()?3.37:2.5)
     if(d>41||a.stillSince>6.4&&d>6.7){
      if(!a.visible||d>28)rendezvous(a)
      else a.leg=null
     }
    }else a.moveGoal=null
    if(a===lead){
     esc.x=h.x;esc.z=h.z
     const danger=G.enemiesNear(h.x,h.z,15).filter(m=>m.alert&&G.line(from(m.position),to(h),false)).length
     if(esc.down){
      esc.panic-=dt
      if(esc.panic<=0){G.fail('escort',G.local(B.roles[esc.from]));return}
      if(st.order===7&&alive.get('reed')?.ally.hp&&dist(p,h)<9){esc.steps+=dt;if(esc.steps>4.6)rescueEscort()}
     }else if(danger&&clock>G.protectedUntil){
      esc.hp=Math.max(0,esc.hp-dt*Math.min(4,danger)*G.level.damage*(d<8?.84:2.84))
      if(!esc.hp){esc.down=true;esc.steps=0;esc.panic=39;G.notice(l('أسرع لإنقاذ المصاب','The escort needs urgent aid'),5,'danger');G.speech.later('m11',null,8)}
     }
    }
   }else if(G.field&&a.idTag.startsWith('camp/')){
    G.field.idle(a,dt)
   }else if(a.idTag.startsWith('passer')){
    const q=A.byId[a.location],j=a.member
    let daily=(st.played+j*19)/15
    let shift=G.engaged()?q.side*5:Math.sin(daily)*3.7
    const target={x:q.x+shift,z:q.z+(G.engaged()?8:Math.cos(daily)*7)+j}
    setDestination(a,target,G.engaged()?3.2:1.16)
    if(G.engaged()&&!a.moveGoal)a.takeKnee=true
   }else{
    const hurt=a.idTag==='extra'&&ev?.id==='treat'||['gallery','rubble','west','engine','dispensary','sailor'].includes(a.location)
    a.takeKnee=!!(hurt||G.engaged());a.acting=hurt?'down':'rest';a.moveGoal=null
   }
   castWalk(a,dt)
   if(a.acting==='down')a.chest.rotation.z-=.43
  }
 }
 function rescueEscort(){
  let o=G.state.escort
  if(!o?.down)return
  o.hp=70;o.down=false;o.steps=0;G.state.support++
  G.speech.later('m5',null,6);clip('ep_rustle',.51)
 }
 function restore(){
  clear()
  for(let a of Object.values(G.state.roster))if(a.joined)createMate(A.byId[a.join])
  assistAt=clock+Math.max(0,G.state.doctorWait||0)
  G.lastSquadShot=-100
  refreshPeople()
 }
 function tick(dt){
  const scan=clock>scanAt
  if(scan)scanAt=clock+(G.low?.41:.207)
  if(clock>civTick){refreshPeople();civTick=clock+.521}
  const m=wounded()[0]
  for(let mate of alive.values()){
   tickMate(mate,dt,scan,m)
   if(!run)break
  }
  if(run)evac(dt)
 }
 function save(){
  for(let a of alive.values())if(a.reunited){
   a.ally.at={x:a.position.x,z:a.position.z};a.ally.halted=a.halted||null
  }
  G.state.doctorWait=Math.max(0,assistAt-clock)
 }
 G.crewName=a=>R.squad[a.member][G.prefs.lang==='en'?3:2]
 G.cast={alive,guests,make,remove,restore,clear,join,wounded,closestDown,revive,medicate,exposeMate,save,
  setOrder,aimOf,intercept,startEscort,rescueEscort,refreshPeople,tick,castWalk,rendezvous}
}

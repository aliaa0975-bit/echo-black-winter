// World state, current battle, and director. Only simulation seconds drive
// changes here. Narrative losses stay authoritative, including on easy.
const HavenWar=((R,B,A)=>{
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const campaigns=[
  ['الطريق الشمالي','Northern road'],['مستشفى التل','Hill hospital'],['الساحل الغربي','Western shore']
 ]
 const dispatches=[
  [2,3],[5,1],[4,3]
 ]
 // Abstract fighting continues beyond the player's visibility radius.
 // Radio and the paper map learn the result later, not simultaneously.
 function distant(st,notify){
  if(st.over)return
  if(st.played>=st.frontTick){
   const i=(st.ordersSent||0)%3,roll=R.roll(st)
   st.ordersSent=(st.ordersSent||0)+1
   let old=st.remote[i],target=old===2?(roll<.57?3:1):2
   if(old===3&&st.choices.ledger&&roll<.35)target=4
   st.remote[i]=target
   st.frontTick=st.played+48+R.roll(st)*71
   const lag=st.noPower?35:5+R.roll(st)*18
   st.dispatch.push({id:'far/'+st.ordersSent,at:st.played+lag,i,target,clip:'news'+dispatches[i][target===1||target===4?1:0]})
  }
  for(let i=st.dispatch.length-1;i>=0;i--){
   const m=st.dispatch[i]
   if(m.at>st.played)continue
   st.dispatch.splice(i,1)
   if(st.ledger[m.id])continue
   st.scanned[m.i]=m.target
   const line=campaigns[m.i],status=R.statuses[m.target]
   let ar=line[0]+' · '+status[0],en=line[1]+' · '+status[1]
   R.add(st,m.id,'outside',ar,en,1)
   st.news.unshift({ar,en,at:Math.floor(R.active(st)),i:m.i})
   st.news.length=Math.min(18,st.news.length)
   notify?.(m.clip,ar,en)
  }
 }
 function select(st){
  const dir=st.direct,b=st.lane===6,w=st.lane===5||st.lane===1
  let options=B.incidents.filter(e=>{
   if(dir.last.includes(e.id))return false
   if(e.id==='counter'&&!w&&!b)return false
   if(b&&['family','repair'].includes(e.id))return false
   if(e.id==='family'&&(st.escort||st.lane===0))return false
   if(e.id==='wire'&&!st.roster.daniel.joined)return false
   return true
  })
  if(!options.length)options=B.incidents.filter(e=>['relief','flank','spot','treat'].includes(e.id)&&e.id!==dir.last.at(-1))
  const event=options[Math.floor(R.roll(st)*options.length)]
  dir.last.push(event.id);dir.last=dir.last.slice(-4)
  return event
 }
 function weather(st){
  let t=R.active(st),i=Math.min(st.lane*900+899,st.lane*900+st.elapsed[st.lane])
  const fronts=[
   ['mist','rain','rain','storm'],['rain','storm','mist','sleet'],['snow','mist','snow','rain'],['sleet','storm','rain','mist'],
   ['rain','mist','sleet','snow'],['snow','mist','storm','rain'],['rain','sleet','snow','storm'],['snow','mist','snow','snow']
  ]
  const code=fronts[st.lane][Math.min(3,Math.floor(st.elapsed[st.lane]/225))]
  const snow=code==='snow',sleet=code==='sleet',gale=code==='storm',fog=code==='mist'
  const wind=.64+.23*Math.sin(st.played*.064)+.11*Math.sin(st.played*.117)
  const day=Math.max(0,Math.min(1,.105+1.04*Math.sin(i/7200*Math.PI)-.17*(i/7200)))
  return {code,day,wind:gale?wind*2.3:wind,sight:fog?.71:gale?.79:snow?.89:.99,
   wetness:fog?.18:snow?.035:sleet?.55:gale?1:.76,storm:gale,cold:snow?.995:gale?.88:sleet?.934:.69,
   snow:snow?1:sleet?.45:0,fog:fog?.038:snow?.029:gale?.032:.025}
 }
 return {distant,select,campaigns,weather}
})(typeof HavenRules!=='undefined'?HavenRules:require('./rules.js'),typeof HavenBrief!=='undefined'?HavenBrief:require('./briefing.js'),typeof ColdAtlas!=='undefined'?ColdAtlas:require('./atlas.js'))
if(typeof module!=='undefined'&&module.exports)module.exports=HavenWar

function portDirector(G){
 const A=ColdAtlas,R=HavenRules,W=HavenWar,B=HavenBrief,p=c.position
 const measure=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let counter=R.meter(),nextScan=0,threshold=0,contact=0,actual=0,stamp=0,culled=-1,reach=null
 let sampleX=0,sampleZ=0,aimX=0,aimY=0,quiet=0,dryAt=0
 const focal=()=>G.field?G.field.site():G.state.escort?A.byId[G.state.escort.to]:R.current(G.state)||A.lanes[G.state.lane][7]
 function notice(key,ar,en){
  const st=G.state
  if(!G.engaged()&&st.roster.daniel.joined&&!st.noPower)G.speech.later(key,null,3,1.37)
  G.newsFlash?.(G.text(ar,en))
 }
 function reset(){
  counter=R.meter();stamp=0;nextScan=contact=actual=threshold=0;culled=-1;quiet=-100;reach=null;dryAt=clock+26
  sampleX=p.x;sampleZ=p.z;aimX=yaw;aimY=pitch
  G.userActiveUntil=-1;G.lastSquadShot=-100;G.lastEnemyShot=-100;G.lastPlayerShot=-100;G.lastBattle=-100
  G.combatTick=0;G.inBattle=false;G.activity=false;G.weather=W.weather(G.state)
 }
 G.input=()=>{if(run&&!G.busy())G.userActiveUntil=clock+4.16}
 function scan(){
  const st=G.state,v=st.direct,q=focal(),h=measure(p,q.focus)
  let danger=bots.filter(b=>!b.surrendered&&measure(b.position,p)<43&&(b.alert||b.investigateTo>clock||b.unit.backup))
  contact=danger.length
  actual=danger.filter(b=>b.visibleTarget||b.alert&&measure(p,b.position)<27||b.unit.backup&&measure(p,b.position)<27).length
  if(actual||G.engaged()&&contact||clock-G.lastSquadShot<.9||clock-G.lastEnemyShot<1.6)G.lastBattle=clock
  let protect=!!st.escort&&contact||h<26&&['hold','armor','defend','secure'].includes(q.verb)&&!st.done[q.id]||v.event&&measure(p,v.event)<18
  G.inBattle=!!(actual||contact&&(protect||G.engaged())||clock-G.lastBattle<(protect?5.25:3.4))
  if(G.inBattle)quiet=clock
  G.strength=contact
  let current=st.fronts[st.lane]
  let control=actual>=2&&hp<38?3:contact||G.engaged()?2:st.elapsed[st.lane]>6&&clock-quiet>4?(current===3||current===2||current===4?4:1):current
  if(G.field)control=G.field.control(current,actual,contact)
  if(control!==current){
   st.fronts[st.lane]=control
   if(control===4){
    if(!st.liberated.includes(q.id))st.liberated.push(q.id)
    st.services[st.lane]=Math.min(3,st.services[st.lane]+1)
   }else if(control===3)st.services[st.lane]=Math.max(0,st.services[st.lane]-1)
   G.frontChanged?.(st.lane,control)
  }
  st.direct.threat=contact
  if(st.alarm&&st.played>st.alarmEnd)st.alarm=false
 }
 function timed(dt){
  if(Math.hypot(yaw-aimX,pitch-aimY)>.0098||Math.hypot(p.x-sampleX,p.z-sampleZ)>.16){
   G.input();sampleX=p.x;sampleZ=p.z;aimX=yaw;aimY=pitch
  }
  if(clock>=nextScan){scan();nextScan=clock+.167}
  G.activity=G.userActiveUntil>clock
  const st=G.state
  st.hp=hp
  G.combatTick=counter(st,++stamp,dt,{
   live:run,active:G.activity,battle:G.inBattle,hidden:!!document.hidden,
   paused:G.busy(),cinematic:!!G.film?.active,tutorial:!!G.training?.on,
   puzzle:G.overlay==='puzzle',photo:!!G.photograph,failed:G.failure
  })
  G.time=R.active(st)
  if(G.training?.on)return
  W.distant(st,notice)
 }
 // Place each reinforcement on a traversable stretch of the street. The
 // spawn moves beyond view or behind cover whenever the terrain allows it.
 function approach(st,around,rear=false,far=30){
  const h=A.nearest(around.x,around.z,true),e=h.e
  if(!e)return null
  let delta=rear?-1:1,candidates=[]
  for(let j=0;j<14;j++){
   let d=(far+R.roll(st)*11-7)*(j%3===2?-1:1)*delta,k=R.roll(st)*7-3.5
   let spot=A.point(e,h.along+d,k)
   if(Math.abs(d)>Math.hypot(spot.x-around.x,spot.z-around.z)+8){
    const end=d>0?e.b:e.a
    const next=end.ways.filter(v=>v!==e&&!v.short&&(v.lane<=st.lane||v.kind==='bridge'))[0]
    if(next)spot=A.point(next,end===next.a?Math.abs(d)*.74:next.length-Math.abs(d)*.74,k)
   }
   if(A.onBridge(spot.x,spot.z))spot.x=around.x< -2.36?-4.81+R.roll(st)*.98:.7+R.roll(st)*3.45
   if(measure(p,spot)<13.2||measure(p,spot)>54)continue
   let pass=G.slip(spot,3.9)
   if(!pass)continue
   let front=((p.x-pass.x)*Math.sin(yaw)+(p.z-pass.z)*Math.cos(yaw))/Math.max(1,measure(p,pass))
   if(front<.1||!G.line(p,new V(pass.x,G.floor(pass)+1.48,pass.z),true))return pass
   candidates.push(pass)
  }
  return candidates[0]||null
 }
 function deploy(st,force=false){
  if(!st.roster.miller.joined&&st.elapsed[0]<50&&!st.lane)return
  const v=st.direct,at=st.played,current=R.current(st)
  if(!force&&at<v.waveAt)return
  if(bots.filter(o=>o.alert&&!o.surrendered&&measure(o.position,p)<31).length>=Math.max(2,Math.round(3*G.level.count))||
    bots.length>=G.guardCap()-1&&contact>0){v.waveAt=at+5.4;return}
  const id='avenue-'+(++v.serial),flank=v.event?.id==='flank'||R.roll(st)<.3
  let pos=approach(st,p,flank,contact?34:25)
  if(!pos){
   const phi=(flank?Math.PI:0)+yaw
   pos=G.slip({x:p.x-19*Math.sin(phi),z:p.z-19*Math.cos(phi)},5)
   if(!pos||measure(p,pos)<13){v.waveAt=at+3;return}
  }
  const heavy=!!(st.lane>0&&st.elapsed[st.lane]>92&&v.serial%7===0)
  const strength=heavy?1:Math.min(4,Math.max(1,Math.round((1.62+R.roll(st)*1.12)*G.level.count)))
  G.spreadGroup(id,pos.x,pos.z,st.lane,strength,{x:p.x,y:p.y,z:p.z},heavy)
  v.waveAt=at+(contact?22:13)+R.roll(st)*10+(hp<39?9:0)+(G.level.delay-1)*10
  if(!G.inBattle||force){
   G.notice(G.text(heavy?'تعزيزات مدرّعة':flank?'دورية من الخلف':'تعزيزات فالكين',heavy?'Armoured reinforcements':flank?'Rear patrol':'Valken reinforcements'),2.24,'danger')
   if(v.serial%3===0)G.speech.later(flank?'task5':'m12',null,5,.45)
  }
  v.history.push({id,at:st.played})
 }

 // When a fast player has already finished a sector's story objectives,
 // keep directing real clashes along side streets instead of displaying a timer.
 function incident(st,now=false){
  const v=st.direct
  if(v.event||!G.field&&R.complete(st)||!now&&st.played<v.eventAt)return
  const q=focal()
  if(!st.roster.miller.joined)return
  const e=W.select(st),uid='incident/'+(++v.serial)
  const distance=R.current(st)?14:25
  let spot=approach(st,p,R.roll(st)>.46,distance)
  if(!spot)spot=G.slip({x:q.x-q.side*2,z:q.z+4},6)
  if(!spot||measure(spot,p)>65)return
  const extra=st.lane===6&&!['family','treat'].includes(e.id)
  v.event={...spot,uid,id:e.id,at:st.played,expires:st.played+(R.current(st)?99:120),
   need:({repair:5,light:1,spot:8,treat:3,flank:18,relief:18,family:2,counter:21,wire:1})[e.id],used:0,extra}
  if(e.id==='light')st.noPower=true
  if(e.id==='wire')st.signalDown=true
  G.speech.later(e.cue,null,6)
  G.notice(G.local(e.title)+'  ·  '+G.local(e.aim),3.6)
  if(e.id==='flank'||e.id==='counter'||!R.current(st))deploy(st,true)
  if(e.id==='relief')G.horizon?.send('ambulance',v.event)
  if(e.id==='repair')G.horizon?.send('truck',v.event)
  G.horizon?.marker(v.event)
  v.eventAt=st.played+52+R.roll(st)*24
 }
 function resolve(won){
  const st=G.state,v=st.direct,m=v.event
  if(!m)return
  const e=B.incidents.find(e=>e.id===m.id)
  G.field?.outcome(m,won)
  if(won){
   st.support++;v.completed++;st.services[st.lane]=Math.min(3,st.services[st.lane]+1)
   for(const a of Object.values(st.roster))a.morale=Math.min(1,a.morale+.16)
   if(['repair','treat','relief'].includes(m.id)){st.gear.med=Math.min(5,st.gear.med+1);G.cast.medicate(16)}
   if(['light','flank','family'].includes(m.id))st.gear.water=Math.min(6,st.gear.water+1)
   if(m.id==='family'||m.id==='treat')st.freed.push(m.uid)
   G.speech.later('task9',null,5)
   G.notice(G.text('وصل الإسناد','Support arrived')+' · '+G.local(e.title),2.2)
   G.supply?.(.51,false)
   G.horizon?.send('relief',m)
  }else{
   v.missed++;st.services[st.lane]=Math.max(1,st.services[st.lane]-1)
  }
  R.add(st,m.uid,focal().id,e.title[0]+(won?' · تمت المساعدة':' · غادرت الدورية'),e.title[1]+(won?' · assisted':' · patrol moved on'))
  if(m.id==='light')st.noPower=false
  if(m.id==='wire')st.signalDown=false
  if(m.id==='repair')G.horizon?.release('truck')
  v.event=null;v.eventAt=st.played+(R.current(st)?32:6.5)+R.roll(st)*13
  G.horizon?.marker(null)
 }
 function useEvent(){
  const m=G.state.direct.event
  if(!m||measure(p,m)>4.1||!G.line(p,new V(m.x,G.floor(m)+1.21,m.z),true,.84))return false
  if(['counter','flank','relief','spot'].includes(m.id))return false
  if(m.working)return true
  m.working=true;clip(m.id==='light'?'ep_fuse':m.id==='repair'?'ep_chain':'ep_rustle',.55)
  if(m.need<=1)resolve(true)
  return true
 }
 function watchEvent(st,dt){
  let ev=st.direct.event
  if(!ev)return
  const d=measure(p,ev),combat=['counter','flank','relief','spot'].includes(ev.id)
  if(combat&&d<14.5&&G.activity&&(G.inBattle||!contact&&d<8))ev.used+=dt
  else if(ev.working&&d<4.3)ev.used+=dt
  if(ev.used>=ev.need)resolve(true)
  else if(ev.expires<st.played||d>148)resolve(false)
 }
 function clean(st){
  if(clock<culled)return
  culled=clock+3.4
  const keep=[]
  for(let r of st.direct.history){
   const w=st.waves[r.id]
   if(!w)continue
   if(!G.outstanding(w.id)||st.played>r.at+85&&measure(w,p)>69||st.played>r.at+241&&!bots.some(a=>a.unit===w&&a.visibleTarget)){
    G.withdrawGroup(w.id)
    for(let j=0;j<w.force;j++){
     delete st.killed[w.id+'#'+j];delete st.guards[w.id+'#'+j]
    }
    st.withdrawn++
   }else keep.push(r)
  }
  st.direct.history=keep
  // These are emergency squad stores, not an automatic weapon pickup.
  if(totalAmmo()<9&&clock>dryAt&&contact>0&&G.activity){
   G.supply?.(.39,false)
   G.notice(G.text('ذخيرة طوارئ من الفرقة','Emergency squad supplies'))
   dryAt=clock+36
  }
 }
 function update(dt){
  const st=G.state,v=st.direct
  if(G.training?.on||G.busy()||st.over||st.field?.peace)return
  clean(st);watchEvent(st,dt)
  if(G.activity&&st.played>4){
   if(!contact&&clock-quiet>4.23&&clock>threshold){
    v.waveAt=Math.min(v.waveAt,st.played+.11)
    threshold=clock+8.6
   }
   if(!G.field||G.field.canAttack())deploy(st)
   incident(st,!R.current(st)&&v.eventAt>st.played+20)
  }
  if(st.direct.serial&&v.serial%5===0&&!st.ledger['radio/'+v.serial]){
   st.ledger['radio/'+v.serial]=++st.serial
   if(contact>1&&G.strength>1)G.horizon?.send('flyover',focal())
  }
 }
 function alarm(z,duration){
  const st=G.state
  st.alarm=true;st.alarmAt=z;st.alarmEnd=st.played+duration
 }
 G.director={reset,timed,update,alarm,useEvent,resolve,incident,deploy,scan}
}

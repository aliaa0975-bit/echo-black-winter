// Reuse the range's Web Audio output and interruption policy. Ambient
// dialogue is positional, while reports from the port ride the receiver.
function valleyRadio(G){
 const tones=ColdAudio,queue=[],beds=new Map()
 const names={A:['ميلر','MILLER'],B:['ريد','REED'],C:['دانيال','DANIEL'],D:['مورغان','MORGAN'],E:['بلاك','BLACK'],F:['إيلينا','ELENA']}
 const recent=new Map()
 let storyUntil=-1,contactAt=-1,nextMix=-1,nextAlarm=-1,customLine=null,alarm=null
 const ear=new V()
 const length=key=>tones.cues['ep_'+key]?.[1]||0
 function clear(){
  queue.length=0;recent.clear();storyUntil=nextMix=contactAt=nextAlarm=-1
  for(let bed of beds.values())try{bed.source.stop()}catch{}
  beds.clear()
  if(alarm&&playing.has(alarm))try{alarm.stop()}catch{}
  alarm=customLine=null
 }
 function say(key,a=null,priority=4,override=false){
  const data=tones.lines[key]
  if(!data||!run||!override&&priority<8&&clock-(recent.get(key)??-100)<(priority<5?41:9)||a&&a.hp<=0||!override&&(clock<net.alarm||clock<voiceUntil&&priority<8))return false
  if(override||priority>=8)interruptTraffic()
  const [role,text,arabic]=data
  const kind=role[0],speaker=role[1]
  const radio=kind==='q'||kind==='r'||kind==='u'
  const outside=/^(?:look|lost|camp|warn|opp|listen)/.test(key)
  if(outside&&!a&&!override)return false
  const ar=G.prefs?.lang!=='en'
  const roleName=(outside?['فالكين','VALKEN']:/^talk[1235678]/.test(key)?['شاهد','WITNESS']:names[speaker])[ar?0:1]
  const near=a?.head?.getWorldPosition(ear)
  const time=length(key)
  let level=priority>=7?.836:radio?.687:.72
  let cutoff=16900,pan=0,rate=1,delay=0
  if(a){
   const q=perspective(near)
   if(outside&&q.distance>47)return false
   if(!G.line(c.position,near,true))cutoff=1530
   pan=clamp(q.pan*.836,-.8,.8);delay=q.distance/343
   cutoff=Math.min(cutoff,Math.max(1590,q.cutoff))
   level*=outside?Math.max(.132,Math.pow(q.atten,.68)):Math.max(.61,q.atten)
   rate=outside?.993+.009*a.voice:1
  }else if(kind==='n'&&!radio)pan=speaker==='B'?.28:speaker==='A'?-.32:0
  if(radio)pan=-.073
  recent.set(key,clock)
  const packet=radio?radioPlan('ep_'+key,kind,time/rate,priority,level):null
  const pre=packet?.pre||0,tail=packet?.tail||0
  if(packet)cutoff=Math.min(cutoff,4400)
  let dub=G.voice?.arabic(key,arabic,speaker,rate,delay+pre,level,pan,cutoff,radio)
  let source=dub?.source||clip('ep_'+key,level,pan,rate,delay+pre,cutoff,0,null,!!packet)
  if(packet&&dub?.duration)packet.voice=dub.duration
  const carrier=packet&&source?radioNoise(packet,delay):[]
  const sources=[source,...carrier].filter(Boolean)
  const duration=(dub?.duration||time/rate)+delay+pre+tail
  if(a){
   a.phrase=sources
   a.speaking=clock+duration;a.restVoice=clock+duration+1.16
  }
  voiceUntil=clock+duration+.186
  storyUntil=voiceUntil
  if(radio||!a){
   net.active={id:key,end:clock+duration,priority:Math.max(5,priority),sources,target:null}
   net.ready=Math.max(voiceUntil+.612,net.ready)
  }
  customLine={a,key,until:storyUntil,priority}
  voiceCard={id:key,actor:a,end:clock+duration}
  const card=$('comms')
  $('callSign').textContent=roleName
  $('message').textContent=ar&&arabic?arabic:text
  card.setAttribute?.('data-kind',priority>=7?'alert':outside?'e':radio?'r':'p')
  card.hidden=G.prefs?.subtitles===false
  if(!outside&&!G.film?.active&&G.state.log&&!G.replaying){
   G.state.log.unshift([key,Math.floor(G.time)])
   G.state.log.length=Math.min(120,G.state.log.length)
  }
  return true
 }
 function later(key,a=null,priority=4,delay=.1,camp=false){
  if(!tones.lines[key]||queue.some(o=>o.key===key))return
  if(a&&a.hp<=0)return
  const at=Math.max(clock+delay,(camp?voiceUntil+delay:0))
  queue.push({key,a,priority,at,camp,until:at+(camp?3.46:priority>=5?14:6.31)})
  queue.sort((i,j)=>j.priority-i.priority||i.at-j.at)
 }
 function contact(a){
  if(clock<contactAt)return
  let key=a.unit.lane===6?'j07':a.unit.backup?'m12':null
  if(key)later(key,null,4,1.24)
  contactAt=clock+54
 }
 // Sample-accurate looping with a separate gain for each physical emitter.
 // Their pans, distance and occlusion are updated at 8 Hz instead of cutting
 // each clip on a cell edge.
 function bed(key,strength,pan=0,cutoff=6800){
  let cue='ep_'+key,b=beds.get(key)
  if(!b&&strength>.002&&coldBank&&ctx?.createGain&&master){
   const [at,len]=tones.cues[cue]
   const source=ctx.createBufferSource(),gain=ctx.createGain(),low=ctx.createBiquadFilter()
   const stereo=ctx.createStereoPanner?.()
   source.buffer=coldBank;source.loop=true;source.loopStart=at;source.loopEnd=at+len-.016
   low.Q.value=.52;gain.gain.value=0
   const dry=source.connect(low)
   ;(stereo?dry.connect(stereo):dry).connect(gain).connect(master)
   source.start(ctx.currentTime,at)
   b={source,gain,low,stereo,at:clock};beds.set(key,b);playing.add(source)
   source.onended=()=>playing.delete(source)
  }
  if(!b)return
  const time=ctx.currentTime
  strength*=G.prefs?.fx??1
  b.gain.gain.setTargetAtTime(strength,time,.167)
  b.low.frequency.setTargetAtTime(cutoff,time,.19)
  if(b.stereo)b.stereo.pan.setTargetAtTime(clamp(pan,-.95,.95),time,.14)
  if(strength>.001)b.at=clock
  if(clock-b.at>1.34){
   try{b.source.stop()}catch{}
   beds.delete(key)
  }
 }
 function mix(){
  const p=c.position
  if(nextMix>clock)return
  nextMix=clock+.126
  const fx=(clock<voiceUntil?.68:1)*(clock-firedAt<.197?.61:1)
  let dMin=31,f
  for(let h of G.land.hearths){
   let d=Math.hypot(p.x-h.x,p.z-h.z)
   if(d<dMin){dMin=d;f=h}
  }
  const bearing=f=>((f.x-p.x)*Math.cos(yaw)-(f.z-p.z)*Math.sin(yaw))/Math.max(1,Math.hypot(p.x-f.x,p.z-f.z))
  bed('fire',f?.22*fx/(1+(dMin/4.11)**1.93):0,f?.83*bearing(f):0,12100/(1+.087*dMin))
  let river=ease(-p.z,2700,2860)*(1-ease(-p.z,3282,3424))
  const harbor=G.native?(!city?ease(-p.z,67,80):0):Math.max(...['pier','ferry','slip','dock'].map(id=>{
   let pier=ColdAtlas.byId[id]
   return 1-ease(Math.hypot(pier.x-p.x,pier.z-p.z),16,113)
  }))
  bed('river',Math.max(river,harbor)*fx*(p.y<0?.201:.094),p.x>0?.28:-.31,G.shelter(p)?2170:6220)
  let power=G.land.lamps.find(h=>h.key==='motor'&&Math.hypot(p.x-h.x,p.z-h.z)<23)
  if(G.state.noPower)power=null
  bed('generator',power?.091*fx/(1+(Math.hypot(p.x-power.x,p.z-power.z)/6)**2):0,power?bearing(power):0,3050)
  const bus=G.busPoint
  bed('diesel',bus?.172*fx/(1+Math.pow(p.distanceTo(bus)/13,1.4)):0,bus?bearing(bus):0,3430)
  if(G.state.alarm&&clock>=nextAlarm){
   let scale=1-ease(Math.abs(p.z-(G.state.alarmAt||-90)),70,170)
   alarm=clip('ep_alarm',.21*scale,Math.sin(clock*.68)*.36,.98,0,p.y<0?1920:6300)
   nextAlarm=clock+length('alarm')-.15
  }
  if(alarm&&playing.has(alarm)&&alarm.fader?.setTargetAtTime){
   let volume=G.state.alarm?.234*fx*(1-ease(Math.abs(p.z-(G.state.alarmAt||-90)),70,170)):0
   alarm.fader.setTargetAtTime(volume,ctx.currentTime,G.state.alarm?.082:.42)
  }
 }
 function finishLine(){
  if(voiceCard&&clock>=voiceCard.end)dropCaption()
  if(net.active&&clock>=net.active.end)net.active=null
  if(customLine&&customLine.a?.hp<=0)customLine=null
 }
 G.traffic=()=>{
  finishLine()
  if(!run)return true
  for(let j=queue.length-1;j>=0;j--){
   const q=queue[j]
   if(clock>q.until||q.a&&!bots.includes(q.a)&&!G.extras().includes(q.a)||q.camp&&(!q.a?.heat||q.a.alert))queue.splice(j,1)
  }
  if(clock<net.alarm)return true
  let next=queue.find(q=>q.at<=clock)
  if(next&&clock>=voiceUntil&&(!loading||next.priority>=7)){
   queue.splice(queue.indexOf(next),1)
   if(say(next.key,next.a,next.priority))return true
  }
  // A fire-side exchange should not trigger a combat report on its own.
  return clock<storyUntil&&clock<voiceUntil||!G.engaged()&&!bots.some(a=>a.alert)&&clock-lastSighting>3&&!net.jobs.length
 }
 G.speech={say,later,contact,mix,clear,finishLine,length,queue,bed,names}
}


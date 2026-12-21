// Two independent voice reels, both driven by the one game clock. The Arabic
// take is fetched only for players who have selected Arabic audio.
function havenReceiver(G){
 let dub=null,reel=null,index=0,at=0,phrase=0,bus=null
 const names={e:['فالكين','VALKEN'],g:['فالكين','VALKEN'],u:['استطلاع','LOOKOUT'],r:['القيادة','COMMAND'],p:['مورغان','MORGAN'],t:['مورغان','MORGAN']}
 const isVoice=k=>!!lineTimes[k]||k.startsWith('ep_')&&!!ColdAudio.lines[k.slice(3)]
 function warm(){
  if(G.prefs.dub!=='ar'||dub)return Promise.resolve(true)
  if(typeof PortDub==='undefined')return Promise.resolve(false)
  if(!reel)reel={file:'port-ar38',size:PortDub.size,cues:Object.fromEntries(Object.entries(PortDub.cues).map(([k,v])=>[k,v.slice()])),get:()=>dub,set:b=>dub=b}
  return loadReel(reel)
 }
 function volume(key){
  if(key==='ring'&&G.prefs.noRing)return 0
  const scale=isVoice(key)?G.prefs.speech:G.prefs.fx
  return scale*(G.prefs.limit&&/^(pass|blast|ring|steel|ric|explosion)/.test(key)?.64:1)
 }
 function take(key,level,pan,rate,delay,cutoff){
  const timing=reel?.cues[key]
  if(!timing||!dub||!ctx||!master||G.prefs.dub!=='ar'||!run)return null
  const src=ctx.createBufferSource(),amp=ctx.createGain()
  src.buffer=dub
  src.playbackRate.value=rate
  let node=src
  if(cutoff<18000){
   const lo=ctx.createBiquadFilter();lo.type='lowpass';lo.frequency.value=cutoff;lo.Q.value=.37;node=node.connect(lo)
  }
  if(ctx.createStereoPanner&&typeof pan==='number'){
   const st=ctx.createStereoPanner();st.pan.value=clamp(pan,-1,1);node=node.connect(st)
  }
  node.connect(amp).connect(master)
  amp.gain.value=level*G.prefs.speech;src.fader=amp.gain
  playing.add(src);src.onended=()=>playing.delete(src)
  src.start(ctx.currentTime+delay,timing[0],timing[1])
  return {source:src,duration:timing[1]/rate}
 }
 // Original adaptive score. Long minor ninths beneath the snowfall, short
 // pulse during combat. The direct and reflected shots keep the foreground.
 function note(at,pitch,duration,level,kind='sine',lean=0,swell=.06,endPitch=null){
  if(!ctx?.createOscillator||!bus)return
  const src=ctx.createOscillator(),gain=ctx.createGain()
  src.type=kind;src.frequency.value=pitch
  if(endPitch)src.frequency.exponentialRampToValueAtTime(endPitch,at+duration)
  gain.gain.setValueAtTime(.00001,at);gain.gain.linearRampToValueAtTime(level,at+swell)
  gain.gain.exponentialRampToValueAtTime(.00001,at+duration)
  let node=src.connect(gain)
  if(ctx.createStereoPanner&&lean){let ch=ctx.createStereoPanner();ch.pan.value=lean;node=node.connect(ch)}
  node.connect(bus)
  src.start(at);src.stop(at+duration+.05)
  playing.add(src);src.onended=()=>playing.delete(src)
 }
 const chords=[[49,58.27,73.416,110],[43.654,65.406,82.407,97.99],[36.708,55,65.406,87.307],[38.891,58.27,73.416,87.307],
  [49,58.27,73.416,110],[32.703,49,58.27,82.407],[43.65,55,65.406,98],[36.71,55,69.3,82.407]]
 function score(){
  if(!run||!ctx?.createGain||!ctx.createOscillator||!master||G.busy()&&!G.film?.active)return
  if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(master);at=ctx.currentTime+.03}
  let now=ctx.currentTime,intense=G.inBattle||G.film?.danger,film=G.film?.active
  const volume=G.prefs.score*(clock<voiceUntil?.46:1)*(film?.88:intense?.62:.45)
  bus.gain.setTargetAtTime(volume,now,.186)
  if(!G.prefs.score||now+.11<at)return
  if(at<now)at=now+.012
  const chord=chords[(phrase+G.state.lane*3)%chords.length]
  let speed=intense?.445:film?.628:.79
  if(index===0){
   for(let [j,tone] of chord.entries()){
    note(at+.042*j,tone*2,speed*15,.052-j*.0067,'triangle',(j-1.46)*.36,1.14)
    note(at+.021*j,tone*2.0067,speed*14,.031,'sine',(.97-j)*.31,1.54)
   }
  }
  if(intense&&[0,2,3,6].includes(index)){
   const hit=index===0?.091:.052
   note(at,chord[0]*2.62,.76,hit,'sine',0,.025,chord[0])
   note(at,chord[1]*2,.49,hit*.28,'triangle',.42,.043,chord[1]*1.41)
  }
  if(!intense&&[1,4,7].includes(index)&&(phrase%3!==2||film)){
   let pitch=chord[(phrase+index)%4]*4
   note(at,pitch,4.1,.026,'triangle',-.3,.066)
   note(at+.382,pitch*2.001,3.47,.011,'sine',.62,.41)
  }
  at+=speed
  index=(index+1)%8
  if(!index)phrase++
 }
 function cut(){
  if(bus){try{bus.disconnect()}catch{}bus=null}
  at=0
 }
 function reset(){
  cut()
  G.speech?.clear()
  for(let src of playing)try{src.stop()}catch{}
  playing.clear();outdoorMix=stormMix=null;reloadAudio=[];checkAudio=[]
  resetDispatch();squadReply=null
  stopFront()
  voiceUntil=clock
 }
 G.voice={warm,score,cut,reset,mix:volume,last:null,
  duration(key){return dub&&G.prefs.dub==="ar"?reel.cues[key]?.[1]:undefined},
  get ready(){return !!dub||G.prefs.dub==='en'},
  arabic(key,text,person,rate,delay,level,pan,cutoff){return take(key,level,pan,rate,delay,cutoff)},
  local(key,...args){
   const out=take('old_'+key,...args)
   this.last=out?.source||null
   return !!out
  },
  caption(key,text){return G.prefs.lang==='ar'&&PortCaptions[key]?PortCaptions[key]:text},
  name(kind){return G.local(names[kind]||names.u)}
 }
}

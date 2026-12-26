// Wildlife policy: one quiet recording only after nightfall.
// Non-animal environmental and combat audio remain unchanged.
const EchoForestAudio=(()=>{
 const unit=n=>Math.max(0,Math.min(1,n))
 const smooth=(a,b,x)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t)}
 const hourOf=w=>((Number(w.hour)||0)%24+24)%24
 function profile(w){
  const h=hourOf(w)
  const night=h>=20?smooth(20,20.5,h):h<5?1-smooth(4.5,5,h):0
  return {nightBed:night}
 }
 function level(w,natural=1,sheltered=false,fx=1,recovery=1,sealed=false){
  if(sealed)return 0
  return .026*profile(w).nightBed*(.35+.65*unit(natural))*(sheltered?.21:1)*unit(fx)*unit(recovery)
 }
 return {profile,level}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoForestAudio

// Stereo contact recordings remain intact. Point emitters use listener-relative
// 3D coordinates, world geometry muffles them, and reflections follow the room.
function dawnSoundscape(G){
 const player=c.position,o=G.prefs
 let noise=null,place=0,phrase=0,noteAt=-1,reverb=null,atmos=null,sceneAt=-1,breathAt=-1
 const events={notes:0,steps:{},spatial:0,thunder:0,foley:0,wildlife:{}}
 const draw=new V(),inv=new T.Quaternion()
 G.voice.mix=k=>lineTimes[k]?o.speech:o.fx
 const air=()=>G.shelter(player)
 function buffer(){
  if(noise)return noise
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.4),ctx.sampleRate)
  const data=noise.getChannelData(0)
  let a=223765
  for(let i=0;i<data.length;i++){
   a=(Math.imul(a,1664525)+1013904223)>>>0
   data[i]=a/2147483648-1
  }
  return noise
 }
 function tail(){
  if(reverb)return reverb
  if(!ctx.createDelay)return null
  const a=ctx.createGain(),tap=ctx.createDelay(.7),filter=ctx.createBiquadFilter()
  tap.delayTime.value=.073
  filter.frequency.value=2410
  a.gain.value=.21
  tap.connect(filter).connect(a);a.connect(tap);a.connect(master)
  reverb={tap,a,filter};return reverb
 }
 function route(node,pos,vol){
  const amp=ctx.createGain()
  let out=node
  if(pos&&ctx.createPanner){
   const delta=draw.copy(pos).sub(player)
   const distance=delta.length()
   if(distance>1.6){
    const blocked=G.world.occluded?.(player,pos)
    if(blocked){
     const eq=ctx.createBiquadFilter();eq.frequency.value=920;out=out.connect(eq);vol*=.47
    }
   }
   delta.applyQuaternion(inv.copy(c.quaternion).invert())
   const p=ctx.createPanner()
   p.distanceModel='inverse';p.panningModel=G.low?'equalpower':'HRTF';p.refDistance=4.5;p.rolloffFactor=.81;p.maxDistance=115
   if(p.positionX){p.positionX.value=delta.x;p.positionY.value=delta.y;p.positionZ.value=delta.z}
   else p.setPosition(delta.x,delta.y,delta.z)
   out=out.connect(p);events.spatial++
  }
  out.connect(amp);amp.gain.value=vol;amp.connect(master)
  const echo=tail()
  if(echo)amp.connect(echo.tap)
  return amp
 }
 function sound(kind,start,end,level,seconds,delay=0,pos=null,score=false,attack=.008){
  if(!ctx||!master||!run||!ctx.createOscillator||playing.size>50||!(score?o.score:o.fx))return
  const wind=kind==='noise'
  const src=wind?ctx.createBufferSource():ctx.createOscillator()
  let out=src,t=ctx.currentTime+.007+delay,param
  if(wind){
   src.buffer=buffer()
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=.83
   param=filter.frequency;out=src.connect(filter)
  }else{src.type=kind;param=src.frequency}
  param.setValueAtTime(start,t);param.exponentialRampToValueAtTime(Math.max(end,.01),t+seconds)
  const amp=route(out,pos,0).gain,levelMax=level*(score?o.score:o.fx)
  amp.setValueAtTime(0,t)
  amp.linearRampToValueAtTime(levelMax,t+attack)
  amp.exponentialRampToValueAtTime(.00001,t+seconds)
  playing.add(src);src.onended=()=>playing.delete(src)
  src.start(t);src.stop(t+seconds+.01)
 }
 function step(pos,surface,side,effort,npc=false){
  if(!run||!samples)return
  const i=Math.floor(fieldNoise()*6),speed=.92+i*.022
  const level=(npc?.112:.166)*(.52+.48*effort)*(npc?1:1-.52*stance)
  events.steps[surface]=(events.steps[surface]||0)+1
  const dry=surface==='stone'||surface==='ice'
  const key=surface==='glass'?'crunch':surface==='metal'?'boot'+(i%3):(surface==='wood'?'floor':dry?'stride':'leaf')+i
  if(npc)located(key,pos,level,speed)
  else clip(key,level,side*.206,speed,0,dry?10400:5300)
  if(surface==='metal'){
   sound('sine',338,147,level*.23,.24,.012,pos)
   sound('triangle',817,684,level*.071,.14,0,pos)
  }else if(surface==='snow'||surface==='sand'||surface==='ash'){
   const snow=surface==='snow'
   sound('noise',snow?2133:953,snow?699:460,level*(snow?.91:.63),.35,.042,pos)
   if(snow)sound('noise',3233,1130,level*.41,.22,.13,pos)
  }else if(surface==='mud'||surface==='water'){
   sound('noise',535,118,level*.93,.23,0,pos)
   sound('noise',2140,448,level*(surface==='water'?.95:.36),.32,.036,pos)
   sound('sine',131,271,level*.13,.16,.079,pos)
  }else if(surface==='wood')sound('triangle',122,62,level*.28,.27,.021,pos)
  else if(surface==='ice')sound('sine',1002,428,level*.17,.24,.012,pos)
  if(!npc&&i%3===0)clip('fabric',.069*effort,.09*side,1.23+effort*.21,.052)
  G.traces?.contact(pos,surface,side,effort,npc)
 }
 function foley(what,pos){
  events.foley++
  if(what==='door'){
   located('woodHit',pos,.21,1.2);sound('triangle',184,414,.037,.47,0,pos)
   sound('noise',319,690,.115,.43,.1,pos);located('stock',pos,.31,.86,.45)
  }else if(what==='glass'){
   located('shatter',pos,.59,.82+rand()*.24)
   for(let i=0;i<3;i++)sound('sine',1951+i*514,1159+i*282,.046,.19,.12+i*.09,pos)
  }else if(what==='elevator'){
   sound('triangle',58,137,.064,3.26,0,pos,false,.82)
   sound('sine',740,738,.078,.79,2.92,pos)
   located('openGate',pos,.39,.89,.1)
  }else if(what==='drop'){
   located('woodHit',pos,.32,1.07);sound('noise',147,49,.21,.41,.03,pos)
  }else if(what==='shutter')located('openGate',pos,.27,1.37)
 }
 function thunder(){
  events.thunder++
  const v=new V(player.x+9*Math.sin(clock),player.y+6,player.z-7)
  sound('noise',279,52,.87,3.31,0,v)
  sound('noise',716,181,.34,.76,.058,v)
  sound('sine',75,32,.152,2.68,.13,v)
  sound('noise',151,57,.46,2.69,.62,null,false,.34)
 }
 // Each sector supplies a pitch contour, bass and pulse. The harmony changes
 // on the fourth measure, and the drum only enters after contact.
 const theme=G.map.theme||[45,2.21,0,7,10,5,3,12,7,2]
 function music(){
  if(!o.score||clock<noteAt)return
  const [key,interval,...notes]=theme
  const tension=G.inCombat()||G.data.battle
  const start=phrase%notes.length,bar=Math.floor(phrase/notes.length)
  const transpose=[0,-5,3,-2][bar%4],base=key+transpose
  const hz=n=>440*Math.pow(2,(n-69)/12)
  const mix=(clock<voiceUntil?.38:1)*(G.film.active?1.42:1)
  const pitch=hz(base+notes[start])
  sound('sine',pitch*.997,pitch,.053*mix,3.7,0,null,true,.17)
  sound('triangle',pitch*2.007,pitch*2,.012*mix,2.9,.083,null,true,.61)
  if(phrase%2===0){
   sound('triangle',hz(base-12),hz(base-12)*.994,.061*mix,5,0,null,true,.46)
   sound('sine',hz(base+7),hz(base+7)*1.003,.027*mix,4.26,.21,null,true,.82)
  }
  if(tension){
   sound('sine',97,48,.106,.48,.01,null,true)
   sound('noise',271,68,.081,.23,.06,null,true)
  }
  events.notes++;phrase++;noteAt=clock+interval*(tension?.47:1)
  if(phrase%24===0)noteAt+=6.1
 }
 function emit(type,pos){
  if(type==='water'||type==='sea'||type==='falls'){
   const waves=type==='sea'
   sound('noise',waves?526:1073,waves?183:931,type==='falls'?.66:.53,2.97,0,pos,false,waves?.78:.27)
   sound('noise',waves?259:2108,waves?92:1927,.36,2.38,.14,pos,false,.38)
  }else if(type==='motor'||type==='factory'){
   sound('triangle',78,79,.13,3.1,0,pos,false,.56);sound('sine',178,174,.082,2.61,.21,pos,false,.36)
   if(type==='factory')located('steel',pos,.37,.61+rand()*.39,.61)
  }else if(type==='drip'){
   sound('sine',723,1204,.059,.169,.062,pos);sound('noise',606,313,.12,.32,0,pos)
  }else if(type==='steam')sound('noise',3107,1430,.24,1.79,0,pos,false,.28)
  else if(type==='horn')sound('triangle',119,116,.21,2.91,.12,pos,false,.28)
  else if(type==='ice')sound('sine',351,61,.122,1.61,.05,pos,false,.28)
  else if(type==='alarm')sound('triangle',478,479,.059,.72,.04,pos)
 }
 function update(){
  if(!run||!ctx?.createOscillator||!master||G.overlay)return
  if(!atmos||clock<place-.6){place=sceneAt=breathAt=noteAt=-1;atmos=true}
  music()
  if(clock<place)return
  place=clock+.31
  const indoor=air()
  const delay=tail()
  if(delay){
   const canyon=G.map.echo||0
   delay.tap.delayTime.setTargetAtTime(indoor?.061+canyon*.026:.177+canyon*.11,ctx.currentTime,.27)
   delay.a.gain.setTargetAtTime(indoor?.255:.103+canyon*.166,ctx.currentTime,.37)
  }
  if(clock>=sceneAt&&playing.size<37){
   for(const source of G.world.emitters?.()||[]){
    emit(source.type,new V(source.x,source.y,source.z))
   }
   if(!indoor&&G.weather.wind>.85)sound('noise',262+G.weather.wind*161,276,.051*G.weather.wind,2.69,0,null,false,.72)
   sceneAt=clock+1.52+rand()*.87
  }
  if(clock>=breathAt){
   const stress=1-G.state.body.stamina
   if(stress>.19&&clock>=voiceUntil)clip('airOut',.07+.11*stress,.04,.89+.23*stress)
   breathAt=clock+3.92-stress*1.71
  }
 }
 G.foot=(indoors,side,effort)=>{
  const foot=player.clone().setY(G.feet+.02)
  foot.x+=.11*side*Math.cos(yaw);foot.z-=.11*side*Math.sin(yaw)
  step(foot,G.world.surface(foot),side,effort)
  return true
 }
 G.soundscape={update,thunder,step,emit,foley,events,stop(){atmos=null;reverb?.a.disconnect();reverb=null}}
}

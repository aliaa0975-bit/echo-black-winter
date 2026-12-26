// Character performance layer: authored pose curves, cross-faded on state
// changes. Visual only: it cannot change awareness, navigation, damage,
// collisions, or mission rules. Leg and hand targets still use existing IK.
const DawnActorMotion=(()=>{
 const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
 const smooth=t=>(t=clamp(t),t*t*(3-2*t))
 // Channels: pelvis lateral/height/depth, pelvis yaw/roll, chest pitch/yaw/roll,
 // head pitch/yaw/roll. Curves are hand-authored, not motion-capture recordings.
 const zero=()=>Array(11).fill(0), mirror=[true,false,false,true,true,false,true,true,false,true,true]
 const K=(t,...pose)=>[t,pose]
 const clips={
  settled:{loop:true,d:4.8,keys:[K(0,.015,0,.002,.025,.018,.015,-.07,.024,-.016,.13,-.036),K(.28,-.012,-.008,.014,-.045,-.016,-.028,.085,-.032,.033,-.15,.034),K(.62,-.021,-.004,-.003,-.035,-.019,.022,.04,-.022,-.022,-.04,.02),K(1,.015,0,.002,.025,.018,.015,-.07,.024,-.016,.13,-.036)]},
  stroll:{loop:true,d:1.56,keys:[K(0,0,-.012,0,.04,.015,-.025,-.11,-.035,.02,.04,.027),K(.25,.015,-.023,.008,-.06,-.018,.055,.12,.04,-.034,-.05,-.027),K(.5,0,-.01,-.005,-.038,.012,.016,.09,.024,.015,-.04,-.02),K(.75,-.015,-.023,.008,.056,.017,.045,-.12,-.04,-.03,.05,.028),K(1,0,-.012,0,.04,.015,-.025,-.11,-.035,.02,.04,.027)]},
  hurry:{loop:true,d:1.02,keys:[K(0,.005,-.018,.012,.035,.025,.17,-.11,-.045,-.09,.045,.025),K(.25,.016,-.035,.014,-.05,-.018,.10,.13,.052,-.05,-.055,-.027),K(.5,-.005,-.018,.01,-.035,-.024,.17,.11,.045,-.09,-.045,-.025),K(.75,-.016,-.035,.014,.05,.018,.10,-.13,-.052,-.05,.055,.027),K(1,.005,-.018,.012,.035,.025,.17,-.11,-.045,-.09,.045,.025)]},
  notice:{d:.92,keys:[K(0,0,0,0,0,0,-.015,0,0,0,0,0),K(.18,-.018,-.015,-.018,-.02,.035,-.13,.105,.055,-.22,.24,-.075),K(.53,.021,-.026,.024,.07,-.035,.10,-.115,-.045,.11,-.14,.065),K(1,.012,-.012,.01,.025,-.01,.036,-.045,.015,.015,-.06,.015)]},
  listen:{loop:true,d:2.8,keys:[K(0,.02,-.014,0,.035,.02,.04,-.08,-.035,-.035,.26,.08),K(.32,.012,-.019,.004,.05,.025,.08,-.10,-.05,.07,.34,.11),K(.62,-.015,-.012,0,-.045,-.018,.035,.10,.04,-.015,-.32,-.08),K(1,.02,-.014,0,.035,.02,.04,-.08,-.035,-.035,.26,.08)]},
  focus:{d:.8,keys:[K(0,0,-.008,.005,0,0,.032,0,0,-.015,0,0),K(.34,.014,-.034,.019,.03,-.025,.15,-.095,-.045,-.09,.065,.03),K(1,.01,-.02,.012,.02,-.02,.088,-.045,-.035,-.025,.02,.02)]},
  low:{d:.72,keys:[K(0,0,0,0,0,0,0,0,0,0,0,0),K(.26,.018,-.025,.012,.05,-.035,.18,-.07,.07,.13,.08,-.065),K(.62,-.008,-.04,.02,-.02,.015,.14,.04,-.06,-.05,-.04,.045),K(1,.008,-.02,.012,.03,-.01,.08,-.03,.025,.015,.03,-.018)]},
  rise:{d:.72,keys:[K(0,.012,-.029,.01,.015,.02,.12,-.05,.03,.10,.08,-.04),K(.29,-.02,-.018,.012,-.04,-.022,.16,.09,-.055,-.07,-.075,.05),K(.72,.012,-.006,.003,.015,.01,-.06,-.05,.027,.08,.03,-.02),K(1,0,0,0,0,0,.025,0,0,0,0,0)]},
  check:{d:1.05,keys:[K(0,0,0,0,0,0,0,0,0,0,0,0),K(.24,.022,-.013,.014,.06,.03,.07,-.14,-.05,.25,.17,.11),K(.57,-.008,-.016,.006,-.04,-.025,.04,.08,.035,.17,-.18,-.075),K(1,0,-.004,0,0,0,.02,0,0,.015,0,0)]},
  alarm:{d:1.04,keys:[K(0,0,0,0,0,0,0,0,0,0,0,0),K(.10,-.025,-.04,-.035,-.035,.045,-.13,.18,.086,-.19,.18,-.09),K(.31,.026,-.035,.018,.07,-.03,.26,-.18,-.09,.19,-.12,.07),K(.65,.007,-.012,.008,.025,.016,.065,-.08,.03,-.06,.09,-.023),K(1,0,0,0,0,0,0,0,0,0,0,0)]},
  recoilFace:{d:.85,keys:[K(0,...zero()),K(.12,-.004,-.007,0,0,0,.04,.045,.025,-.17,.10,-.07),K(.38,.007,-.013,.004,0,0,.08,-.03,-.035,.19,-.08,.05),K(.72,0,-.005,0,0,0,.04,.02,0,.04,0,.02),K(1,...zero())]},
  converse:{loop:true,d:2.4,keys:[K(0,.012,-.004,.003,.03,.018,-.025,-.1,.023,-.02,.23,-.045),K(.27,.024,-.014,.012,.06,.026,.085,-.14,-.046,.11,.1,.08),K(.48,-.008,-.008,-.004,-.04,-.015,.025,.075,.03,-.09,-.12,-.03),K(.78,-.016,-.005,.005,-.05,-.02,.045,.11,.048,.055,-.19,.06),K(1,.012,-.004,.003,.03,.018,-.025,-.1,.023,-.02,.23,-.045)]},
  vocalAccent:{loop:true,d:1.14,keys:[K(0,0,0,0,0,0,.032,.028,.01,-.11,.06,-.045),K(.18,0,-.004,.004,.01,0,.098,-.065,-.026,.135,-.06,.03),K(.44,0,0,0,0,0,.045,.08,.032,-.055,.10,.055),K(.74,0,-.007,.003,-.01,0,.086,-.051,-.02,.075,-.084,-.035),K(1,0,0,0,0,0,.032,.028,.01,-.11,.06,-.045)]},
  listenReply:{loop:true,d:2.8,keys:[K(0,.008,-.007,0,.02,.012,.025,-.04,.025,-.025,.09,-.025),K(.19,.017,-.012,.005,.04,-.018,.07,-.08,.038,.12,.065,-.04),K(.35,.009,-.01,.003,.025,-.006,.04,-.03,.015,-.04,.05,-.018),K(.58,-.012,-.008,-.004,-.02,.015,.035,.065,-.029,.055,-.08,.03),K(1,.008,-.007,0,.02,.012,.025,-.04,.025,-.025,.09,-.025)]},
  settleFoot:{d:.86,keys:[K(0,...zero()),K(.18,.024,-.035,.017,.045,-.034,.11,-.07,.06,-.07,.05,-.045),K(.48,-.015,-.012,-.009,-.039,.026,-.06,.045,-.038,.045,-.035,.025),K(1,...zero())]},
  turnBody:{loop:true,d:1.7,keys:[K(0,.004,-.012,0,.03,.02,.055,-.06,-.027,.012,.11,.028),K(.28,.021,-.025,.011,.065,-.03,.085,-.12,.041,-.045,.21,-.04),K(.66,-.013,-.008,-.006,-.035,.024,.03,.09,-.035,.035,-.12,.028),K(1,.004,-.012,0,.03,.02,.055,-.06,-.027,.012,.11,.028)]},
  guardedBreath:{loop:true,d:2.7,keys:[K(0,0,-.009,0,0,0,.035,-.014,.012,-.02,.025,0),K(.32,.006,-.017,.006,.015,-.008,.079,-.032,.026,-.062,.052,-.02),K(.64,-.003,-.006,0,-.018,.01,.024,.025,-.018,.035,-.04,.018),K(1,0,-.009,0,0,0,.035,-.014,.012,-.02,.025,0)]},
  idleShift:{d:2.2,keys:[K(0,...zero()),K(.25,.028,-.016,.015,.075,.034,-.07,.15,-.085,.1,-.24,.09),K(.53,-.017,-.024,-.005,-.04,-.025,.07,-.17,.055,-.12,.28,-.10),K(.78,-.03,-.013,.009,-.06,-.035,.045,-.07,.035,.035,.07,-.03),K(1,...zero())]}
 }
 const stateClip={station:'settled',watch:'settled',warm:'settled',chat:'converse',return:'stroll',patrol:'stroll',search:'stroll',sweep:'listen',listen:'listen',notice:'notice',recognize:'notice',hold:'focus',overwatch:'focus',peek:'rise',lean:'focus',cover:'hurry',flank:'hurry',retreat:'hurry',evade:'hurry',duck:'low',hunker:'low',withdraw:'low',reload:'low',check:'check',recover:'check'}
 function sample(name,t,out=zero()){
  const clip=clips[name]||clips.settled,k=clip.keys
  const u=clip.loop?((t/clip.d)%1+1)%1:clamp(t/clip.d)
  let i=1;while(i<k.length-1&&k[i][0]<u)i++
  const [start,a]=k[i-1],[end,b]=k[i],f=smooth((u-start)/(end-start))
  for(let j=0;j<out.length;j++)out[j]=mix(a[j],b[j],f)
  return out
 }
 function create(seed,voice=0){
  const trait=clamp(seed),style=(Math.floor(trait*103)+voice)%4
  return {style,tempo:.85+trait*.31,amplitude:.88+trait*.22,side:style%2?-1:1,phase:trait*3.7+voice*.37,
   current:'settled',pending:'settled',pendingAt:0,started:-trait*3.3,changed:-10,from:zero(),base:zero(),target:zero(),pose:zero(),overlay:zero(),voicePose:zero(),voiceWeight:0,voiceActive:false,voiceAt:0,breathing:0,travel:0,stopAt:-100,turnWeight:0,turnPose:zero(),breathPose:zero(),stopPose:zero(),
   nextGesture:2.6+trait*6.8,gestureAt:-100,gestureId:style%3,gestureWeight:0,gesturePhase:0,
   expression:{jaw:0,brow:0,blink:0,gazeX:0,gazeY:0},event:null,eventAt:-1e6,eventStamp:-1e6,idleAt:-1e6,nextIdle:3+trait*5,elapsed:0}
 }
 function step(m,input,dt){
  const now=m.elapsed+=clamp(dt,0,.12),moving=input.speed>.2
  let name=stateClip[input.state]||'settled'
  if(moving&&['settled','listen','check'].includes(name))name=input.speed>2?'hurry':'stroll'
  if(!moving&&['stroll','hurry'].includes(name))name='settled'
  // Keep the existing action names. Faster steps carry a visibly different
  // upper-body silhouette rather than resampling a slow walking cycle.
  const speed=Number.isFinite(input.speed)?input.speed:0
  const strideRate=clamp((speed-1.65)/1.1)
  const turn=clamp(Math.abs(input.turn||0)/2.6)
  const beforeTravel=m.travel
  m.travel=mix(m.travel,Number(moving),1-Math.exp(-dt*9))
  if(beforeTravel>=.5&&m.travel<.5)m.stopAt=now
  m.turnWeight=mix(m.turnWeight,turn*(1-.55*m.travel),1-Math.exp(-dt*8))
  m.breathing=mix(m.breathing,clamp(speed/2.7),1-Math.exp(-dt*(moving?1.6:.65)))
  if(input.low&&name!=='notice'&&name!=='check')name='low'
  if(!moving&&!input.low&&input.talking&&name==='settled')name='converse'
  if(!moving&&!input.low&&input.listening&&name==='converse'&&!input.voicing)name='listenReply'
  if(name!==m.pending){m.pending=name;m.pendingAt=now}
  const urgent=['notice','low','rise','focus'].includes(name), dwell=urgent?.045:.16
  if(name!==m.current&&now-m.pendingAt>=dwell){m.from.splice(0,11,...m.base);m.current=name;m.changed=now;m.started=now}
  // Synchronized stepping is determined by the grounded gait, not by a second
  // oscillator. Performance curves only move the body above those foot plants.
  const clip=clips[m.current]
  const t=(m.current==='stroll'||m.current==='hurry')&&Number.isFinite(input.stride)?input.stride/(2*Math.PI)*clip.d:(now-m.started)*m.tempo+(clip.loop?m.phase:0)
  sample(m.current,t,m.target)
  if(m.current==='stroll'&&strideRate>0){
   sample('hurry',Number.isFinite(input.stride)?input.stride/(2*Math.PI)*clips.hurry.d:t,m.turnPose)
   for(let i=0;i<11;i++)m.target[i]=mix(m.target[i],m.turnPose[i],strideRate)
  }
  sample('turnBody',now*m.tempo+m.phase,m.turnPose)
  sample('guardedBreath',now*(.75+.57*m.breathing)*m.tempo+m.phase,m.breathPose)
  sample('settleFoot',now-m.stopAt,m.stopPose)
  const f=smooth((now-m.changed)/(urgent?.22:.34)),aim=clamp(input.ready||0),walk=clamp(input.speed/2.5)
  let overlay='none'
  if(Number.isFinite(input.reaction)&&input.reaction>m.eventStamp){m.eventStamp=input.reaction;m.event=input.reactionKind==='hurt'?'recoilFace':'alarm';m.eventAt=now}
  if(m.event&&now-m.eventAt>clips[m.event].d/m.tempo)m.event=null
  if(!moving&&!input.low&&aim<.1&&name==='settled'&&now>=m.nextIdle){m.idleAt=now;m.nextIdle=now+5.2+m.phase*.62}
  if(m.event){overlay=m.event;sample(m.event,(now-m.eventAt)*m.tempo,m.overlay)}
  else if(!moving&&now-m.idleAt<clips.idleShift.d&&aim<.1&&name==='settled'){overlay='idleShift';sample(overlay,(now-m.idleAt)*m.tempo,m.overlay)}
  else m.overlay.fill(0)
  // A real utterance animates breathing, neck and shoulders even while a
  // character is in another game state. The separate layer is cosmetic and
  // never changes the selected action or leg/hand IK target.
  const voiced=!!input.voicing
  if(voiced&&!m.voiceActive)m.voiceAt=now
  m.voiceActive=voiced
  m.voiceWeight+=(Number(voiced)-m.voiceWeight)*(1-Math.exp(-dt*(voiced?11:5)))
  sample('vocalAccent',(now-m.voiceAt)*m.tempo,m.voicePose)
  // Expression is deterministic but individual. Irregular short blinks,
  // a speech envelope and a sustained reaction are driven by the actual
  // character state, not by proximity or a new gameplay sensor.
  const syllable=.48+.23*Math.sin(now*19.3*m.tempo+m.phase)+.19*Math.sin(now*31.7+m.phase*2)
  const ex=m.expression
  const blinkPeriod=3.1+m.phase*.47
  const blinkTime=(now+m.phase*1.17)%blinkPeriod
  const blink=Math.max(0,1-Math.abs(blinkTime-.082)/.082)
  const eventPulse=m.event?Math.max(0,1-(now-m.eventAt)/.9):0
  const jaw=clamp(m.voiceWeight*syllable+eventPulse*.22+m.breathing*.09)
  const brow=clamp(.10+.52*aim+.48*eventPulse+.10*m.breathing)
  const gazeTime=now/(.83+m.tempo*.51)+m.phase
  const gazeA=Math.floor(gazeTime),gazeF=smooth(clamp((gazeTime-gazeA)*5))
  const gaze=axis=>mix(Math.sin(gazeA*2.71+m.phase*3+axis),Math.sin((gazeA+1)*2.71+m.phase*3+axis),gazeF)
  ex.jaw=mix(ex.jaw,jaw,1-Math.exp(-dt*18))
  ex.brow=mix(ex.brow,brow,1-Math.exp(-dt*8))
  ex.blink=blink
  ex.gazeX=mix(ex.gazeX,gaze(0)*(1-.82*aim),1-Math.exp(-dt*12))
  ex.gazeY=mix(ex.gazeY,gaze(2.13)*.63*(1-.7*aim),1-Math.exp(-dt*10))
  // Small non-combat acting gestures (conversation, collar adjustment, rest).
  // Release immediately on active gameplay, jumping or a new low stance.
  const allowed=!!input.gestureAllowed&&!input.listening&&!moving&&!input.low&&aim<.15&&!m.event
  if(allowed&&now>=m.nextGesture){
   m.gestureAt=now;m.gestureId=(m.gestureId+1)%3
   m.nextGesture=now+4.8+m.phase*.85
  }
  const age=now-m.gestureAt
  const gesture=allowed?smooth(age/.25)*(1-smooth((age-.54)/.46)):0
  m.gestureWeight=mix(m.gestureWeight,gesture,1-Math.exp(-dt*(allowed?12:24)))
  m.gesturePhase=clamp(age/.99)
  const voiceMix=m.voiceWeight*(m.current==='converse'?.24:1)*(1-.45*aim)
  // Maintain a continuous blend even when input changes faster than a clip.
  // Keep camera-facing character poses within the original IK reach.
  for(let i=0;i<11;i++){
   m.base[i]=mix(m.from[i],m.target[i],f)
   const signed=mirror[i]?m.side:1
   const scale=(i<5?1-.65*aim:1-.38*aim)*(1-.22*walk)*m.amplitude
   const sustained=m.breathPose[i]*(.41+.38*m.breathing)*(1-.5*walk)
   const turnLayer=m.turnPose[i]*m.turnWeight*(1-.72*aim)*.58
   const stopLayer=m.stopPose[i]*(1-.7*aim)*.64
   const goal=(m.base[i]+sustained+turnLayer+stopLayer+m.voicePose[i]*voiceMix+m.overlay[i]*(overlay==='alarm'?.85:overlay==='recoilFace'?.82:.72))*signed*scale
   m.pose[i]=mix(m.pose[i],goal,1-Math.exp(-dt*(overlay==='alarm'?16:9)))
  }
  return m.pose
 }
 return {create,step,sample,clips,stateClip}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DawnActorMotion

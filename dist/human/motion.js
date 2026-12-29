// Recorded human samples drive all layers. Periodic motion uses a common support
// phase, not elapsed animation time. Transients retain measured timing and
// blend with the base pose independently of foot placement and aim.
function echoPerformance(bank){
 const {table,read,length}=bank,clips=table.clips,count=table.fields.length
 const raw=read(Int16Array,0,length/2),scale=1/table.scale
 const N=()=>new Float32Array(count),fade=T.MathUtils.smoothstep
 const IX=Object.fromEntries(table.fields.map((name,i)=>[name,i]))
 function sample(name,t,out){
  const clip=clips[name],n=clip.count,o=clip.offset
  const u=clip.loop?(t-Math.floor(t))*n:clamp(t,0,1)*(n-1)
  const k=Math.floor(u),f=u-k,d=f*f,m=d*f
  const ix1=o+count*k
  const ix0=k?ix1-count:clip.loop?o+count*(n-1):o
  const ix2=k<n-1?ix1+count:clip.loop?o:ix1
  const ix3=k<n-2?ix1+2*count:clip.loop?o+count*((k+2)%n):o+count*(n-1)
  const a=(-.5*f+d-.5*m)*scale,b=(1-2.5*d+1.5*m)*scale
  const c=(.5*f+2*d-1.5*m)*scale,e=(.5*m-.5*d)*scale
  for(let i=0;i<count;i++){
   out[i]=raw[ix0+i]*a+raw[ix1+i]*b+raw[ix2+i]*c+raw[ix3+i]*e
  }
  return out
 }
 // The capture cycles are aligned on alternating contacts. Find each
 // leg's own unsupported interval; do not read its lift off the body clock.
 const swings={}
 const samplePose=N()
 const footHeight=(pose,k)=>pose[13]+pose[k+1]-.147*Math.sin(pose[k+3])
 for(const [name,clip] of Object.entries(clips)){
  if(!clip.loop)continue
  swings[name]=[0,1].map(i=>{
   const k=16+12*i, n=clip.count, half=i===0?0:n/2
   const supported=j=>raw[clip.offset+count*((j+n)%n)+k+7]>table.scale*.5
   let support=half
   // Packed speed-based contact can begin a few samples either side of
   // the source cut after resampling. Search around the expected stance.
   for(let d=1;d<=n/6&&!supported(support);d++){
    if(supported(half+d))support=half+d
    else if(supported(half-d))support=half-d
   }
   if(!supported(support))return null
   let start=support
   while(start<support+n&&supported(start))start++
   let end=start
   while(end<support+n&&!supported(end))end++
   if(end-start<n*.2||!supported(end))return null
   sample(name,start/n,samplePose)
   const lift=footHeight(samplePose,k), toe=samplePose[k+3]
   const x=samplePose[k],z=samplePose[k+2]
   sample(name,end/n,samplePose)
   return {start:start/n,end:end/n,lift,land:footHeight(samplePose,k),toe,heel:samplePose[k+3],
    x,z,endX:samplePose[k],endZ:samplePose[k+2]}
  })
 }
 function swing(name,i,u,out){
  const cut=swings[name]?.[i]
  if(!cut){out.fill(0);return}
  const k=16+12*i
  sample(name,cut.start+(cut.end-cut.start)*u,samplePose)
  out[0]=Math.max(0,footHeight(samplePose,k)-(cut.lift+(cut.land-cut.lift)*u))
  out[1]=samplePose[k+3]-(cut.toe+(cut.heel-cut.toe)*u)
  if(out.length>2){
   out[2]=samplePose[k]-(cut.x+(cut.endX-cut.x)*u)
   out[3]=samplePose[k+2]-(cut.z+(cut.endZ-cut.z)*u)
   out[4]=samplePose[k+5]
  }
 }
 function swingPose(m,i,u,out){
  swing(m.a,i,u,out)
  if(m.b&&m.mix>.001){
   swing(m.b,i,u,m.swing)
   mix(out,m.swing,m.mix)
  }
  if(m.cross<1&&m.prior){
   swing(m.prior,i,u,m.swing)
   if(m.priorB&&m.priorMix>.001){
    swing(m.priorB,i,u,m.swingBlend)
    mix(m.swing,m.swingBlend,m.priorMix)
   }
   mix(out,m.swing,1-fade(m.cross,0,1))
  }
 }
 function mix(dst,source,k){
  for(let i=0;i<dst.length;i++)dst[i]+=(source[i]-dst[i])*k
 }
 // The swing leg commits to a take at lift-off. A direction change may
 // redirect its destination, but cannot replace its motion mid-stride.
 function lockSwing(m,i,out){
  out.a=m.a;out.b=m.b;out.mix=m.mix
  const a=swings[m.a]?.[i],b=swings[m.b]?.[i]
  if(!a&&!b)return 0
  const first=a??b,second=b??first
  const span=first.end-first.start,next=second.end-second.start
  return 2*(span+(next-span)*m.mix)
 }
 function lockedSwing(m,step,i,u,out){
  swing(step.a,i,u,out)
  if(step.b&&step.mix>.001){
   swing(step.b,i,u,m.locked)
   mix(out,m.locked,step.mix)
  }
 }
 function choose(h,a){
  const f=h.feet,s=f.speed*1.0/(a.scale.y||1),r=h.variant
  const lateral=Math.abs(f.side),back=f.forward<-.24
  const pilot=h.pilotGait
  const forwardRun=pilot&&(r%2&&clips.runOpen?'runOpen':clips.runAccad?'runAccad':null)||'run'
  const backwardRun=pilot&&(r%2&&clips.backRunOpen?'backRunOpen':clips.backRun?'backRun':null)
  const jog=pilot&&(r%2&&clips.jogNeutral?'jogNeutral':clips.jogLoaded?'jogLoaded':null)||'jog'
  const lateralRun=f.side>=0?'sideRunLeft':'sideRunRight'
  const injuredRun=h.limpSide>0?'limpRunLeft':'limpRunRight'
  let near,far,blend=0
  if(f.crawl>.22){near='crawl'}
  else if(f.adjusting||s<.31&&f.turning){near='turn'}
  else if(f.slope>.19&&s<2.1){near='climb'}
  else if(f.slope<-.19&&s<2.1){near='descend'}
  else if(pilot&&clips.crouchedRun&&f.knee>.26&&s>1.35&&!back&&lateral<.64){
   near='crouchedRun';far='stalk';blend=.24*(1-fade(s,1.35,1.9))
  }else if(pilot&&clips[injuredRun]&&h.limp>.24&&s>1.35&&!back&&lateral<.54){
   near=s>2.25&&clips.runAccad?'runAccad':'favour';far=injuredRun;blend=.94*fade(h.limp,.24,.79)
  }else if(pilot&&clips[lateralRun]&&lateral>.64&&s>1.35){
   near=h.caution>.55?'edge':'shuffle';far=lateralRun;blend=fade(s,1.25,2.2)*.91
  }else if(pilot&&clips[lateralRun]&&clips.runAccad&&lateral>.27&&s>1.9){
   near=back&&backwardRun?backwardRun:forwardRun;far=lateralRun
   blend=fade(lateral,.27,.66)*.63
  }else if(pilot&&clips.bentRun&&clips.runAccad&&h.fatigue>.56&&s>1.8&&!back){
   near='runAccad';far='bentRun';blend=.7*fade(h.fatigue,.56,.94)
  }else if(h.limp>.22&&s<1.67&&!back&&lateral<.6){near='favour'}
  else if(lateral>.66&&Math.abs(f.forward)<.76){
   near=h.caution>.55?'edge':'shuffle';far=back?'back':'jog';blend=fade(s,1.36,3.1)*.57
  }else if(back&&backwardRun&&lateral<.56){
   near='back';far=backwardRun;blend=fade(s,1.58,2.54)
  }else if(back){
   near='back';far='edge';blend=fade(lateral,.31,.8)*.86
  }else if(s<.99){
   near=h.caution>.54?'stalk':h.load>.65?'heavy':'slow'
   far=r===2?'hike':'walk';blend=fade(s,.57,1.22)
  }else if(s<1.65){
   near=r===2?'hike':r===3&&!a.alert?'march':'walk'
   far='stride';blend=fade(s,1.22,1.72)
  }else if(s<2.57){
   near='stride';far=r===1?'lope':jog;blend=pilot?fade(s,1.59,2.27):fade(s,1.69,2.36)
  }else if(s<3.36){
   near=r===1?'lope':jog;far=forwardRun;blend=pilot?fade(s,2.38,3.28):fade(s,2.49,3.3)
  }else{
   near=pilot&&r%2===0&&h.load>.32&&clips.runLoaded?'runLoaded':forwardRun
   far=pilot&&clips.sprintAccad?'sprintAccad':'rush'
   blend=pilot?fade(s,3.36,4.28)*.72:fade(s,3.36,4.12)*.67
  }
  const m=h.motion
  m.a=near;m.b=far;m.mix=blend
  const first=clips[near],second=clips[far]||first
  m.metres=first.metres+(second.metres-first.metres)*blend
  m.duration=first.duration+(second.duration-first.duration)*blend
  m.direction=near==='back'||near===backwardRun?-1:1
  m.side=near==='shuffle'||near==='edge'
  return m
 }
 // Action time is owned by this stack until its end. A panic or injury
 // can interrupt an idle gesture, never the other way round.
 function event(h,key,priority=1,rate=1,strength=1){
  const m=h.motion,prev=m.action
  if(prev&&prev.priority>priority&&prev.u<.74)return false
  if(prev&&prev.key===key&&prev.u<.58)return false
  if(m.reactionBlend){
   m.reactionBlend.strength=prev?m.strength:0
   if(m.reactionBlend.strength>0)m.reactionBlend.source.set(m.overlay)
  }
  const duration=clips[key].duration/rate
  m.action={key,priority,t:0,duration,strength,u:0}
  return true
 }
 function init(h){
  h.motion={idle:N(),cycle:N(),blend:N(),overlay:N(),body:N(),old:N(),
   swing:new Float32Array(2),swingBlend:new Float32Array(2),locked:new Float32Array(5),
   a:'walk',b:null,mix:0,age:0,clock:h.seed*2.9,shift:0,
   last:'',prior:'',priorB:null,priorMix:0,cross:1,interrupted:false,idleAt:0,idleNo:0,
   idleName:['stand','rest','shift','scan'][h.variant],action:null,
   reactionBlend:h.pilotGait?{source:N(),strength:0}:null,
   torso:h.pilotGait?{phase:0,prior:N(),from:N(),speed:new Float32Array(13),offset:new Float32Array(13),
    drift:new Float32Array(13),entry:0,searches:0,cost:0,base:0,
    candidate:N(),ahead:N(),reference:N(),weight:0}:null}
  h.clip=h.motion.idleName
 }
 function pair(m,out,a,b,blend,t){
  sample(a,t,out)
  if(b&&blend>.001){sample(b,t,m.blend);mix(out,m.blend,blend)}
 }
 // Keep the selected movement family, timing of each boot and root travel.
 // Search only a small neighbourhood of the recorded entry for the trunk.
 // All packed cycles have alternating contacts and 48 resampled poses.
 function matchEntry(m,t,f,dt){
  t.entry=0
  if(!m.last||m.action||dt<=0||dt>.07||f.move<.72||f.speed<1.65||!f.moving)return
  let phaseStep=f.phase-t.phase
  if(phaseStep<-.5)phaseStep++
  if(!(phaseStep>0&&phaseStep<=.16))return
  const pose=t.candidate,next=t.ahead
  const n=clips[m.a].count
  pair(m,t.reference,m.a,m.b,m.mix,t.phase)
  t.searches++
  for(let j=0;j<=6;j++){
   const frames=j%2?(j+1)/2:-j/2
   const offset=frames/n
   pair(m,pose,m.a,m.b,m.mix,t.phase+offset)
   // A candidate may not swap the supporting foot or cross toe-off.
   if((pose[23]>.5)!==(t.reference[23]>.5)||(pose[35]>.5)!==(t.reference[35]>.5))continue
   pair(m,next,m.a,m.b,m.mix,t.phase+offset+phaseStep)
   let cost=.037*frames*frames
   for(let i=0;i<13;i++){
    const scale=i<2||i>10?30:8
    const error=(pose[i]-t.prior[i])*scale
    const velocity=((next[i]-pose[i])/dt-t.speed[i])*.04*scale
    cost+=error*error+velocity*velocity
   }
   // Use local ankle positions as a soft gait compatibility constraint.
   for(let i=16;i<=18;i++){
    const right=(pose[i]-t.prior[i])*3,left=(pose[i+12]-t.prior[i+12])*3
    cost+=right*right+left*left
   }
   if(!j)t.base=t.cost=cost
   else if(cost<t.cost){t.cost=cost;t.entry=offset}
  }
 }
 function play(h,a,dt){
  const m=h.motion,f=h.feet
  m.clock+=dt*(.93+.14*h.seed)
  m.age+=dt
  if(m.clock>clips[m.idleName].duration){
   m.clock=0
   m.idleNo++
   m.idleName=(a.alert||a.activityName==='listen')?'scan':
    ['stand','shift','rest','shift','scan'][(h.variant+m.idleNo)%5]
  }
  const q=m.clock/clips[m.idleName].duration
  sample(m.idleName,q,m.idle)
  // A transient's ending posture can differ from its beginning. Fade
  // back to neutral before a different idle is selected.
  const idleMask=fade(q,0,.16)*(1-fade(q,.79,1))
  for(let i=0;i<13;i++)m.idle[i]*=idleMask
  const torso=m.torso
  const displacedBlend=torso&&m.lastB&&m.b&&m.lastB!==m.b&&Math.min(m.lastMix,m.mix)>.24
  const changed=m.last!==m.a||displacedBlend
  if(changed){
   if(torso)matchEntry(m,torso,f,dt)
   m.interrupted=!!(torso&&m.cross<1)
   // Explicit starts, stops and reactions own their momentum.
   if(torso)torso.carry=m.interrupted&&!m.action
   if(m.interrupted)m.old.set(m.cycle)
   m.cross=m.last?0:1;m.prior=m.last;m.priorB=m.lastB;m.priorMix=torso?torso.weight:m.lastMix
  }
  if(torso){
   // A speed threshold can move the blend by nearly half a clip in one
   // tick. Ease only the torso. The stride and swing use the resolved mix.
   torso.weight=changed||m.lastB!==m.b?m.mix:
    torso.weight+(m.mix-torso.weight)*(1-Math.exp(-dt*26))
  }
  m.last=m.a;m.lastB=m.b;m.lastMix=m.mix
  pair(m,m.cycle,m.a,m.b,m.mix,f.phase)
  const duration=.19
  if(torso){
   const bias=torso.entry*(1-fade(m.cross+dt/duration,0,1))
   if(bias||Math.abs(torso.weight-m.mix)>.0001){
    pair(m,torso.candidate,m.a,m.b,torso.weight,f.phase+bias)
    for(let i=0;i<13;i++)m.cycle[i]=torso.candidate[i]
   }
  }
  if(changed&&torso?.carry){
   pair(m,torso.from,m.a,m.b,m.mix,dt>0?torso.phase+torso.entry:f.phase)
   for(let i=0;i<torso.offset.length;i++){
    torso.offset[i]=m.old[i]-torso.from[i]
    const incoming=dt>0?(m.cycle[i]-torso.from[i])/dt:0
    // Prevent a long frame or a noisy capture channel from adding a spike.
    const limit=i<2||i>10?.65:6
    torso.drift[i]=clamp(torso.speed[i]-incoming,-limit,limit)
   }
  }
  if(m.cross<1){
   m.cross=Math.min(1,m.cross+dt/duration)
   if(!m.interrupted)pair(m,m.old,m.prior,m.priorB,m.priorMix,f.phase)
   const u=m.cross,decay=1-fade(u,0,1)
   if(torso?.carry){
    // Preserve outgoing torso momentum across the interruption. The
    // correction and its velocity vanish at the end of the crossfade.
    const carry=duration*u*(1-u)**2
    for(let i=0;i<torso.offset.length;i++)
     m.cycle[i]+=decay*torso.offset[i]+carry*torso.drift[i]
    for(let i=torso.offset.length;i<count;i++)m.cycle[i]+=(m.old[i]-m.cycle[i])*decay
   }else mix(m.cycle,m.old,decay)
  }
  if(torso){
   if(dt>0){
    for(let i=0;i<torso.speed.length;i++)
     torso.speed[i]=(m.cycle[i]-torso.prior[i])/dt
   }
   torso.phase=f.phase
   torso.prior.set(m.cycle)
  }
  // A wounded runner still covers distance with the underlying run.
  // Blend the measured weight transfer above the hips without retiming
  // the swing legs or moving the anchor of a planted shoe.
  if(!(m.b==='limpRunLeft'||m.b==='limpRunRight')&&h.limp>.01&&f.speed>=1.6&&f.forward>.36&&f.knee<.52&&f.crawl<.2){
   sample('favour',f.phase,m.blend)
   const amount=.39*h.limp*fade(f.speed,1.6,2.08)
   for(let i=0;i<11;i++)m.cycle[i]+=(m.blend[i]-m.cycle[i])*amount
  }
  m.body.set(m.idle)
  mix(m.body,m.cycle,f.move)
  m.strength=0
  h.clip=f.move>.23?(m.mix>.52?m.b:m.a):m.idleName
  const x=m.action
  if(x){
   x.t+=dt
   const u=x.u=Math.min(1,x.t/x.duration)
   sample(x.key,u,m.overlay)
   m.strength=x.strength*fade(u,0,.124)*(1-fade(u,.69,1))
   const reaction=m.reactionBlend
   if(reaction?.strength>0){
    // Start the new event on time while fading the interrupted additive pose.
    const outgoing=reaction.strength*(1-fade(x.t,0,Math.min(.095,x.duration*.4)))*(1-m.strength)
    if(outgoing>0){
     m.strength+=outgoing
     mix(m.overlay,reaction.source,outgoing/m.strength)
    }else reaction.strength=0
   }
   if(m.strength>.11)h.clip=x.key
   if(u>=1)m.action=null
  }
  return m
 }
 return {init,event,choose,play,sample,swingPose,lockSwing,lockedSwing,clips,IX}
}

// The CMU samples drive all layers. Periodic motion uses a common support
// phase, not elapsed animation time. Transients retain measured timing and
// blend with the base pose independently of foot placement and aim.
function echoPerformance(bank){
 const {table,read,length}=bank,clips=table.clips,count=table.fields.length
 const raw=read(Int16Array,0,length/2),scale=1/table.scale
 const N=()=>new Float32Array(count),fade=T.MathUtils.smoothstep
 const IX=Object.fromEntries(table.fields.map((name,i)=>[name,i]))
 // Per-take mean from the same samples as the within-step speed.
 // The total path also contains any drift in heading over the take.
 const meanSpeed={}
 for(const [key,take] of Object.entries(clips)){
  let speed=0
  for(let i=0;i<take.count;i++)speed+=raw[take.offset+i*count+15]
  meanSpeed[key]=speed*scale/take.count
 }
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
 function mix(dst,source,k){
  for(let i=0;i<count;i++)dst[i]+=(source[i]-dst[i])*k
 }
 function choose(h,a){
  const f=h.feet,s=f.speed*1.0/(a.scale.y||1),r=h.variant
  const lateral=Math.abs(f.side),back=f.forward<-.24
  let near,far,blend=0
  const walking=r===2?'hike':r===3&&!a.alert?'march':'walk'
  if(f.crawl>.22){near='crawl'}
  else if(f.adjusting||s<.31&&f.turning){near='turn'}
  else if(f.slope>.19&&s<2.1){near='climb'}
  else if(f.slope<-.19&&s<2.1){near='descend'}
  else if(h.limp>.22&&s<1.67){near='favour'}
  else if(lateral>.66&&Math.abs(f.forward)<.76){
   near=h.caution>.55?'edge':'shuffle';far=back?'back':'jog';blend=fade(s,1.36,3.1)*.57
  }else if(back){
   near='back';far='edge';blend=fade(lateral,.31,.8)*.86
  }else if(s<1.12){
   near=h.caution>.54?'stalk':h.load>.65?'heavy':'slow'
   far=walking;blend=fade(s,.53,1.12)
  }else if(s<1.65){
   near=walking
   far='stride';blend=fade(s,1.16,1.65)
  }else if(s<2.57){
   near='stride';far=r===1?'lope':'jog';blend=fade(s,1.69,2.36)
  }else if(s<3.36){
   near=r===1?'lope':'jog';far='run';blend=fade(s,2.49,3.3)
  }else{
   near='run';far='rush';blend=fade(s,3.36,4.12)*.67
  }
  const m=h.motion
  m.a=near;m.b=far;m.mix=blend
  const first=clips[near],second=clips[far]||first
  m.metres=first.metres+(second.metres-first.metres)*blend
  m.duration=first.duration+(second.duration-first.duration)*blend
  m.meanSpeed=meanSpeed[near]+((meanSpeed[far]??meanSpeed[near])-meanSpeed[near])*blend
  const march=near==='march'?1-blend:far==='march'?blend:0
  const casual=.71*march
  m.meanSpeed+=(meanSpeed.walk-m.meanSpeed)*casual
  m.duration+=(clips.walk.duration-m.duration)*casual
  m.metres+=(clips.walk.metres-m.metres)*casual
  m.direction=near==='back'?-1:1
  m.side=near==='shuffle'||near==='edge'
  return m
 }
 // Action time is owned by this stack until its end. A panic or injury
 // can interrupt an idle gesture, never the other way round.
 function event(h,key,priority=1,rate=1,strength=1){
  const m=h.motion,prev=m.action
  if(prev&&prev.priority>priority&&prev.u<.74)return false
  if(prev&&prev.key===key&&prev.u<.58)return false
  const duration=clips[key].duration/rate
  // An impact or curb can interrupt an action at full amplitude. Preserve
  // the last evaluated upper body, even through consecutive interruptions.
  const residual=prev?m.strength:0
  if(residual>.00001)m.interrupt.set(m.overlay)
  m.action={key,priority,t:0,duration,strength,u:0,residual}
  return true
 }
 function init(h){
  h.motion={idle:N(),cycle:N(),blend:N(),overlay:N(),interrupt:N(),body:N(),old:N(),
   a:'walk',b:null,mix:0,age:0,clock:h.seed*2.9,shift:0,
   last:'',prior:'',priorB:null,priorMix:0,cross:1,idleAt:0,idleNo:0,
   idleName:['stand','rest','shift','scan'][h.variant],action:null}
  h.clip=h.motion.idleName
 }
 function pair(m,out,a,b,blend,t){
  sample(a,t,out)
  if(b&&blend>.001){sample(b,t,m.blend);mix(out,m.blend,blend)}
  // The recorded march has an extended lead knee and free arm swing.
  // A loaded rifle patrol uses its timing with a more relaxed walking
  // pass. Apply it to the whole pose so the upper and lower halves agree.
  const march=a==='march'?1-blend:b==='march'?blend:0
  if(march>.001){sample('walk',t,m.blend);mix(out,m.blend,.71*march)}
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
  if(m.last!==m.a){
   m.cross=m.last?0:1;m.prior=m.last;m.priorB=m.lastB;m.priorMix=m.lastMix
  }
  m.last=m.a;m.lastB=m.b;m.lastMix=m.mix
  pair(m,m.cycle,m.a,m.b,m.mix,f.phase)
  if(m.cross<1){
   m.cross=Math.min(1,m.cross+dt/.19)
   pair(m,m.old,m.prior,m.priorB,m.priorMix,f.phase)
   mix(m.cycle,m.old,1-fade(m.cross,0,1))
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
   if(x.residual>.00001){
    const hold=1-fade(x.t,0,Math.min(x.duration*.61,x.priority>=5?.079:.149))
    if(hold>0){
     const from=x.residual*hold,to=m.strength*(1-hold)
     m.strength=from+to
     mix(m.overlay,m.interrupt,from/Math.max(m.strength,1e-9))
    }
   }
   if(m.strength>.11)h.clip=x.key
   if(u>=1)m.action=null
  }
  return m
 }
 return {init,event,choose,play,sample,clips,IX}
}

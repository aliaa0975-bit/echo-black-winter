function dawnPatrol(G){
 const R=DawnRoute,p=c.position,W=G.world
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const allies=[],stations=W.camps.map(({x,z,q})=>({x,z,q,id:q.id,n:q.unit}))
 let lastNoise=-30,nextTalk=4,nextStream=0,lastFoe=-30
 G.resetPatrol=()=>{
  lastNoise=lastFoe=G.lastEnemyShot=-30;nextTalk=4;nextStream=0
 }
 G.extras=()=>allies
 G.actors=allies
 G.actor=(x,z,role,index)=>{
  spawn(x,z);let a=bots.pop()
  a.team=role;a.unarmed=true;a.civil=role==='civil';a.voice=index;a.patrol=true;a.vector=[0,0];a.ready=0
  a.position.y=G.floor(a.position);a.flash.visible=false;a.cover=null;a.reactAt=-1
  G.period.soldier(a,role,index);allies.push(a)
  return a
 }
 function remove(a,list){
  const i=list.indexOf(a)
  if(i<0)return
  list.splice(i,1);a.skin?.skeleton.dispose();s.remove(a)
 }
 G.removeActor=a=>remove(a,allies)
 function free(x,z,y=0){
  return W.clear(x,z,y)&&bots.every(a=>dist(a.position,{x,z})>.9)&&Math.hypot(p.x-x,p.z-z)>2
 }
 function nearby(x,z){
  for(let i=0;i<96;i++){
   const r=i*.115,theta=i*2.4,u=x+Math.sin(theta)*r,v=z+Math.cos(theta)*r
   if(free(u,v))return [u,v]
  }
 }
 function deployGuard(post,i,id,reinf=false){
  if(G.data.defeated[id]||bots.some(a=>a.guardId===id))return
  const f=nearby(post.x+[1.37,-1.28,5.4,-4.8][i%4],post.z+[.03,.59,-6.3,4.7][i%4])
  if(!f)return
  spawn(...f,false,i===3)
  const a=bots.at(-1)
  Object.assign(a,{guardId:id,station:post,watch:i,cover:null,patrol:true,morale:.84,reinf,
   homePoint:a.position.clone(),investigate:0,seek:0,rotationAt:0,stanceAt:0,lastSight:-50})
  a.rotation.y=Math.atan2(post.x-a.position.x,post.z-a.position.z)
  a.position.y=G.floor(a.position);a.wait=1.2+.2*i
  G.period.soldier(a)
  if(reinf){alertSquad(a,true);a.memory.copy(p)}
 }
 G.guardsLeft=q=>{
  let count=0
  for(let i=0;i<q.unit;i++)if(!G.data.defeated[q.id+'-'+i])count++
  return count
 }
 G.killed=a=>{
  G.data.defeated[a.guardId]=true
  if(!a.reinf&&a.station.q.kind==='clear')G.message('باقي من الحامية  ·  '+G.guardsLeft(a.station.q),1.3)
 }
 function stream(){
  if(clock<nextStream)return
  nextStream=clock+.36
  if(G.data.done.counter&&!G.data.done.cross&&Math.abs(p.z)<58){
   for(let [index,z] of [-28,-13,21].entries()){
    const id='deck-'+index
    if(!G.data.defeated[id]&&!bots.some(a=>a.guardId===id)&&Math.abs(p.z-z)<56){
     deployGuard({x:index===1?-3:0,z,id:'deck',q:R.byId.cross,n:3},index,id)
    }
   }
  }
  for(let a of bots.slice())if(dist(a.position,p)>78&&!a.reinf)remove(a,bots)
  for(let a of fallen.slice())if(dist(a.position,p)>58||fallen.length>12&&clock-a.struckAt>9)remove(a,fallen)
  let posts=stations.filter(o=>dist(o,p)<60).sort((a,b)=>dist(a,p)-dist(b,p))
  for(const o of posts){
   if(o.q.key==='bridge'&&!G.data.done.view&&o.id!=='customs'||o.id==='counter'||o.id==='customs'&&!G.data.done.counter)continue
   if(o.q.key==='support'&&G.target()!==o.q)continue
   if(o.q.key==='town'&&!G.data.done.cross)continue
   for(let i=0;i<o.n&&bots.length<12;i++)deployGuard(o,i,o.id+'-'+i)
  }
 }
 // Short, cached local routes. Scan nearby cells only when the direct path is
 // blocked, so patrols can follow a noise through a door or round a barricade.
 const N=49,C=(N*N-1)/2,Q=new Int16Array(N*N),from=new Int16Array(N*N)
 G.path=(a,x,z)=>{
  let u=a.position,dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz)
  if(d<.31)return [x,z]
  if(a.hop&&clock<a.seek&&dist(a.hop,u)>.27)return [a.hop.x,a.hop.z]
  a.hop=null
  const pass=(x,z)=>W.clear(x,z,u.y,.34)
  let direct=true
  for(let i=.3;i<Math.min(6,d+.3);i+=.38)if(!pass(u.x+i*dx/d,u.z+i*dz/d)){direct=false;break}
  if(direct)return [x,z]
  let best=C,score=d,head=0,tail=1
  from.fill(-1);Q[0]=C;from[C]=C
  let X=n=>u.x+(n%N-24)*.7,Z=n=>u.z+(Math.floor(n/N)-24)*.7
  while(head<tail){
   let k=Q[head++],m=Math.hypot(X(k)-x,Z(k)-z)
   if(m<score){score=m;best=k;if(m<.55)break}
   if(k%N===0||k%N===N-1||k<N||k>=N*(N-1))continue
   for(let n of [k+1,k-1,k+N,k-N]){
    if(from[n]!==-1)continue
    from[n]=-2
    if(!pass(X(n),Z(n))||!pass((X(n)+X(k))/2,(Z(n)+Z(k))/2))continue
    Q[tail++]=n;from[n]=k
   }
  }
  while(from[best]!==C)best=from[best]
  a.hop={x:X(best),z:Z(best)};a.seek=clock+.69
  return [a.hop.x,a.hop.z]
 }
 G.stepClear=(a,x,z)=>{
  if(!W.clear(x,z,a.position.y,.33))return false
  if(!keepingSpace(x,z,p,a.position.x,a.position.z))return false
  return !bots.some(b=>b!==a&&Math.hypot(b.position.x-x,b.position.z-z)<.68)
 }
 G.afterGuard=a=>{a.position.y=G.floor(a.position)}
 G.inContact=a=>{a.lastSight=clock}
 G.scatter=(a,d)=>.79+d*(a.elite?.019:.032)+(a.under>clock?.32:0)
 G.bulletPower=(a,d)=>Math.round((a.elite?13:9)*(d>30?.81:1))
 G.sling=a=>{a.rifle.rotation.x=.87}
 G.hand=(a,hand,i,b)=>{
  if(a.activity){a.activity(hand,i,b);return}
  hand.position.set((i?.19:-.19),.17+.013*Math.sin(clock*4+i),.418+.025*Math.cos(clock*3))
  hand.rotation.set(.5,i?-1:1,0)
 }
 function hide(a){
  const u=a.position
  let best=null,score=19
  for(let m of W.covers){
   if(bots.some(b=>b!==a&&b.cover===m))continue
   const v=m.position,l=dist(v,u)
   if(l>15||dist(v,p)<5||m===a.cover)continue
   const x=v.x,z=v.z+Math.sign(v.z-p.z)*(m.scale.z/2+.57)
   if(l+1<score&&W.clear(x,z,u.y,.35)){score=l;best={x,z,m}}
  }
  return best
 }
 G.patrol=(a,dt)=>{
  const u=a.position,d=dist(u,p),o=a.station
  a.moveGoal=a.face=null;a.takeKnee=false;a.gesture=false
  if(clock>=a.scanAt){
   a.scanAt=clock+.14+.024*a.voice
   const facing=((p.x-u.x)*Math.sin(a.rotation.y)+(p.z-u.z)*Math.cos(a.rotation.y))/Math.max(.01,d)
   a.visibleTarget=d<(a.alert?50:crouched?22:42)&&(a.alert||facing>.21||d<4)&&observes(a)
   if(a.visibleTarget){
    a.memory.copy(p);a.lastSight=clock;lastFoe=clock
    if(!a.alert)alertSquad(a,false)
   }
  }
  const loud=clock-firedAt<.42&&d<(quietShot?7:48),foot=pace>.38&&!crouched&&d<13
  if(!a.alert&&(foot||loud||a.heard<clock)){
   if(a.investigate<clock)callout(a,'heard')
   a.memory.copy(p);a.investigate=clock+(loud?10:6);a.heard=Infinity
  }
  if(a.alert&&(loud||foot))a.memory.copy(p)
  if(!a.reinf&&a.alert&&!a.visibleTarget&&clock-a.lastSight>16&&!loud){a.alert=false;a.seen=false;a.investigate=0}
  a.patrol=!a.alert
  if(!a.alert){
   if(clock<a.investigate){
    a.face=a.memory
    if(dist(u,a.memory)>1.2)a.moveGoal=[a.memory.x,a.memory.z,1.68]
    return
   }
   const shift=Math.floor((clock+Math.abs(o.x)*.7)/10)%o.n
   const warming=shift!==a.watch&&a.watch<2&&o.id!=='deck'
   const x=warming?a.homePoint.x:o.x+Math.sin(clock*.115+a.watch*2.9)*8
   const z=warming?a.homePoint.z:o.z+5+Math.cos(clock*.115+a.watch*2.9)*5
   if(Math.hypot(u.x-x,u.z-z)>.78)a.moveGoal=[x,z,1.09]
   else{
    a.face=warming?new V(o.x,1,o.z):new V(x+Math.sin(clock*.72)*5,1,z+7)
    a.gesture=warming
    if(warming&&d<18&&clock>nextTalk&&callout(a,'ready')){nextTalk=clock+13}
   }
   return
  }
  if(a.visibleTarget&&clock>=a.reactAt&&!a.seen){
   a.seen=callout(a,'eyes')||d>25
   for(let b of bots)if(!b.alert&&dist(b.position,u)<28){b.heard=clock;b.memory.copy(p)}
   if(!a.reinf&&R.branches.includes(o.q.key)&&!G.data.alarms[o.id]){
    G.data.alarms[o.id]=true
    G.message('الدورية بلّغت الحاجز  ·  '+Object.keys(G.data.alarms).length,2)
   }
  }
  if(!a.visibleTarget){
   a.face=a.memory
   if(a.reinf&&clock-a.lastSight>3)a.memory.copy(p)
   if(dist(u,a.memory)>1.25)a.moveGoal=[a.memory.x,a.memory.z,2.4]
   return
  }
  if(a.stanceAt<clock){
   let v=hide(a)
   a.cover=v?.m||null;a.coverPoint=v
   a.stanceAt=clock+4.7+rand()*3
  }
  if(a.coverPoint&&d>6){
   let v=a.coverPoint
   if(dist(u,v)>1.1)a.moveGoal=[v.x,v.z,2.12]
   else a.takeKnee=clock<a.hideUntil||a.magTime>clock
  }else if(d>17)a.moveGoal=[p.x,p.z,1.7]
  else if(d<4)a.moveGoal=[u.x+Math.sign(u.x-p.x)*2,u.z+Math.sign(u.z-p.z)*2,1.76]
 }
 function reinforcements(q,b){
  const dir=(b.wave*2.39+q.z*.15),side=b.wave%2?1:-1
  for(let i=0;i<b.count;i++){
   let angle=dir+i*.45
   const x=q.id==='counter'?side*(20+i*3):q.x+Math.cos(angle)*29
   const z=q.id==='counter'?85+i*3:q.z+Math.sin(angle)*29
   deployGuard({x,z,id:q.id,q,n:b.count},i,'wave-'+b.id+'-'+b.wave+'-'+i,true)
  }
 }
 function battle(dt){
  const b=G.data.battle
  if(!b)return
  const q=R.byId[b.id],d=dist(p,q)
  if(d>55){
   G.battleHint='ارجع إلى منطقة الدفاع'
   for(let a of bots.slice())if(a.reinf)remove(a,bots)
   return
  }
  if(b.wave>0&&b.deployed){
   reinforcements(q,b)
   if(bots.some(a=>a.reinf)){
    G.battleHint='هجوم '+b.wave+' / '+b.waves+'  ·  '+bots.filter(a=>a.reinf).length+' متبقّي'
    return
   }
   b.deployed=false
   if(b.wave>=b.waves){G.battleHint='';G.complete(q);return}
   b.delay=6
   G.save()
  }
  b.delay-=dt
  if(b.delay<=0){
   b.deployed=true;b.wave++;reinforcements(q,b)
   radio('rush',6,3)
  }
  G.battleHint='تعزيزات  ·  '+Math.max(0,Math.ceil(b.delay))+' ث'
 }
 G.defend=q=>{
  const spec=q.id==='counter'?R.opposition(G.data):{waves:q.id==='evac'?5:q.id==='platform'?4:3,count:q.unit,delay:4}
  G.data.battle={...spec,wave:0,id:q.id,deployed:false}
  G.save()
 }
 G.inCombat=()=>clock-lastFoe<4||clock-G.lastEnemyShot<5||clock-firedAt<2&&bots.some(a=>dist(a.position,p)<51)
 G.patrolTick=dt=>{
  stream();battle(dt)
  if(!G.inCombat()&&hp<52&&clock-lastNoise>9)hp=Math.min(52,hp+dt*3.25)
 }
 G.hit=n=>{lastNoise=clock;return n}
}

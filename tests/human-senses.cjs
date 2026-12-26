const probe=require('./guard-driver.js')
probe(`
 const a=actor,h=a.human,{presence,performance:motionPlayer}=G.human
 const m=h.mind,dt=1/60
 assert(Number.isFinite(h.profile.confidence)&&h.identity===2)
 assert(a.skin.isSkinnedMesh&&a.skin.skeleton.bones.length===21)
 G.human.attach(a)
 assert.strictEqual(a.human,h)
 const mark=new V(-22,1.4,675)
 const event=mark.clone()
 presence.observe(a,'step',event)
 event.set(3,2,1)
 assert(m.notes[0].point.equals(mark),'Must snapshot a sound')
 const heard=m.noticed
 presence.think(a,dt)
 assert(m.pending&&m.pending.kind==='sound'&&m.pending.at>heard)
 assert(!m.reply,'Turned immediately to a sound')
 clock+=.29;presence.think(a,dt)
 assert.strictEqual(m.reply.kind,'sound')
 const shots=[]
 for(let n=0;n<6;n++){
  clock+=1.5
  mark.x+=.21
  presence.observe(a,'sight',mark)
  a.contactPoseAt=clock
  presence.think(a,dt)
  clock+=.32
  h.motion.action=null
  presence.think(a,dt)
  shots.push(m.reply.clip)
 }
 assert.strictEqual(m.notes.length,4)
 assert(new Set(shots).size>=2,'First contact gesture was repeated every time')
 const seen=presence.search(a,1)
 c.position.set(310,8,451)
 assert.deepStrictEqual(presence.search(a,1),seen,'Search follows the camera')
 a.struckAt=clock
 a.shockAt=clock
 a.lastNear=clock
 a.lowStrike=true
 presence.think(a,dt)
 assert.strictEqual(m.pending.kind,'hit')
 clock+=.37;presence.think(a,dt)
 assert.strictEqual(m.reply.kind,'hit')
 assert(['catch','stumble'].includes(m.reply.clip))
 assert(!motionPlayer.event(h,'scan',1),'An injury was preempted by an idle')
 clock+=30
 presence.think(a,dt)
 assert.strictEqual(m.notes.length,0)
 assert.strictEqual(presence.search(a,1),null)
 assert(!Number.isNaN(m.stress)&&m.stress<=1&&m.stress>=0)
 for(const [level,d] of [[0,2],[1,27],[2,2.5],[3,17],[4,3]]){
  c.position.copy(a.position);c.position.z+=d
  G.prefs.preset=level;a.visible=true;G.suppressModel(a)
  if(d<=3)assert(h.outfit===0&&h.face.lod===0)
  else if(d>26)assert(h.outfit===2&&h.face.lod===2)
 }
 return {id:a.guardId,actions:shots}
`).then(r=>console.log('Post memory, priority, delayed responses, LOD and sight loss',r))
.catch(error=>{console.error(error);process.exitCode=1})

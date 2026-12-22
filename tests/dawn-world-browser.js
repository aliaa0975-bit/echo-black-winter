// Exercise the playable house without moving the player through its walls.
// Only the initial approach and the changes of district use travel().
()=>{
 const G=expedition,W=G.world,P=G.props
 const check=(test,reason)=>{if(!test)throw Error('Iron Island / '+reason)}
 function tick(n){for(let i=0;i<n;i++){hp=100;simulate(.05)}}
 function walk(angle,n){
  yaw=angle;keys.KeyW=true
  for(let i=0;i<n;i++)move(.05)
  keys.KeyW=false
  c.rotation.set(pitch,yaw,0,'YXZ')
 }
 G.data.done.mouth=G.data.done.track=true;G.data.selected='mid'
 G.data.activeTime=461;G.refreshClimate(461)
 G.travel(154,588.8);yaw=0;pitch=-.17;c.rotation.set(pitch,yaw,0,'YXZ')
 tick(3)
 check(!W.clear(154,587,0)&&P.near()?.prop.d.type==='door','door collision')
 useNearby();tick(17)
 check(W.clear(154,587,0)&&P.near()?.prop.target===1,'opening a door')
 walk(0,12);walk(-Math.PI/2,15);walk(0,12)
 const riser=G.feet
 check(riser>.5&&riser<2&&G.save(),'stairs')
 const d=G.read()
 G.travel(0,890);G.restore(d)
 check(W.clear(c.position.x,c.position.z,G.feet)&&Math.abs(G.feet-riser)<1e-5,'save halfway')
 walk(0,36);walk(Math.PI/2,22)
 check(Math.abs(G.feet-3.44)<.001&&c.position.x<155,'upper landing')
 const landing=G.feet
 walk(1.57,41)
 check(c.position.x>149&&c.position.x<152,'cannot pass through upper side wall')
 for(const dt of [.016,.033,.05]){
  G.restore(JSON.parse(JSON.stringify(d)))
  function until(angle,seconds){
   yaw=angle;keys.KeyW=true
   for(let i=0;i<Math.round(seconds/dt);i++)move(dt)
   keys.KeyW=false
  }
  until(0,1.65)
  check(Math.abs(G.feet-3.44)<.001,'ascending at '+dt)
  until(Math.PI,2.85)
  check(G.feet===0&&c.position.z>584,'descending at '+dt)
 }
 G.travel(154,588.53)
 const left=[...P.nearby.values()].find(q=>q.d.type==='glass'&&q.d.x>150&&q.d.x<152&&q.d.z===587)
 const b=left.box
 const ray=new T.Raycaster(new V(b.position.x,1.62,590),new V(0,0,-1))
 const h=ray.intersectObjects(solid,false)[0]
 check(h?.object===b,'physical window')
 smash(b,h.point)
 check(!P.nearby.has(left.id)&&W.surface(h.point)==='glass','shattered glass')
 check(G.save(),'saving broken pane')
 const last=G.read()
 G.travel(0,890);G.restore(last)
 check(!P.nearby.has(left.id)&&W.clear(154,587,0)&&G.data.objects[left.id]===-1,'persistent door + glass')
 G.travel(161,582)
 check(G.visibility.hidden(new V(151,0,582))&&G.visibility.sight(c.position,new V(151,1.5,582)),'occlusion')
 check(!G.visibility.hidden(new V(161,0,589)),'visible beside wall')
 G.restore({...G.read(),x:159,z:582})
 check(W.clear(c.position.x,c.position.z,G.feet),'safe migration inside a new wall')
 const camp=W.camps[0],x=camp.x+4.73,z=camp.z-3.78
 G.travel(x,z+1.58);yaw=0;pitch=-.31;c.rotation.set(pitch,yaw,0,'YXZ')
 const q=P.near()?.prop
 check(q?.d.type==='crate','crate within reach')
 P.toggle(q);P.update(.05)
 check(q.lift>0,'body in flight')
 for(let i=0;i<30;i++)P.update(.05)
 const newZ=q.box.position.z
 check(!q.falling&&q.lift===0&&newZ<z-.3&&G.save(),'fall + displacement')
 const saved=G.read()
 G.travel(0,920);G.restore(saved)
 check(Math.abs(P.nearby.get(q.id).box.position.z-newZ)<1e-5,'crate position after streaming')
 G.travel(-188,-181)
 check(G.streamStats.detail>0&&G.streamStats.coarse>0&&G.streamStats.submitted<G.streamStats.resident,'HLOD')
 const metrics={...G.streamStats}
 check(W.terrain.count===25,'terrain cache bound')
 G.travel(682,715)
 check(W.surface(c.position)==='water'&&!W.clear(685,715,G.feet),'coast and boundary')
 G.travel(0,879);const day=G.weather.day
 G.refreshClimate(1534)
 check(Math.abs(day-G.weather.day)>.3&&G.sky.rain.value===G.weather.rain,'weather at night')
 check(G.soundscape.events.steps.wood>0,'material-dependent footsteps')
 return {riser,landing,crateDisplacement:z-newZ,objects:Object.keys(G.data.objects).length,metrics,
   recorded:G.soundscape.events}
}

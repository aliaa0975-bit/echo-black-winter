// The roadblock, signal light and vehicles are driven by saved objectives.
// Restore derives their position from progress, never from a wall clock.
function dawnColumn(G){
 havenTraffic(G)
 const p=c.position,root=G.world.root,red=new T.MeshBasicMaterial({color:0xff321c})
 const lantern=new T.PointLight(0xff431c,0,12,1.2)
 const mast=joint(root,-12,0,86)
 cyl(0,2.46,0,.18,4.92,.18,iron,mast)
 cyl(0,4.85,0,.5,.49,.5,red,mast)
 mast.add(lantern);lantern.position.set(0,5,0)
 let alarmAt=-100,beaconAt=0,lastWave=-1,departed=-1
 const column=['coach','ambulance','truck'].map(k=>G.horizon.get(k))
 function gate(x,z,w){
  const post=joint(root,x,0,z)
  box(0,.85,0,.25,1.7,.29,iron,post)
  const beam=joint(post,0,1.24,0)
  for(let n=0;n<16;n++)box((n+.5)*w/16,0,0,w/16,.29,.17,n%2?0xa4321e:0xe4d8ba,beam)
  const mark=box(w*.5,0,0,.69,.66,.25,0xa42f24,beam)
  box(0,0,.55,.78,.19,.12,0xffebd2,mark)
  return beam
 }
 const bridgeArm=gate(-7.5,61,13.5),yardArm=gate(167,-673,10)
 function signal(duration=4.2){
  if(!ctx?.createOscillator||!master)return
  let o=ctx.createOscillator(),mix=ctx.createGain(),t=ctx.currentTime
  o.type='triangle'
  o.frequency.setValueAtTime(281,t)
  for(let i=0;i<3;i++){
   o.frequency.exponentialRampToValueAtTime(688,t+duration*(i+.45)/3)
   o.frequency.exponentialRampToValueAtTime(281,t+duration*(i+1)/3)
  }
  mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(.091,t+.14)
  mix.gain.linearRampToValueAtTime(0,t+duration)
  o.connect(mix).connect(master);playing.add(o);o.onended=()=>playing.delete(o)
  o.start(t);o.stop(t+duration+.01)
 }
 G.alarm=()=>{alarmAt=clock;signal();clip('distantA',.43)}
 G.openGate=()=>{clip('cCatch',.68);clip('stock',.5,0,.8,.35)}
 G.worldTick=()=>{
  const d=G.data,b=d.battle
  const danger=d.done.road&&!d.done.alarm
  const flash=danger&&Math.sin(clock*8)>.16
  red.color.setHex(flash?0xff5a23:0x52190f)
  lantern.intensity=flash?6:0
  if(danger&&clock-alarmAt>17&&Math.hypot(p.x+12,p.z-86)<45){signal(2.4);alarmAt=clock}
  bridgeArm.rotation.z=d.done.counter?1.51:0
  yardArm.rotation.z=d.done.gateB?1.51:0
  const escort=b?.id==='evac',wave=escort?b.wave:0
  if(wave!==lastWave){departed=clock;lastWave=wave}
  column.forEach((m,i)=>{
   const t=clock-departed-i*1.42
   m.visible=escort&&wave>0&&t>0&&t<14&&Math.abs(p.z+764)<88
   if(!m.visible)return
   m.position.set(-4.6,0,-709-t*8.7)
   m.rotation.y=0
   if(i===0&&t<.5&&clock>beaconAt){beaconAt=clock+4;clip('distantB',.21)}
  })
 }
}

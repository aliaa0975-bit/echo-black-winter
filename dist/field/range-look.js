// Real-time weather and pooled impacts for the original maps. The lighting
// adjustment is undone after every render so it cannot bias the next frame's
// interpolation inside the original rooms, arches or warehouse.
function rangeLook(G){
 const pools=new Map(),tint=new T.Color(),evening=new T.Color(0xe1ab80),night=new T.Color(0x354d6a)
 const fog=new T.Color(),key=new T.Color(),skyColor=new T.Color(),domeColor=new T.Color()
 const lamps=bayLights.map(()=>0)
 let density=0,keyPower=0,skyPower=0,exposed=false
 function decal(kind){
  if(kind==='metal')return metalScar
  if(kind==='stone')return stoneScar
  // A fixed seed keeps art variation separate from game and mission RNG.
  let k=kind==='wood'?569:kind==='earth'?450:852
  const noise=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296)
  const map=tex((q,n)=>{
   q.translate(n/2,n/2)
   const earth=kind==='earth',wooden=kind==='wood'
   const edge=earth?'#382416':'#672e1d',chip=earth?'#6a5039':wooden?'#d5ae79':'#b77252'
   const wash=q.createRadialGradient(0,0,7,0,0,54)
   wash.addColorStop(0,'#241911e8');wash.addColorStop(.55,edge+'65');wash.addColorStop(1,edge+'00')
   q.fillStyle=wash;q.fillRect(-64,-64,128,128)
   for(let i=0;i<68;i++){
    const a=noise()*Math.PI*2,r=10+noise()*37
    const x=Math.cos(a)*r*(wooden?.47:1),y=Math.sin(a)*r
    q.fillStyle=noise()>.6?chip:edge
    q.globalAlpha=(.43+.54*noise())*(1-.011*r)
    q.beginPath()
    q.ellipse(x,y,1+noise()*2,wooden?6+noise()*13:1+noise()*4,wooden?.11*(noise()-.5):a,0,Math.PI*2)
    q.fill()
   }
   q.globalAlpha=1
   if(!earth&&!wooden)for(let i=0;i<5;i++){
    let a=1.27*i+noise()*.49
    q.beginPath();q.moveTo(0,0)
    for(let d=12;d<54;d+=4){
     a+=.15*(noise()-.53)
     q.lineTo(Math.cos(a)*d,Math.sin(a)*d)
    }
    q.strokeStyle='#1d1514b3';q.lineWidth=.95+noise()*.88;q.stroke()
   }
   for(let j=0;j<3;j++){
    q.beginPath()
    for(let i=0;i<29;i++){
     const angle=i*6.283185/29,r=(23-j*6)*(.82+noise()*.32)
     q.lineTo(Math.cos(angle)*r*(wooden?.76:1),Math.sin(angle)*r*(wooden?1.34:1))
    }
    q.closePath();q.fillStyle=[chip,edge,'#14110e'][j];q.fill()
   }
  },128)
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 }
 G.scar=kind=>{
  if(!pools.has(kind)){
   const mesh=new T.InstancedMesh(scarPlane,decal(kind),G.markLimit)
   mesh.frustumCulled=false;mesh.count=0;mesh.visible=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.renderOrder=1;s.add(mesh);pools.set(kind,mesh)
  }
  return pools.get(kind).material
 }
 function updateMarks(){
  for(const mesh of pools.values())mesh.count=0
  for(const item of marks)if(item.visible){
   const group=pools.get(item.echoKind)
   if(group&&group.count<G.markLimit){
    item.updateMatrix()
    group.setMatrixAt(group.count++,item.matrix)
   }
  }
  for(const mesh of pools.values()){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
 G.stopLook=()=>{
  rangeClimate.value.set(.76,0,1,1)
  for(const mesh of pools.values())mesh.visible=false
 }
 G.portLight=dt=>{
  const shade=inside(c.position.z)
  sun.position.z=c.position.z-20;sun.target.position.z=c.position.z-8
  sun.intensity+=((shade?.38:1.92)-sun.intensity)*(1-Math.exp(-5*dt))
  skylight.intensity+=((shade?.91:1.43)-skylight.intensity)*(1-Math.exp(-5*dt))
  for(const l of bayLights)l.intensity=clamp(1-Math.abs(c.position.z-l.position.z)/12,0,1)*38
 }
 G.drawLook=()=>{
  if(!G.weather||exposed)return
  const w=G.weather,d=w.day
  exposed=true
  density=s.fog.density;fog.copy(s.fog.color)
  keyPower=sun.intensity;skyPower=skylight.intensity
  key.copy(sun.color);skyColor.copy(skylight.color);domeColor.copy(dome.material.color)
  const twilight=Math.max(0,1-Math.abs(d-.31)*3.3)
  const exposure=.41+.67*d
  const cloud=w.storm?.74:w.code==='clear'?1.12:1
  sun.intensity=keyPower*exposure*cloud
  skylight.intensity=skyPower*(.515+.548*d)
  sun.color.lerp(evening,twilight*.63).lerp(night,(1-d)**3*.34)
  skylight.color.lerp(night,(1-d)*.35)
  tint.copy(fog).lerp(evening,.29*twilight).lerp(night,.92*(1-d)**2)
  if(w.snow>.2)tint.lerp(skyColor,.16*w.snow)
  s.fog.color.copy(tint)
  s.fog.density=density*clamp(.6+w.fog*16.95,.78,1.36)
  s.background.copy(tint);dome.material.color.multiplyScalar(.265+.755*d)
  if(woods){
   hazeTint.value.copy(tint);hazeFall.value=s.fog.density
   if(G.prefs.noFlash)floorFlash.value.z=0
  }
  for(let i=0;i<bayLights.length;i++){
   const a=bayLights[i];lamps[i]=a.intensity
   if(G.state.noPower||woods&&i===1&&G.prefs.noFlash)a.intensity=0
  }
  rangeClimate.value.set(w.wetness,w.snow,.651+.379*d,clamp(w.wind,.47,1.95))
  updateMarks()
 }
 G.restoreLook=()=>{
  if(!exposed)return
  exposed=false
  sun.intensity=keyPower;skylight.intensity=skyPower
  sun.color.copy(key);skylight.color.copy(skyColor);dome.material.color.copy(domeColor)
  s.fog.color.copy(fog);s.fog.density=density;s.background.copy(fog)
  if(woods){hazeTint.value.copy(fog);hazeFall.value=density}
  for(let i=0;i<bayLights.length;i++)bayLights[i].intensity=lamps[i]
 }
}

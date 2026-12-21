// Scene lifetime and weather. No edits to the old range are needed when
// loading or leaving a checkpoint in the valley.
function mountainPass(G) {
 const A=ColdAtlas
 const horizon=new T.Color(0x687f90),dawn=new T.Color(0x96aab4)
 const preSun=new T.Color(0xffc59a),postSun=new T.Color(0xffddbe)
 const origin=c.position
 let fires=[],mist=[],lamp,flash,night
 const atmosphere=new T.Group()
 const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const point=new V()
 G.shelter=p=>G.land?.covered(p)||false
 G.room=(x,z)=>G.land?.covered({x,z,y:A.gallery(x,z)+.74},true)||false
 G.bridge=p=>A.onBridge(p.x,p.z)
 G.onSoil=p=>A.nearest(p.x,p.z).d>5.72&&!G.room(p.x,p.z)
 G.hideRain=p=>G.bridge(p)&&p.y<-.1||G.weather?.code==="clear"||G.weather?.code==="snow"||G.weather?.code==="mist"
 G.natural=()=>origin.z> -280?.79:origin.z< -3330?.32:.072
 function bank(){
  const ambient=tex((q,n)=>{
   q.save();q.translate(n*.5,n*.5);q.scale(1,.6)
   for(let i=0;i<14;i++){
    let x=n*(rand()-.5)*.52,y=n*(rand()-.5)*.42
    let g=q.createRadialGradient(x,y,0,x,y,n*.214)
    g.addColorStop(0,'rgba(237,244,255,.31)');g.addColorStop(.7,'rgba(215,229,244,.088)');g.addColorStop(1,'rgba(205,214,223,0)')
    q.fillStyle=g;q.fillRect(-n,-n,2*n,2*n)
   }
   q.restore()
  })
  for(let i=0;i<(touch?9:16);i++){
   const w=18+rand()*20
   const o=new T.Sprite(new T.SpriteMaterial({map:ambient,depthWrite:false,transparent:true}))
   o.scale.set(w,w*(.25+.23*rand()),1);mist.push(o)
   atmosphere.add(o)
  }
 }
 function begin(){
  // Use the V37 inventory, renderer and weapon rigs. The shooting range,
  // its lights and stationary enemy spawns are outside this scene.
  if(!G.land){
   G.land=buildValley(G)
   s.add(wildSky,atmosphere)
   bank()
   lamp=bayLights[0];flash=bayLights[1]
   for(let b of burnSites)b.group.visible=false
   burnSites.length=0
   for(let i=0;i<6;i++)burning(0,-500,0,.6)
   fires=burnSites.slice()
  }else G.land.clear()
  setup()
  clearTroops()
  solid.length=0
  woods=city=true;cityStep=0;groveStep=0
  woodFloor=G.land.floorProxy
  grove.visible=urban.visible=dome.visible=marker.visible=false
  for(let o of [...portScenery,...plume,halo,sunset,motes,spill])o.visible=false
  wildSky.visible=embers.visible=G.land.root.visible=atmosphere.visible=true
  sun.castShadow=false
  gateOpen=0;dispatchAt=-1;treesAt=0;fireTime=0
  origin.set(0,1.62,0)
  yaw=0;pitch=-.054
  night=new T.Color(0x869cb2)
  focusGun(false)
  c.fov=62;c.updateProjectionMatrix()
 }
 function tend(dt){
  const p=origin,t=fireTime,L=G.land
  // Blue hour, harsh daylight and finally dusk during the retreat.
  let day=G.weather?.day??.178
  let underway=G.bridge(p),gallery=underway&&p.y<.05
  wildSky.position.copy(p)
  undergrowthTime.value=t;duskShift.value=day
  s.fog.color.copy(horizon).lerp(dawn,day)
  s.background.copy(s.fog.color);hazeTint.value.copy(s.fog.color)
  hazeFall.value=s.fog.density=(G.weather?.fog??.032)-.0038*day+.00181*Math.sin(t*.081)+.0012*Math.sin(p.x*.028)
  if(G.film?.intro&&G.film.age<4.89){
   hazeFall.value=s.fog.density=.0137
   s.fog.color.setHex(0x8c99a8)
   hazeTint.value.copy(s.fog.color)
  }
  sun.color.copy(preSun).lerp(postSun,day)
  sun.position.set(p.x+9,13+day*3,p.z-8);sun.target.position.set(p.x,0,p.z+2)
  sun.intensity=(G.weather?.storm?1.12:1.61)+day*1.01
  skylight.color.setRGB(.47+.32*day,.66+.19*day,.992)
  skylight.groundColor.setRGB(.208+day*.14,.233+day*.085,.27)
  skylight.intensity=1.32+day*.58
  if(G.field){
   const nightfall=1-ease(day,.015,.37)
   s.fog.color.lerp(new T.Color(0x182b42),nightfall)
   s.background.copy(s.fog.color);hazeTint.value.copy(s.fog.color)
   sun.intensity*=1-nightfall*.88;skylight.intensity*=1-nightfall*.48
   sun.color.lerp(new T.Color(0xabcfff),nightfall)
  }
  for(let [i,o] of mist.entries()){
   let x=Math.sin(i*4.17)*37+Math.cos(i*1.178+t*.217)*2.57
   let z=Math.cos(i*2.165)*34
   let base=underway?-2.7:0
   o.position.set(Math.floor((p.x-x+40)/80)*80+x,base+.95+.68*Math.sin(i*2.46+t*.23),Math.floor((p.z-z+38)/76)*76+z)
   let d=o.position.distanceTo(p)
   o.visible=d<37&&d>6&&!gallery
   if(o.visible){
    o.material.color.copy(night).lerp(dawn,day)
    o.material.opacity=(.34+.048*Math.cos(t*.803+i))*ease(d,6,16)*(1-ease(d,28,37))
   }
  }
  // Recycle a bounded set of fire particle systems even on a 16km march.
  const sites=L.hearths.slice().sort((a,b)=>near(p,a)-near(p,b))
  for(let i=0;i<fires.length;i++){
   let g=fires[i].group,f=sites[i]
   if(f){g.position.set(f.x,f.y,f.z);g.scale.setScalar(f.k)}
   else g.position.y=-500
  }
  const h=sites[0]
  const u=L.ground
  if(h){
   u.firePos.value.set(h.x,h.y+.37,h.z)
   u.firePower.value=(.344+.05*Math.sin(t*23))*h.k*(1-ease(near(h,p),6,16))
  }else u.firePower.value=0
  u.cold.value=G.weather?.cold??.812
  let beacon,nearest=Infinity
  for(let f of L.lamps){
   if(f.key==='beam'&&G.state.noPower)continue
   const d=(f.x-p.x)**2+(f.z-p.z)**2+(f.y-p.y)**2
   if(d>f.radius*f.radius*2.12)continue
   const priority=d/(f.key==='heat'?.13:f.power)
   if(priority<nearest){beacon=f;nearest=priority}
  }
  let b=beacon
  if(G.film?.intro&&G.film.age>=4.89){
   // A tungsten practical off each table softens the direct dawn skylight.
   const single=G.film.actors?.find(e=>e.castRole==='receiver')
   const near=p.x>0&&p.z<.6
   b={x:near?1.27:-2.35,y:2.26,z:near?-1.56:.354,key:'desk',power:1.58,hex:0xffc689,radius:10.1}
   sun.intensity=.941
   skylight.intensity=1.42
  }
  if(b){
   lamp.color.setHex(b.hex);lamp.distance=b.radius*1.45
   lamp.position.set(b.x,b.y,b.z)
   lamp.intensity=b.power*(.983+.023*Math.sin(8*t))*(1-ease(lamp.position.distanceTo(p),b.radius*.57,lamp.distance))
   if(b.key==='flash')lamp.intensity*=.59+.41*Math.sin(9*t)
   u.spotPos.value.copy(lamp.position)
   u.spotTint.value.set(lamp.color.r,lamp.color.g,lamp.color.b).multiplyScalar(lamp.intensity*.084)
  }else{lamp.intensity=0;u.spotTint.value.set(0,0,0)}
  const power=(quietShot?.035:1)*(1-ease(clock-firedAt,.018,.093))
  flash.intensity=0;flash.distance=4.9;flash.color.setHex(0xffaa60)
  if(power>.024){
   flash.position.set(p.x-.67*Math.sin(yaw),p.y-.34,p.z-.67*Math.cos(yaw))
   flash.intensity=7.1*power
  }else{
   let best
   for(let a of bots)if(a.flash.visible&&(!best||a.position.distanceToSquared(p)<best.position.distanceToSquared(p)))best=a
   if(best){best.flash.getWorldPosition(flash.position);flash.intensity=6.12}
  }
  if(G.prefs?.noFlash)flash.intensity=0
  for(let gate of L.gates){
   if(!gate.up&&(G.field||G.state.done[gate.site.id]))gate.up=true
   if(!gate.up)continue
   gate.bar.rotation.z=Math.min(1.47,gate.bar.rotation.z+dt*1.056)
   if(gate.bar.rotation.z>.47&&!gate.barrier.dead){
    gate.barrier.dead=true
    const i=solid.indexOf(gate.barrier);if(i>=0)solid.splice(i,1)
   }
  }
 }
 function render(){G.land.visibility(origin)}
 G.scenery={begin,tend,render}
}


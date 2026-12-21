// Snow, tracked mud, distant birds and the city's memory of damage. Bounded
// geometry pools keep long sessions and the iPhone renderer predictable.
function havenEffects(G){
 const A=ColdAtlas,p=c.position,root=new T.Group(),cursor=new T.Object3D()
 const horizontal=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const norm=new V(),rot=new T.Quaternion(),up=new V(0,0,1)
 let snow,scars,prints,flock,printHead=0,frameAt=0,dusk=0,dirty=true,clearAt=0,lastBird=0
 const feet=Array.from({length:86},()=>({age:0})),path=new Map(),birds=[]
 s.add(root)
 function create(){
  const flake=tex((q,n)=>{
   const g=q.createRadialGradient(128,128,1,128,128,121)
   g.addColorStop(0,'#fff');g.addColorStop(.32,'#edfdffe6');g.addColorStop(.75,'#cbeeff62');g.addColorStop(1,'#c2e8ff00')
   q.fillStyle=g;q.fillRect(0,0,n,n)
  })
  const texSole=tex((q,n)=>{
   q.save()
   q.translate(n*.5,n*.5)
   q.fillStyle='#493423bc';q.beginPath();q.ellipse(0,-32,62,85,-.12,0,6.29);q.fill()
   q.beginPath();q.ellipse(0,71,53,45,0,0,6.29);q.fill()
   q.globalCompositeOperation='destination-out'
   q.fillStyle='#0009'
   for(let i=-3;i<4;i++){q.fillRect(-68,30*i,138,9);q.fillRect(-3,-121,7,244)}
   for(let i=0;i<140;i++){
    q.fillStyle='rgba(0,0,0,'+rand()*.86+')'
    q.fillRect(-64+rand()*128,-117+rand()*234,rand()*14,rand()*18)
   }
   q.restore()
  })
  prints=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texSole,color:0x705641,transparent:true,opacity:.76,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),feet.length)
  prints.frustumCulled=false;prints.count=0;prints.renderOrder=1;root.add(prints)
  const damage=tex((q,n)=>{
   for(let a of [.48,.31,.26,.13]){
    q.fillStyle=a>.35?'#49403666':a>.27?'#d6cec0c7':a>.18?'#231f1be5':'#101721'
    q.beginPath()
    for(let i=0;i<29;i++){
     let j=i*Math.PI*2/29,r=a*220*(.78+.33*rand())
     q.lineTo(128+Math.cos(j)*r,128+Math.sin(j)*r)
    }
    q.fill()
   }
   q.strokeStyle='#372f28aa';q.lineWidth=3
   for(let i=0;i<9;i++){
    let u=rand()*6.28;q.beginPath();q.moveTo(128,128)
    for(let k=1;k<4;k++){u+=rand()*.35-.16;q.lineTo(128+Math.cos(u)*39*k,128+Math.sin(u)*39*k)}
    q.stroke()
   }
  })
  scars=new T.InstancedMesh(prints.geometry,new T.MeshBasicMaterial({map:damage,color:0xb4ab9e,transparent:true,depthWrite:false,alphaTest:.18,polygonOffset:true,polygonOffsetFactor:-2}),92)
  scars.count=0;scars.frustumCulled=false;root.add(scars)
  const points=new T.BufferGeometry(),data=new Float32Array(3700*3)
  for(let i=0;i<data.length;i++)data[i]=rand()
  points.setAttribute('position',new T.BufferAttribute(data,3))
  const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{
   drift:{value:0},wind:{value:0},opacity:{value:0},size:{value:1},star:{value:flake}
  },vertexShader:[
   'uniform float drift,wind,size;varying float fogA;',
   'void main(){ vec3 u=position;float tt=drift*mix(.53,1.15,position.x);',
   'vec3 m=vec3(32.,15.,34.);u*=m;',
   'u+=vec3(tt*wind+sin(position.z*13.+tt)*.37,-tt*(.9+position.z),tt*.35+sin(tt*.671));',
   'u=mod(u-cameraPosition+0.5*m,m)-0.5*m;',
   'vec4 v=viewMatrix*vec4(cameraPosition+u,1.);',
   'gl_Position=projectionMatrix*v;float d=max(.3,-v.z);',
   'gl_PointSize=clamp(size*mix(.019,.055,position.y)/d,1.2,6.8);',
   'fogA=(1.-smoothstep(10.,18.,d))*smoothstep(.4,1.7,d);}'
  ].join('\n'),fragmentShader:[
   'varying float fogA;uniform float opacity;uniform sampler2D star;',
   'void main(){gl_FragColor=vec4(.79,.85,.93,texture2D(star,gl_PointCoord).a*opacity*fogA);',
   '#include <colorspace_fragment>\n}'
  ].join('\n')})
  snow=new T.Points(points,shader);snow.frustumCulled=false;snow.renderOrder=4;root.add(snow)
  flock=new T.Group();root.add(flock)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.51,0,.07,.37,-.03,.17,.51,0,.07,.95,.09,.28,.37,-.03,.17],3))
  const feather=new T.MeshBasicMaterial({color:0x303232,side:T.DoubleSide})
  for(let i=0;i<9;i++){
   let bird=new T.Group()
   flock.add(bird)
   bird.wings=[-1,1].map(j=>mesh(geom,0,0,0,j*.55,.52,.55,feather,bird))
   bird.scale.setScalar(.68+rand()*.48)
   birds.push(bird)
  }
 }
 function footprint(pos,ang,side){
  if(G.bridge(pos)||G.room(pos.x,pos.z)||G.weather.wetness<.15&&G.weather.snow<.07)return
  let f=feet[(printHead++)%feet.length],x=pos.x,z=pos.z
  f.x=x+side*Math.cos(ang)*.107;f.z=z-side*Math.sin(ang)*.107
  f.y=G.floor(pos)+.021;f.angle=ang+side*.115;f.age=clock+26
 }
 function trace(pos,n,material){
  if(!n||n.lengthSq()<.08||!Number.isFinite(pos.x))return
  const st=G.state,key=Math.floor(pos.z/36)
  let bin=st.scars[key]||(st.scars[key]=[])
  const pt=v=>Number(v.toFixed(3))
  bin.push([pt(pos.x),pt(pos.y),pt(pos.z),pt(n.x),pt(n.y),pt(n.z),pt(material==='wood'?.164:.257),pt(rand()*6.28)])
  if(bin.length>18)bin.shift()
  dirty=true
 }
 function drawScars(){
  let i=0,cell=Math.floor(p.z/36)
  for(let j=-2;j<=2;j++){
   for(let [x,y,z,nx,ny,nz,size,turn] of G.state.scars[cell+j]||[]){
    if((p.x-x)**2+(p.z-z)**2>43*43)continue
    norm.set(nx,ny,nz).normalize()
    cursor.quaternion.setFromUnitVectors(up,norm);cursor.rotateZ(turn)
    cursor.position.set(x,y,z).addScaledVector(norm,.0062)
    cursor.scale.set(size,size,1);cursor.updateMatrix()
    scars.setMatrixAt(i++,cursor.matrix)
   }
  }
  scars.count=i;scars.instanceMatrix.needsUpdate=true;scars.visible=!!i;dirty=false
 }
 function reset(){
  if(!snow)create()
  frameAt=clearAt=lastBird=printHead=0;dirty=true;prints.count=scars.count=0
  for(let f of feet)f.age=0
  path.clear()
 }
 function tick(dt){
  if(G.prefs.noFlash)flare.intensity=0
  if(!snow)return
  const w=G.weather||HavenWar.weather(G.state),u=snow.material.uniforms,t=fireTime
  snow.visible=w.snow>.01&&!G.shelter(p)&&!(G.bridge(p)&&p.y<-.1)
  if(snow.visible){
   u.drift.value=t;u.wind.value=1.55*w.wind;u.opacity.value=w.snow*.882
   u.size.value=Math.min(1360,renderHeight*pixelScale*.9)
   snow.geometry.setDrawRange(0,G.low?1190:touch?2010:3700)
  }
  flock.visible=(G.film?.active||w.day>.27)&&(G.film?.active||t%63<14.3)
  if(flock.visible){
   const walk=G.film?.active?t%21:t%63
   flock.position.set(p.x-33+walk*4.92,p.y+10+Math.sin(t*.43),p.z-29)
   for(let [i,b] of birds.entries()){
    b.position.set(-i*.896,Math.sin(i+walk*.58)*1.35,(i%2?1:-1)*i*.89)
    b.rotation.y=.84
    b.wings[0].rotation.z=Math.sin(t*7+i)*.68
    b.wings[1].rotation.z=-b.wings[0].rotation.z
   }
  }
  if(clock>=frameAt){
   if(dirty||clock>=clearAt)drawScars()
   if(clock>=clearAt)clearAt=clock+.87
   frameAt=clock+.137
   let i=0
   for(let a of G.cast.alive.values()){
    let last=path.get(a.idTag)
    if(!last||horizontal(last,a.position)>.94){
     path.set(a.idTag,{x:a.position.x,z:a.position.z});footprint(a.position,a.rotation.y+Math.PI,a.footprints++%2?1:-1)
    }
   }
   for(let f of feet){
    if(clock>=f.age||horizontal(f,p)>23)continue
    cursor.position.set(f.x,f.y,f.z)
    cursor.rotation.set(-Math.PI/2,f.angle,0,'YXZ')
    cursor.scale.set(.168,.304,1).multiplyScalar(clamp((f.age-clock)*.2,.1,1))
    cursor.updateMatrix();prints.setMatrixAt(i++,cursor.matrix)
   }
   prints.count=i;prints.instanceMatrix.needsUpdate=true;prints.visible=i>0
  }
 }
 function draw(){
  let w=G.weather
  if(!w)return
  if(G.prefs.noFlash){flash.visible=false;jet.visible=false}
  if(G.land?.M){
   let frost=G.land.M
   frost.clad.color.setHex(w.wetness>.65?0x404749:0x4e5459)
   frost.fabric.color.setHex(w.snow>.7?0x8e8268:0x796c55)
   frost.lamp.color.setHex(G.state.noPower?0x57544b:0xffdc9c)
  }
 }
 G.ambient={reset,tick,draw,footprint,trace,set visible(v){root.visible=v}}
}

// Effects only. Navigation and hearing never depend on a graphics preset.
function dawnTraces(G){
 const root=G.world.root,w=G.weather,quality=G.prefs.weather,player=c.position
 const dust=new T.Color(),up=new V(0,1,0),normal=new V(),basis=new T.Object3D()
 const max=[14,24,36,50,64][quality]
 const imprint=tex((a,n)=>{
  a.fillStyle='#ffffff'
  a.translate(n*.5,n*.5);a.scale(n/180,n/340)
  a.beginPath();a.moveTo(-41,141);a.lineTo(-37,96);a.quadraticCurveTo(-32,52,-58,14)
  a.bezierCurveTo(-97,-154,-17,-178,35,-141);a.quadraticCurveTo(76,-116,48,-18)
  a.lineTo(32,43);a.lineTo(44,128);a.quadraticCurveTo(10,173,-41,141);a.fill()
  a.globalCompositeOperation='destination-out'
  a.fillRect(-71,33,152,19);a.lineWidth=8
  for(let i=-129;i<=130;i+=28){
   a.beginPath();a.moveTo(-75,i);a.lineTo(-12,i+15);a.lineTo(63,i-7);a.stroke()
  }
  a.fillRect(-5,-109,9,136)
  a.globalAlpha=.71
  for(let i=0;i<900;i++)a.fillRect(rand()*157-80,rand()*350-175,rand()*5,rand()*5)
 },128)
 const ring=tex((a,n)=>{
  const ramp=a.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
  for(const [f,k] of [[0,0],[.45,0],[.52,.4],[.53,0],[.8,0],[.88,1],[.94,0],[1,0]])
   ramp.addColorStop(f,'rgba(255,255,255,'+k+')')
  a.fillStyle=ramp;a.fillRect(0,0,n,n)
 },128)
 const plane=new T.PlaneGeometry(1,1)
 plane.rotateX(-Math.PI/2)
 function batch(map,count){
  const m=new T.MeshBasicMaterial({map,transparent:true,fog:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
   side:T.DoubleSide,opacity:.69})
  m.forceSinglePass=true
  const mesh=new T.InstancedMesh(plane,m,count)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=2
  root.add(mesh);return mesh
 }
 const marks=batch(imprint,max),rings=batch(ring,12),dots=[],waves=[]
 const breath=Array.from({length:G.low?5:10},()=>{
  const a=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,color:0xdcdee1,opacity:0,depthWrite:false}))
  root.add(a);a.visible=false;return a
 })
 let cursor=0,respire=0,nextUpdate=-1
 const vectors=new V(),forward=new V()
 function puff(pos,strength,wind,speed,life,color){
  const a=breath[cursor++%breath.length]
  a.position.copy(pos)
  a.visible=true;a.userData={born:clock,strength,wind,speed,life}
  a.material.color.setHex(color);a.material.rotation=rand()*6.28
 }
 function add(arr,limit,b){
  if(arr.length>=limit)arr.shift()
  arr.push(b)
 }
 const level=(x,z,y)=>G.floor({x,z,y})
 function contact(q,surface,side,effort,npc){
  if(!['mud','sand','snow','soil','ash','water','ice'].includes(surface))return
  const x=q.x,z=q.z,y=level(x,z,q.y)
  if(!Number.isFinite(y))return
  const snow=surface==='snow',pale=surface==='sand'
  const boot=G.trial&&npc&&Number.isFinite(q.footYaw)
  const wet=surface==='water'||surface==='mud'&&w.ground>.38
  const dry=surface==='ash'||pale
  const lifetime=snow?32+25*(1-w.snow):pale?14-w.wind*2:24-14*w.rain
  if(surface!=='water'&&surface!=='ice'){
   const rx=level(x-.12,z,y)-level(x+.12,z,y),rz=level(x,z-.12,y)-level(x,z+.12,y)
   normal.set(rx,.24,rz).normalize()
   basis.position.set(x,y+.016,z)
   basis.quaternion.setFromUnitVectors(up,normal);basis.rotateY(boot?q.footYaw+Math.PI:(npc?0:yaw)+side*.15)
   basis.scale.set(.17,1,.338);basis.updateMatrix()
   const color=snow?0x7893a6:pale?0x875b37:0x25180f
   add(dots,max,{matrix:basis.matrix.clone(),color,born:clock,life:lifetime,x,z})
  }
  if(wet){
   add(waves,12,{x,y:surface==='water'?G.world.waterAt?.(q)??y+.025:y+.023,z,born:clock,
    mud:boot&&surface==='mud',angle:q.footYaw})
  }
  if((dry||snow||wet)&&effort>.39){
   vectors.set(x,y+.05,z)
   puff(vectors,npc?.14:.25,w.wind*(dry?.31:.14),.31,.37+rand()*.23,snow?0xf5fbff:pale?0xdbb87b:wet?0x998774:0x5e5c5b)
  }
  nextUpdate=-1
 }
 const count=[110,215,372,605,954][quality]
 const grains=new T.BufferGeometry(),attr=[]
 for(let i=0;i<count;i++)attr.push(rand(),rand(),rand())
 grains.setAttribute('position',new T.Float32BufferAttribute(attr,3))
 const speeds={value:new V()},time={value:0}
 const sift=new T.Points(grains,new T.ShaderMaterial({
  uniforms:{speeds,time,wind:G.sky.wind},
  vertexShader:`uniform vec3 speeds;
   uniform float time,wind;
   varying vec3 tint;
   varying float opacity;
   void main(){
    float dust=speeds.y;
    float span=19.;
    vec3 id=position;
    vec3 site=(id-.5)*vec3(span,10.,span);
    float fall=1.02+id.x*.89;
    site.y+=time*(dust*.75-fall);
    site.x+=time*(.72+id.z)*wind*(1.+dust*2.3)+sin(id.z*31.+time*2.37);
    site.z+=time*wind*.46+cos(id.y*23.+time*.73);
    vec3 box=vec3(span,10.,span);
    site=mod(site-cameraPosition+box*.5,box)-.5*box;
    vec4 eye=viewMatrix*vec4(site+cameraPosition,1.);
    float dist=length(site);
    opacity=(1.-smoothstep(6.,9.5,dist))*smoothstep(.16,.89,dist);
    opacity*=clamp(speeds.x+.72*dust+.74*speeds.z,0.,1.);
    tint=mix(vec3(.79,.88,1.),vec3(.65,.41,.18),dust);
    tint=mix(tint,mod(id.z*81.,1.)<.14?vec3(1.9,.53,.12):vec3(.57,.53,.51),speeds.z);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((9.+id.z*11.)/max(.12,-eye.z),1.1,13.);
   }`,
  fragmentShader:`varying vec3 tint;varying float opacity;
   void main(){
    float mask=1.-smoothstep(.17,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(tint,opacity*mask);
    #include <colorspace_fragment>
   }`,
  transparent:true,depthWrite:false
 }))
 root.add(sift);sift.frustumCulled=false
 function stamp(){
  marks.count=rings.count=0
  for(let a of dots){
   const age=clock-a.born
   if(age<0||age>=a.life||Math.abs(a.x-player.x)+Math.abs(a.z-player.z)>26)continue
   const k=marks.count++
   marks.setMatrixAt(k,a.matrix);marks.setColorAt(k,dust.setHex(a.color).multiplyScalar(.77+.35*age/a.life))
  }
  for(let a of waves){
   const age=clock-a.born
   if(age>=(a.mud?.34:.87)||age<0)continue
   // Wet earth squeezes out a small crescent along the sole. Preserve
   // the wider wake in the stream, where there is actual free water.
   const size=a.mud?.108+age*.37:.16+age*1.4
   basis.rotation.set(0,a.mud?a.angle:0,0);basis.position.set(a.x,a.y,a.z)
   basis.scale.set(size,1,a.mud?size*1.54:size*.93);basis.updateMatrix()
   const k=rings.count++
   rings.setMatrixAt(k,basis.matrix);rings.setColorAt(k,a.mud?
    dust.setHex(0x765d41).multiplyScalar(.76-.65*age/.34):dust.setScalar(.29+.57*(1-age)))
  }
  for(const m of [marks,rings]){
   m.visible=!!m.count;m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 function update(dt){
  sift.visible=!!(w.snow+w.dust+w.ash>.01&&!G.shelter(player))
  if(sift.visible){speeds.value.set(w.snow,w.dust,w.ash);time.value=clock}
  if(clock>nextUpdate||nextUpdate-clock>1){
   stamp();nextUpdate=clock+(rings.count?.045:.26)
  }
  if(w.cold>.08&&clock>respire){
   respire=clock+2.19+1.2*G.state.body.stamina+rand()*.38
   if(!G.hideHands&&!zoom&&!G.shelter(player)){
    c.getWorldDirection(forward)
    vectors.copy(player).addScaledVector(forward,.34);vectors.y-=.146
    puff(vectors,w.cold*.163,.093*w.wind,.173,.91,0xd7dfec)
   }
   for(const a of bots.concat(G.actors||[]))if(a.position.distanceToSquared(player)<145&&a.hp>0){
    vectors.copy(a.position)
    vectors.x+=.215*Math.sin(a.rotation.y);vectors.z+=.215*Math.cos(a.rotation.y)
    vectors.y+=1.54-.64*a.duck
    puff(vectors,.24*w.cold,.17*w.wind,.138,.71+rand()*.6,0xdbe4f0)
   }
  }
  for(const a of breath)if(a.visible){
   const u=a.userData,t=(clock-u.born)/u.life
   if(t>1||t<0){a.visible=false;continue}
   a.position.y+=dt*u.speed;a.position.x+=dt*u.wind
   const width=.124+.53*t
   a.scale.set(width,width*.75,1);a.material.opacity=u.strength*Math.sin(t*Math.PI)
  }
 }
 G.traces={contact,update,marks,rings,reset(){dots.length=waves.length=0;respire=0;stamp()}}
}

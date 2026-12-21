// Port Haven is streamed around the camera. Shared surfaces and meshes survive
// cell eviction. World-space colliders are kept separate from draw instances.
function buildValley(game){
 const A=ColdAtlas,root=new T.Group(),stream=new T.Group()
 s.add(root);root.add(stream)
 const smooth=T.MathUtils.smoothstep
 const PI=Math.PI,turn=2*PI
 const seedAt=(i,j)=>(Math.imul(i,18463643)^Math.imul(j,419879)^33911)>>>0
 let seed=28
 function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const range=(l,h)=>l+(h-l)*roll(),one=arr=>arr[Math.floor(roll()*arr.length)]
 const pick=(a,b)=>roll()<.5?a:b
 const forGround=new T.PlaneGeometry(186,186);forGround.rotateX(-PI/2)
 let floorProxy=new T.Mesh(forGround,gravel)
 floorProxy.earth=true;floorProxy.visible=false;floorProxy.coverKind='earth'
 const pebble=new T.IcosahedronGeometry(.493,0),rockGeo=cragShape(),pineGeo=barkShape(),deadGeo=barkShape(true),rollGeo=new T.CylinderGeometry(.5,.5,1,9)
 const wireGeo=new T.CylinderGeometry(.5,.5,1,5,1,true)
 const lichenMap=woodsMap('lichen'),bark=woodsMap('bark'),course=woodsMap('course')
 function surface(map,color,power=.019,spec=0x272928){
  return new T.MeshPhongMaterial({map,color,bumpMap:map,bumpScale:power,specular:spec,shininess:15})
 }
 const M={
  rock:surface(lichenMap,0xaab1a8,.045,0x202626),stone:surface(course,0xd4cdbc,.036),
  bank:surface(lichenMap,0x777870,.047),bark:surface(bark,0xb1ada8,.042),log:surface(bark,0x8b7560,.037),
  branch:new T.MeshLambertMaterial({map:bark,color:0x625749}),
  leaf:brushedLeaves('fir'),grass:brushedLeaves('tussock'),shrubs:brushedLeaves('shrub'),bracken:brushedLeaves('bracken'),
  bare:new T.MeshLambertMaterial({map:course,color:0x514c46}),steel:paint(0x64665f),
  bronze:paint(0xb18d53),clad:paint(0x484f52),oxide:paint(0x8d4f36),red:paint(0xd33f22,redsteel),
  blue:paint(0x447385),olive:paint(0x636842),paint:paint(0xd4cba7),rail:paint(0x434a50),white:paint(0xe7e3d5),
  rim:paint(0xaaa796),yellow:paint(0xe3932e),wood,plank,rough:rawWall,cement:wall,panels,brick,stucco:plaster,plaster:aqua,
  fabric:new T.MeshLambertMaterial({map:grain,color:0x817b60}),skin:new T.MeshLambertMaterial({map:grain,color:0x949780}),
  empty:new T.MeshBasicMaterial({color:0x11151a}),lamp:new T.MeshBasicMaterial({color:0xffdb99}),
  green:new T.MeshBasicMaterial({color:0x74f2af}),warning:new T.MeshBasicMaterial({color:0xff5929}),
  rubber:new T.MeshLambertMaterial({color:0x1e2224,map:grain}),
  ash:new T.MeshLambertMaterial({map:course,color:0x66584b}),burlap:new T.MeshLambertMaterial({map:grain,color:0x93866e}),
  panes:shine(new T.MeshPhongMaterial({color:0x627783,specular:0xb9d4e3,shininess:62}),.39),
  glass:new T.MeshPhongMaterial({color:0x99bdc3,transparent:true,opacity:.22,specular:0xe6fbff,shininess:83,depthWrite:false}),
  paper:new T.MeshLambertMaterial({map:grain,color:0xfff1c7}),
  soft:new T.MeshLambertMaterial({map:grain,color:0x3e4235})
 }
 const needles=leafGeometry('fir'),grassGeo=leafGeometry('tussock'),bracken=leafGeometry('bracken'),bush=leafGeometry('shrub')
 const tarMap=photo('asphalt_02'),roadNormal=photo('asphalt_02',1,1,true)
 const ground={litter:{value:woodsMap('needles')},soilMap:{value:woodsMap('trail')},soilNormal:{value:woodsMap('nor',false)},
  asphalt:{value:tarMap},paving:{value:roadNormal},dirt:{value:lichenMap},skyColor:hazeTint,mist:hazeFall,time:undergrowthTime,day:duskShift,
  firePos:{value:new V()},firePower:{value:0},spotPos:{value:new V()},spotTint:{value:new V()},cold:{value:0}}
 const landMat=new T.ShaderMaterial({uniforms:ground,
  vertexShader:`
  attribute vec4 plot;
  varying vec4 lane;
  varying vec3 wp,N;
  void main(){
   lane=plot;wp=position;N=normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  uniform sampler2D litter,soilMap,soilNormal,asphalt,paving,dirt;
  uniform vec3 skyColor,firePos,spotPos,spotTint;
  uniform float mist,time,day,firePower,cold;
  varying vec4 lane;
  varying vec3 wp,N;
  float gr(vec2 q){
   vec3 v=fract(q.xyx*vec3(.1321,.1893,.1939)); v+=dot(v,v.zyx+33.4);
   return fract((v.x+v.y)*v.z);
  }
  float noiseAt(vec2 x){
   vec2 q=floor(x),f=fract(x);f=f*f*(3.-2.*f);
   return mix(mix(gr(q),gr(q+vec2(1,0)),f.x),mix(gr(q+vec2(0,1)),gr(q+1.),f.x),f.y);
  }
  void main(){
   vec2 xy=wp.xz;
   vec2 v=vec2(.72*xy.x+.694*xy.y,.72*xy.y-.694*xy.x);
   float n=noiseAt(v*.446),micro=noiseAt(xy*4.71),deposit=noiseAt(v*.184);
   float d=abs(lane.x),m=d+mix(n-.5,micro-.5,.24)*1.14;
   float track=1.-smoothstep(1.05,2.55,m);
   float tar=smoothstep(.16,.75,lane.y)*(1.-smoothstep(3.95,5.64,m));
   float tire=(1.-smoothstep(.055,.285,abs(d-.87+(n-.5)*.149)))*track;
   vec2 uv=xy/3.28;
   vec3 mud=texture2D(soilMap,uv).rgb;
   vec3 duff=texture2D(litter,v/4.81).rgb;
   vec3 stone=texture2D(dirt,v*.32).rgb;
   vec3 bed=mix(duff*vec3(.7,.79,.72),mud*(.72+deposit*.49),max(track*.64,1.-smoothstep(.28,.7,n)));
   bed=mix(bed,stone*vec3(.71,.78,.76),smoothstep(.3,2.1,wp.y));
   bed*=mix(vec3(1.),vec3(.62,.69,.72),tire*.66+track*.46);
   vec3 road=texture2D(asphalt,xy/4.16).rgb;
   vec3 color=mix(mix(bed,stone*vec3(.83,.84,.81),.46),road*1.197,tar);
   float stripe=(1.-smoothstep(.025,.074,abs(d-3.29)))*.93;
   stripe+=float(fract(lane.z/7.)<.46)*(1.-smoothstep(.034,.092,d));
   color=mix(color,vec3(.42,.34,.199),tar*stripe*smoothstep(.31,.73,n*.5+micro*.5));
   vec3 ground=mix(texture2D(soilNormal,uv).xyz,texture2D(paving,xy/4.16).xyz,tar)*2.-1.;
   vec3 norm=normalize(N+vec3(ground.x,0.,ground.y)*.79);
   float sky=max(0.,norm.y);
   vec3 albedo=color*mix(vec3(.43,.55,.78),vec3(.78,.87,.97),day);
   albedo*=.69+.49*sky+.39*max(0.,dot(norm,normalize(vec3(.4,.65,-.37))));
   albedo*=.78+.31*n+.12*micro;
   float frost=smoothstep(.43,.73,deposit*.57+.22*n+.23*micro+wp.y*.09);
   albedo=mix(albedo,vec3(.52,.61,.72)*sky,cold*frost*(1.-max(tar,track)*.72)*.58);
   albedo*=1.-lane.w*.69;
   vec3 eye=cameraPosition-wp;
   float depth=length(eye);
   float glaze=smoothstep(.512,.659,n*.48+deposit*.4+.17*micro);
   albedo+=skyColor*(.022+.167*glaze)*pow(1.-abs(dot(normalize(eye),norm)),3.)*(.47+tar);
   vec3 fd=firePos-wp;
   float fire=(.15+max(dot(norm,normalize(fd)),0.))*firePower/(1.+dot(fd,fd)*.45);
   albedo+=vec3(1.,.26,.039)*fire*(.26+color.r*2.5);
   vec3 ld=spotPos-wp;
   albedo+=spotTint*(.5+color)*(.098+.82*max(dot(norm,normalize(ld)),0.))/(1.+dot(ld,ld)*.25);
   float haze=1.-exp(-mist*mist*depth*depth);
   gl_FragColor=vec4(mix(albedo,skyColor,haze),1.);
   #include <colorspace_fragment>
  }`})
 const size=36,span=touch?65:83,density=touch?17:21
 const tiles=new Map(),blocks=new Map(),batches=new Map()
 const shadeTexture=tex((q,n)=>{
  let g=q.createRadialGradient(n*.5,n*.5,0,n*.5,n*.5,n*.5)
  g.addColorStop(0,'rgba(10,14,15,0.76)');g.addColorStop(.54,'rgba(8,14,18,0.34)');g.addColorStop(1,'rgba(9,13,16,0)')
  q.fillStyle=g;q.fillRect(0,0,n,n)
 },64)
 M.shadow=new T.MeshBasicMaterial({map:shadeTexture,transparent:true,opacity:.79,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const spotPlane=new T.PlaneGeometry(1,1);spotPlane.rotateX(-PI/2)
 const PI2=Math.PI/2,scripted=[],scratch=new T.Object3D(),matrix=new T.Matrix4(),zero=new V()
 let part,stale=true,updatedX=-1000,updatedZ=-1000,geomReset=0
 function fresh(id,x,z){
  const unit={id,x,z,inst:new Map(),bodies:[],roofs:[],lamps:[],fire:[],extras:[],hazards:[],gates:[],marks:[],rooms:[]}
  part=unit;return unit
 }
 function add(geo,mat,x,y,z,w,h,d,ax=0,ay=0,az=0,col=1){
  if(geo===rockGeo&&w<.61)geo=pebble
  mat=typeof mat==='string'?M[mat]:mat
  const k=geo.id+'_'+mat.id
  let list=part.inst.get(k)
  if(!list){list={mat,geo,items:[]};part.inst.set(k,list)}
  scratch.position.set(x,y,z);scratch.scale.set(w,h,d)
  scratch.rotation.set(ax,ay,az,'YXZ');scratch.updateMatrix()
  list.items.push(scratch.matrix.clone(),col)
 }
 const slab=(m,...args)=>add(cube,m,...args)
 const pipe=(m,...args)=>add(rollGeo,m,...args)
 function brace(m,x1,y1,z1,x2,y2,z2,w=.05,geo=wireGeo){
  let dv=new V(x2-x1,y2-y1,z2-z1),len=dv.length()
  let rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(upAxis,dv.normalize()),'YXZ')
  add(geo,m,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,w,len,w,rot.x,rot.y,rot.z)
 }
 function shadow(x,z,w,d,alt=.019,ang=0){
  add(spotPlane,'shadow',x,alt,z,w,1,d,0,ang)
 }
 function solidAt(x,y,z,w,h,d,kind='stone',material='cement',under=false,shape=cube){
  let obj=new T.Mesh(shape,typeof material==='string'?M[material]:material)
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrixWorld(true)
  obj.coverKind=kind;obj.passUnder=under||y-h*.5>2.03
  obj.takeCover=!obj.passUnder&&y+h*.5>.81&&y+h*.5<1.49&&w+d>1.37
  obj.episode=true;obj.part=part
  part.bodies.push(obj);return obj
 }
 function wallAt(m,x,y,z,w,h,d,kind='stone',under=false){
  slab(m,x,y,z,w,h,d)
  return solidAt(x,y,z,w,h,d,kind,m,under)
 }
 function loose(m,x,y,z,w,h,d,kind='door',health=2){
  let o=solidAt(x,y,z,w,h,d,kind==='glass'?'glass':'wood',m)
  o.episodeFragile=kind;o.health=health
  if(kind==='glass')o.fragile='glass'
  o.key=part.id+'-'+part.extras.length
  o.visible=!game.state.broken[o.key];o.dead=!o.visible
  o.health=game.state.surface?.[o.key]??o.health
  part.extras.push(o)
  return o
 }
 function shadeBox(x,z,w,d,y,room=false){
  part.roofs.push({x,z,w,d,y})
  if(room)part.rooms.push({x,z,w,d,y})
 }
 function lamp(x,y,z,hex,power=1,radius=8,key=''){
  part.lamps.push({x,y,z,hex,power,radius,key})
 }
 function fire(x,y,z,k=.74){part.fire.push({x,y,z,k})}
 function dispose(part){
  if(part.ground){stream.remove(part.ground);part.ground.geometry.dispose()}
  for(let o of part.extras){stream.remove(o);if(o.release)o.release()}
  for(let m of marks)if(m.surface?.part===part){m.visible=false;m.surface=null}
 }
 function height(nearest,x,z){
  if(x>=38.45&&(z> -798&&z< -278||z> -2688&&z< -2035))return -6.32
  if(x>=24&&x<=38.45&&(z> -798&&z< -278||z> -2688&&z< -2035))return 0
  if(!Number.isFinite(nearest.reach))return 8.4+3*Math.cos(x*.21+z*.111)
  let drift=.61*Math.sin(x*.177+z*.321)+.44*Math.cos(z*.33-x*.39)
  let rim=Math.max(0,nearest.reach+.8+drift)
  const town=true
  return Math.min(rim*(town?.27:.602),town?3.25:7.81)*(1+.23*drift)+Math.sin(z*.52+x*.381)*.032*smooth(nearest.reach,-6,-1)
 }
 function terrainTile(i,j){
  let count=density,grid=new T.PlaneGeometry(size,size,count,count)
  grid.rotateX(-PI2)
  const pos=grid.attributes.position,map=new Float32Array(pos.count*4)
  for(let k=0;k<pos.count;k++){
   let x=pos.getX(k)+i*size,z=pos.getZ(k)+j*size
   let hit=A.nearest(x,z),e=hit.e
   let y=height(hit,x,z)
   if(z< -3293||z> -2838){
    const edge=Math.min(Math.abs(z+3293),Math.abs(z+2838))
    y-=smooth(Math.abs(x),9,17)*Math.max(0,1-edge/47)*7
   }else{
    y=-8.4+Math.max(0,Math.abs(x)-19)*.13
    if(z> -2848||z< -3283)y*=smooth(Math.min(-z-2838,z+3293),0,9)
   }
   pos.setXYZ(k,x,y-.026,z)
   map[k*4]=Math.min(26,hit.d)*(hit.side||1)
   map[k*4+1]=e&&['tar','town','alley'].includes(e.kind)?1:0
   map[k*4+2]=hit.along;map[k*4+3]=0
  }
  grid.setAttribute('plot',new T.BufferAttribute(map,4));grid.computeVertexNormals()
  let plane=part.ground=new T.Mesh(grid,landMat)
  stream.add(plane)
 }

 function pine(x,y,z,h,w,near,hit,stump=false){
  const phase=roll()*turn,lean=range(-.026,.026)
  let tone=range(.72,1.24)
  add(near?pineGeo:deadGeo,'bark',x,y,z,w,h,w,lean,phase,lean*.72,tone)
  if(!stump)add(needles,'leaf',x,y-.24,z,h*1.156,h*1.085,h*1.156,lean,phase,0,range(.64,1.08))
  if(!near)return
  shadow(x,z,w*6.4,w*7.1,y+.025,phase)
  if(hit)solidAt(x,y+2.61,z,w*.97,5.84,w*.97,'wood','bark',false,round)
  for(let k=0;k<5;k++){
   let a=phase+k*1.255,spread=w*range(.91,1.78),tx=x+Math.cos(a)*spread,tz=z+Math.sin(a)*spread
   brace('bark',x,y+w*.52,z,tx,y-.067,tz,w*.254,wireGeo)
  }
  for(let i=0;i<7;i++){
   const a=phase+i*2.351,v=h*range(.13,.51),k=range(.28,1.41)
   brace('branch',x,y+v,z,x+k*Math.cos(a),y+v+range(.02,.45),z+k*Math.sin(a),range(.046,.111),wireGeo)
  }
  if(h>11&&!stump){
   add(needles,'leaf',x,y+.51,z,h*.92,h*.814,h*.92,0,phase+1.05,0,.85)
  }
 }
 function rock(x,y,z,w,h,d,hit=false,m='rock'){
  add(rockGeo,m,x,y,z,w,h,d,range(-.22,.22),roll()*turn,range(-.21,.21),range(.69,1.1))
  if(hit)solidAt(x,y,z,.86*w,.91*h,.86*d,'stone',m,false,rockGeo)
 }
 function fringe(i,j){
  const x0=(i-.5)*size,z0=(j-.5)*size
  const xy=()=>[x0+roll()*size,z0+roll()*size]
  const minTown=true
  let count=9
  for(let q=0;q<count;q++){
   const [x,z]=xy(),hit=A.nearest(x,z),near=hit.reach<2.5
   if(hit.d<7.48||hit.rad<Math.min(18,hit.area?.r||11)||z< -2832&&z> -3302||builder.port.wharf(x,z)||builder.port.rail(x,z))continue
   const y=height(hit,x,z)-.19
   if(minTown&&hit.reach>2.5)continue
   if(hit.reach>18&&roll()<.52)continue
   if(hit.d<5&&roll()<.65)continue
   if(hit.e&&hit.e.kind==='tar'&&hit.d<5.83)continue
   if(Math.abs(x)<4.5&&z> -13)continue
   const short=roll()<.096
   const h=short?range(2,6.5):minTown?range(6,12):range(9,20.4)
   const w=h*range(.017,.044)+.103
   pine(x,y,z,h,w,near,hit.reach<.4,short)
  }
  for(let q=0;q<(minTown?45:99);q++){
   const [x,z]=xy(),hit=A.nearest(x,z)
   if(z< -2836&&z> -3297||hit.rad<14||builder.port.wharf(x,z)||builder.port.rail(x,z))continue
   if(hit.d<3.5||hit.e?.lane>=4&&hit.d<5.1)continue
   let big=hit.reach>-.8&&hit.reach<9&&!minTown
   let h=big?range(2.13,7.41):range(.07,.53),y=height(hit,x,z)
   let w=h*range(.92,1.61),d=h*range(.78,1.33)
   if(q%4===0&&hit.reach< -1&&hit.d>6.6&&!minTown){
    h=range(.72,1.92);w=h*1.21;d=h
    rock(x,y+h*.27,z,w,h,d,true)
    shadow(x,z,w*1.71,d*1.82,y+.033)
   }else rock(x,y+h*.084,z,w,h,d,big&&hit.reach<1.83)
  }
  for(let q=0;q<(minTown?4:12);q++){
   let [x,z]=xy(),p=A.nearest(x,z)
   if(p.rad<13||p.d<5||p.d>16||z< -2830&&z> -3300)continue
   let h=height(p,x,z)
   const ax=range(-1.57,1.57),d=range(.104,.375),w=range(.48,2.36)
   add(rollGeo,'log',x,h+d*.28,z,d,w,d,PI2,ax)
   if(q%2)shadow(x,z,d*1.98,w*1.49,h+.025,ax)
  }
  for(let k=0;k<86;k++){
   const [x,z]=xy()
   if(z< -2836&&z> -3297)continue
   const hit=A.nearest(x,z),m=hit.d
   if(m>17||m<6.68||hit.rad<11||builder.port.wharf(x,z)||builder.port.rail(x,z))continue
   let y=height(hit,x,z),t=roll()
   let w=range(.32,1.21)*smooth(m,1,4)
   if(t<.082&&m>3){add(bush,'shrubs',x,y,z,w*1.27,w*1.44,w*1.27,0,turn*roll(),0,range(.61,1.19))}
   else add(t<.27?bracken:grassGeo,t<.27?'bracken':'grass',x,y-.017,z,w,w*1.04,w,0,turn*roll(),0,range(.58,1.16))
  }
  for(let q=0;q<90;q++){
   let [x,z]=xy(),p=A.nearest(x,z)
   if(p.d>5.2||p.rad<6||z< -2832&&z> -3298)continue
   let v=range(.032,.13)
   add(rockGeo,p.e.lane>=4?'ash':'bare',x,.002,z,v,.67*v,v*1.34,0,turn*roll())
  }
 }
 const axisEnds=new T.Vector3(0,0,1)
 // Repeated shapes share drawing calls, including the roots, walls, nail
 // heads and window trim. Invisible geometry is used only for ray tests.
 function repack(){
  for(let b of batches.values()){b.groups.length=0;b.count=0}
  const newSolids=[],newRoof=[],newLight=[],newFire=[],newGates=[],newRooms=[]
  for(let group of [tiles,blocks])for(let unit of group.values()){
   for(const [key,v] of unit.inst){
    let b=batches.get(key)
    if(!b){b={mat:v.mat,geo:v.geo,count:0,groups:[]};batches.set(key,b)}
    b.groups.push(v.items);b.count+=v.items.length/2
   }
   for(let o of unit.bodies)if(!o.dead)newSolids.push(o)
   newRoof.push(...unit.roofs);newLight.push(...unit.lamps);newFire.push(...unit.fire);newGates.push(...unit.gates);newRooms.push(...unit.rooms)
   for(let o of unit.extras)if(!o.parent)stream.add(o)
  }
  for(let b of batches.values()){
   if(!b.count){if(b.mesh)b.mesh.visible=false;continue}
   if(!b.mesh||b.capacity<b.count){
    if(b.mesh){stream.remove(b.mesh);b.mesh.dispose()}
    b.capacity=Math.max(8,2**Math.ceil(Math.log2(b.count+1)))
    b.mesh=new T.InstancedMesh(b.geo,b.mat,b.capacity)
    b.mesh.frustumCulled=false;b.mesh.receiveShadow=true
    b.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(b.mat===M.shadow)b.mesh.renderOrder=-5
    stream.add(b.mesh)
   }
   b.mesh.visible=true
  }
  solid.length=0;solid.push(...newSolids)
  api.roofs=newRoof;api.lamps=newLight;api.hearths=newFire;api.gates=newGates;api.rooms=newRooms
  visibleAt.x=-100000
  // Rasterize the roofs around the player's current cell. The shader also
  // uses this field outside so rain remains visible through open doorways.
  winter.zone?.(newRoof,c.position)
 }
 let visibleAt={x:-999,z:0,yaw:0,pitch:0}
 const direction=new V(),lightColor=new T.Color()
 function visibility(p,force=false,camera=c){
  camera.getWorldDirection(direction)
  const k=visibleAt
  if(!force&&Math.abs(k.x-p.x)+Math.abs(k.z-p.z)<2.1&&Math.abs(k.yaw-direction.x)<.19&&Math.abs(k.pitch-direction.z)<.19)return
  k.x=p.x;k.z=p.z;k.yaw=direction.x;k.pitch=direction.z
  const wide=Math.min(.04,Math.cos(Math.atan(Math.tan(camera.fov*PI/360)*Math.max(1,camera.aspect))+.376))
  for(let b of batches.values()){
   const m=b.mesh;if(!m||!b.count)continue
   const draw=m.instanceMatrix.array
   const small=b.geo===grassGeo||b.geo===bracken||b.geo===bush||b.mat===M.shadow
   const range2=small?(touch?24:35)**2:span*span
   let n=0
   for(let list of b.groups)for(let j=0;j<list.length;j+=2){
    const tr=list[j],v=tr.elements
    const x=v[12]-p.x,z=v[14]-p.z,d=x*x+z*z
    const water=b.geo===spotPlane&&b.mat!==M.shadow
    if(!water&&d>range2)continue
    if(!water&&x*direction.x+z*direction.z<wide*Math.sqrt(d)-14&&d>196)continue
    if(d>45*45&&Math.abs(v[0])+Math.abs(v[5])+Math.abs(v[10])<.67)continue
    if(b.geo===wireGeo&&d>1600&&Math.abs(v[5])<1.4)continue
    if(b.geo===pebble&&d>595)continue
    if((b.geo===pineGeo||b.geo===needles)&&d>61*61&&j%4)continue
    tr.toArray(draw,n*16)
    lightColor.setScalar(list[j+1])
    m.setColorAt(n,lightColor);n++
   }
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 const api={root,stream,M,roll,one,range,seedAt,add,slab,pipe,brace,shadow,solidAt,wallAt,loose,shadeBox,lamp,fire,pine,rock,
  ground,tiles,blocks,batches,floorProxy,repacks:0,roofs:[],lamps:[],hearths:[],gates:[],rooms:[],visibility,spotPlane,rockGeo,deadGeo,wireGeo,
  get unit(){return part},
  get seed(){return seed},set seed(v){seed=v},
  get clock(){return game.time},
  get state(){return game.state}
 }

 const builder=valleyArchitect(api,game)
 function invalidate(){stale=true}
 function refresh(p,force=false){
  if(!force&&!stale&&Math.abs(p.x-updatedX)+Math.abs(p.z-updatedZ)<8.7){floorProxy.position.y=A.gallery(p.x,p.z)-.013;floorProxy.updateMatrixWorld(true);return}
  updatedX=p.x;updatedZ=p.z
  const i0=Math.round(p.x/size),j0=Math.round(p.z/size)
  const touched=new Set()
  let changed=stale||force
  for(let i=i0-3;i<=i0+3;i++)for(let j=j0-3;j<=j0+3;j++){
   let dx=i*size-p.x,dz=j*size-p.z
   if(dx*dx+dz*dz>(span+29)**2)continue
   let id='soil.'+i+'.'+j
   touched.add(id)
   if(!tiles.has(id)){
    let u=fresh(id,i*size,j*size)
    seed=seedAt(i,j)
    terrainTile(i,j);fringe(i,j);builder.tile(i,j,size)
    tiles.set(id,u);changed=true
   }
  }
  for(let [id,u] of tiles)if(!touched.has(id)){dispose(u);tiles.delete(id);changed=true}
  const active=new Set()
  function include(id,o,fn,margin=0){
   let dist=(p.x-o.x)**2+(p.z-o.z)**2
   if(dist>(span+16+margin)**2)return
   active.add(id)
   if(blocks.has(id)&&!stale)return
   if(blocks.has(id))dispose(blocks.get(id))
   let u=fresh(id,o.x,o.z)
   seed=seedAt(Math.round(29*o.x+.51),Math.round(o.z*71+.48))
   fn(o)
   blocks.set(id,u);changed=true
  }
  for(let site of A.places)if(site.kind!=='turn')include(site.id,site,builder.place,14)
  for(let stop of A.stops)include(stop.id,stop,builder.stop)
  for(let crate of A.crates)if(!game.state.crates[crate.id])include('box.'+crate.id,crate,builder.cache)
  for(let z=-2826;z>=-3306;z-=12)include('arc.'+z,{x:0,z},builder.bridge,10)
  for(let e of A.links)if(!game.linksOpen()&&(e.a.id.endsWith('10')||e.b.id.endsWith('1')&&e.b.lane===2))
   include('lock.'+e.id,{...A.point(e,26),e},builder.lock)
  for(const [id,u] of blocks)if(!active.has(id)){dispose(u);blocks.delete(id);changed=true}
  if(changed){repack();api.repacks++;stale=false}
  else winter.zone?.(api.roofs,p)
  floorProxy.position.set(p.x,A.gallery(p.x,p.z)-.013,p.z);floorProxy.updateMatrixWorld(true)
 }
 function covered(p,room=false){
  for(let o of room?api.rooms:api.roofs)if(Math.abs(p.x-o.x)<=o.w*.5&&Math.abs(p.z-o.z)<=o.d*.5&&o.y>p.y)return true
  return false
 }
 function clear(){
  for(let arr of [tiles,blocks]){for(let o of arr.values())dispose(o);arr.clear()}
  stale=true;solid.length=0;repack()
 }
 Object.assign(api,{refresh,invalidate,covered,clear,builder})
 return api
}

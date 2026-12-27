// Black Winter is optional. The standalone training grounds retain V37 rules.
// The standalone field streams the valley instead of constructing the
// two out-of-view training maps. The original entry page still builds both.
const fieldOnly=!!document.documentElement?.hasAttribute?.('data-field')
// Shared features can attach to the original maps without replacing their
// navigation, radio dispatch, objectives, weapons or collision lists.
let expedition=null,rangeSystems=null,coldBank=null,portMix=null
const echoLayer=()=>expedition||rangeSystems
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3,rand=Math.random,clamp=T.MathUtils.clamp
const touch=matchMedia('(any-pointer:coarse)').matches||(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)
const s=new T.Scene,c=new T.PerspectiveCamera(62,1,.025,110)
function renderer(){
 try{return new T.WebGLRenderer({antialias:true})}
 catch(e){document.documentElement.setAttribute('data-echo-graphics-failed','');document.documentElement.setAttribute('data-dawn-loading','failed');throw e}
}
const r=renderer()
document.body.prepend(r.domElement)
let firedAt=-2
let zoom=false,resolution=touch?1.15:1.6,slowTime=0,fastTime=0
let renderWidth=0,renderHeight=0,pixelScale=0
function resize(){
 const w=document.body.clientWidth||innerWidth,h=document.body.clientHeight||innerHeight
 let scale=expedition?.renderRatio?expedition.renderRatio(w,h):Math.min(devicePixelRatio,resolution)
 c.aspect=w/h;c.fov=(echoLayer()?echoLayer().fieldOfView(c.aspect):c.aspect<1?78:62)*(zoom?.62:1);c.updateProjectionMatrix()
 if(w===renderWidth&&h===renderHeight&&pixelScale===scale)return
 renderWidth=w;renderHeight=h;pixelScale=scale
 r.setPixelRatio(scale);r.setSize(w,h)
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(document.body)
if(!fieldOnly&&document.fullscreenEnabled&&document.documentElement.requestFullscreen){
 let full=$('full');full.hidden=false
 full.onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
 }catch{full.hidden=true}
 }
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'تصغير':'ملء الشاشة';resize()})
}
document.addEventListener?.('touchmove',e=>{if(e.cancelable&&run&&!echoLayer()?.busy())e.preventDefault()},{passive:false})

onresize=resize;resize();s.add(c);s.background=new T.Color(0xffda9c);s.fog=new T.FogExp2(0xcba887,.0168)
let sun=new T.DirectionalLight(0xffd6a9,3.25);sun.position.set(8,10,-12);const skylight=new T.HemisphereLight(0xe1edff,0x8896a1,1.33);s.add(sun,skylight)
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,12),mats={},solid=[],dynamic=[],bots=[];let bits=[]
function mesh(geo,x,y,z,w,h,d,k,parent=s){
 let m=k.isMaterial?k:mats[k]??=new T.MeshLambertMaterial({color:k})
 let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a}
const box=(...args)=>mesh(cube,...args),cyl=(...args)=>mesh(round,...args)
function tex(draw,n=256){let a=document.createElement('canvas');a.width=a.height=n;draw(a.getContext('2d'),n);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let grain=tex((q,n)=>{q.fillStyle='#afa99c';q.fillRect(0,0,n,n);for(let i=0;i<45000;i++){q.fillStyle=rand()<.5?'#fff2':'#0002';q.fillRect(rand()*n,rand()*n,1+rand(),1+rand()*2)}})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,3)
const loader=new T.TextureLoader()
function photo(name,u=1,v=1,normal=false){
 let t=loader.load('textures/'+name+(normal?'_nor_gl':'_Diffuse')+'.jpg')
 if(!normal)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4
 return t
}
// Use the original relief and weathering pattern for light response. The
// same texture object feeds both channels, avoiding a second mobile download.
function masonry(name,u,v,tint){
 let map=photo(name,u,v)
 return new T.MeshPhongMaterial({map,color:tint,bumpMap:map,bumpScale:.022,specular:0x111211,shininess:6})
}
const wall=masonry('cracked_concrete_wall',1,1,0xbab5aa),
 plaster=masonry('worn_plaster_wall',2,3,0xe2d7c7),
 panels=masonry('concrete_panels',1,2,0xcdd0cd),
 street=new T.MeshPhongMaterial({map:photo('asphalt_02',10,24),normalMap:photo('asphalt_02',10,24,true),normalScale:new T.Vector2(.79,.79),specular:0x21242a,shininess:12}),
 rust=photo('rusty_metal_02'),redsteel=photo('rusty_painted_metal'),
 wood=new T.MeshLambertMaterial({map:photo('wood_planks_dirt')}),
 drum=new T.MeshPhongMaterial({map:rust,color:0xf03c24,specular:0x35302b}),
 stripe=new T.MeshLambertMaterial({map:rust,color:0xffbf50})
// One small static reflection probe shared by the weapons and harbour metal.
const harbourSky=new T.CubeTexture(Array.from({length:6},(_,face)=>{
 let el=document.createElement('canvas');el.width=el.height=64
 let q=el.getContext('2d'),sky=q.createLinearGradient(0,0,0,64)
 sky.addColorStop(0,'#557091');sky.addColorStop(.46,'#ffe4ad');sky.addColorStop(.55,'#795845');sky.addColorStop(1,'#252932')
 q.fillStyle=face===2?'#7e97ac':face===3?'#352d29':sky;q.fillRect(0,0,64,64)
 if(face!==2&&face!==3){
 for(let j=0;j<9;j++){
 q.fillStyle='#23282e';q.fillRect(8*j,24+9*Math.sin(j*7+face),7,21)
 }
 if(face===5){q.fillStyle='#fff5ce';q.fillRect(34,17,4,9)}
 }
 return el
}))
harbourSky.colorSpace=T.SRGBColorSpace;harbourSky.needsUpdate=true
function shine(m,amount){
 m.envMap=harbourSky;m.combine=T.MixOperation;m.reflectivity=amount
 return m
}
function paint(k,map=rust){
 return shine(new T.MeshPhongMaterial({map,color:k,bumpMap:map,bumpScale:.013,
 specularMap:map,specular:0x85817a,shininess:26}),.055)
}
function block(x,y,z,w,h,d,k=wall){let a=box(x,y,z,w,h,d,k);solid.push(a);return a}
function sign(x,y,z,w,h,label){let map=tex((q,n)=>{q.fillStyle='#182a34';q.fillRect(0,0,n,n);q.fillStyle='#ffc052';q.textAlign='center';q.font='bold 157px Arial';q.fillText(label,128,181,230)})
box(x,y,z,w,h,.08,new T.MeshBasicMaterial({map}))}
const sky=tex((q,n)=>{let a=q.createLinearGradient(0,0,0,n)
for(let [p,v] of [[0,'#152334'],[.30,'#466580'],[.42,'#98abb2'],[.48,'#f9cd90'],[.51,'#c7956c'],[1,'#543b32']])a.addColorStop(p,v)
q.fillStyle=a;q.fillRect(0,0,n,n)})
// Keep the gradient as a fallback until the dusk panorama has loaded.
const vault=new T.SphereGeometry(78,64,40)
let dome=mesh(vault,0,0,0,1,1,1,new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false}))
dome.renderOrder=-10
// Keep the old skyline, carried into a cold cloud bank at the horizon.
dome.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float gray=dot(diffuseColor.rgb,vec3(.227,.691,.082));
 vec3 overcast=vec3(.056,.071,.091)+gray*vec3(.232,.315,.407);
 diffuseColor.rgb=mix(vec3(.239,.314,.393),overcast,smoothstep(.5,.66,vMapUv.y));
 `)
}
loader.load('textures/dusk.jpg',map=>{
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.offset.x=-.192
 let uv=vault.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(.51,uv.getY(i)-.035))
 uv.needsUpdate=true
 dome.material.map=map;dome.material.color.set(0xffe6da)
 sunset.visible=false
})
const sunset=mesh(new T.CircleGeometry(2.6,40),13,10,-57,1,1,1,new T.MeshBasicMaterial({color:0xfff9d2,fog:false}))
box(0,-.1,-33,40,.2,108,street)
// Patched road edges and storm drains share geometry across both sides.
street.specularMap=street.map;street.specular.set(0x525d6a);street.shininess=36
const patched=masonry('worn_asphalt',1,11,0xc5c2bf)
patched.bumpScale=.036;patched.specularMap=patched.map;patched.specular.set(0x353533)
// Faded tyre paths with interrupted tread on the approach to gate 07.
const rubber=tex((q,n)=>{
 for(let i=0;i<2;i++){
 for(let j=0;j<460;j++){
 let y=rand()*n,x=(i?.81:.19)*n+3*Math.sin(y*.034)
 q.fillStyle=j%3?'#160f0b13':'#100d0c1e'
 q.fillRect(x+rand()*14-7,y,1+rand()*4,rand()*14)
 }
 }
})
const skidMat=new T.MeshBasicMaterial({map:rubber,transparent:true,depthWrite:false})
for(let i=0;i<3;i++){
 let track=mesh(new T.PlaneGeometry(),i===1?.76:-.38,.006,-3-i*12,2.64,11,1,skidMat)
 track.rotation.set(-Math.PI/2,0,i===1?.09:-.056)
}
for(let side of [-1,1]){
 box(side*5.88,-.024,-14,5.18,.055,46,patched)
 for(let i=0;i<23;i++)box(side*7.92,.045,8-2*i,.39,.09,1.96,wall)
 for(let z of [1,-10,-22,-33]){
 box(side*7.36,.008,z,.52,.01,.92,0x14191b)
 for(let n=-4;n<=4;n++)box(side*7.36,.017,z+n*.096,.52,.013,.035,0x414340)
 }
}
const dark=0x203039,iron=0x43535a,amber=0xe6922f
for(let i=0;i<30;i++){let h=rand()*15+4;box(i*3-45,h/2,-103-rand()*6,3,h,5,dark)}
for(let j of [-1,1]){
 for(let i=0;i<8;i++){
 let z=6-i*6,h=6+Math.floor(rand()*4)*2.5
 block(j*11,h/2,z,5,h,5.99,i%2?plaster:panels);box(j*8.47,1.2,z,.1,2.4,6,wall)
 // Recessed window frames, drainpipes and chipped masonry plinths.
 box(j*8.36,.21,z,.27,.42,6,panels)
 cyl(j*8.28,h*.48,z+2.68,.124,h*.96,.124,iron)
 for(let y=4;y<h;y+=2.5)for(let l of [-1,1]){
 box(j*8.35,y,z+l*1.45,.1,1.62,.063,iron)
 box(j*8.35,y+.39,z+l*1.45,.1,.054,2,iron)
 }
 box(j*11,h,z,5.4,.24,6.1,dark)
 for(let y=4;y<h;y+=2.5)for(let l of [-1,1]){box(j*8.45,y,z+l*1.45,.16,1.66,2,rand()<.12?0xb37c41:dark);box(j*8.34,y-.8,z+l*1.45,.35,.13,2.3,iron)}
 box(j*8.18,1.65,z-2.88,.52,3.3,.42,dark)
 box(j*3,.009,z,.09,.012,3.6,amber)
 }
 for(let z of [-5,-21,-32]){
 cyl(j*7.6,3.6,z,.12,7.2,.12,dark);box(j*6.55,7.2,z,2.2,.11,.16,dark);box(j*5.6,7.1,z,.66,.1,.36,0xffdf89)
 }
}
// Dock cranes, overhead service cables and debris use the static geometry batches.
function link(x,y,z,u,v,w,d,k){
 let dir=new V(u-x,v-y,w-z)
 let b=cyl((x+u)/2,(y+v)/2,(z+w)/2,d,dir.length(),d,k)
 b.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
}
for(let [x,h,z] of [[-6,17,-41],[5,14,-39]]){
 let j=Math.sign(x)
 for(let side of [-1,1]){
 box(x+side*.57,h/2,z,.19,h,.24,iron)
 box(x+j*2,h+side*.48,z,16,.15,.19,dark)
 }
 for(let i=0;i<12;i++){
 link(x-.57,5+i,z,x+.57,6+i,z,.095,iron)
 link(x+.57,5+i,z,x-.57,6+i,z,.095,iron)
 }
 for(let i=-6;i<10;i++)link(x+j*i,h-.48,z,x+j*(i+1),h+.48,z,.09,dark)
 box(x,h-.8,z,2.3,1.35,2.15,iron);box(x,h-.64,z+1.09,1.8,.62,.09,dark)
 box(x+9*j,h,z,2,1.65,1.85,iron)
 link(x-5*j,h,z,x-5*j,8,z,.056,dark)
 box(x-5*j,8,z,.45,.67,.55,iron)
}
for(let z of [-9,-24,-33])for(let k of [0,1]){
 let y=i=>9.3+k*.48-2.35*Math.sin(Math.PI*i/16)
 for(let i=0;i<16;i++)link(i-8,y(i),z+k*.45,i-7,y(i+1),z+k*.45,.035,dark)
}
for(let i=0;i<225;i++){
 let x=(rand()<.5?-1:1)*(2.1+rand()*5.6),w=.025+rand()**3*.24
 box(x,w*.18,5-rand()*40,w,w*.55,w*.81,i%3?0x615d54:0x403f3c).rotation.set(rand(),rand()*6,0)
}
for(let j of [-1,1])for(let i=0;i<5;i++){
 let z=-i*8
 box(j*7.75,.08,z,1.5,.16,7.95,wall)
 for(let n=0;n<8;n++)box(j*7,.11,z+n-3.5,.19,.24,.958,0x777269)
}
// Beyond gate 07, the player crosses two buildings and reaches the quay.
const lampWhite=new T.MeshBasicMaterial({color:0xd9ffff}),lampAmber=new T.MeshBasicMaterial({color:0xffab39})
const monitor=new T.MeshBasicMaterial({color:0x45dabd}),bayLights=[]
function portal(z,height){
 for(let j of [-1,1]){
 block(j*5.45,height/2,z,7.1,height,.52,panels)
 box(j*1.91,1.5,z,.16,3.05,.7,iron)
 }
 box(0,(height+3)/2,z,4,height-3,.54,wall)
 box(0,2.91,z+.32,2.4,.085,.23,lampAmber)
}
portal(-37,6)
for(let j of [-1,1]){
 block(j*8.46,2.3,-62,.6,4.6,51,panels)
 for(let k=0;k<10;k++)box(j*8.05,2.36,-39-k*5,.34,4.72,.25,iron)
}
for(let [front,back,label,shade] of [[-42,-55,'A1',0xffae64],[-60,-73,'B2',0x78baff]]){
 let mid=(front+back)/2
 portal(front,5.4);portal(back,5.4)
 sign(0,4,front+.31,2.4,1.35,label)
 box(0,5.22,mid,17,.42,13.2,dark)
 box(0,.008,mid,16.4,.014,13,front===-42?wall:panels)
 for(let j of [-1,1]){
 box(j*1.63,.025,mid,.08,.015,12,stripe)
 for(let k=0;k<3;k++){
 let zz=front-2.5-k*4
 box(j*4,4.68,zz,8,.36,.22,iron)
 box(j*3.5,4.43,zz,2.04,.092,.36,label==='A1'?lampAmber:lampWhite)
 }
 }
 let light=new T.PointLight(shade,0,12);light.position.set(0,3.94,mid);bayLights.push(light);s.add(light)
}
// Pallet racks, freight crates and a raised power switch.
for(let j of [-1,1]){
 block(6.95*j,1.8,-48.5,1.52,3.6,10,iron)
 for(let h of [.16,1.5,2.84]){
 box(6.45*j,h,-48.5,1.86,.12,10,amber)
 for(let k=0;k<6;k++)box(6.39*j,h+.62,-44.64-1.53*k,1.57,1.09,1.43,wood)
 }
 for(let k=0;k<5;k++)box(j*5.48,2,-43.55-k*2.46,.14,4,.13,dark)
}
block(-4,1.16,-51.9,1.65,2.32,.86,iron)
box(-4,1.42,-51.42,1.16,1.27,.15,dark)
box(-4,1.42,-51.31,.42,.76,.11,lampAmber)
box(-4,1.36,-51.2,.69,.13,.16,0x24282b)
// Control centre server aisles and dispatch console.
for(let j of [-1,1]){
 block(7.03*j,1.73,-66.5,1.8,3.46,9,iron)
 for(let k=0;k<6;k++){
 let z=-62.85-k*1.48
 box(6.1*j,1.67,z,.12,3.13,1.31,dark)
 for(let row=0;row<8;row++)box(6.02*j,.56+.32*row,z,.09,.043,row%3?.68:.34,row%3?monitor:lampAmber)
 }
}
block(3.74,.52,-70,3.5,1.04,1.3,iron)
for(let i=0;i<3;i++){
 let x=2.62+1.12*i
 box(x,1.52,-70,1.08,.84,.18,dark)
 box(x,1.52,-69.89,.95,.68,.051,monitor)
 for(let k=0;k<4;k++)box(x-.09,1.34+k*.12,-69.85,.48+.23*Math.sin(k),.046,.017,iron)
}
for(let j of [-1,1]){
 block(j*6,1.46,-78.7,3,2.92,7,paint(j===1?0x326070:0x864431))
 for(let k=0;k<16;k++)box(j*4.49,1.45,-75.5-k*.425,.14,2.77,.1,iron)
 for(let k=0;k<4;k++)cyl(j*3.16,.47,-82-k*1.32,.23,.94,.23,dark)
}
box(0,.07,-85,8,.13,5,wood)
box(0,-.52,-95,55,.1,16,0x254656)
for(let j of [-1,1]){
 box(j*2.57,.63,-86,.16,1.28,.18,monitor)
 box(j*2.95,.25,-88,.45,.71,4.4,iron)
}
box(0,.18,-88,5.8,.47,3.5,dark)
box(0,1,-89,2.6,1.6,1.9,iron)
box(0,1.32,-88,2.43,.71,.06,0x15252d)

sign(0,5.1,-36.3,2,1.5,'07')
for(let j of [-1,1])for(let i=0;i<7;i++)box(3.3*j,i*.6+.3,-36.3,.5,.6,.35,i%2?dark:amber)
const breakableTrim=[]
for(let [x,z,k] of [[-6,-7,0x24606b],[6,-16,0xb1542e],[-6,-26,0x885335],[6,-32,0x265063]]){
 let skin=x>0&&z>-25?paint(0xf1e4d8,redsteel):paint(x<0?0x46838e:0x647178)
 let hull=block(x,1.55,z,4.9,3.1,4,skin);hull.flutes=[]
 for(let i=-5;i<=5;i++)hull.flutes.push(box(x-Math.sign(x)*2.46,1.55,z+i*.346,.13,2.94,.115,skin))
 for(let j of [-1,1]){
 box(x-Math.sign(x)*2.49,1.55+j*1.44,z,.18,.14,4.14,dark)
 for(let m of [.25,2.15]){
 cyl(x+j*m,1.55,z+2.14,.053,2.88,.053,iron)
 box(x+j*m,1.21,z+2.16,.24,.071,.08,dark)
 }
 }
 for(let i=-6;i<=6;i++)hull.flutes.push(box(x+i*.36,1.55,z+2,.1,3,.16,skin))
 for(let j of [-1,1])box(x,1.55+j*1.42,z+2,4.9,.13,.24,dark)
 for(let rib of hull.flutes){rib.trimType='rib';breakableTrim.push(rib)}
 // Lashing points, corner castings and faded safety stripes.
 let inner=x-Math.sign(x)*2.55
 for(let j of [-1,1]){
 for(let y of [.17,2.91]){
 box(inner,y,z+j*1.91,.14,.27,.25,iron)
 box(inner-Math.sign(x)*.073,y,z+j*1.91,.024,.092,.117,0x1a1b1a)
 }
 for(let i=0;i<3;i++)box(inner,.63+.245*i,z+j*1.86,.066,.12,.16,i===1?dark:amber).rotation.x=j*.4
 }
 sign(x,1.8,z+2.15,1.35,.94,'07')
}

let banner=new T.MeshBasicMaterial({color:0x64ffb8});let marker=box(0,2,-35.9,.6,.6,.1,banner);marker.rotation.z=.785
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
sun.position.set(11,24,-27);sun.target.position.set(0,0,-15);s.add(sun.target)
sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048)
Object.assign(sun.shadow.camera,{left:-23,right:23,top:25,bottom:-25,near:.5,far:65})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.023
for(let j of [-1,1])for(let i=0;i<8;i++){
 let z=6-i*6
 for(let off of [-1,1])for(let y of [4,6.5,9,11.5]){
 if(!solid.some(b=>b.position.z===z&&b.position.x===j*11&&b.scale.y>y))continue
 box(j*8.32,y,z+off*1.45,.12,1.7,.06,iron)
 box(j*8.32,y+.27,z+off*1.45,.12,.055,2,iron)
 }
 cyl(j*8.21,3,z+2.67,.148,6,.148,0x6c4533)
 box(j*8.28,1.18,z,.29,2.35,3.69,dark)
 for(let l=0;l<11;l++){
 let slat=box(j*8.09,.18+l*.201,z,.13,.169,3.47,0x505953)
 slat.trimType='slat';breakableTrim.push(slat)
 }
 for(let edge of [-1,1]){
 box(j*8.03,1.25,z+edge*1.84,.17,2.5,.12,iron)
 for(let m=0;m<5;m++)box(j*7.94,.24+.39*m,z+edge*1.84,.035,.14,.12,m%2?dark:amber)
 }
 if(i%2){
 box(j*7.99,2.85,z, .14,.44,1.94,dark)
 for(let h=0;h<4;h++)box(j*7.9,2.85,z-.61+.41*h,.038,.29,.21,iron).rotation.x=.28
 }
 box(j*8.02,2.58,z,.81,.156,4.12,iron)
 box(j*8.14,3.4,z+2.1,.56,.65,.96,0x989282)
 for(let l=0;l<5;l++)box(j*7.85,3.17+l*.109,z+2.1,.05,.052,.81,dark)
}

// Abandoned sedans with crushed bonnets, bare rims and stripped window frames.
const wrecks=[[4.55,-10],[-4.5,-20.2],[4.8,-27.45]]
const charred=paint(0x3d3935),scorch=0x1c1c1e,steelEdge=0x64615b
const shards=[],tints=[]
function splinter(a,b,c,k){
 shards.push(...a,...b,...c)
 let color=new T.Color(k)
 for(let i=0;i<3;i++)tints.push(color.r,color.g,color.b)
}
// Continuous body panels with crumpled front wings, rolled edges and flared wheel arches.
function coachwork(x,z){
 let pos=[],ix=[]
 let stations=[[-2.15,.79,.72],[-1.96,.9,.87],[-1.4,.975,.914],[-.86,.926,.93],[.1,.92,.925],[.88,.94,.9],[1.38,.98,.935],[1.84,.91,.84],[2.17,.82,.71]]
 for(let [u,w,y] of stations){
 let dent=u>1.2?.09*Math.sin(u*9+x):0
 for(let [dx,dy] of [[-w*.94,.29],[-w,.57],[-w*.99,y-.064],[-w*.88,y+dent],[0,y+.04],[w*.88,y-dent],[w*.99,y-.064],[w,.57],[w*.94,.29]])pos.push(x+dx,dy,z+u)
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 let k=i*9+j;ix.push(k,k+9,k+1,k+1,k+9,k+10)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals()
 let surface=new T.Mesh(geo,charred);s.add(surface)
 for(let j of [-1,1]){
 for(let wheel of [-1,1]){
 let u=z+wheel*1.395
 for(let i=0;i<10;i++){
 let angle=i*Math.PI/10
 box(x+1.063*j,.37+.375*Math.sin(angle),u+.375*Math.cos(angle),.095,.074,.137,scorch).rotation.x=angle
 }
 for(let i=0;i<6;i++){
 let angle=i*Math.PI/3
 cyl(x+1.094*j,.37+.102*Math.sin(angle),u+.102*Math.cos(angle),.035,.024,.035,steelEdge).rotation.z=Math.PI/2
 }}
 box(x+j*.852,1.07,z+.72,.265,.094,.175,scorch)
 box(x+j*.43,1.15,z-.14,.53,.55,.15,scorch).rotation.x=-.19
 box(x+j*.43,1.405,z-.22,.33,.197,.117,scorch)
 }
}

function sedan(x,z){
 let shell=block(x,.54,z,1.87,.77,4.24,charred)
 shell.wreck=true;shell.visible=false;coachwork(x,z)
 box(x,.35,z,1.74,.25,4.52,scorch)
 box(x,1.41,z-.21,1.59,.095,1.92,charred).rotation.z=.038
 box(x,.945,z+1.41,1.82,.083,1.3,charred).rotation.x=-.21
 box(x,.93,z-1.74,1.84,.094,.79,charred)
 box(x,.69,z+2.145,1.13,.32,.065,scorch)
 for(let i=0;i<5;i++)box(x,.57+i*.055,z+2.19,1.08,.02,.025,steelEdge).rotation.z=.026
 box(x,.38,z+2.21,1.98,.118,.17,steelEdge).rotation.z=-.057
 for(let j of [-1,1]){
 cyl(x+j*.745,.72,z+2.156,.305,.115,.305,steelEdge).rotation.x=Math.PI/2
 cyl(x+j*.745,.72,z+2.225,.244,.042,.244,j===1?scorch:0x958866).rotation.x=Math.PI/2
 box(x+j*.76,.76,z-2.14,.29,.15,.07,0x712719)
 box(x+j*.778,1.16,z+1.03,.082,.82,.078,charred).rotation.x=-.88
 box(x+j*.778,1.16,z-1.38,.1,.73,.1,charred).rotation.x=.74
 box(x+j*.806,1.145,z-.18,.081,.54,.12,scorch)
 box(x+j*.935,.665,z,.035,.45,1.84,charred)
 box(x+j*.968,.79,z-.06,.06,.04,.22,steelEdge)
 for(let l of [-1,1]){
 let u=z+1.395*l
 for(let [offset,diam,thick,k] of [[.89,.737,.26,scorch],[1.03,.48,.04,steelEdge],[1.06,.32,.04,scorch],[1.09,.13,.06,iron]])
 cyl(x+j*offset,.37,u,diam,thick,diam,k).rotation.z=Math.PI/2
 }
 // Broken side glass along the sills.
 for(let l=0;l<9;l++){
 let u=z-1.06+l*.207,v=x+j*.822
 splinter([v,.94,u],[v,.94,u+.195],[v,1+rand()*.23,u+.13],l%2?0x9db6ba:0x527480)
 }
 }
 for(let i=0;i<46;i++){
 let v=x+Math.sign(-x)*(1.1+rand()*1.32),u=z+rand()*4-2
 splinter([v,.021,u],[v+rand()*.14,.024,u-.066],[v-.04,.025,u+rand()*.19],i%4?0x779195:0xd4e9dc)
 }
}
for(let [x,z] of wrecks)sedan(x,z)
// Exposed brickwork, jagged glazing and twisted steel on damaged upper storeys.
for(let [j,z,y] of [[1,-6,4],[-1,-12,4],[1,-18,4],[-1,-24,4],[1,-30,4],[-1,-6,4]]){
 let x=j*8.25
 box(x,y,z,.16,2.21,3.48,scorch)
 for(let i=0;i<17;i++){
 let a=i%2?1:-1
 box(x-j*.13,y-1.24+Math.floor(i/2)*.314,z+a*(1.48+rand()*.45),.28,.29,.43+rand()*.45,i%4?0x715748:0x494339).rotation.x=(rand()-.5)*.24
 }
 for(let i=0;i<10;i++){
 let u=z-1.48+i*.29
 splinter([x-j*.105,y+1.08,u],[x-j*.105,y+1.08,u+.27],[x-j*.105,y+.94-rand()*.54,u+.07],i%2?0x9cb4b2:0x435456)
 }
 box(x-j*.14,y-.99,z,.86,.22,3.48,wall).rotation.x=.075
 for(let i=0;i<4;i++)link(x,y-.93,z+i*.39,x-j*.94,y-1.58-rand()*.36,z+i*.43,.041,iron)
}
const glassGeo=new T.BufferGeometry()
glassGeo.setAttribute('position',new T.Float32BufferAttribute(shards,3))
glassGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
glassGeo.computeVertexNormals()
s.add(new T.Mesh(glassGeo,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0xeeeeee,shininess:34})))

// Bake short-range ambient shadows of static walls, containers, cars and
// warehouse shelves into a single ground layer. Movable cover casts live shadows.
const aoWidth=256,aoDepth=1024
const occlusion=new Uint8Array(aoWidth*aoDepth*4)
for(let block of solid){
 let x=block.position.x,z=block.position.z,hx=block.scale.x/2,hz=block.scale.z/2
 if(block.position.y-block.scale.y/2>.31&&!block.wreck)continue
 for(let v=Math.max(0,Math.floor((z-hz+86)*10));v<Math.min(aoDepth,(z+hz+90)*10);v++){
 for(let u=Math.max(0,Math.floor((x-hx+10)*16));u<Math.min(aoWidth,(x+hx+10)*16);u++){
 let dx=Math.max(0,Math.abs(u/16-8-x)-hx),dz=Math.max(0,Math.abs(v/10-88-z)-hz)
 let dist=Math.sqrt(dx*dx+dz*dz),idx=((aoDepth-1-v)*aoWidth+u)*4+3
 occlusion[idx]=Math.max(occlusion[idx],128*Math.exp(-dist*4.3)+51*Math.exp(-dist*1.7))
 }}
}
const groundMask=new T.DataTexture(occlusion,aoWidth,aoDepth,T.RGBAFormat)
groundMask.magFilter=groundMask.minFilter=T.LinearFilter;groundMask.needsUpdate=true
const contactLayer=mesh(new T.PlaneGeometry(),0,.017,-36.8,16,102.4,1,new T.MeshBasicMaterial({map:groundMask,transparent:true,depthWrite:false}))
contactLayer.rotation.x=-Math.PI/2;contactLayer.renderOrder=-2
// Combine fixed architecture into one draw call per material.
let batches=new Map()
for(let a of [...s.children])if(a.isMesh&&!a.wreck&&a!==marker){let key=a.material;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(a)}
for(let [k,arr] of batches)for(let geo of [cube,round]){
 let group=arr.filter(a=>a.geometry===geo);if(group.length<2)continue
 let inst=new T.InstancedMesh(geo,k,group.length);group.forEach((a,i)=>{a.updateMatrixWorld();inst.setMatrixAt(i,a.matrixWorld)
 if(a.trimType){
 a.batch=inst;a.slot=i;a.original=a.matrixWorld.clone();a.damage=0
 inst.trimParts??=[];inst.trimParts[i]=a
 }
 s.remove(a)});s.add(inst)}
for(let m of s.children)if(m!==dome&&m.isMesh&&m.geometry!==undefined&&m.geometry.type!=='PlaneGeometry'){m.receiveShadow=true;m.castShadow=m.geometry!==cube||m.scale.y>.12}

// Reuse the concrete sections between rounds. Keep collision, AI and rendering in sync.
const sections=[],chipGeo=new T.DodecahedronGeometry(.5,0)
for(let [x,z] of [[3,-4],[-2,-13],[2,-23],[-2,-31],[-2.6,-46],[2.95,-63],[-2,-77]])for(let j=-1;j<=1;j++){
 let a=box(x+j,.53,z,1,1.06,1,wall)
 a.castShadow=a.receiveShadow=a.barrier=true
 sections.push(a)
 for(let side of [-1,1])box(side*.227,0,.505,.25,.42,.015,stripe,a).rotation.z=-.45
}
function restoreSections(){
 for(let a of sections){
 if(!solid.includes(a))solid.push(a)
 a.visible=true;a.integrity=5
 }
}
const combatGap=1.52
const playerMotion=new V()
// If two paths cross in the last fraction of a landing, both characters
// must still be able to separate. Never allow an encroaching step.
function keepingSpace(x,z,other,fromX,fromZ){
 let after=(x-other.x)**2+(z-other.z)**2
 return after>=combatGap**2||after>(fromX-other.x)**2+(fromZ-other.z)**2
}
function separated(x,z,p){
 return (x-p.x)**2+(z-p.z)**2>=combatGap**2
}
function findCover(a){
 return solid.filter(m=>(m.takeCover||m.barrier&&m.visible)&&
 (m.position.z-a.position.z)*(c.position.z-m.position.z)>0&&
 Math.abs(m.position.z-a.position.z)<4.5&&Math.abs(m.position.x-a.position.x)<1.55&&
 !bots.some(b=>b!==a&&b.cover===m))
 .sort((b,d)=>Math.abs(a.home-b.position.x)-Math.abs(a.home-d.position.x))[0]
}
function crack(a,n){
 if(!a.visible)return
 a.integrity-=n
 if(a.integrity>0)return
 a.visible=false;solid.splice(solid.indexOf(a),1)
 for(let m of marks)if(m.surface===a)m.visible=false
 for(let e of bots)if(e.cover===a)e.cover=findCover(e)
 for(let i=0;i<9;i++){
 let w=.12+rand()*.21
 let b=mesh(chipGeo,...a.position.toArray(),w,w*.67,w*1.16,wall)
 b.position.y+=rand()*.65
 b.v=new V(rand()*3-1.5,rand()*3.2,rand()*3-1.5);b.rubble=true;bits.push(b)
 }
 for(let i=0;i<4;i++)puff(a.position,new V(rand()-.5,rand()*.7,rand()-.5),1.85,1.23+rand())
 located('stoneBreak',a.position,.79,.92+rand()*.12)
}

const shutters=[-37,-55,-73].map(z=>{
 let door=block(0,1.52,z,3.82,3.04,.3,iron)
 for(let i=0;i<12;i++)box(0,-.46+i*.083,.54,.99,.011,.16,dark,door)
 return door
})
function shutter(i,open,instant=false){
 let door=shutters[i];door.open=open
 if(open)for(let m of marks)if(m.surface===door)m.visible=false
 if(instant)door.position.y=open?4.57:1.52
 if(!open&&!solid.includes(door))solid.push(door)
 if(open&&instant&&solid.includes(door))solid.splice(solid.indexOf(door),1)
}
let checkpoint=0,stage=0,hold=0,notice='',noticeUntil=0,ambienceAt=0
const goals=[
 [0,-35,'اعبر بوابة ٧'],[-4,-50.24,'شغّل كهرباء المخزن'],[3.74,-68.47,'أرسل إشارة الإخلاء'],[0,-84.6,'اصعد إلى رصيف الإخلاء']
]
const labels=['الساحة','المخزن','الاتصالات','الرصيف']
function inside(z,x=c.position.x){if(expedition)return expedition.room(x,z);if(woods)return z<110.15||atBooth({x,z});return z>=100||z>64&&z<70&&x>1||z<-42&&z>-55||z<-60&&z>-73}
function deploy(part){
 stage=part;checkpoint=part;hold=0
 if(!part)return
 rememberKit()
 for(let a of fallen){a.skin.skeleton.dispose();s.remove(a)}
 fallen.length=0;showUse(null)
 hp=Math.min(100,hp+38)
 notice='تم الحفظ · '+labels[stage];noticeUntil=clock+2
 if(part===1){
 spawn(-2.8,-48);spawn(3.76,-51);spawn(.57,-53,false,true)
 }else if(part===2){
 spawn(2.9,-65);spawn(-3.65,-69);spawn(-.65,-71,false,true)
 }else{
 spawn(-2.4,-79);spawn(2.17,-81);spawn(.4,-83,false,true)
 }
}
function mission(dt){
 bayLights[0].position.set(0,3.94,-48.5)
 let p=c.position
 for(let door of shutters)if(door.open&&door.position.y<4.57){
 door.position.y=Math.min(4.57,door.position.y+dt*3.25)
 if(door.position.y>3.68&&solid.includes(door))solid.splice(solid.indexOf(door),1)
 }
 // Keep the shadow frustum local to the active block.
 let focus=Math.min(-15,Math.round(p.z/5)*5)
 sun.position.z=focus-12;sun.target.position.z=focus
 let shade=inside(p.z)?1:0
 skylight.intensity+=(1.43-.52*shade-skylight.intensity)*(1-Math.exp(-5*dt))
 // Blend the warm key light into cooler warehouse skylight at the doors.
 skylight.color.setRGB(.755+.106*shade,.85+.037*shade,1)
 skylight.groundColor.setRGB(.32-.16*shade,.256-.075*shade,.22-.033*shade)
 sun.intensity+=(1.92-1.54*shade-sun.intensity)*(1-Math.exp(-5*dt))
 for(let lamp of bayLights)lamp.intensity=clamp(1-Math.abs(p.z-lamp.position.z)/12,0,1)*38
 let [x,z,task]=goals[stage],dist=Math.hypot(p.x-x,p.z-z)
 marker.visible=!bots.length;marker.position.set(x,1.57+.11*Math.sin(clock*3),z)
 marker.rotation.set(0,clock*1.5,.785);marker.scale.set(.42,.42,.42)
 let objective=marker.visible?task:'أمّن '+labels[stage]
 if(run&&marker.visible&&dist<(stage===0?1.79:1.46)){
 hold+=dt
 let duration=stage===0?.28:stage===3?.65:1.4
 objective=task+'  '+Math.min(100,Math.floor(100*hold/duration))+'%'
 if(hold>=duration){
 if(stage===3){finish('won');return}
 shutter(stage,true)
 clip('openGate',.568)
 deploy(stage+1)
 }
 }else hold=0
 if(clock>ambienceAt&&clock>=voiceUntil){
 ambienceAt=clock+2.8+rand()*2.7
 clip('portRattle',inside(p.z)?.051:.096,rand()*2-1,.87+rand()*.21)
 }
 let target=bots.slice().sort((a,b)=>a.position.distanceTo(p)-b.position.distanceTo(p))[0]
 let where=target?.position??marker.position
 if(stage&&p.z>shutters[stage-1].position.z+.45){
 where=shutters[stage-1].position
 objective=stage===1?'اعبر بوابة ٧':stage===2?'اخرج من المخزن':'اتجه إلى الرصيف'
 }
 else if(stage===1&&p.z>-41.7)where=new V(0,1,-42)
 else if(stage===2&&p.z>-59.7)where=new V(0,1,-60)
 let dir=where.clone().sub(p).applyAxisAngle(new V(0,1,0),-yaw)
 let arrow=Math.abs(Math.atan2(dir.x,-dir.z))>.61?(dir.x<0?' ◀ ':' ▶ '):''
 let summary='✚ '+hp+'   |   '+labels[stage]+'  ⁦'+(stage+1)+'/4⁩'
 let progress=bots.length?(!stage?'الموجة ⁦'+wave+'/2⁩   ·   ':'')+'المتبقّي '+bots.length:cityStep===1&&!ambushed?'تقدّم بحذر':cityStep===3&&!lastStand?'راقب البوابة':'✓ تم تأمين المنطقة'
 if($('info').textContent!==summary)$('info').textContent=summary
 if($('progress').textContent!==progress)$('progress').textContent=progress
 $('note').textContent=bots.length&&clock<noticeUntil?notice:arrow+objective+(hold||bots.length?'':' · '+Math.ceil(dist)+' م')
}

let ctx,master,audioPauseTimer=null
const soundBank={"p19Load":[0.217,1.88],"p19LoadR":[2.183,1.88],"p19Top":[4.149,1.88],"p19TopR":[6.115,1.88],"p19Check":[8.081,0.556],"p19CheckR":[8.723,0.556],"draw":[9.365,0.545],"drawR":[9.996,0.545],"holster":[10.627,0.421],"holsterR":[11.134,0.421],"pinOut":[11.641,0.352],"dry":[12.079,0.144],"p19_0":[12.309,1.21],"p19_0R":[13.605,1.21],"p19_1":[14.901,1.21],"p19_1R":[16.197,1.21],"p19_2":[17.493,1.21],"p19_2R":[18.789,1.21],"hall":[20.085,0.74],"yard":[20.911,1.393],"leaf0":[22.39,0.49],"stride0":[22.966,0.462],"floor0":[23.514,0.56],"boot0":[24.16,0.44],"leaf1":[24.686,0.49],"stride1":[25.262,0.462],"floor1":[25.81,0.56],"boot1":[26.456,0.44],"leaf2":[26.982,0.49],"stride2":[27.558,0.462],"floor2":[28.106,0.56],"boot2":[28.752,0.44],"leaf3":[29.278,0.49],"stride3":[29.854,0.462],"floor3":[30.402,0.56],"leaf4":[31.048,0.49],"stride4":[31.624,0.462],"floor4":[32.172,0.56],"leaf5":[32.818,0.49],"stride5":[33.394,0.462],"floor5":[33.942,0.56],"shatter":[34.588,1.636],"crunch":[36.31,0.533],"woodHit":[36.929,0.362],"woodBreak":[37.377,1.073],"breach":[38.536,1.135],"stoneHit":[39.757,0.454],"stoneBreak":[40.297,1.29],"shingle":[41.673,1.264],"steel":[43.023,0.672],"casing":[43.781,0.535],"fabric":[44.402,0.518],"stock":[45.006,0.515],"helm":[45.607,0.44],"vest":[46.133,0.354],"impactBody":[46.573,0.319],"fallSoil":[46.978,0.824],"fallStone":[47.888,0.886],"openGate":[48.86,1.282],"portRattle":[50.228,1.75],"pain0":[52.064,0.2725],"pain1":[52.4225,0.541844],"pain2":[53.050344,0.494531],"pain3":[53.630875,0.400156],"pain4":[54.117031,0.376812],"cry0":[54.579844,1.29],"cry1":[55.955844,0.918],"cry2":[56.959844,1.35],"cry3":[58.395844,1.621],"cry4":[60.102844,1.73],"gasp0":[61.918844,0.255],"gasp1":[62.259844,0.324],"strain":[62.669844,0.462],"airOut":[63.217844,0.739],"barkHit":[64.042844,0.792],"heartbeat":[64.920844,0.366],"pant0":[65.372844,0.750125],"pant1":[66.208969,0.889844],"pant2":[67.184813,0.916781],"ring":[68.187594,2.245],"whizz":[70.518594,0.278],"receiver":[70.882594,0.28],"blast":[71.248594,3.28],"blastB":[74.614594,3.53],"blastC":[78.230594,3.07],"rollout":[81.386594,3.21],"rainL":[84.682594,9.62],"tapsL":[94.388594,6.963],"breezeL":[101.437594,10.87],"nightL":[112.393594,9.773],"insect0":[122.252594,1.462906],"rainR":[123.8015,10.093],"tapsR":[133.9805,7.418],"breezeR":[141.4845,11.0],"nightR":[152.5705,9.34],"insect1":[161.9965,1.3425],"bark0":[163.425,0.583],"bark1":[164.094,0.583],"bark2":[164.763,0.583],"bark3":[165.432,0.583],"grove0":[166.101,2.78],"grove1":[168.967,2.78],"grove2":[171.833,2.78],"port":[174.699,9.71],"district":[184.495,10.705]}
const akTimes={"akHall":[0.217,0.61],"akYard":[0.871,1.42],"ak0":[2.335,0.627],"ak0R":[3.006,0.627],"ak1":[3.677,0.627],"ak1R":[4.348,0.627],"ak2":[5.019,0.627],"ak2R":[5.69,0.627],"akReload":[6.361,2.96],"akReloadR":[9.365,2.96],"akCheck":[12.369,0.744],"akCheckR":[13.157,0.744],"clipOut":[13.945,0.308],"clipSeat":[14.297,0.375],"clipBolt":[14.716,0.42]}
const lineTimes={"danger1":[0.217,1.395469],"danger2":[1.698469,1.483625],"danger3":[3.268094,1.546938],"danger4":[4.901031,1.582719],"throw1":[6.56975,1.293813],"throw2":[7.949562,0.847938],"contact":[8.8835,1.117875],"contactB":[10.087375,1.526844],"eyesB":[11.700219,1.229219],"pushB":[13.015438,2.009187],"thereB":[15.110625,1.522844],"cover":[16.719469,1.107031],"coverB":[17.9125,1.100062],"rescueB":[19.098562,1.107719],"down":[20.292281,1.336219],"downB":[21.7145,1.858062],"friend":[23.658562,1.408781],"gate":[25.153344,0.655719],"gateB":[25.895063,1.117375],"answer":[27.098437,0.521156],"ready":[27.705594,0.93325],"readyB":[28.724844,0.750563],"coming":[29.561406,0.783062],"comingB":[30.430469,0.705844],"coveringB":[31.222313,1.440125],"hitB":[32.748438,0.657062],"hurtB":[33.4915,0.868344],"holdB":[34.445844,1.440562],"move":[35.972406,0.874375],"moveB":[36.932781,1.145844],"reloadB":[38.164625,1.281656],"reload":[39.532281,1.171875],"rush":[40.790156,0.785125],"rushB":[41.661281,0.983313],"waitB":[42.730594,1.007156],"road":[43.82375,0.867219],"windowB":[44.776969,1.245719],"behindB":[46.108688,1.151656],"fireB":[47.346344,2.010562],"smokeB":[49.442906,1.655312],"urgentB":[51.184219,1.329906],"listenB":[52.600125,1.3015],"lostB":[53.987625,0.744031],"lost":[54.817656,2.113875],"intercept":[57.017531,1.339594],"front1":[58.443125,1.622688],"front2":[60.151812,1.460562],"frontR1":[61.698375,1.677],"frontR2":[63.461375,1.449],"right1":[64.996375,1.465125],"right2":[66.5475,1.597156],"backR1":[68.230656,1.561813],"backR2":[69.878469,1.844469],"back1":[71.808937,1.480031],"back2":[73.374969,1.730781],"backL1":[75.19175,1.676125],"backL2":[76.953875,1.568563],"left1":[78.608437,1.508063],"left2":[80.2025,1.3475],"frontL1":[81.636,1.654875],"frontL2":[83.376875,1.469344],"armour1":[84.932219,2.054969],"armour2":[87.073188,1.46825],"close1":[88.627437,1.524375],"close2":[90.237813,1.448094],"rush1":[91.771906,1.6795],"rush2":[93.537406,2.081719],"cross1":[95.705125,1.768938],"cross2":[97.560063,2.37225],"bridge1":[100.018312,1.523281],"bridge2":[101.627594,1.308719],"tower1":[103.022312,2.053375],"tower2":[105.161687,1.462719],"balcony1":[106.710406,1.411594],"balcony2":[108.208,1.479188],"jump1":[109.773188,1.320031],"jump2":[111.179219,1.777531],"wounded1":[113.04275,2.236219],"wounded2":[115.364969,1.776469],"pin1":[117.227437,2.033969],"pin2":[119.347406,2.111344],"low1":[121.54475,1.175281],"low2":[122.806031,1.422125],"empty1":[124.314156,2.035469],"empty2":[126.435625,1.668875],"clearHeavy1":[128.1905,1.84975],"clearHeavy2":[130.12625,1.794312],"breach1":[132.006563,2.373125],"breach2":[134.465688,1.547531],"wood1":[136.099219,2.510562],"wood2":[138.695781,3.032125],"radioYes1":[141.813906,2.013844],"radioYes2":[143.91375,1.923344],"trailClear1":[145.923094,2.200469],"trailClear2":[148.209563,1.789906],"arch1":[150.085469,1.836406],"arch2":[152.007875,1.90575],"archClear1":[153.999625,2.207438],"archClear2":[156.293062,2.307031],"ruins1":[158.686094,2.714562],"ruins2":[161.486656,2.321906],"truck1":[163.894563,2.463375],"truck2":[166.443938,2.243031],"guardOpen1":[168.772969,1.878031],"guardOpen2":[170.737,1.804156],"inbound":[172.627156,2.528281],"inbound2":[175.241437,2.227906],"lock":[177.555344,2.220031],"lock2":[179.861375,2.261625],"ambush1":[182.209,1.693938],"ambush2":[183.988937,2.425937],"comm1":[186.500875,2.328344],"comm2":[188.915219,1.898438],"relay":[190.899656,2.591906],"relay2":[193.577562,2.246938],"arrive":[195.9105,2.073281],"arrive2":[198.069781,2.186219],"last1":[200.342,1.530531],"last2":[201.958531,1.790469],"port1":[203.835,2.2185],"port2":[206.1395,2.525656],"gateClear1":[208.751156,1.938187],"gateClear2":[210.775344,2.132406],"depot1":[212.99375,1.788],"depot2":[214.86775,2.3875],"power1":[217.34125,2.469219],"power2":[219.896469,2.488563],"station1":[222.471031,2.063813],"station2":[224.620844,2.322656],"send1":[227.0295,2.79275],"send2":[229.90825,2.435344],"dock1":[232.429594,2.599875],"dock2":[235.115469,2.188938],"evac1":[237.390406,2.384937],"evac2":[239.861344,2.576563],"pier1":[242.523906,2.391156],"pier2":[245.001062,2.185563],"fly1":[247.272625,2.411313],"fly2":[249.769937,1.584531],"wildFront":[251.440469,1.73375],"wildFrontR":[253.260219,1.844812],"wildRight":[255.191031,1.0545],"wildBackR":[256.331531,2.082531],"wildBack":[258.500063,2.669531],"wildBackL":[261.255594,1.942781],"wildLeft":[263.284375,1.968813],"wildFrontL":[265.339187,2.247719],"wildPin1":[267.672906,1.773813],"wildPin2":[269.532719,1.704469],"wildCross1":[271.323188,1.7785],"wildCross2":[273.187687,1.963594],"wildHurt1":[275.237281,2.185188],"wildHurt2":[277.508469,1.815969],"wildClose1":[279.410438,1.638125],"wildClose2":[281.134563,1.422625],"wildRush1":[282.643188,2.353312],"wildRush2":[285.0825,1.531875],"wildFrag1":[286.700375,1.811562],"wildFrag2":[288.597938,1.063],"wildFire":[289.746938,1.496094],"wildBlind":[291.329031,1.626688],"wildHit":[293.041719,1.756625],"wildCover":[294.884344,1.99975],"wildMove":[296.970094,2.021781],"wildReload":[299.077875,1.758906],"wildDown":[300.922781,1.409156],"wildFear":[302.417937,1.226063],"panic1":[303.73,2.116219],"panic2":[305.932219,1.052219],"panic3":[307.070438,1.479344],"panic4":[308.635781,1.095],"steady1":[309.816781,2.673531],"steady2":[312.576312,1.851156]}
const vox={"danger1":["gA","Grenade! Get down!"],"danger2":["gB","Grenade! Move, move!"],"danger3":["gC","Get back! Grenade!"],"danger4":["gA","Grenade! Run!"],"throw1":["tD","Frag out! Get clear!"],"throw2":["tD","Grenade out!"],"contact":["eB","There! I see him!"],"contactB":["eA","Contact! Open fire!"],"eyesB":["eC","I've got eyes on him!"],"pushB":["eB","Push up! Now!"],"thereB":["eC","Right there! By the wall!"],"cover":["eA","I need cover!"],"coverB":["eC","Cover me! I'm moving!"],"rescueB":["eB","Get some fire on him!"],"down":["eB","Man down!"],"downB":["eA","Man down! Cover me!"],"friend":["eC","No! He got him!"],"gate":["eA","At the gate!"],"gateB":["eB","Don't let him through!"],"answer":["eC","On it!"],"ready":["eA","I'm set!"],"readyB":["eB","Ready! Go!"],"coming":["eA","On my way!"],"comingB":["eC","I'm coming!"],"coveringB":["eA","I've got you covered!"],"hitB":["eC","I'm hit!"],"hurtB":["eB","I'm bleeding!"],"holdB":["eA","Hold it. Listen!"],"move":["eB","Move! Move!"],"moveB":["eC","Go! Keep moving!"],"reloadB":["eA","Cover me! Reloading!"],"reload":["eB","Changing mags!"],"rush":["eC","Get around him!"],"rushB":["eA","Take the flank!"],"waitB":["eB","Wait! You hear that?"],"road":["eC","He's in the street!"],"windowB":["eA","The window! Up there!"],"behindB":["eB","He's behind us!"],"fireB":["eA","Fire! Fire!"],"smokeB":["eC","I can't see through the smoke!"],"urgentB":["eB","Get out of there!"],"listenB":["eC","Quiet. I heard something."],"lostB":["eA","Where'd he go?"],"lost":["eB","I lost him! Spread out!"],"intercept":["eC","Shots! Over there!"],"front1":["uE","Contact! Dead ahead!"],"front2":["uF","Echo, twelve o'clock!"],"frontR1":["uF","Movement! Front right!"],"frontR2":["uE","Check your two o'clock!"],"right1":["uE","Hostile on your right!"],"right2":["uF","Echo, three o'clock!"],"backR1":["uF","Behind you, to the right!"],"backR2":["uE","Gunman at five o'clock!"],"back1":["uE","Check your six!"],"back2":["uF","Behind you! Turn around!"],"backL1":["uE","On your left, behind you!"],"backL2":["uF","Seven o'clock! Watch it!"],"left1":["uF","Contact on your left!"],"left2":["uE","Nine o'clock, Echo!"],"frontL1":["uE","Contact! Front left!"],"frontL2":["uF","Watch your ten o'clock!"],"armour1":["uE","Heavy armor! Watch his fire!"],"armour2":["uF","Armored gunman, Echo!"],"close1":["uF","Too close! Fall back!"],"close2":["uE","He's right on you!"],"rush1":["uE","He's moving in! Get down!"],"rush2":["uF","Watch it! He's rushing you!"],"cross1":["uE","Crossfire! Get low!"],"cross2":["uF","Both sides! Echo, find cover!"],"bridge1":["uE","Shooter on the bridge!"],"bridge2":["uF","Look up! The bridge!"],"tower1":["uF","Watchtower! Shooter up high!"],"tower2":["uE","Contact in the tower!"],"balcony1":["uE","Watch that balcony!"],"balcony2":["uF","Shooter on the balcony!"],"jump1":["uF","He's coming down!"],"jump2":["uE","He's dropping in! Move!"],"wounded1":["uE","Echo, you're hit! Get clear!"],"wounded2":["uF","You're bleeding! Find cover!"],"pin1":["uE","Incoming! Get down!"],"pin2":["uF","Stay low! They've got you pinned!"],"low1":["pD","I'm running low!"],"low2":["pD","Almost dry!"],"empty1":["pD","I'm out! Damn it!"],"empty2":["pD","I'm dry! No ammo!"],"clearHeavy1":["rE","Heavy's down. Confirmed."],"clearHeavy2":["rF","Armored target down."],"breach1":["uF","Glass breaking! Watch that gap!"],"breach2":["uE","Window's out! Heads up!"],"wood1":["rE","Echo, this is Control. Watch the trail."],"wood2":["rF","Echo, you're clear to move. Stay sharp."],"radioYes1":["pD","Copy, Control. Moving."],"radioYes2":["pD","Loud and clear. Over."],"trailClear1":["rE","Trail's clear. Head for the arch."],"trailClear2":["rF","Bridge secured. Keep moving."],"arch1":["uF","Second patrol! At the arch!"],"arch2":["uE","Movement at the station ruins!"],"archClear1":["rE","Arch secure. Reach the guardhouse."],"archClear2":["rF","Clear to advance. Head for the station."],"ruins1":["uE","Patrol in the street! Use the guardhouse!"],"ruins2":["uF","Watch the rubble! I've got movement!"],"truck1":["rE","Road's blocked. Go left of the truck."],"truck2":["rF","There's a gap on the left. By the truck."],"guardOpen1":["rF","Gate's open. Get inside."],"guardOpen2":["rE","Entrance clear. Move up!"],"inbound":["rE","Echo, break through that wooden door."],"inbound2":["rF","Guardroom clear. Get through the door."],"lock":["uE","Street's hot! Stay on the wall!"],"lock2":["uF","Watch the street! You're exposed!"],"ambush1":["uE","Ambush! At the entrance!"],"ambush2":["uF","Reinforcements! Watch that door!"],"comm1":["rF","Street clear. Get the radio online."],"comm2":["rE","We need a signal from the comms room."],"relay":["rE","Signal received. Secure the square."],"relay2":["rF","Copy, Echo. Move into the square."],"arrive":["rE","Square clear. Head for the port."],"arrive2":["rF","Post office secured. Get to the gate."],"last1":["uF","More coming through the gate!"],"last2":["uE","Echo! They're cutting you off!"],"port1":["rE","Echo, secure the harbor entrance."],"port2":["rF","Control to Echo. Clear the yard."],"gateClear1":["rF","Gate secure. Get inside."],"gateClear2":["rE","Yard clear. Head for the warehouse."],"depot1":["uE","Contact in the warehouse!"],"depot2":["rF","Check the stacks. Find the generator."],"power1":["rE","Depot secure. Restore power."],"power2":["rF","Echo, switch the generator on."],"station1":["rF","Power's back. Move to comms."],"station2":["rE","Lights are up. Next room's guarded."],"send1":["rE","Station clear. Send the evac signal."],"send2":["rF","Echo, waiting on your evac request."],"dock1":["rF","Evac inbound. Secure the pier!"],"dock2":["rE","Copy your signal. Clear the dock!"],"evac1":["rE","Dock secure. Head to extraction."],"evac2":["rF","All clear. Get to the evac point!"],"pier1":["rF","Port access is clear. Keep moving."],"pier2":["rE","Good work, Echo. Head for the port."],"fly1":["uF","Aircraft overhead! Stay down!"],"fly2":["uE","Airstrike in the distance!"],"wildFront":["uE","Front! Right in front of you!"],"wildFrontR":["uF","Front right! Right there!"],"wildRight":["uE","Right! Break right!"],"wildBackR":["uF","Behind you! Right side!"],"wildBack":["uE","Your six! Turn, turn!"],"wildBackL":["uF","Left rear! Watch your back!"],"wildLeft":["uF","Left! Left! Get down!"],"wildFrontL":["uE","Front left! He's close!"],"wildPin1":["uE","Get down! Get down!"],"wildPin2":["uF","Echo! Can you hear me?"],"wildCross1":["uE","Crossfire! Get out of there!"],"wildCross2":["uF","They're all around you! Move!"],"wildHurt1":["uF","Echo, stay with me! Breathe!"],"wildHurt2":["uE","Stay awake! You hear me?"],"wildClose1":["uE","He's on you! Move!"],"wildClose2":["uF","Back up! Now!"],"wildRush1":["uF","He's closing in! Move!"],"wildRush2":["uE","Move! He's coming!"],"wildFrag1":["gB","Grenade! Get out of here!"],"wildFrag2":["gC","Get down! Grenade!"],"wildFire":["eA","Keep firing! Don't stop!"],"wildBlind":["eB","Where is he? Where is he?"],"wildHit":["eC","I'm hit! Help me!"],"wildCover":["eC","I'm pinned! I can't move!"],"wildMove":["eB","Get back! Fall back!"],"wildReload":["eA","I'm empty! Cover me!"],"wildDown":["eC","No, no! Man down!"],"wildFear":["eB","I can't see him!"],"panic1":["tD","I can't see a damn thing!"],"panic2":["tD","Too much fire!"],"panic3":["tD","Where's it coming from?"],"panic4":["tD","I can't move!"],"steady1":["pD","Okay. Keep it together."],"steady2":["pD","Breathe. Keep moving."]}
const fieldTimes={"cStock":[0.217,0.62],"cCatch":[0.923,0.572],"cFold":[1.581,1.088],"tin":[2.755,0.377],"ammo":[3.218,0.408],"near0":[3.712,0.405],"near1":[4.203,0.424],"near2":[4.713,0.443],"near3":[5.242,0.462],"farLine":[5.79,21.353969],"thunder":[27.229969,2.556],"pass":[29.871969,14.02],"distantA":[43.977969,1.724031],"distantB":[45.788,3.26]}
const metalTimes={"metalFit":[0.217,0.36],"metalRelease":[0.662,0.64],"metalSeat":[1.387,0.31],"metalHard0":[1.782,0.225],"metalSoft0":[2.092,0.19],"metalHard1":[2.367,0.225],"metalSoft1":[2.677,0.19],"metalHard2":[2.952,0.225],"metalSoft2":[3.262,0.19]}
const radioRefTimes={"refOpening":[0.21700680272108844,0.37],"refClosing":[0.6730158730158731,0.78]}
const clips={...soundBank,...akTimes,...lineTimes,...fieldTimes,...metalTimes}
let demo=false,demoTimer,demoNumber=0
let samples,voiceUntil=0,painUntil=0,bedAt=0
const playing=new Set(),ears=new T.Raycaster()
// Decode all current takes as the menu opens. The first gesture only needs
// to wake the physical output. One request per reel, including rapid taps.
const reels=[
 {file:'action37',size:3125996,cues:soundBank,get:()=>samples,set:b=>samples=b},
 {file:'control-en37',size:3145964,cues:lineTimes,get:()=>lineBank,set:b=>lineBank=b},
 {file:'horizon37',size:689012,cues:fieldTimes,get:()=>fieldBank,set:b=>fieldBank=b},
 // PCM copies of the original AK microphones, action and reflections.
 {file:'ak37',ext:'wav',size:971564,cues:akTimes,get:()=>akBank,set:b=>akBank=b},
 {file:'metal68',ext:'wav',size:226412,cues:metalTimes,get:()=>metalBank,set:b=>metalBank=b},
 {file:'radio-squelch80',ext:'wav',size:271528,cues:radioRefTimes,get:()=>referenceRadioBank,set:b=>referenceRadioBank=b}
]
let extraReel=null
if(typeof ColdAudio!=='undefined'){
 Object.assign(clips,ColdAudio.cues)
 extraReel={file:'cold38',size:ColdAudio.size,cues:ColdAudio.cues,get:()=>coldBank,set:b=>coldBank=b}
 // Optional squad lines should never block the original four reels on iOS.
 if(!document.getElementById('rangePanels'))reels.push(extraReel)
}
let lineBank=null,akBank=null,fieldBank=null,metalBank=null,referenceRadioBank=null,decoder=null,entering=null,entryNo=0,needsTap=true
function limitWait(work,ms){
 return new Promise((ok,fail)=>{
  let timer=setTimeout(()=>fail(Error('Audio timeout')),ms)
  Promise.resolve(work).then(v=>{clearTimeout(timer);ok(v)},e=>{clearTimeout(timer);fail(e)})
 })
}
function decodeOn(device,data){
 // Both callback-only WebKit and current promise-based engines.
 return new Promise((ok,fail)=>{
  const p=device.decodeAudioData(data,ok,fail)
  if(p?.then)p.then(ok,fail)
 })
}
function alignReel(buf,cues){
 // A pulse in the silent leader absorbs differences in MP3 encoder delay.
 // It sits outside every cue, and is never played.
 const hz=buf.sampleRate,pcm=buf.getChannelData(0)
 let peak=0,at=0
 for(let i=Math.floor(.048*hz);i<.19*hz;i++){
  if(Math.abs(pcm[i])>peak){peak=Math.abs(pcm[i]);at=i}
 }
 if(peak<.18)throw Error('Invalid audio leader')
 const shift=at/hz-.100
 const [start,len]=Object.values(cues).at(-1)
 if(!Number.isFinite(buf.duration)||buf.duration<start+len+shift-.009)throw Error('Short audio')
 if(Math.abs(shift)>.0001)for(let entry of Object.values(cues))entry[0]+=shift
 return buf
}
async function readReel(reel,retry){
 const ctrl=typeof AbortController==='function'?new AbortController():null
 const timer=setTimeout(()=>ctrl?.abort(),23000)
 try{
  const response=await fetch('audio/'+reel.file+'.'+(reel.ext||'mp3')+(reel.file==='cold38'?'?v=3804':reel.file==='metal68'?'?v=68':reel.file==='radio-squelch80'?'?v=80':'?v=37'),{cache:retry?'reload':'default',signal:ctrl?.signal})
  if(!response.ok)throw Error('Audio missing')
  const bytes=await response.arrayBuffer()
  if(bytes.byteLength!==reel.size)throw Error('Incomplete download')
  return bytes
 }finally{clearTimeout(timer)}
}
function loadReel(reel){
 if(reel.get())return Promise.resolve(true)
 if(reel.loading)return reel.loading
 const work=async()=>{
  for(let attempt=0;attempt<2;attempt++){
   try{
    const raw=await limitWait(readReel(reel,reel.retry||attempt>0),25000)
    const target=attempt&&ctx?.decodeAudioData?ctx:decoder||ctx
    if(!target){reel.raw=raw;return false}
    const buf=await limitWait(decodeOn(target,raw),15500)
    reel.set(alignReel(buf,reel.cues))
    reel.raw=null;showLoading();return true
   }catch{reel.retry=true}
  }
  return false
 }
 // If the offline decoder isn't available, keep only the compressed bytes
 // until a real output context has been opened by a user gesture.
 reel.loading=(async()=>{
  if(reel.raw&&ctx){
   const bytes=reel.raw;reel.raw=null
   try{
    reel.set(alignReel(await limitWait(decodeOn(ctx,bytes),15500),reel.cues))
    showLoading();return true
   }catch{reel.retry=true}
  }
  return work()
 })().finally(()=>{reel.loading=null})
 return reel.loading
}
const readyAudio=()=>reels.every(r=>r.get())
function prepareAudio(){
 if(typeof window==='undefined')return
 const offline=window.OfflineAudioContext||window.webkitOfflineAudioContext
 if(offline)try{decoder=new offline(1,8,32000)}catch{}
 Promise.all(reels.map(loadReel)).then(()=>{decoder=null})
}
function showLoading(){
 expedition?.loading?.()
 if(!entering)return
 const count=reels.filter(r=>r.get()).length
 $('goal').textContent=count===reels.length?'تشغيل الصوت…':'تجهيز الصوت  ⁦'+count+' / '+reels.length+'⁩'
}
function resumeOutput(){
 if(ctx.state==='running')return Promise.resolve(true)
 try{return limitWait(ctx.resume(),2800).then(()=>ctx.state==='running',()=>false)}
 catch{return Promise.resolve(false)}
}
function awaken(){
 if(!ctx||ctx.state==='closed'){
  const Device=window.AudioContext||window.webkitAudioContext
  try{ctx=new Device({latencyHint:'interactive'})}catch{ctx=new Device()}
  connectOutput();needsTap=true
  const device=ctx
  ctx.onstatechange=()=>{
   if(ctx!==device)return
   clearTimeout(audioPauseTimer);audioPauseTimer=null
   if(ctx.state==='running'){needsTap=false;return}
   needsTap=true
   if(run&&(ctx.state==='interrupted'||ctx.state==='suspended'||ctx.state==='closed')){
    // A visible iOS WebView can briefly interrupt audio during multi-touch.
    // A subsequent touch resumes output; real backgrounding still pauses.
    if(touch&&expedition?.dawn&&!document.hidden&&ctx.state!=='closed'&&expedition.touchInput?.recentInteraction()){
     const waitForTouch=()=>{
      audioPauseTimer=null
      if(!run||ctx!==device||device.state==='running')return
      if(!document.hidden&&device.state!=='closed'&&expedition?.touchInput?.interacting()){
       audioPauseTimer=setTimeout(waitForTouch,800)
       return
      }
      finish('pause')
     }
     audioPauseTimer=setTimeout(waitForTouch,1800)
    }else finish('pause')
   }
   if(demo&&ctx.state!=='running')silenceDemo()
  }
 }
 const active=resumeOutput()
 if(needsTap||ctx.state!=='running'){
  const unlock=ctx.createBufferSource()
  unlock.buffer=ctx.createBuffer(1,32,ctx.sampleRate)
  unlock.connect(ctx.destination)
  unlock.start(0);needsTap=false
 }
 return active
}
function recoverAudio(e){
 if(!ctx){
  if(e?.type==='pageshow'||e?.type==='visibilitychange')return
  if(!['start','campaign','district','retry','listen','listenP','rangeContinue'].includes(e?.target?.closest?.('button')?.id))return
 }
 if(document.hidden)return
 try{if(!ctx||needsTap||ctx.state!=='running')awaken()}catch{}
}
async function initAudio(){
 let awake
 try{awake=awaken()}catch{return false}
 let [running,result]=await Promise.all([awake,Promise.all(reels.map(loadReel))])
 if(!result.every(Boolean)&&reels.some(r=>r.raw))await Promise.all(reels.map(loadReel))
 if(!running&&ctx.state!=='running')return false
 return readyAudio()&&ctx.state==='running'
}
function entryState(busy){
 for(const id of ['start','campaign','district','retry','listen','listenP'])$(id).disabled=busy||graphicsLost
 $('menu').setAttribute?.('aria-busy',String(busy))
}
function cancelEntry(){
 if(!entering)return
 ++entryNo
 $('goal').textContent=entering.text
 entering=null;entryState(false);expedition?.loading?.()
}
function whenReady(action){
 if(entering||run||graphicsLost)return
 const id=++entryNo
 entering={text:$('goal').textContent}
 entryState(true);showLoading()
 const launch=success=>{
  if(!entering||entryNo!==id)return
  cancelEntry()
  if(graphicsLost||document.hidden)return
  if(!success){
   $('goal').textContent=readyAudio()?'اضغط مرة ثانية لتشغيل الصوت':'تعذّر تحميل الصوت · اضغط مجددًا للمحاولة'
   return
  }
  action()
 }
 if(readyAudio()&&ctx?.state==='running'){launch(true);return}
 return initAudio().then(launch,()=>launch(false))
}
if(typeof window!=='undefined'){
 for(let type of ['pointerdown','touchend','keydown','pageshow'])window.addEventListener(type,recoverAudio,true)
 window.addEventListener('pagehide',()=>{cancelEntry();if(run)finish('pause');if(demo)silenceDemo()})
 document.addEventListener?.('visibilitychange',e=>{
  if(document.hidden){
   cancelEntry();if(run)finish('pause');if(demo)silenceDemo()
  }else recoverAudio(e)
 })
 prepareAudio()
}
function clip(key,level,pan=0,rate=1,delay=0,cutoff=19000,skip=0,at=null,radioTint=false){
 if(echoLayer()?.voice){
  if(lineTimes[key]&&expedition&&expedition.voice.local(key,level,pan,rate,delay,cutoff))return expedition.voice.last
  level*=expedition?.dawn&&lineTimes[key]?(expedition.prefs?.speech??1):echoLayer().voice.mix(key)
  if(!level)return false
 }
 const bank=key.startsWith('ep_')?coldBank:lineTimes[key]?lineBank:fieldTimes[key]?fieldBank:akTimes[key]?akBank:metalTimes[key]?metalBank:samples
 if(!bank||(!run&&!demo))return false
 // A dense firefight may drop a small reflection. Preserve named cues,
 // radio, incoming rounds, distant explosions and the aircraft pass.
 if(playing.size>=52&&level<.23&&!fieldTimes[key]&&!lineTimes[key]&&!key.startsWith('ep_')&&key!=='heartbeat'&&!key.startsWith('pant'))return true
 let [offset,length]=clips[key],src=ctx.createBufferSource(),amp=ctx.createGain()
 src.buffer=bank;src.playbackRate.value=rate
 amp.gain.value=level
 let node=src
 if(radioTint){let band=ctx.createBiquadFilter();band.type='highpass';band.frequency.value=245;band.Q.value=.64;node=node.connect(band)}
 if(cutoff<18000){
 let low=ctx.createBiquadFilter();low.frequency.value=cutoff;low.Q.value=.34;node=node.connect(low)
 }
 if(ctx.createStereoPanner&&pan){
 let stereo=ctx.createStereoPanner()
 if(Array.isArray(pan)&&stereo.pan.linearRampToValueAtTime){
 const start=at??ctx.currentTime+delay
 stereo.pan.setValueAtTime(pan[0],start)
 for(let j=1;j<pan.length;j+=2)stereo.pan.linearRampToValueAtTime(pan[j+1],start+pan[j]/rate)
 }else stereo.pan.value=clamp(Array.isArray(pan)?pan[0]:pan,-1,1)
 node=node.connect(stereo)
 if(key==="pass")src.channel=stereo
 }
 node.connect(amp).connect(master)
 src.fader=amp.gain
 playing.add(src);src.onended=()=>playing.delete(src)
 src.start(at??(ctx.currentTime+delay),offset+skip,Math.max(.00001,length-skip))
 return src
}
function perspective(pos){
 let v=pos.clone().sub(c.position),distance=v.length()
 v.normalize()
 let pan=v.x*Math.cos(yaw)-v.z*Math.sin(yaw)
 let rear=Math.max(0,v.z*Math.cos(yaw)+v.x*Math.sin(yaw))
 ears.set(c.position,v);ears.far=Math.max(0,distance-.16)
 let blocked=ears.intersectObjects(solid,false).some(h=>h.object.fragile!=='glass')
 return {pan,distance,atten:(blocked?.49:1)/(1+(distance/12)**1.45),cutoff:blocked?1150:16500/(1+distance*.065+rear*2.3)}
}
function located(key,pos,level,rate=1,delay=0){
 if(!samples)return false
 let {pan,distance,atten,cutoff}=perspective(pos)
 return clip(key,level*atten,pan,rate,delay+distance/343,cutoff)
}
// Recorded, surface-dependent foley. Keep pitch natural; no resonant synthetic ticks.
let lastMetalDrop=-1
function metalDrop(pos,soft,level){
 const index=(lastMetalDrop+1+Math.floor(rand()*2))%3
 lastMetalDrop=index
 return located((soft?'metalSoft':'metalHard')+index,pos,level,1)
}
// A single shared channel for squad voices. A call may get one reply from
// a living teammate, heard from that actor's position and not the first.
let lastCall='',squadReply=null,heardFire=false,lastRequest=-9
// Pick the line at the instant of speaking. Repeated reports of a sighting
// become orders, not three copies of one shout from the same patrol.
const saidAt=new Map()
let lastSighting=-10
// One dispatch at a time. Keep live targets, not recorded bearings, in
// the queue so that a late packet never sends the player the wrong way.
const net={active:null,jobs:[],phase:'',scan:0,ready:0,breath:0,alarm:0,history:new Map(),actors:new WeakMap(),hazard:0,checked:false}
const compass=['front','frontR','right','backR','back','backL','left','frontL']
// Pressure follows incoming fire. Shooting into an empty lane is quiet.
// Separate attack/release rates keep each short burst from switching voices.
const strainState={heat:0,level:0,last:-20,hot:false,pulse:0,air:0,breath:0,breathChoice:0,panic:0,rest:0,ring:0}
function calm(){
 Object.assign(strainState,{heat:0,level:0,last:-20,hot:false,pulse:0,air:0,breath:0,breathChoice:0,panic:0,rest:0,ring:0})
}
function expose(weight){
 if(!run||demo||weight<=0)return
 const p=strainState
 p.heat=Math.min(1,p.heat+weight)
 p.last=clock
}
function stressStep(dt){
 const p=strainState
 const lull=clock-p.last
 p.heat=Math.max(0,p.heat-dt*(lull>1.65?.174:.054))
 p.level+=(p.heat-p.level)*(1-Math.exp(-dt*(p.heat>p.level?5.73:1.52)))
 if(p.level<.001)p.level=0
 if(!p.hot&&p.level>=.623){
  p.hot=true
  radio('pin',7,1.73)
  p.panic=Math.max(p.panic,clock+2.12)
  net.ready=Math.min(net.ready,clock+.26)
 }else if(p.hot&&p.level<.265&&lull>2.81){
  p.hot=false
  if(clock>p.rest&&hp>26&&clock>=net.alarm){
   radio('steady',2,3.32)
   p.rest=clock+41
  }
 }
 if(p.hot&&lull<1.82&&clock>=p.panic&&hp>0&&bots.length){
  if(!net.jobs.some(j=>j.priority>=6)&&!net.active&&!squadReply&&clock>=voiceUntil&&clock>=net.alarm){
   const index=clock<strainState.ring?1:2+(p.breath++%3)
   transmit('panic'+index,5)
   p.panic=clock+10.2+fieldNoise()*5.6
  }else p.panic=clock+.33
 }
}
function stressSound(){
 const p=strainState
 const strength=Math.max(p.level,hp<=28?.5+(28-hp)*.016:0)
 if(strength<.213)return
 const v=ease(strength,.16,.952)*(clock<voiceUntil?.48:1)
 if(clock>=p.pulse){
  clip('heartbeat',.049+.388*v,0,.89+.243*strength)
  p.pulse=clock+.842-.422*strength
 }
 if(clock>=p.air&&strength>.372){
  clip('pant'+(p.breathChoice=(1+(p.breathChoice||0))%3),.038+.273*v,-.077,.96+fieldNoise()*.077)
  p.air=clock+1.86-.723*strength+.211*fieldNoise()
 }
}
function stressedMotion(rig){
 const t=clock,x=ease(strainState.level,.29,.95)*(1-.74*ads)*((loading||inAction())?.27:1)
 if(!x||!run)return
 // Small tremor confined to the first-person rig. Never rotate the hit ray.
 rig.position.y+=x*(.0042*Math.sin(t*6.14)+.00083*Math.sin(t*54.3))
 rig.position.x+=x*(.0023*Math.sin(t*8.66)+.00069*Math.cos(t*63.55))
 rig.rotation.z+=x*(.0101*Math.sin(t*5.1)+.0026*Math.sin(t*48.18))
 rig.rotation.x+=x*.0037*Math.sin(t*6.14-.58)
}
function tenseLine(base){
 if(!strainState.hot)return base
 if(base==='wounded')return 'wildHurt'
 if(compass.includes(base)||['pin','rush','close','cross'].includes(base))
 return 'wild'+base[0].toUpperCase()+base.slice(1)
 return base
}
function soldierStress(a,amount){
 if(!a||a.hp<=0)return
 a.shaken=Math.min(1,(a.shaken||0)+amount*(a.elite?.546:1))
 a.startledUntil=clock+1.51
}
function braceGuard(a,dt){
 if(!a.shaken||a.jump)return
 if(clock>a.startledUntil)a.shaken=Math.max(0,a.shaken-dt*.421)
 const w=a.shaken*(1-.8*a.ready)
 const side=a.dodge||a.flank||1
 const look=Math.sin((clock-a.startledUntil)*4.5)
 a.chest.rotation.x+=w*(.091+.036*Math.sin(clock*7.5))
 a.head.rotation.x-=w*.072
 a.head.rotation.y+=side*w*(.09+.206*look)
 a.chest.rotation.z-=w*.052*side
 a.rifle.rotation.z+=w*.026*Math.cos(clock*8.67)
}
const urgentShouts={hit:'wildHit',down:'wildDown',lost:'wildBlind',reload:'wildReload',
 cover:'wildCover',blast:'wildFear',push:'wildFire',gate:'wildFire',rush:'wildMove',flank:'wildMove'}

const callSigns={e:'HOSTILE',g:'HOSTILE',t:'ECHO',r:'CONTROL',u:'OVERWATCH',p:'ECHO'}
let voiceCard=null
const preferred=(base)=>lineTimes[base]?[base,base+'2']:[base+'1',base+'2']
function chooseLine(base){
 base=tenseLine(base)
 const [one,two]=preferred(base)
 if(!lineTimes[two])return one
 let previous=net.history.get(base)
 let id=previous?(previous===two?one:two):(fieldNoise()<.5?one:two)
 net.history.set(base,id)
 return id
}
function caption(id,duration,actor=null,alert=false){
 let row=vox[id];if(!row)return
 const kind=row[0][0],card=$('comms')
 voiceCard={id,actor,end:clock+duration}
 $('callSign').textContent=expedition?expedition.voice.name(kind):callSigns[kind]
 $('message').textContent=echoLayer()?.voice?.caption(id,row[1])||row[1]
 card.setAttribute?.('data-kind',alert?'alert':kind)
 card.hidden=echoLayer()?.prefs.subtitles===false
}
function dropCaption(){
 $('comms').hidden=true;voiceCard=null
}
function finishVoice(group){
 if(group)for(const src of group)if(playing.has(src))try{src.stop()}catch{}
}
function cutNet(){
 if(net.active)finishVoice(net.active.sources)
 net.active=null;dropCaption()
}
function resetDispatch(){
 cutNet()
 net.jobs=[];net.phase='';net.scan=net.ready=net.breath=net.alarm=net.hazard=0
 net.actors=new WeakMap();net.checked=false;net.health=0;net.lastAmmo='';net.broken=false;net.clear=0
 voiceUntil=0;squadReply=null
}
function bearings(a){
 let x=a.position.x-c.position.x,z=a.position.z-c.position.z
 let angle=Math.atan2(x,-z)+yaw
 return (Math.round(angle/(Math.PI*.25))%8+8)%8
}
function interruptTraffic(){
 cutNet()
 for(const a of bots)if(a.speaking>clock)cutVoice(a)
 squadReply=null;voiceUntil=clock
}
// Receiver samples cut directly from the user's supplied 6.3-second
// recording. No noise synthesis, pitch shift or resampled voice impression.
function radioChannel(id,kind){return kind==='r'||kind==='u'||kind==='q'||/^radioYes[12]$/.test(id)}
function radioPlan(id,kind,voice,priority,level){
 if(!radioChannel(id,kind)||!run||!master||!referenceRadioBank||!ctx?.createBufferSource||!ctx?.createGain||ctx.state==='closed')return null
 const mix=expedition?.dawn?(expedition.prefs?.speech??1):(echoLayer()?.voice?.mix?.(id)??1)
 if(!mix||!Number.isFinite(voice)||voice<=0)return null
 return {pre:radioRefTimes.refOpening[1],voice,tail:radioRefTimes.refClosing[1],level:Math.min(1,level*1.35*mix)}
}
function radioSample(key,level,delay=0,soft=false){
 if(!referenceRadioBank||!radioRefTimes[key]||!run||!master||!ctx?.createBufferSource||!ctx?.createGain)return null
 const [offset,length]=radioRefTimes[key],src=ctx.createBufferSource(),gain=ctx.createGain(),at=ctx.currentTime+delay
 src.buffer=referenceRadioBank
 gain.gain.value=level
 if(soft&&gain.gain.setValueAtTime&&gain.gain.linearRampToValueAtTime){
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.006)
  gain.gain.setValueAtTime(level,at+length-.009);gain.gain.linearRampToValueAtTime(0,at+length)
 }
 src.fader=gain.gain;src.connect(gain).connect(master);playing.add(src);src.onended=()=>playing.delete(src)
 src.start(at,offset,length);return src
}
function radioNoise(plan,delay=0){
 if(!plan)return []
 return [radioSample('refOpening',plan.level,delay,true),radioSample('refClosing',plan.level,delay+plan.pre+plan.voice,true)].filter(Boolean)
}
function transmit(id,priority=3,target=null){
 if(!run||!lineTimes[id])return false
 if(priority>=8)interruptTraffic()
 let length=lineTimes[id][1],alert=priority>7
 const level=priority>=9?.91:priority>5?.727:.616,kind=vox[id]?.[0]?.[0]
 const packet=radioPlan(id,kind,length,priority,level),pre=packet?.pre||0,tail=packet?.tail||0
 let src=clip(id,level,0,1,pre,19000,0,null,false)
 if(!src&&lineBank&&samples&&!(expedition?.dawn&&expedition.prefs?.speech===0))return false
 const noise=src&&packet?radioNoise(packet):[]
 const duration=length+pre+tail
 voiceUntil=clock+duration+.27
 net.active={id,end:clock+duration,priority,sources:[src,...noise].filter(Boolean),target}
 net.ready=voiceUntil+(priority>=8?.9:1.44)
 caption(id,length+pre,null,alert)
 return true
}
function radio(base,priority=4,ttl=5,context=''){
 if(net.jobs.some(j=>j.base===base))return
 net.jobs.push({base,priority,at:clock,until:clock+ttl,context})
 if(net.jobs.length>8)net.jobs.shift()
}
function phaseName(){
 if(expedition)return "cold"
 if(woods){
 if(!bots.length)return ['trailClear','archClear','guardOpen','guardOpen'][groveStep]
 if(groveStep>=2&&c.position.z<136&&c.position.z>126&&bots.every(a=>a.position.z<128))return 'truck'
 return ['wood','arch','ruins','guardOpen'][groveStep]
 }
 if(city){
 if(cityStep===0)return 'inbound'
 if(cityStep===1)return !bots.length&&ambushed?'comm':ambushed?'ambush':'lock'
 if(cityStep===2)return 'relay'
 return lastStand?(bots.length?'last':'pier'):'arrive'
 }
 if(!bots.length)return ['gateClear','power','send','evac'][stage]
 return ['port','depot','station','dock'][stage]
}
function statusRadio(){
 let phase=phaseName()
 if(net.phase!==phase){
 net.phase=phase
 if(expedition)return
 const urgent=phase==='last'||phase==='ambush'
 radio(phase,urgent?8:!bots.length?6:4,urgent?2.35:8,phase)
 }
 if(hp<=26&&hp>0&&clock>=net.health){net.health=clock+36;radio('wounded',7,3)}
 let supply=rounds+reserve(),mark=supply>4?'':supply>0?'low':'empty'
 if(mark!==net.lastAmmo){
 net.lastAmmo=mark
 if(mark)radio(mark,mark==='empty'?7:4,3.1)
 }
 if(pressure>.71&&clock>=net.hazard){
 net.hazard=clock+15;radio('pin',6,1.54)
 }
 net.jobs=net.jobs.filter(j=>j.until>clock&&(!j.context||j.context===phase)&&
 (j.base!=='wounded'||hp<=26)&&(!['empty','low'].includes(j.base)||mark===j.base))
}
function threatPacket(){
 // Sight is tested directly against obscuring walls, independent of the
 // camera frustum. One check per nearby guard at most every 180 ms.
 let best=null,fronts=[]
 for(let a of bots){
 const d=a.position.distanceTo(c.position)
 if(d>25||(!woods&&city&&cityStep===0)||a.hp<=0)continue
 let memo=net.actors.get(a)
 if(!memo){memo={last:-100,dirs:-1,post:false,leap:false,rush:0,seen:false,armor:false};net.actors.set(a,memo)}
 let oct=bearings(a)
 let x=a.position.x-c.position.x,z=a.position.z-c.position.z
 let off=(-z*Math.cos(yaw)-x*Math.sin(yaw))<Math.hypot(x,z)/Math.sqrt(1+(Math.tan(c.fov*Math.PI/360)*c.aspect)**2)
 if(!observes(a))continue
 if(a.flash.visible||a.salvo||a.bursts&&a.wait<1.1)fronts.push(oct)
 let base='',priority=0,reason=''
 if(a.jump&&!a.jump.grounded&&!memo.leap){base='jump';priority=7;reason='leap'}
 else if(off&&clock-memo.last>(oct===memo.dirs?12:3.4)){base=compass[oct];priority=(oct>=3&&oct<=5)||d<6?8:7;reason='dir'}
 else if(d<3.6&&clock>memo.rush){base='close';priority=7;reason='pursuit'}
 else if(a.perch&&a.high&&!memo.post){
 base=a.perch==='trail'?'bridge':a.perch;priority=6;reason='post'
 }else if(a.elite&&!memo.armor&&d<19){base='armour';priority=5;reason='armor'}
 else if(a.pressTo>clock&&clock>=memo.rush&&d<10){base='rush';priority=6;reason='pursuit'}
 else if(!memo.seen&&d<18){base=compass[oct];priority=3;reason='dir'}
 if(!base||clock-memo.last<2.6&&priority<7)continue
 let rank=priority*40-d
 if(!best||best.rank<rank)best={a,memo,oct,base,priority,reason,rank}
 }
 if(fronts.some(x=>fronts.some(y=>Math.abs(x-y)>=2&&Math.abs(x-y)<=6))&&clock>=net.hazard&&(!best||best.priority<7))
 return {base:'cross',priority:7}
 return best
}
function dispatchTick(){
 if(expedition?.traffic()||rangeSystems?.radioBusy())return
 if(voiceCard&&clock>=voiceCard.end)dropCaption()
 if(net.active&&clock>=net.active.end)net.active=null
 if(!run||clock<net.scan)return
 net.scan=clock+.18
 statusRadio()
 if(clock<.28||clock<net.alarm)return
 let job=net.jobs.slice().sort((a,b)=>b.priority-a.priority||a.at-b.at)[0]
 let busy=clock<Math.max(voiceUntil,net.ready)
 let live=clock>=net.breath&&(!busy||!net.active||net.active.priority<=4)?threatPacket():null
 if(live&&(!job||live.priority>job.priority))job=live
 if(!job)return
 // Let a magazine seat and the carrier close before routine reports.
 // Warnings still interrupt handling immediately.
 if(loading&&job!==live&&job.priority<7)return
 // A witness has already started a casualty exchange. Let it finish
 // unless an immediate threat or a thrown grenade needs the channel.
 if(!job.a&&job.priority<9&&bots.some(a=>a.replyAt&&a.replyAt+1.6>=clock))return
 if(busy||squadReply){
 if(job.priority<8||net.active&&net.active.priority>=7)return
 }
 if(job!==live)net.jobs.splice(net.jobs.indexOf(job),1)
 const id=chooseLine(job.base)
 if(!transmit(id,job.priority,job.a))return
 if(job===live){
 let {memo,reason,oct}=job
 if(memo){
 memo.last=clock;memo.dirs=oct;memo.seen=true
 if(reason==='post'||reason==='armor'||reason==='leap')memo[reason]=true
 if(reason==='pursuit')memo.rush=clock+12
 }else net.hazard=clock+16
 net.breath=clock+4.45
 }else if((job.base==='wood'||job.base==='port'||job.base==='station')&&!net.checked){
 net.checked=true
 if(!bots.some(a=>a.seen||a.alert))radio('radioYes',1,6.8,net.phase)
 }
}
// A shout belongs to a live witness near the trajectory. If none is in
// earshot the player calls the throw. Only one shout per release.
function warnFrag(f){
 interruptTraffic()
 const origin=f.shell.position,velocity=f.v
 let witness=null,closest=Infinity
 for(const a of bots){
 const eye=a.position.clone().add(new V(0,1.42,0))
 const t=clamp(eye.clone().sub(origin).dot(velocity)/Math.max(.01,velocity.lengthSq()),0,1.5)
 const near=origin.clone().addScaledVector(velocity,t)
 let d=Math.hypot(near.x-eye.x,near.z-eye.z)
 if(a.hp<=0||eye.distanceTo(c.position)>21||d>6.1||d>=closest||!observes(a))continue
 witness=a;closest=d
 }
 let id
 if(witness){
 let i=net.history.get('danger')||0
 id=strainState.hot?chooseLine('wildFrag'):'danger'+(1+i%4);net.history.set('danger',i+1)
 let pos=witness.position.clone().setY(witness.position.y+1.46-.63*witness.duck)
 let {pan,distance,cutoff,atten}=perspective(pos)
 let lag=distance/343,level=.99+atten*.22
 let lead=clip(id,level,.78*pan,1.046,lag,Math.max(5100,cutoff))
 let tail=clip(id,.214,-pan*.56,1.043,lag+(inside(pos.z,pos.x)?.053:.117),2870)
 witness.said='grenade';witness.speaking=clock+lineTimes[id][1]/1.046+lag
 witness.phrase=[lead,tail];witness.restVoice=witness.speaking+3
 voiceUntil=witness.speaking+.22
 caption(id,voiceUntil-clock,witness,true)
 }else{
 id=chooseLine('throw')
 transmit(id,10)
 }
 net.alarm=clock+2.04;net.ready=Math.max(clock+2.08,voiceUntil)
 net.breath=net.ready;f.warning=id
}

function voiceFor(a,event){
 const leader=a.voice!==1,p=c.position
 const dawn=expedition?.dawn&&a.station
 // Old range coordinates do not describe the campaign. Use only the
 // character's observed location, not a hardcoded training map label.
 const window=!dawn&&(woods&&atBooth(p)||!woods&&city&&p.z>=100)
 const street=dawn?(a.visibleTarget&&['city','capital'].includes(expedition.map.biome)&&!expedition.world.room(a.position.x,a.position.z)):(woods&&p.z<141.4&&!window)
 const behind=!dawn&&woods&&p.z<a.position.z-2
 const active=firedAt>=0&&clock-firedAt<2.6
 let calls
 switch(event){
 case 'contact': case 'eyes': case 'push':
 if(event==='push')calls=['pushB','urgentB','fireB']
 else if(window)calls=['windowB','thereB','fireB']
 else if(behind)calls=['behindB','fireB','gateB']
 else if(street)calls=dawn?['road','contact','eyesB']:['road','gateB','contact']
 else if(active)calls=dawn?['contactB','eyesB','fireB']:['gateB','moveB','thereB','fireB']
 else if(event==='eyes')calls=dawn?['eyesB','contact','contactB']:['eyesB','thereB','contact']
 else calls=dawn?(leader?['contactB','eyesB','contact']:['contact','eyesB','contactB']):(leader?['contactB','thereB','contact']:['contact','eyesB','thereB'])
 break
 case 'answer':
 calls=squadReply?.leader.said==='cover'?['coveringB','comingB','coming','ready']:['answer','ready','readyB','coming','coveringB']
 break
 case 'cover':calls=leader?['coverB','rescueB','cover']:['cover','coverB','rescueB'];break
 case 'gate':calls=['gateB','fireB','gate'];break
 case 'flank':case 'rush':calls=leader?['rushB','moveB','move']:['rush','move','rushB'];break
 case 'hit':calls=['hitB','hurtB'];break
 case 'lost':calls=leader?['lostB','lost']:['lost','lostB'];break
 case 'down':calls=leader?['downB','down','friend']:['down','friend','downB'];break
 case 'reload':calls=leader?['reloadB','reload']:['reload','reloadB'];break
 case 'heard':calls=['listenB','holdB','waitB'];break
 case 'search':calls=a.alert?['lostB','holdB','listenB']:['listenB','holdB','waitB'];break
 case 'check':calls=['holdB','waitB','ready'];break
 case 'idleReady':calls=['ready','answer','readyB'];break
 case 'blast':calls=['smokeB','moveB','urgentB'];break
 default:calls=[event]
 }
 const urgent=urgentShouts[event]
 if(urgent&&(a.shaken>.5||strainState.hot))calls.unshift(urgent)
 let available=calls.filter(name=>clips[name]&&name!==lastCall)
 if(!available.length)return ''
 let time=name=>saidAt.get(name)??-Infinity
 let first=available.find(name=>clock-time(name)>(name==='answer'?21:12))
 if(first)return first
 let take=available.reduce((a,b)=>time(b)<time(a)?b:a)
 return clock-time(take)>5.7&&take!=='answer'?take:''
}
function callout(a,event){
 if(!samples||!run||!a||a.hp<=0||a.position.distanceTo(c.position)>25)return false
 const localCast=!!(expedition?.dawn&&a.station),radioBusy=!!net.active&&clock<net.active.end
 // The original global channel silenced every game character while the radio
 // was speaking. In the expanded game, nearby voices are spatial actors.
 // Permit two distinct actors at most and preserve urgent interruptions.
 if(clock<net.alarm||!localCast&&clock<voiceUntil)return false
 if(localCast){
  if(a.speaking>clock||bots.some(b=>b!==a&&b.speaking>clock&&b.position.distanceTo(a.position)<1.65))return false
  const active=bots.filter(b=>b!==a&&b.speaking>clock).length
  if(active>=2||active>=1&&['idleReady','ready','answer','heard','search','check'].includes(event))return false
  if(radioBusy&&['idleReady','ready','answer','heard','search','check'].includes(event))return false
 }
 if(squadReply&&event!=='answer'&&clock<squadReply.expires&&(!localCast||!['hit','reload','down','blast'].includes(event)))return false
 let sight=['contact','eyes','push'].includes(event)
 if(clock<a.breathUntil||clock<a.reportAfter||clock<a.restVoice&&event===a.said||sight&&clock<lastSighting+5.4)return false
 let take=voiceFor(a,event)
 if(!take)return false
 let origin=a.position.clone().add(new V(0,1.55-.66*a.duck,0))
 let {pan,distance,atten,cutoff}=perspective(origin)
 let pitch=take==='answer'?.996:([.963,1.044,1.015][a.voice]+(rand()-.5)*.022)
 let when=distance/343,length=clips[take][1]/pitch
 let volume=(event==='intercept'?.485:take==='answer'?1.073:event==='heard'?.762:.977)*atten
 if(event==='answer'&&take!=='answer')volume*=1.12
 if(localCast&&radioBusy)volume*=.78
 let indoors=inside(origin.z,origin.x)
 let early=indoors?.041:woods&&origin.z>145?.139:.077
 let direct=clip(take,volume,pan,pitch,when,Math.min(cutoff,11600))
 let reflected=clip(take,volume*(indoors?.174:early>.13?.112:.147),-.53*pan,pitch,when+early,Math.min(cutoff,2720))
 if(!direct)return false
 a.phrase=[direct,reflected];a.said=event;lastCall=a.line=take
 saidAt.set(take,clock)
 if(sight)lastSighting=clock
 if(!localCast||!radioBusy&&(!voiceCard?.actor||clock>=voiceCard.end))caption(take,length+when,a)
 a.speechStarted=clock+when;a.speaking=clock+length+when;a.restVoice=a.speaking+4.56
 voiceUntil=Math.max(voiceUntil,a.speaking+(event==='intercept'?1.77:.53))
 if(!squadReply&&clock>lastRequest+7.6&&['contact','eyes','cover','gate','push'].includes(event)){
 let buddy=bots.filter(b=>b!==a&&b.hp>0&&b.position.distanceTo(c.position)<21).sort((u,v)=>u.position.distanceToSquared(a.position)-v.position.distanceToSquared(a.position))[0]
 if(buddy){
 squadReply={buddy,leader:a,time:voiceUntil+.041,expires:voiceUntil+1.44}
 a.signalTo=buddy;lastRequest=clock
 }
 }
 return true
}
function chatter(){
 if(!squadReply)return
 const {buddy,time,leader,expires}=squadReply
 if(clock>expires||buddy.hp<=0||leader.hp<=0){squadReply=null;return}
 if(clock>=time&&callout(buddy,'answer')){
 buddy.signalTo=leader;buddy.seen=true;squadReply=null
 }
}
function cutVoice(a){
 if(voiceCard?.actor===a)dropCaption()
 if(a.speaking>clock){
 for(let source of a.phrase)if(playing.has(source))source.stop()
 voiceUntil=expedition?.dawn?Math.max(clock+.29,net.active?.end||0,...bots.filter(b=>b!==a).map(b=>b.speaking||0)):Math.min(voiceUntil,clock+.29)
 }
 a.speaking=0
 if(squadReply&&(squadReply.leader===a||squadReply.buddy===a))squadReply=null
}
// Separate slow beds from individual, positional animal calls. The insects
// have different loop periods on L and R. A shared start keeps the wind's
// stereo image intact even when rendering stalls.
let outdoorMix=null,lastStride=-1
let nightSeed=Date.now()>>>0
function fieldNoise(){
 nightSeed=(Math.imul(nightSeed,1664525)+1013904223)>>>0
 return nightSeed/4294967296
}
const night={quiet:-2,insects:0,dogs:0,lastDog:-18,side:1,answer:null}
function resetNight(){
 night.quiet=-2;night.insects=.36+fieldNoise()*.62
 night.dogs=1.94+fieldNoise()*.85;night.lastDog=-18
 night.side=fieldNoise()>.5?-1:1;night.answer=null
}
function stirNight(power,delay=0){
 if(!woods)return
 let when=clock+delay
 night.quiet=Math.max(night.quiet,when+power)
 if(power>.55&&when-night.lastDog>11)night.dogs=Math.min(night.dogs,when+power+1.13+fieldNoise())
 if(outdoorMix)outdoorMix.updateAt=0
}
function bedLoop(keys,when){
 let amp=ctx.createGain(),filter=ctx.createBiquadFilter()
 filter.Q.value=.38;filter.frequency.value=9700
 amp.gain.value=0;filter.connect(amp).connect(master)
 let sources=[]
 for(let k=0;k<keys.length;k++){
 let src=ctx.createBufferSource(),[start,duration]=clips[keys[k]]
 src.buffer=samples;src.loop=true;src.loopStart=start;src.loopEnd=start+duration
 if(ctx.createStereoPanner){
 let channel=ctx.createStereoPanner();channel.pan.value=k?1:-1
 src.connect(channel).connect(filter)
 }else src.connect(filter)
 playing.add(src);sources.push(src);src.onended=()=>playing.delete(src)
 src.start(when,start)
 }
 return {amp,filter,sources}
}
function tuneBed(bed,level,freq,fade){
 if(!ctx.createStereoPanner)level*=.6
 for(let [param,value] of [[bed.amp.gain,level],[bed.filter.frequency,freq]]){
 if(param.setTargetAtTime)param.setTargetAtTime(value,ctx.currentTime,fade)
 else param.value=value
 }
}
// Keep the original wind, rain and combat buses. Wildlife alone is restricted
// to a single, distant quiet night recording (no separate animal calls).
function quietWildlife(mix){
 const G=expedition
 const sheltered=!!G.shelter(c.position),recovery=.38+.62*ease(clock-night.quiet,0,2)
 const level=EchoForestAudio.level(G.weather,G.natural(),sheltered,G.prefs.fx,recovery,G.map.sealed)
 if(level<=0){
  if(mix.wildlife){
   const bed=mix.wildlife,gain=bed.amp.gain
   gain.cancelScheduledValues?.(ctx.currentTime)
   if(gain.setValueAtTime)gain.setValueAtTime(0,ctx.currentTime)
   else gain.value=0
   for(const src of bed.sources){try{src.stop()}catch{}playing.delete(src)}
   mix.wildlife=null
  }
  return
 }
 if(!mix.wildlife)mix.wildlife={...bedLoop(['nightL','nightR'],ctx.currentTime+.015),updateAt:-1}
 const bed=mix.wildlife
 if(clock<bed.updateAt&&bed.sheltered===sheltered)return
 tuneBed(bed,level,sheltered?1400:3400,.24)
 bed.sheltered=sheltered;bed.updateAt=clock+.15
}
function ambience(){
 let sheltered=inside(c.position.z)
 if(!outdoorMix){
 let when=ctx.currentTime+.015
 outdoorMix={...bedLoop(['breezeL','breezeR'],when),sheltered,updateAt:0,
 wildlife:woods&&!expedition?.enhanced?bedLoop(['nightL','nightR'],when):null}
 }
 let mix=outdoorMix
 if(expedition?.enhanced)quietWildlife(mix)
 else if(woods&&!mix.wildlife)mix.wildlife=bedLoop(['nightL','nightR'],ctx.currentTime+.015)
 if(mix.sheltered===sheltered&&clock<mix.updateAt)return
 let recovery=ease(clock-night.quiet,0,1.44)
 let level=(sheltered?.032:.069)*(1+.21*Math.sin(clock*.47)+.13*Math.sin(clock*1.08))
 if(expedition?.dawn)level*=expedition.prefs.fx*clamp(expedition.weather.wind,.3,1.68)
 tuneBed(mix,level*(woods?.72+.28*recovery:1),sheltered?1120:9700,.21)
 let depth=expedition?expedition.natural():woods?ease(c.position.z,110.2,154.1):0
 if(mix.wildlife&&!expedition?.enhanced){
 if(!woods){
 tuneBed(mix.wildlife,0,1240,.137)
 for(let src of mix.wildlife.sources)src.stop(ctx.currentTime+.81)
 mix.wildlife=null
 }else{
 let volume=(sheltered?.067:.129)*depth*(.157+.843*recovery)*(1+.089*Math.sin(clock*.25))
 tuneBed(mix.wildlife,volume*(expedition?.dawn?expedition.prefs.fx:1),sheltered?1610:9520,recovery<.12?.047:.32)
 }
 }
 mix.sheltered=sheltered;mix.updateAt=clock+.157
 if(expedition?.enhanced)return // the only wildlife is quietWildlife; no individual animal calls
 if(depth<.049||sheltered||recovery<.42||playing.size>30)return
 if(clock>=night.insects){
 let side=fieldNoise()>.5?-1:1
 let pos=c.position.clone().add(new V(side*(2.64+fieldNoise()*3.66),-.78,-.1-4.22*fieldNoise()))
 located(fieldNoise()<.5?'insect0':'insect1',pos,.218*depth,.935+.142*fieldNoise())
 night.insects=clock+2.79+3.19*fieldNoise()
 }
 if(clock<voiceUntil)return
 if(night.answer&&clock>=night.answer.at){
 if(clock-night.answer.at<2)located('bark2',night.answer.pos,.339*depth,.83+.128*fieldNoise())
 night.answer=null
 }
 if(clock<night.dogs)return
 let side=night.side
 let pos=c.position.clone().add(new V(side*(10.9+fieldNoise()*4.5),-.47,-7-5.8*fieldNoise()))
 let tone=.877+.179*fieldNoise(),vol=.514*(.498+depth*.502)
 let take=fieldNoise()>.5?0:3
 located('bark'+take,pos,vol,tone)
 located('bark1',pos,vol*.854,tone*1.044,.427+.263*fieldNoise())
 if(fieldNoise()>.46)night.answer={pos:new V(-side*14.72,1.2,c.position.z-9.5),at:clock+1.73+fieldNoise()*1.72}
 night.lastDog=clock;night.dogs=clock+17+fieldNoise()*24;night.side=-side
}
function stepSound(indoor,side,effort){
 if(expedition?.foot(indoor,side,effort))return
 if(rangeSystems?.active)rangeSystems.foot(indoor,side,effort)
 let take=(lastStride+1+Math.floor(rand()*5))%6
 lastStride=take
 let weight=[.167,.143,.172,.156,.164,.154][take]*(1-.59*stance)*(.55+.45*effort)
 clip((indoor?'floor':woods&&c.position.z>141?'leaf':'stride')+take,weight,side*.23,.94+rand()*.085,0,indoor?6900:9400)
}
// The wet canopy and near droplets are independent stereo pairs with
// different loop lengths. Occlusion follows the actual roof over the player.
let stormMix=null
function rainSound(){
 if(!samples||!ctx?.createBufferSource||!master)return
 if(!stormMix){
  const at=ctx.currentTime+.009
  stormMix={rain:bedLoop(['rainL','rainR'],at),taps:bedLoop(['tapsL','tapsR'],at),next:-1,roof:null}
 }
 const bed=stormMix,roof=winter.inCover(c.position)
 if(bed.roof===roof&&clock<bed.next)return
 const gust=.91+.124*Math.sin(clock*.832)+.087*Math.cos(clock*1.074)
 const weight=gust*(echoLayer()?.weather?.wetness??1)*(echoLayer()?.prefs.fx??1)*(clock<voiceUntil?.741:1)*(clock-firedAt<.18?.813:1)
 tuneBed(bed.rain,weight*(roof?.048:.124),roof?1210:10130,.203)
 tuneBed(bed.taps,weight*(roof?.036:.192),roof?1940:11070,.133)
 bed.roof=roof;bed.next=clock+.144
}
function audioFrame(){
 expedition?.soundscape?.update()
 frontMix()
 rainSound()
 if(!samples||!master||!ctx?.createGain)return
 syncReloadAudio();ambience()
 if(woods&&!expedition?.enhanced&&clock>=treesAt&&(!expedition||expedition.natural()>.4)){
 let gap=clock-firedAt
 if(gap>1.29&&clock>night.quiet+.87)clip('grove'+Math.floor(rand()*3),c.position.z>145?.023:.058,rand()*1.54-.77,.86+rand()*.2,0,6700)
 treesAt=clock+(gap>1.29?3.7+rand()*2.44:1.5)
 }
 if(!woods&&clock>=bedAt){
 clip(city?'district':'port',inside(c.position.z)?.019:.028,0,1,0,inside(c.position.z)?760:5000)
 bedAt=clock+(city?9.98:8.98)
 }
 stressSound()
}
// First wall reflections, independently timed and panned from either side.
const echoProbe=new T.Raycaster(),wallRange=[24,24]
function wallReturn(pos,rate,volume,source,delay=0){
 for(let side of [-1,1]){
 let dir=new V(Math.cos(yaw)*side,.045,-Math.sin(yaw)*side).normalize()
 echoProbe.set(pos,dir);echoProbe.far=24
 let h=echoProbe.intersectObjects(solid,false)[0]
 wallRange[side<0?0:1]=h?.distance??24
 if(!h||h.distance<.24)continue
 let d=h.distance,glass=h.object.fragile==='glass'
 let gain=volume*(glass?.048:.112)/(1+d*.104)
 clip(source||(d<6?'hall':'yard'),gain,side*.88,rate,delay+.003+2*d/343,glass?6100:4400/(1+.055*d))
 }
}
// The bank stores native left/right takes back to back so ambient loops remain mono.
function stereoTake(name,gain,rate=1,delay=0,offset=0){
 if(!samples)return []
 if(!ctx.createStereoPanner)return [clip(name,gain,0,rate,delay,19000,offset)]
 const at=ctx.currentTime+delay
 return [clip(name,gain,-1,rate,delay,19000,offset,at),clip(name+'R',gain,1,rate,delay,19000,offset,at)]
}
let takeIndex=0
let pressureBuffer
function pressureWave(rate,delay,level){
 if(!ctx.createBuffer)return
 if(!pressureBuffer){
 const hz=32000,decay=.051
 pressureBuffer=ctx.createBuffer(1,Math.ceil(hz*decay*7),hz)
 let data=pressureBuffer.getChannelData(0)
 for(let i=0;i<data.length;i++){
 let t=i/hz,phase=2*Math.PI*79*(t+.017*(1-Math.exp(-t/.014)))
 data[i]=Math.min(1,t*2500)*(.67*Math.sin(phase)+.14*Math.sin(phase*2.03))*Math.exp(-t/decay)
 }
 }
 let src=ctx.createBufferSource(),amp=ctx.createGain()
 src.buffer=pressureBuffer;src.playbackRate.value=rate;amp.gain.value=level
 src.connect(amp).connect(master);playing.add(src);src.onended=()=>playing.delete(src)
 src.start(ctx.currentTime+delay)
}
let previousReport=-2,audioBeat=0
// Build short suppressed takes from the actual shot and action recordings.
// Preserve the two microphone channels. The sharp return of the bolt should
// still be audible even when the distant report has almost disappeared.
const softShots=new Map()
function quietTake(small,index){
 const name=(small?'p19_':'ak')+index
 if(softShots.has(name))return softShots.get(name)
 const reel=small?samples:akBank
 if(!ctx.createBuffer||!reel?.getChannelData)return null
 let hz=reel.sampleRate,bank=reel.getChannelData(0)
 let sample=ctx.createBuffer(2,Math.ceil(hz*(small?.362:.394)),hz)
 for(let j=0;j<2;j++){
 let side=j?'R':'',out=sample.getChannelData(j)
 let start=Math.round(clips[name+side][0]*hz)
 let action=Math.round((clips[(small?'p19Check':'akCheck')+side][0]+(small?.129:.437))*hz)
 let low=0,band=0,body=0
 for(let i=0;i<out.length;i++){
 let t=i/hz,pressure=bank[start+i],x=t-(small?.033:.021)
 low+=(pressure-low)*(1-Math.exp(-9160/hz))
 band+=(low-band)*(1-Math.exp(-3480/hz))
 let thump=Math.sin(6.283*((small?137:114)*t+2.81*(1-Math.exp(-t/.007))))*Math.exp(-t/.017)
 let gas=(band*.9+low*.29+pressure*.071)*Math.exp(-t/(small?.038:.053))
 let mech=x>0&&x<.157?bank[action+Math.floor(x*hz*(small?1.37:1.31))]:0
 body+=(mech-body)*(1-Math.exp(-4031/hz))
 let click=(mech-body*.71)*ease(x,0,.003)*(1-ease(x,.062,.147))
 let room=pressure*.064*(1-ease(t,.12,.34))
 out[i]=(small?.219*thump+.735*gas+.389*click+.735*room:.302*thump+gas+.42*click+room)*ease(t,0,.00058)*(1-ease(i/out.length,.92,1))
 }
 }
 softShots.set(name,sample);return sample
}
function softReport(beat,indoor){
 const small=sidearm,index=small?pistolTake:takeIndex,now=ctx.currentTime
 if(small)pistolTake=(pistolTake+1)%3
 else takeIndex=(takeIndex+1)%3
 const rapid=beat>previousReport&&beat-previousReport<.18
 audioBeat=rapid?clamp(audioBeat+beat-previousReport,now,now+.036):now+.005
 previousReport=beat
 const take=quietTake(small,index),delay=audioBeat-now
 const rate=.972+.019*index
 if(take){
 let shot=ctx.createBufferSource(),gain=ctx.createGain()
 shot.buffer=take;shot.playbackRate.value=rate
 gain.gain.value=small?.593:.623
 shot.connect(gain).connect(master)
 playing.add(shot);shot.onended=()=>playing.delete(shot);shot.start(audioBeat)
 }else{
 clip((small?'p19_':'ak')+index,.232,0,rate,delay,1020)
 clip('casing',.14,.21,1.32,delay+.037)
 }
 if(!rapid){
 let pan=wallRange[0]<wallRange[1]?-.63:.63
 clip(small?(indoor?'hall':'yard'):(indoor?'akHall':'akYard'),indoor?.063:.032,pan,rate,delay+(indoor?.028:.072),indoor?2770:1340)
 }
 stirNight(small?.108:.213)
 return true
}
const front={pickupUntil:-1,until:-1,flight:null,bed:null,fade:0,tune:0,passing:0,volley:0,side:1,whip:0,raids:0,at:-100}
function nearbyFight(from,quiet=false){
 // An empty street, an indoor weapon check or distant training shot
 // must not start the battle bed. Alerted guards can hear muted shots.
 return bots.some(a=>a.hp>0&&(!quiet||a.alert||a.seen)&&
   a.position.distanceToSquared(c.position)<28*28&&a.position.distanceToSquared(from)<26*26)
}
function combatContact(){
 if(!run)return
 if(clock>front.until){
 front.volley=clock+.74+fieldNoise()*.88
 front.passing=Math.max(front.at+22,clock+1.05+fieldNoise()*.95)
 front.side=fieldNoise()<.5?-1:1
 }
 front.until=clock+6.3
}
function whiplash(side,gap){
 const strength=clamp(1-(gap-.4)/2.19,.07,1)
 const level=(.423+.571*strength)*(clock<voiceUntil?.877:1)
 let n=front.whip++%4
 if(fieldBank){
 clip('near'+n,level,[.27*side,.019,.957*side,.209,.765*side],.886+n*.061)
 clip('whizz',level*.533,[.79*side,.029,.967*side,.164,.4*side],.901+.046*n,.012)
 }else clip('whizz',level*.82,side*.913,.885+.056*n)
}
function frontBed(){
 const src=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter()
 const [off,len]=fieldTimes.farLine
 src.buffer=fieldBank;src.loop=true;src.loopStart=off;src.loopEnd=off+len
 amp.gain.value=0;filter.Q.value=.45
 let pan=ctx.createStereoPanner?.()
 if(pan)src.connect(pan).connect(filter)
 else src.connect(filter)
 filter.connect(amp).connect(master)
 playing.add(src);src.onended=()=>playing.delete(src)
 src.start(ctx.currentTime+.012,off+fieldNoise()*.49*len)
 return {src,amp,filter,pan}
}
function frontMix(){
 if(!run||!fieldBank||!master||!ctx?.createBufferSource)return
 const active=clock<front.until,inFlight=!!front.flight
 if(!active&&!front.bed&&!inFlight)return
 if(active&&!front.bed){front.bed=frontBed();front.tune=0}
 const handlingWeapon=loading||clock<front.pickupUntil||clock-checkAt<.63
 let roof=winter.inCover(c.position)
 if(front.bed&&clock>=front.tune){
 front.tune=clock+.117
 let level=active?(roof?.037:.081):0
 if(clock<voiceUntil||clock-firedAt<.33)level*=.52
 if(handlingWeapon)level*=.43
 if(inFlight)level*=.72
 tuneBed(front.bed,level*(.94+.16*Math.sin(clock*.81)),roof?485:1510,.14)
 if(front.bed.pan)front.bed.pan.pan.value=.325*Math.sin(clock*.32)
 if(!active&&clock>front.until+.93){
 front.bed.src.stop();front.bed=null
 }
 }
 if(active&&clock>=front.volley){
 const side=front.side,indoor=roof?.45:1
 clip(side===1?'distantA':'distantB',(clock<voiceUntil||clock<front.pickupUntil?.068:.124)*indoor,side*.78,.87+fieldNoise()*.22,0,roof?595:1980)
 front.side*=-1;front.volley=clock+3.22+fieldNoise()*3.27
 }
}
function stopFront(){
 if(front.bed)front.bed.src.stop()
 front.bed=null
 if(front.flight)front.flight.resume=true
}
function resetFront(){
 stopFront()
 Object.assign(front,{pickupUntil:-1,until:-1,flight:null,volley:0,whip:0,raids:0,at:-100,passing:0})
 skyRaid.stage.visible=false
}

function reportGun(a,pos,beat=clock){
 if(!demo&&(a||nearbyFight(pos,muted())))combatContact()
 const indoor=inside(pos.z,pos.x)
 if(a)expose(.019+.064*clamp(1-pos.distanceTo(c.position)/26,0,1))
 if(!samples)return false
 if(a){
 if(pos.distanceToSquared(c.position)<361)stirNight(.29)
 const {pan,distance,atten,cutoff}=perspective(pos)
 const key='ak'+((a.bursts||0)+(a.salvo||0)+(a.voice||0))%3
 const delay=distance/343,volume=(clock<voiceUntil?.537:.685)*atten
 clip(key,volume*.94,pan,1,delay,cutoff)
 clip(indoor?'akHall':'akYard',volume*(indoor?.156:.104),pan*.6,.961,delay+(indoor?.021:.056),indoor?6800:3700)
 return true
 }
 if(muted())return softReport(beat,indoor)
 stirNight(sidearm?.59:.88)
 if(sidearm){
 let name='p19_'+pistolTake,rate=.992+rand()*.016
 pistolTake=(pistolTake+1+(rand()<.24?1:0))%3
 stereoTake(name,.84,rate,.006)
 pressureWave(rate,.006,.072)
 wallReturn(pos,rate,.86,name,.006)
 for(let i of [-1,1])clip(indoor?'hall':'yard',indoor?.156:.098,i*.83,rate*(i<0?.97:.929),.044+wallRange[i<0?0:1]/205+(i>0?.019:0),indoor?5300:3400)
 return true
 }
 const gap=beat-previousReport,rapid=gap>0&&gap<.18,now=ctx.currentTime
 audioBeat=rapid?clamp(audioBeat+gap,now,now+.048):now+.008
 const delay=audioBeat-now,rate=.995+rand()*.01,source='ak'+takeIndex
 previousReport=beat;takeIndex=(takeIndex+1+(rand()<.34?1:0))%3
 stereoTake(source,rapid?.711:.826,rate,delay)
 pressureWave(rate,delay,rapid?.081:.116)
 let tails=.78*(rapid?.23:1)*(clock<voiceUntil?.65:1)
 if(!rapid)wallReturn(pos,rate,tails,source,delay)
 for(let side of [-1,1]){
 let d=wallRange[side<0?0:1]
 let reflection=(indoor?.017:.05)+d*1.68/343+(side>0?.014:0)
 clip(indoor?'akHall':'akYard',tails*(indoor?.176:.15)/(1+.024*d),side*.81,rate*(side<0?.96:.89),delay+reflection,indoor?5700:3000)
 }
 return true
}
const ray=new T.Raycaster(),floor=box(0,-.06,-33,18,.1,108,street);floor.visible=false;floor.updateMatrixWorld()
let run=false,mode='intro',yaw=0,pitch=0,kick=0,next=0,rounds=12,hp=100,held=false,queued=false,clock=0,loading=0,hurt=0,hit=0,wave=1,keys={},jx=0,jy=0,step=0
const oval=new T.SphereGeometry(.5,12,9),limbGeo=new T.CapsuleGeometry(.5,1,4,10)
const cloth=new T.MeshLambertMaterial({map:tex((q,n)=>{
 q.fillStyle='#686753';q.fillRect(0,0,n,n)
 for(let i=0;i<210;i++){q.fillStyle=['#474838','#33392f','#83795c','#5d614b'][i%4];let x=rand()*n,y=rand()*n
 for(let j=0;j<6;j++)q.fillRect(x+rand()*21,y+rand()*17,9,6)}
})})
const leather=0x241f19,gear=0x353727,metal=0x14181a,mask=0x262624
function joint(parent,x,y,z){let j=new T.Group();parent.add(j);j.position.set(x,y,z);return j}
function ball(p,k,x,y,z,w,h,d){return mesh(oval,x,y,z,w,h,d,k,p)}
function limb(p,k,x,y,z,u,v,w,d){
 let vec=new V(u-x,v-y,w-z),a=mesh(limbGeo,(x+u)/2,(y+v)/2,(z+w)/2,d,(vec.length()+d*.82)/2,d,k,p)
 a.quaternion.setFromUnitVectors(new V(0,1,0),vec.normalize());return a
}
const fallen=[]
let lastBeat=''
// First person model. Each moving part has its own local origin.
function decodeGeo(name){
 let data=harborModels[name],geo=new T.BufferGeometry()
 function unpack(s,Type){let raw=atob(s),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Type(bytes.buffer)}
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(unpack(data.p,Int16Array),n=>n*.0001),3))
 geo.setAttribute('normal',new T.BufferAttribute(unpack(data.n,Int8Array),3,true))
 geo.setAttribute('uv',new T.BufferAttribute(unpack(data.u,Float32Array),2))
 geo.setIndex(new T.BufferAttribute(unpack(data.i,Uint16Array),1))
 if(data.b){
 geo.setAttribute('skinIndex',new T.BufferAttribute(unpack(data.b,Uint8Array),4))
 geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(unpack(data.w,Uint8Array),n=>n/255),4))
 }
 geo.computeBoundingSphere()
 return geo
}
function skinMap(name,normal=false){
 const t=loader.load('models/'+name+'.jpg');t.flipY=false
 if(!normal)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const bodyGeo=decodeGeo('soldier')
// Reweight the existing bind mesh once. New forearm pivots share the
// shoulder motion at the elbow and converge on weapon-space hand targets.
{
 let {skinIndex:b,skinWeight:w,position:v}=bodyGeo.attributes
 let colors=new Float32Array(v.count*3)
 for(let i=0;i<v.count;i++){
 let x=v.getX(i),y=v.getY(i),z=v.getZ(i),bone=b.getX(i)
 let side=bone-3
 if((side===0||side===1)&&z>.065){
 let elbow=T.MathUtils.smoothstep(z,.065,.215)
 let hand=T.MathUtils.smoothstep(z,side?.34:.202,side?.47:.293)
 let finger=T.MathUtils.smoothstep(z,side?.49:.304,side?.545:.337)
 let base=T.MathUtils.lerp(w.getX(i),1,hand)
 b.setXYZW(i,bone,11+side,13+side,15+side)
 w.setXYZW(i,1-base*elbow,base*elbow*(1-hand),base*elbow*hand*(1-finger),base*elbow*hand*finger)
 }
 // World-scale mottling on the uniform; keep gloves and visor neutral.
 let fabric=y>.17&&y<1.52&&z<.25
 let pattern=Math.sin(43*x+12*Math.sin(y*7))+Math.cos(y*56+z*29)+.5*Math.sin(z*91+x*47)
 let tone=fabric?.85+.115*pattern:1
 colors.set([tone*(fabric?.94:1),tone,tone*(fabric?.93:1)],i*3)
 }
 // Quantisation of the four bind weights can leave the sum off by
 // several parts in 255. Normalise once, before using the posed surface
 // for contacts or hits far from the world origin.
 const weights=new T.Vector4()
 for(let i=0;i<w.count;i++){
 weights.fromBufferAttribute(w,i)
 weights.multiplyScalar(1/(weights.manhattanLength()||1))
 w.setXYZW(i,weights.x,weights.y,weights.z,weights.w)
 }
 bodyGeo.setAttribute('color',new T.BufferAttribute(colors,3))
}
const armor=new T.MeshPhongMaterial({map:skinMap('infantry'),color:0xc7c6b1,vertexColors:true,bumpMap:grain,bumpScale:.00065,specular:0x242321,shininess:12})
const goggles=new T.MeshPhongMaterial({color:0x392b1c,specular:0xffbe64,shininess:45})
function infantry(a){
 // Reuse the gameplay pivots as the skin's bind pose, in actor-local space.
 let bones=[a.root,a.chest,a.head,...a.arms,...a.legs.flatMap(l=>[l.hip,l.knee,l.boot]),...a.elbows,...a.hands,...a.fingers]
 let origin=a.position.clone();a.position.set(0,0,0);a.updateMatrixWorld(true)
 let skin=a.skin=new T.SkinnedMesh(bodyGeo,uniforms[a.elite?3:a.voice])
 skin.frustumCulled=false;skin.castShadow=true;skin.receiveShadow=true
 skin.bind(new T.Skeleton(bones),new T.Matrix4())
 a.add(skin)
 a.position.copy(origin)
}

// The near-camera layer has a constant sight picture regardless of world FOV.
// It shares the player's heading for reflections and never cuts through walls.
const weaponScene=new T.Scene(),weaponLens=new T.PerspectiveCamera(62,1,.018,5)
const g=joint(weaponScene,0,0,0)
const keyLight=new T.DirectionalLight(0xdbe5ff,1.64)
keyLight.position.set(-3,5,1);weaponScene.add(keyLight,new T.HemisphereLight(0xc9d9f0,0x716150,1.18))
const flashLight=new T.PointLight(0xffaf62,0,1.48)
weaponScene.add(flashLight)
const brass=shine(new T.MeshPhongMaterial({color:0xad7a43,specular:0xffdfac,shininess:57}),.16)
const surfaceMap=loader.load('models/ak-surface.png')
surfaceMap.wrapS=surfaceMap.wrapT=T.RepeatWrapping;surfaceMap.anisotropy=4
// Red holds patina, green is scuff density, blue follows the wood grain.
// A material ID in each vertex lets the complete receiver render in one call.
const rifleFinish=new T.ShaderMaterial({
 uniforms:{surface:{value:surfaceMap},exposure:{value:.92},heading:{value:0},flame:{value:0}},
 vertexShader:`
 attribute vec3 finish;
 varying vec3 spec,eye,norm,local,axis;
 varying vec2 grainUV;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   norm=normalMatrix*normal;
   eye=-p.xyz;
   local=position;axis=normal;spec=finish;grainUV=uv;
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D surface;
 uniform float exposure,heading,flame;
 varying vec3 spec,eye,norm,local,axis;
 varying vec2 grainUV;
 float strip(float d,float width){float u=d/width;return 1./(1.+u*u);}
 void main(){
   vec3 n=normalize(norm),v=normalize(eye);
   vec3 r=reflect(-v,n);
   float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
   float type=spec.x;
   vec3 an=abs(normalize(axis));
   vec2 st=vec2(local.z,an.y>an.x?local.x:local.y);
   if(an.z>max(an.x,an.y))st=local.xy;
   vec3 texel=texture2D(surface,st*2.95+vec2(.43,.27)).rgb;
   float grain=texture2D(surface,vec2(st.x*1.25,st.y*18.)).r;
   float coating=clamp(.5+.74*(texel.r-.5)+.28*(grain-.5),.04,.98);
   float abrasions=texel.g*smoothstep(.31,.81,texel.r)*.72;
   float wear=clamp(spec.y*(.18+1.44*coating)+abrasions*.88,0.,1.);
   float sun=clamp(dot(n,normalize(vec3(-.42+.23*sin(heading),.79,.48))),0.,1.);
   float line=r.y+.16*r.x+.021*sin(heading)+.018*(grain-.5);
   float gloss=strip(line-.44,.025)+.24*strip(line-.55,.094)
             +.18*strip(r.x+.82,.069)+.21*strip(line+.19,.012);
   float band=.17*strip(r.x+.63,.15)+.041*smoothstep(-.4,.83,r.y);
   float highlight=(gloss+band)*(.32+.84*coating);
   vec3 light=vec3(.91,.95,1.);
   float tint=.82+.34*coating;
   // The most exposed edges wear down first, leaving the recesses dark.
   float mottled = smoothstep(.2,.75,texel.r);
   wear *= .73+.41*mottled;
   // Narrow, cool reflection along the polished shoulders of the cover.
   float sheen=strip(line-.71,.014)*.88+.34*strip(line-.75,.061);
   float graze=strip(r.x+.95,.063)*smoothstep(.09,.51,abs(n.x));
   vec3 col;
   if(type<2.5){
     float base=type<.5?.064:(type<1.5?.03:.211);
     float glossiness=type<.5?.64:(type<1.5?.276:.53);
     col=light*((base+.031*sun)*tint+(.79*highlight+.088*rim)*glossiness);
     col+=light*wear*(.28+.48*sun+.27*rim+.37*highlight);
     col+=light*(sheen*.54+graze*.098)*(.4+.96*coating);
     if(type>1.5)col+=light*(.024+.118*grain+.061*highlight);
     col+=vec3(.065,.048,.039)*max(0.,.42-coating);
   }else if(type<4.5){
     vec3 wood=texture2D(surface,grainUV*vec2(.89,.87)+.032).rgb;
     float veins=clamp(wood.b*.89+texel.r*.11,.03,1.);
     vec3 heart=mix(vec3(.083,.045,.023),vec3(.45,.321,.205),veins);
     col=heart*(.65+.52*sun)*(type<3.5?1.:.78)
        +light*(.26*highlight+.113*rim+.024*abrasions+.038*wear);
   }else if(type<5.5){
     col=vec3(.014,.017,.022)*tint+light*(.023*highlight+.028*rim);
   }else if(type<7.5){
     vec3 alloy=type<6.5?vec3(.76,.556,.30):vec3(.71,.361,.18);
     col=alloy*(.66+.41*sun)*tint+light*(.51*highlight+.18*rim);
   }else if(type<8.5){
     float brushed=texture2D(surface,vec2(st.x*6.7,st.y*149.)).r;
     float polish=strip(r.y-.21+.14*r.x,.103)+.62*strip(r.x+.95,.066);
     col=mix(vec3(.099,.096,.111),vec3(.177,.172,.198),.72*sun+.25*brushed)*tint;
     col+=light*(.31*highlight+.058*rim+.16*sheen+.179*polish+.24*wear+.039*abrasions+.12*abs(n.y*n.x)*2.);
   }else if(type<9.5){
     vec2 v=st*2190.;
     float stud=clamp(.59*length(fract(v)-.5)+.55*texture2D(surface,st*22.).r,0.,1.);
     col=vec3(.056,.054,.059)*tint+light*((.076+.063*sun)*stud+.083*highlight+.062*rim+.053*wear);
   }else if(type<10.5){
     col=vec3(.975,.981,1.)*(.81+.19*sun);
   }else if(type<11.5){
     col=vec3(.045,.042,.052)*tint+light*(.086*highlight+.025*rim);
   }else{
     col=light*(.21+.135*sun+.19*coating+.24*wear+.55*highlight+.14*rim);
   }
   col*=exposure*spec.z;
   col+=flame*vec3(1.,.58,.21)*(.032+.18*max(0.,n.y)+.26*rim)*spec.z;
   gl_FragColor=vec4(clamp(col,0.,1.),1.);
 }`
})
// Merge separately animated pieces, preserving hard bevels, pins and wood UVs.
function bakeRifle(group){
 const positions=[],normals=[],uv=[],finish=[],indices=[]
 for(const part of [...group.children]){
 if(!part.isMesh)continue
 part.updateMatrix()
 let geo=part.geometry.clone().applyMatrix4(part.matrix)
 let attr=geo.attributes,base=positions.length/3
 let [tone,polish,shade]=part.material.userData.trim
 for(let i=0;i<attr.position.count;i++){
 let x=attr.position.getX(i),y=attr.position.getY(i),z=attr.position.getZ(i)
 positions.push(x,y,z);uv.push(attr.uv.getX(i),attr.uv.getY(i))
 let a=attr.normal.getX(i),b=attr.normal.getY(i),d=attr.normal.getZ(i)
 normals.push(a,b,d)
 let bevel=Math.abs(a)+Math.abs(b)+Math.abs(d)>1.15
 let edge=part.geometry.type==='ExtrudeGeometry'&&bevel?.68:polish
 let contact=group.name==='receiver'&&y<-.012?.88:1
 finish.push(tone,edge,shade*contact)
 }
 if(geo.index)for(let i of geo.index.array)indices.push(i+base)
 else for(let i=0;i<attr.position.count;i++)indices.push(i+base)
 group.remove(part);geo.dispose()
 }
 const geo=new T.BufferGeometry()
 for(let [name,arr,size] of [['position',positions,3],['normal',normals,3],['uv',uv,2],['finish',finish,3]])
 geo.setAttribute(name,new T.Float32BufferAttribute(arr,size))
 geo.setIndex(indices);group.add(new T.Mesh(geo,rifleFinish))
}
function bevel(p,x,y,z,w,h,d,k){
 let shape=new T.Shape(),a=w/2,b=h/2,t=Math.min(a,b)*.38
 let points=[[-a+t,-b],[a-t,-b],[a,-b+t],[a,b-t],[a-t,b],[-a+t,b],[-a,b-t],[-a,-b+t]]
 points.forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath()
 return mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:.0015,bevelSize:.0015,bevelSegments:1}),x,y,z-d/2,1,1,1,k,p)
}
function tube(p,x,y,z,w,len,k){let part=cyl(x,y,z,w,len,w,k,p);part.rotation.x=Math.PI/2;return part}
// Profiles are authored in the same local space as the animated hands.
// Sweep smooth sections from muzzle to butt, with grain following the stock.
function contour(parent,finish,stations,power=1){
 const pos=[],uv=[],index=[],N=24
 const curve=x=>Math.sign(x)*Math.abs(x)**power
 for(let [i,[z,y,w,h]] of stations.entries()){
 for(let j=0;j<=N;j++){
 let t=j*2*Math.PI/N
 pos.push(w*curve(Math.cos(t)),y+h*curve(Math.sin(t)),z)
 uv.push((z-stations[0][0]) * 3.6,j/N)
 if(i&&j){
 let a=i*(N+1)+j-N-2,b=a+N+1
 index.push(a,a+1,b,b,a+1,b+1)
 }
 }
 }
 for(let i of [0,stations.length-1]){
 let start=pos.length/3
 for(let j=0;j<N;j++){
 let a=3*(i*(N+1)+j)
 pos.push(pos[a],pos[a+1],pos[a+2]);uv.push(pos[a]*6,pos[a+1]*6)
 if(j>1)index.push(start,start+j-(i?1:0),start+j-(i?0:1))
 }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index);geo.computeVertexNormals()
 // Match normals on the UV seam.
 let normals=geo.attributes.normal
 for(let i=0;i<stations.length*(N+1);i+=N+1){
 let n=new V().fromBufferAttribute(normals,i).add(new V().fromBufferAttribute(normals,i+N)).normalize()
 for(let k of [i,i+N])normals.setXYZ(k,n.x,n.y,n.z)
 }
 return mesh(geo,0,0,0,1,1,1,finish,parent)
}
function silhouette(parent,finish,width,outline,holes=[],x=0,r=.0016){
 function path(points,target){
 points.forEach(([z,y],i)=>i?target.lineTo(-z,y):target.moveTo(-z,y))
 target.closePath();return target
 }
 let profile=path(outline,new T.Shape())
 profile.holes=holes.map(h=>path(h,new T.Path()))
 let geo=new T.ExtrudeGeometry(profile,{depth:width,bevelSize:r,bevelThickness:r,bevelSegments:2})
 geo.rotateY(Math.PI/2);geo.translate(x-width/2,0,0)
 return mesh(geo,0,0,0,1,1,1,finish,parent)
}
function piping(parent,finish,r,...points){
 let path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 return mesh(new T.TubeGeometry(path,points.length*3,r,7,false),0,0,0,1,1,1,finish,parent)
}
// Dark leather with rolled stitching and a woven grey-green field jacket.
function gloveMaterial(fabric){
 return new T.ShaderMaterial({
 uniforms:{...rifleFinish.uniforms,fabric:{value:fabric?1:0}},
 vertexShader:`
 attribute vec3 color;
 varying vec3 eye,norm,tone;
 varying vec2 texcoord;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 norm=normalMatrix*normal;eye=-p.xyz;tone=color;
 texcoord=uv;gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D surface;
 uniform float fabric,flame,exposure;
 varying vec3 eye,norm,tone;
 varying vec2 texcoord;
 void main(){
 vec3 n=normalize(norm),v=normalize(eye);
 float sun=max(dot(n,normalize(vec3(-.6,.75,.29))),0.);
 float fres=pow(1.-max(0.,dot(n,v)),3.);
 vec2 q=texcoord;
 vec3 t=texture2D(surface,q*.523).rgb;
 vec3 col;
 if(fabric>.5){
   float camouflage=texture2D(surface,q*.57,3.).r;
   float ink=camouflage+.064*(t.r-.5);
   vec3 pattern=mix(vec3(.078,.102,.114),vec3(.212,.251,.273),smoothstep(.367,.389,ink));
   pattern=mix(pattern,vec3(.39,.442,.467),smoothstep(.495,.514,ink));
   pattern=mix(pattern,vec3(.148,.181,.209),smoothstep(.612,.63,ink));
   float weave=texture2D(surface,texcoord*vec2(1.71,2.)).r;
   col=pattern*(.64+.39*sun)*(.83+.32*weave)*clamp(tone.r,.42,1.22)+.049*fres;
 }else{
   float glare=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.4,.81,.55)))),19.);
   float leather=texture2D(surface,q*vec2(1.3,.83)).r;
   col=sqrt(max(tone,vec3(.0)))*(.39+.46*sun)*(.68+.39*leather);
   col+=vec3(.74,.81,.91)*(.103*fres+.184*glare)*(.36+leather);
   col+=.059*t.g;
 }
 gl_FragColor=vec4(col*exposure+flame*vec3(.089,.052,.013)*(sun+fres),1.);
 }`})
}
const gloveFinish=gloveMaterial(false),fieldCloth=gloveMaterial(true)
const handAxis=new V(0,0,1)
function gloveSurface(){
 let pos=[],uv=[],color=[],idx=[],seams=[]
 function sweep(rows,axis,tint,sides=14,fold=false){
 let points=rows.map(([x,y,z])=>new V(x,y,z)),base=pos.length/3,span=0
 let pigment=new T.Color(tint)
 for(let i=0;i<points.length;i++){
 seams.push([pos.length/3,pos.length/3+sides])
 let pt=points[i],tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize()
 let side=new V().crossVectors(axis,tangent).normalize(),up=new V().crossVectors(tangent,side)
 if(i)span+=pt.distanceTo(points[i-1])
 let [,,,w,h=w,value=1]=rows[i]
 for(let j=0;j<=sides;j++){
 let a=j*2*Math.PI/sides,cs=Math.cos(a),sn=Math.sin(a)
 let ripple=fold?.047*Math.sin(5*a+span*13)+.026*Math.cos(8*a-22*span)+.024*Math.sin(2*a+span*61):0
 let p=pt.clone().addScaledVector(side,cs*w*(1+ripple)).addScaledVector(up,sn*h*(1+ripple))
 if(fold)p.z+=.021*Math.sin(a*2+span*11)+.009*Math.cos(a*3-span*14)
 pos.push(...p.toArray());uv.push(j/sides,span*(fold?1.6:6))
 let l=value*(1+ripple*3)*(fold?1:1-.16*Math.cos(2*a))
 color.push(pigment.r*l,pigment.g*l,pigment.b*l)
 if(i&&j){
 let a=base+i*(sides+1)+j-sides-2,b=a+sides+1
 idx.push(a,a+1,b,b,a+1,b+1)
 }
 }
 }
 }
 function finish(material=gloveFinish){
 let geo=new T.BufferGeometry()
 for(let [name,arr,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))
 geo.setIndex(idx);geo.computeVertexNormals()
 let normals=geo.attributes.normal
 for(let [start,end] of seams){
 let n=new V().fromBufferAttribute(normals,start).add(new V().fromBufferAttribute(normals,end)).normalize()
 for(let j of [start,end])normals.setXYZ(j,n.x,n.y,n.z)
 }
 return new T.Mesh(geo,material)
 }
 return {sweep,finish}
}
const crossHand=new V(0,1,0),hide=0x212329,glovePatch=0x101116,canvasPad=0x383b41
function finger(points,width,axis){
 let skin=gloveSurface(),path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
 let rows=[]
 for(let [t,r,shade] of [[0,.82,.58],[.14,1,1],[.31,.95,1],[.36,1.03,1.13],[.41,.93,.64],[.45,1,.96],[.61,.92,1],[.68,.98,1.08],[.72,.86,.57],[.77,.91,.98],[.88,.84,1],[.95,.69,.9],[.985,.42,.78],[1,0,.6]]){
 rows.push([...path.getPointAt(t).toArray(),width*r,width*r*.93,shade])
 }
 skin.sweep(rows,axis,hide)
 return skin.finish()
}
function supportPattern(){
 let hand=new T.Group(),skin=gloveSurface()
 // Padded gusset where the thumb meets the back of the hand.
 skin.sweep([[-.046,-.017,.081,0],[-.053,-.009,.065,.027,.025],[-.055,-.002,.047,.028,.027],[-.05,.012,.022,.025,.023],[-.049,.023,.005,.018,.016],[-.046,.022,-.012,0]],crossHand,hide,20)
 skin.sweep([[-.067,-.004,.076,0],[-.072,.001,.061,.009,.017],[-.076,.01,.043,.008,.02],[-.075,.022,.027,.007,.015],[-.071,.03,.016,0]],crossHand,canvasPad)
 skin.sweep([[0,-.016,-.075,0,0],[0,-.016,-.062,.031,.02],[-.004,-.016,-.039,.05,.027],[-.01,-.017,-.003,.056,.031],[-.02,-.018,.035,.055,.036],[-.039,-.02,.064,.047,.037],[-.058,-.027,.085,.04,.035],[-.072,-.035,.098,0,0]],crossHand,hide,22)
 skin.sweep([[-.062,-.012,.071,.017,.014],[-.066,.002,.048,.023,.022],[-.061,.031,.026,.021,.021],[-.056,.048,.012,.022,.021],[-.052,.054,.002,.019,.019,.62],[-.047,.062,-.014,.02,.019],[-.039,.066,-.037,.017,.017],[-.034,.066,-.046,.013,.013],[-.029,.065,-.053,0,0]],new V(1,0,0),hide,16)
 // Reinforcement over the thumb web, with rolled edges.
 skin.sweep([[-.081,.002,.047,0],[-.082,.012,.035,.01,.005],[-.079,.029,.019,.011,.005],[-.073,.045,.005,.01,.005],[-.07,.05,-.001,0]],new V(1,0,0),glovePatch)
 for(let i=0;i<3;i++){
 let y=.022+i*.008,x=-.085+i*.002,z=.031-i*.009
 skin.sweep([[x+.003,y-.003,z-.008,0],[x,y,z,.0015,.0016],[x+.002,y+.004,z+.009,0]],new V(1,0,0),canvasPad,8)
 }
 for(let i=0;i<4;i++){
 let z=.045-i*.031,root=joint(hand,.013,-.02,z)
 let reach=[.063,.079,.087,.076][i]
 root.add(finger([[0,0,0],[.029,.006,0],[.046,.028,0],[.047,reach-.011,-.002],[.032,reach,.001]],[.014,.016,.017,.015][i],handAxis))
 skin.sweep([[-.061,-.026,z,0],[-.046,-.041,z,.005,.012],[-.023,-.046,z,.006,.014],[.004,-.045,z,.006,.012],[.027,-.037,z,0]],handAxis,canvasPad)
 }
 hand.add(skin.finish())
 return hand
}
const supportTemplate=supportPattern()
function supportHand(group,size){
 let hand=supportTemplate.clone()
 hand.scale.setScalar(size);group.add(hand)
 return hand.children.slice(0,4)
}
function shootingPattern(){
 let hand=new T.Group(),skin=gloveSurface()
 skin.sweep([[.035,.006,-.055,0],[.039,0,-.035,.021,.041],[.044,-.004,.002,.027,.061],[.04,-.006,.039,.032,.06],[.031,-.009,.063,.04,.046],[.037,-.017,.079,.037,.035],[.043,-.023,.095,0]],crossHand,hide,20)
 skin.sweep([[.025,.024,.064,.023],[-.009,.032,.059,.022],[-.04,.032,.042,.02],[-.052,.034,.028,.021],[-.053,.033,.021,.018,.018,.56],[-.055,.028,.003,.017],[-.053,.025,-.012,0]],crossHand,hide)
 for(let i=0;i<4;i++){
 let y=.042-.03*i,z=i===0?-.093:-.076+i*.005
 let root=joint(hand,.039,y,0)
 root.add(finger([[0,0,0],[.003,0,z*.53],[-.014,.002,z],[-.062,.003,z-.005],[-.084,.003,z+.013],[-.087,.004,z+.045]],i===3?.013:.016,crossHand))
 skin.sweep([[.058,y,-.028,0],[.065,y,-.015,.007,.013],[.071,y,.007,.008,.014],[.068,y,.03,.006,.012],[.058,y,.05,0]],crossHand,glovePatch)
 }
 hand.add(skin.finish())
 return hand
}
const triggerTemplate=shootingPattern()
function triggerHand(parent,x,y,z,size=1){
 let h=triggerTemplate.clone();h.position.set(x,y,z);h.scale.setScalar(size);parent.add(h);return h
}
// Glove strap and jacket are separate so arm reach never stretches the strap.
function makeForearm(){
 let arm=new T.Group(),strap=gloveSurface(),fabric=gloveSurface()
 let band=(rows,k)=>strap.sweep(rows.map(([z,r,l])=>[0,0,z,r,r*.88,l]),crossHand,k,28)
 band([[-.044,0],[-.033,.039],[-.014,.046],[.042,.047],[.056,0]],hide)
 band([[-.01,.046],[-.007,.05],[.02,.051],[.025,.048]],glovePatch)
 for(let i=0;i<5;i++)band([[.023+i*.004,.047],[.025+i*.004,.049],[.027+i*.004,.047]],hide)
 for(let z of [-.005,.018])band([[z-.001,.05],[z,.052],[z+.001,.05]],canvasPad)
 let rows=[]
 for(let [t,w,v] of [[0,.046,.5],[.012,.057,.87],[.024,.059,1.1],[.068,.06,.89],[.079,.059,.52],[.088,.064,.68],[.111,.071,1.08],[.14,.066,.53],[.16,.069,.9],[.195,.076,1.2],[.24,.07,.63],[.273,.074,.91],[.32,.079,1.07],[.38,.076,.84],[.46,.078,1],[.57,.08,.85],[.68,.086,1],[.81,.083,.73],[1,.087,1]]){
 rows.push([0,0,t,w,w*.96,v])
 }
 fabric.sweep(rows,crossHand,0xffffff,32,true)
 arm.add(strap.finish(),fabric.finish(fieldCloth))
 return arm
}
const armTemplate=makeForearm()
function forearm(parent){
 let group=armTemplate.clone();parent.add(group);return group
}
function fitArm(arm,hand,elbow,right=false){
 let wrist=right?new V(.04,-.021,.077):new V(-.057,-.025,.077)
 wrist.multiply(hand.scale).applyQuaternion(hand.quaternion).add(hand.position)
 let reach=elbow.clone().sub(wrist)
 arm.position.copy(wrist)
 arm.quaternion.setFromUnitVectors(handAxis,reach.clone().normalize())
 let fabric=arm.children[1]
 fabric.position.z=.045;fabric.scale.set(.91,.91,Math.max(.09,reach.length()-.045))
}
const flashTex=tex((q,n)=>{let a=q.createRadialGradient(128,128,0,128,128,128)
 for(let [u,k] of [[0,'#ffffff'],[.14,'#fffcc5'],[.38,'#ff991689'],[1,'#ff551000']])a.addColorStop(u,k)
 q.fillStyle=a;q.fillRect(0,0,n,n)})
const flash=new T.Sprite(new T.SpriteMaterial({map:flashTex,depthWrite:false,blending:T.AdditiveBlending}))
g.add(flash);flash.position.set(0,.01,-.696);flash.scale.set(.42,.36,1)
function assembleAK(){
 const body=joint(g,0,0,0),mag=joint(g,0,0,0),carrier=joint(g,0,0,0),feed=joint(g,0,0,0)
 body.name='receiver';mag.name='magazine';carrier.name='bolt';feed.name='rounds'
 function swatch(tone,edge=0,shade=1){
 let m=new T.MeshBasicMaterial();m.userData.trim=[tone,edge,shade];return m
 }
 const blue=swatch(0,.032),black=swatch(1),rub=swatch(0,.092),polished=swatch(2,.14),
 lip=swatch(2,.33),walnut=swatch(3),darkWood=swatch(4),cavity=swatch(5),gold=swatch(6),copper=swatch(7)
 const plate=(shape,width,mat=blue,x=0,r=.0012,p=body)=>silhouette(p,mat,width,shape,[],x,r)
 function rivet(x,y,z,size){
 let j=Math.sign(x)
 cyl(x,y,z,size,.004,size,rub,body).rotation.z=Math.PI/2
 cyl(x+j*.002,y,z,size*.74,.002,size*.74,black,body).rotation.z=Math.PI/2
 ball(body,blue,x+j*.003,y,z,.003,size*.59,size*.59)
 }
 // Stamped lower receiver. Open channel between the front trunnion and rear cover.
 plate([[-.214,-.006],[-.178,-.003],[-.168,.002],[.19,.002],[.195,-.052],[.135,-.073],[.025,-.071],[-.012,-.064],[-.21,-.066]],.081)
 plate([[-.209,-.006],[-.204,.031],[-.117,.037],[-.11,.025],[-.11,.001],[-.159,-.002]],.081,black)
 plate([[-.109,.002],[-.109,.046],[.112,.043],[.118,.001]],.052,cavity,.012)
 // The dust cover ends above a real recess. The moving silver carrier fills it.
 contour(body,blue,[[.066,.013,.041,.041],[.069,.013,.044,.044],[.111,.013,.044,.044],[.164,.013,.044,.043],[.191,.007,.041,.04],[.198,.005,.037,.034]],.88)
 plate([[.056,.004],[.067,.034],[.072,.042],[.136,.043],[.177,.029],[.183,.001]],.007,blue,-.038)
 plate([[-.115,.029],[-.113,.044],[-.099,.055],[.094,.055],[.099,.037],[.066,.032],[-.082,.034]],.055,black,.01)
 plate([[-.117,.042],[-.115,.05],[-.108,.054],[.104,.054],[.105,.042]],.012,blue,-.024)
 piping(body,lip,.0014,[-.031,.05,-.103],[-.031,.05,-.028],[-.031,.05,.07])
 piping(body,rub,.0015,[-.041,.002,-.182],[-.042,.002,-.099],[-.042,.002,.029],[-.041,.003,.16])
 // Raised cover tabs and fine oil seams.
 for(let [z,len] of [[-.061,.022],[-.031,.013],[0,.013],[.035,.025],[.123,.018]]){
 plate([[z-len/2-.003,.054],[z-len/2,.0615],[z-len/2+.002,.064],[z+len/2-.004,.064],[z+len/2,.061],[z+len/2+.002,.054]],.022,black,0,.00085)
 piping(body,lip,.0007,[-.011,.064,z+len/2-.003],[0,.064,z+len/2-.003],[.011,.064,z+len/2-.003])
 }
 for(let j of [-1,1]){
 // Pressed channel with a dark trough and several rolled edges.
 plate([[-.184,-.013],[-.178,-.009],[-.091,-.009],[-.085,-.013],[-.085,-.04],[-.09,-.044],[-.18,-.044],[-.184,-.041]],.003,black,j*.041,.0017)
 plate([[-.18,-.013],[-.091,-.013],[-.091,-.04],[-.179,-.04]],.001,blue,j*.044,.00045)
 piping(body,rub,.0013,[.043*j,-.044,-.18],[.044*j,-.044,-.153],[.044*j,-.044,-.09])
 for(let [y,z,d] of [[-.051,-.198,.009],[-.054,-.065,.008],[-.016,-.021,.012],[-.041,-.012,.014],[-.02,.149,.01],[-.046,.158,.011],[-.024,.172,.012]])rivet(j*.042,y,z,d)
 piping(body,black,.003,[.041*j,.004,.052],[.043*j,.004,.126],[.042*j,.004,.178])
 }
 // Small stamped index notches. Keep these as relief at oblique viewing angles.
 for(let i=0;i<3;i++){
 let y=-.018-i*.013
 for(let z of [-.049,-.045])box(-.0415,y,z,.001,.006,.0008,rub,body)
 box(-.0415,y+.002,-.047,.001,.001,.005,polished,body)
 }
 plate([[-.107,.005],[-.106,.024],[-.097,.038],[-.025,.039],[.073,.031],[.08,.005]],.022,polished,-.026,.0018,carrier)
 piping(carrier,lip,.00086,[-.038,.027,-.104],[-.039,.031,-.017],[-.038,.031,.063])
 plate([[-.084,.009],[-.082,.018],[-.071,.018],[-.069,.01]],.053,black,-.058,.0008,carrier)
 plate([[-.086,.008],[-.086,.018],[-.082,.021],[-.074,.021],[-.064,.019],[-.062,.016],[-.062,.011],[-.067,.008],[-.079,.006]],.012,black,-.09,.0011,carrier)
 for(let z of [-.082,-.078,-.074,-.07,-.066])box(-.097,.014,z,.001,.008,.001,black,carrier)
 for(let z of [-.057,.007])box(-.021,.019,z,.02,.03,.006,blue,body)
 // Rear sight housing, stepped ramp, elevation slider, open notch.
 plate([[-.247,.003],[-.237,.047],[-.218,.068],[-.199,.072],[-.157,.058],[-.111,.061],[-.091,.055],[-.091,.04],[-.11,.025],[-.12,.013],[-.208,.004]],.075,blue,0,.0021)
 for(let side of [-1,1]){
 // The sloped ears frame the post, with an open central sight line.
 rivet(.039*side,.048,-.216,.022)
 for(let z of [-.197,-.173])plate([[z-.004,.021],[z-.004,.039],[z+.002,.041],[z+.004,.021]],.004,rub,.041*side,.0009)
 plate([[-.224,.064],[-.2,.071],[-.105,.068],[-.101,.074],[-.126,.081],[-.219,.078]],.005,black,.027*side)
 for(let i=0;i<6;i++)box(.014*side,.079,-.13-i*.014,.008,.001,.0012,i%2?rub:polished,body)
 plate([[-.13,.072],[-.127,.088],[-.119,.093],[-.112,.094],[-.105,.093],[-.103,.089],[-.103,.075]],.022,black,.018*side,.00055)
 }
 bevel(body,0,.072,-.164,.041,.01,.128,black)
 bevel(body,0,.079,-.185,.047,.008,.012,black)
 box(0,.078,-.115,.055,.009,.023,black,body)
 box(0,.081,-.139,.007,.001,.042,cavity,body)
 // Two pieces of walnut with a narrow reveal around the gas tube.
 contour(body,darkWood,[[-.462,-.026,.032,.036],[-.45,-.027,.038,.041],[-.433,-.026,.039,.042],[-.41,-.03,.043,.04],[-.389,-.032,.046,.039],[-.352,-.032,.047,.039],[-.322,-.032,.046,.039],[-.29,-.028,.043,.041],[-.264,-.026,.042,.043],[-.246,-.025,.045,.046],[-.226,-.025,.046,.046],[-.212,-.025,.04,.041]],.67)
 contour(body,walnut,[[-.443,.032,.027,.029],[-.433,.032,.033,.031],[-.412,.031,.035,.034],[-.383,.035,.034,.031],[-.368,.037,.034,.029],[-.345,.036,.034,.03],[-.326,.035,.035,.031],[-.288,.03,.035,.035],[-.246,.031,.034,.034],[-.239,.031,.032,.033]],.91)
 for(let side of [-1,1]){
 for(let z of [-.372,-.297]){
 plate([[z-.019,.009],[z-.014,.016],[z+.014,.016],[z+.019,.011],[z+.014,.006],[z-.014,.005]],.003,cavity,.037*side,.00052)
 }
 piping(body,black,.0016,[side*.034,.01,-.435],[side*.036,.012,-.402],[side*.036,.013,-.276],[side*.035,.012,-.243])
 }
 for(let z of [-.219,-.451]){
 contour(body,blue,[[z-.007,-.025,.041,.043],[z-.005,-.025,.044,.046],[z+.004,-.025,.044,.046],[z+.006,-.025,.041,.044]],.62)
 }
 // Profiled barrel, cleaning rod and sight ears.
 tube(body,0,-.007,-.596,.032,.34,black)
 tube(body,0,-.039,-.583,.008,.275,blue)
 for(let [z,w,l] of [[-.495,.044,.06],[-.552,.045,.048],[-.584,.036,.009],[-.696,.047,.038],[-.728,.035,.017],[-.76,.039,.053]])tube(body,0,-.007,z,w,l,blue)
 for(let i=0;i<5;i++)tube(body,0,-.007,-.741-.004*i,.04,.0017,rub)
 tube(body,0,.029,-.492,.038,.13,black)
 tube(body,0,.029,-.452,.052,.024,blue)
 tube(body,0,.027,-.537,.048,.037,rub)
 plate([[-.583,-.019],[-.556,.048],[-.529,.048],[-.53,.004],[-.54,-.017]],.026,black)
 plate([[-.721,-.031],[-.714,.081],[-.7,.082],[-.681,-.021]],.016,black)
 for(let j of [-1,1]){
 plate([[-.716,.068],[-.717,.098],[-.704,.105],[-.693,.092],[-.696,.071]],.005,blue,j*.017,.001)
 rivet(j*.022,.072,-.706,.015)
 }
 cyl(0,.085,-.704,.004,.017,.005,blue,body)
 // Furniture and trigger guard.
 contour(body,darkWood,[[.172,-.032,.031,.051],[.206,-.032,.042,.064],[.238,-.032,.036,.061],[.293,-.026,.032,.052],[.364,-.04,.039,.078],[.513,-.068,.05,.111],[.521,-.068,.047,.108]],.68)
 plate([[.024,-.065],[.097,-.065],[.132,-.189],[.123,-.202],[.058,-.197],[.051,-.176]],.059,black,0,.006)
 for(let j of [-1,1]){
 for(let i=0;i<9;i++){
 let y=-.096-.009*i,z=.049+.0023*i
 piping(body,blue,.0011,[j*.035,y,z],[j*.036,y-.004,z+.029],[j*.035,y-.006,z+.047])
 }
 }
 piping(body,blue,.005,[0,-.066,.045],[0,-.112,.029],[0,-.118,-.045],[0,-.096,-.063],[0,-.064,-.063])
 piping(body,black,.006,[0,-.067,.012],[0,-.086,-.003],[0,-.103,.005])
 // Curved magazine. Five recessed stampings follow the arc on each side.
 let outline=[]
 function arc(t,f){
 let a=t*.85+.014
 return [-.326*(1-Math.cos(a))+f*Math.cos(a),-.326*Math.sin(a)-f*Math.sin(a)]
 }
 for(let i=0;i<=24;i++)outline.push(arc(i/24,.054))
 for(let i=24;i>=0;i--)outline.push(arc(i/24,-.054))
 plate(outline,.061,blue,0,.003,mag)
 // Soldiers share the same arc, with silhouettes only at their viewing distance.
 const distant=new T.Group()
 const magazineLOD=plate(outline.filter((_,i)=>i%3===0||i===25||i===49),.062,blue,0,0,distant).geometry

 function rib(pts,m,radius){
 let path=new T.CatmullRomCurve3(pts.map(pt=>new V(...pt)))
 mesh(new T.TubeGeometry(path,12,radius,6,false),0,0,0,1,1,1,m,mag)
 }
 for(let j of [-1,1]){
 for(let k=-2;k<=2;k++){
 let line=[],edge=[]
 for(let i=0;i<=11;i++){
 let [z,y]=arc(.124+.827*i/11,k*.0205)
 line.push([j*.034,y,z]);edge.push([j*.0374,y-.0004,z-.001])
 }
 rib(line,black,.0046)
 rib(edge,rub,.0018)
 }
 }
 for(let t of [.023,.083,.982]){
 let [z,y]=arc(t,0)
 bevel(mag,0,y,z,.069,t>.9?.013:.008,.115,rub).rotation.x=.85*t
 }
 for(let j of [-1,1]){
 let x=-.025+j*.009
 tube(feed,x,.015,-.063,.018,.061,gold)
 tube(feed,x,.015,-.037,.0185,.0018,black)
 tube(feed,x,.015,-.034,.0188,.004,polished)
 cyl(x,.015,-.102,.015,.022,.001,copper,feed).rotation.x=Math.PI/2
 }
 for(let part of [body,mag,carrier,feed])bakeRifle(part)
 const spent=mag.clone();g.add(spent);spent.visible=false
 const palm=joint(g,0,0,0),fingers=supportHand(palm,1),arm=forearm(g)
 const firing=triggerHand(g,.004,-.134,.093),right=forearm(g)
 return {body,mag,magazineLOD,carrier,feed,spent,palm,fingers,arm,firing,right}
}
const ak=assembleAK()
// Times in seconds from the start of the uninterrupted stereo recording.
const AK={capacity:60,period:.088,duration:2.96,out:.59,seat:1.77,pull:2.34,release:2.66}
const ease=T.MathUtils.smoothstep
// Shorter wrist angle and a higher thumb for the pistol grip.
function pistolGlove(rig){
 const hand=joint(rig,.001,-.058,.023)
 hand.scale.setScalar(.635)
 const pad=gloveSurface(),index=joint(hand,.038,.037,-.006)
 index.add(finger([[0,0,0],[.009,.001,-.033],[.003,.004,-.061],[-.021,.002,-.079],[-.047,.001,-.082],[-.063,.003,-.073],[-.066,.005,-.057]],.0146,crossHand))
 pad.sweep([[.039,0,-.047,0],[.04,.001,-.035,.018,.039],[.042,-.008,-.006,.025,.057],[.041,-.009,.018,.029,.063],[.027,-.012,.051,.042,.059],[.023,-.019,.072,.045,.048],[.033,-.022,.099,.029,.031],[.041,-.024,.116,0]],crossHand,hide,24)
 // Thumb base, two phalanges, moulded leather knuckle and raised seam.
 pad.sweep([[.024,.014,.056,.029,.038],[.001,.012,.05,.03,.036],[-.023,.008,.04,.023,.029],[-.038,.007,.028,.019,.024],[-.041,.012,.018,.019,.021,.67],[-.044,.022,.009,.018,.022],[-.041,.031,-.003,.018,.02],[-.039,.042,-.014,.016,.016],[-.036,.048,-.023,.012,.012],[-.033,.051,-.032,0]],new V(1,-1,-1),hide,20)
 pad.sweep([[-.041,.003,.035,0],[-.052,.011,.022,.008,.009],[-.057,.021,.012,.007,.01],[-.055,.031,-.002,.005,.009],[-.048,.041,-.016,0]],new V(1,0,0),glovePatch,12)
 for(let i=0;i<3;i++){
 let y=.003-.029*i,z=-.059+.008*i
 hand.add(finger([[.044,y+.008,.016],[.045,y+.004,-.015],[.034,y+.003,z+.009],[.021,y+.001,z-.004],[-.005,y-.002,z-.005],[-.026,y-.007,z+.002],[-.036,y-.008,z+.018],[-.034,y-.01,z+.033]],.0165-.001*i,crossHand))
 pad.sweep([[.054,y,-.024,0],[.066,y,-.009,.005,.012],[.071,y,.014,.007,.013],[.064,y,.033,.006,.011],[.059,y,.045,0]],crossHand,glovePatch)
 }
 hand.add(pad.finish());return hand
}
// The backup pistol has its own close lens rig. Lengths are in metres.
// The slide, short-recoil barrel, trigger, feed and two magazines are separate.
const P19={capacity:12,period:.304,duration:1.88,out:.533,seat:1.191,pull:1.536,release:1.606}
function pistolModel(){
 const rig=joint(weaponScene,0,0,0),frame=joint(rig,0,0,0),slide=joint(rig,0,0,0)
 const pipe=joint(rig,0,0,0),mag=joint(rig,0,0,0),brass=joint(rig,0,0,0)
 const trigger=joint(rig,0,-.019,-.029)
 rig.visible=false;rig.name='P19';slide.name='P19 slide';mag.name='P19 magazine'
 function coat(id,wear=0,gain=1){
 let m=new T.MeshBasicMaterial();m.userData.trim=[id,wear,gain];return m
 }
 const gunmetal=coat(8,.024),machined=coat(8,.22),grip=coat(9,0,.87),frameMat=coat(9,.03,1.18)
 const white=coat(10,0,1.05),letters=coat(10,.1,.71),notch=coat(11),chamber=coat(12,.15)
 const cavity=coat(5),black=coat(1,0,.68),gold=coat(6),lead=coat(7)
 function profile(p,m,w,shape,r=.00046,x=0){return silhouette(p,m,w,shape,[],x,r)}
 function rail(p,m,x,y,z,w,h,d,ch=.001){
 let a=w*.5,b=h*.5,t=Math.min(ch,a*.71,b*.61)
 let outline=[[-a+t,-b],[a-t,-b],[a,-b+t],[a,b-t],[a-t,b],[-a+t,b],[-a,b-t],[-a,-b+t]]
 let shape=new T.Shape(outline.map(v=>new T.Vector2(...v)))
 let r=Math.min(.00047,t*.7)
 let geo=new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:r,bevelSize:r,bevelSegments:1})
 return mesh(geo,x,y,z-d*.5,1,1,1,m,p)
 }
 function pin(p,x,y,z,w,d,m){cyl(x,y,z,w,d,w,m,p).rotation.z=Math.PI/2}
 // Metal slide with two radiused rails and a through opening for the chamber.
 rail(slide,gunmetal,0,.002,-.096,.025,.025,.093,.0023)
 rail(slide,gunmetal,0,.002,.0155,.025,.025,.055,.0023)
 rail(slide,gunmetal,-.01124,.002,-.0305,.00248,.0247,.038,.0008)
 rail(slide,gunmetal,.01124,-.0066,-.0305,.00248,.0077,.038,.0008)
 rail(slide,gunmetal,-.0084,.013,-.0305,.005,.00284,.038,.0007)
 rail(slide,black,0,-.0096,-.0305,.02,.002,.039,.0006)
 rail(slide,gunmetal,0,.002,-.14375,.024,.024,.002,.0027)
 for(let j of [-1,1]){
 // Rounded crown, wear band, interrupted serrations with a polished leading lip.
 piping(slide,machined,.00054,[.01055*j,.01413,-.142],[.01055*j,.01468,-.097],[.01055*j,.01468,-.051])
 piping(slide,machined,.00052,[.01055*j,.01468,-.011],[.01055*j,.01468,.023],[.01055*j,.01417,.043])
 for(let i=0;i<10;i++){
 let z=.0092+i*.00316
 box(.013*j,.0019,z,.00031,.02065,.00144,notch,slide).rotation.x=-.065
 box(.01317*j,.0022,z+.00086,.00031,.02052,.0005,machined,slide).rotation.x=-.065
 box(.01214*j,.01296,z-.00069,.0004,.00254,.00141,black,slide).rotation.z=j*.78
 }
 for(let y of [-.0093,-.00786]){
 box(.01296*j,y,-.093,.00025,.00036,.096,black,slide)
 }
 }
 // The back plate is recessed between the two lips.
 rail(slide,black,0,.0014,.04325,.022,.021,.0008,.0019)
 rail(slide,grip,0,.0016,.04388,.0189,.0176,.0011,.00175)
 for(let i=0;i<10;i++)box(0,-.0046+.00138*i,.0448,.0179,.00052,.00043,notch,slide)
 for(let j of [-1,1])rail(slide,gunmetal,j*.01055,-.007,.0436,.0026,.006,.00083,.00039)
 // Rear U and front bead. Their centres coincide under the ADS transform.
 rail(slide,black,0,.01595,.0294,.0213,.00223,.0071,.0005)
 for(let j of [-1,1]){
 rail(slide,black,j*.00646,.01845,.02955,.00747,.00421,.00634,.00046)
 box(j*.00351,.01856,.03325,.00091,.00419,.00041,white,slide)
 }
 box(0,.01671,.03334,.0079,.00093,.0004,white,slide)
 rail(slide,black,0,.01779,-.1292,.00345,.00643,.0079,.00069)
 tube(slide,0,.01903,-.1249,.00235,.00048,white)
 // Tilting barrel and a visible guide rod as the slide runs back.
 tube(pipe,0,.0039,-.092,.0142,.1116,machined)
 tube(pipe,0,.0039,-.148,.01097,.0017,notch)
 tube(pipe,0,.0039,-.149,.00923,.00185,cavity)
 rail(pipe,chamber,.00145,.00453,-.032,.0195,.01865,.036,.0018)
 rail(pipe,black,.00145,.01401,-.0149,.0179,.00062,.00233,.00029)
 for(let i=0;i<5;i++)box(.006,.01421,-.0397+.00225*i,.0052,.00017,.00071,gunmetal,pipe)
 tube(frame,0,-.008,-.091,.0065,.102,black)
 tube(frame,0,-.008,-.1411,.0072,.0026,machined)
 // Raised extractor and takedown levers on the polymer frame.
 rail(slide,machined,.01324,.0025,-.005,.00135,.00538,.0176,.0003)
 profile(frame,frameMat,.0269,[[-.134,-.0113],[.039,-.0113],[.045,-.014],[.046,-.018],[.037,-.022],[.002,-.031],[-.011,-.026],[-.035,-.021],[-.053,-.0206],[-.066,-.017],[-.13,-.0173],[-.134,-.0153]])
 for(let j of [-1,1]){
 let x=.01412*j
 box(x,-.0147,-.094,.0006,.00243,.052,notch,frame)
 rail(frame,black,x,-.0165,-.044,.0016,.00477,.0075,.00047)
 for(let b=0;b<4;b++)box(.01512*j,-.01788+b*.00091,-.044,.00046,.00035,.0072,gunmetal,frame)
 pin(frame,x,-.0172,-.019,.00475,.0012,machined)
 pin(frame,x,-.0172,-.019,.00332,.00142,notch)
 pin(frame,x,-.0142,.022,.0039,.0011,black)
 }
 profile(frame,black,.0015,[[-.014,-.018],[-.014,-.0166],[.003,-.012],[.010,-.011],[.014,-.014],[.011,-.017],[.004,-.016]],.0004,-.01415)
 for(let i=0;i<4;i++)box(-.01528,-.01568+.00087*i,.0078,.00044,.0004,.009,machined,frame)
 // Rounded open trigger guard and independent articulated safety blade.
 silhouette(frame,frameMat,.0116,[[-.064,-.0198],[-.061,-.0268],[-.062,-.0387],[-.059,-.0459],[-.052,-.0472],[-.018,-.0465],[-.006,-.0506],[-.003,-.0223]],[[[-.057,-.024],[-.014,-.0258],[-.015,-.042],[-.048,-.0436],[-.055,-.0418],[-.0572,-.038]]],0,.00087)
 profile(trigger,black,.0079,[[-.006,0],[.003,0],[.007,-.013],[.004,-.019],[-.004,-.023],[-.006,-.022],[.0005,-.0165],[.001,-.0096]],.00062)
 profile(trigger,machined,.0016,[[-.004,-.004],[-.002,-.009],[-.003,-.018],[-.006,-.018]],.00029)
 // Beavertail, stippled grip panels, palm swell and moulded finger grooves.
 profile(frame,frameMat,.0283,[[-.013,-.021],[-.010,-.045],[-.005,-.05],[-.006,-.058],[.009,-.112],[.012,-.115],[.052,-.115],[.053,-.112],[.046,-.095],[.043,-.076],[.034,-.048],[.031,-.034],[.034,-.027],[.044,-.019]],.0019)
 for(let j of [-1,1]){
 profile(frame,grip,.0014,[[-.005,-.05],[.015,-.046],[.027,-.05],[.043,-.104],[.04,-.109],[.013,-.109]],.00064,.01572*j)
 pin(frame,.01588*j,-.038,-.0037,.0071,.0019,black)
 for(let i=0;i<26;i++){
 let y=-.05-i*.00233,z=.033+i*.00069
 box(j*.0133,y,z,.0062,.001,.0083,black,frame)
 }
 }
 for(let i=0;i<3;i++)ball(frame,grip,0,-.057-i*.018,-.0054+i*.0045,.028,.008,.0095)
 // Recessed, stencil-cut slide markings with an original ECHO maker's stamp.
 const lettering={E:[7,4,6,4,7],C:[7,4,4,4,7],H:[5,5,7,5,5],O:[7,5,5,5,7],
 '1':[2,6,2,2,7],'9':[7,5,7,1,7],X:[5,5,2,5,5],P:[7,5,7,4,4]}
 function engrave(txt,z,step=.00085){
 for(let letter of txt){
 let a=lettering[letter]
 if(a)for(let row=0;row<5;row++)
 for(let b=0;b<3;b++)if(a[row]&(4>>b))box(-.013055,.0058-row*step,z+b*step,.00026,step*.86,step*.86,letters,slide)
 z+=step*4.09
 }
 }
 engrave('ECHO',-.114);engrave('19',-.094,.00107);engrave('9X19',-.076)
 for(let i of [-1,1])box(-.01301,.00411+i*.00316,-.10725,.00024,.00058,.0169,letters,slide)
 // Double-stack magazine. The fresh round clears the feed lips on insertion.
 rail(mag,black,0,-.059,0,.0206,.108,.0327,.0026)
 rail(mag,frameMat,0,-.115,0,.0296,.0059,.039,.0014)
 rail(mag,grip,0,-.1182,0,.0273,.0011,.0364,.00041)
 for(let j of [-1,1]){
 rail(mag,machined,j*.0083,-.006,.004,.0036,.006,.023,.00073)
 for(let z of [-.009,.009])box(j*.01095,-.053,z,.00064,.086,.0025,gunmetal,mag)
 }
 for(let i=0;i<9;i++)tube(mag,0,-.019-.009*i,.01692,.0039,.00036,cavity)
 tube(brass,0,-.006,.0018,.00948,.0238,gold)
 tube(brass,0,-.006,.0141,.00992,.00131,gold)
 ball(brass,lead,0,-.006,-.01,.0095,.0095,.0148)
 for(let piece of [frame,slide,pipe,trigger,mag,brass])bakeRifle(piece)
 const spent=mag.clone();rig.add(spent);spent.visible=false
 mag.add(brass)
 const hand=pistolGlove(rig),wrist=forearm(rig)
 const palm=joint(rig,0,0,0),digits=supportHand(palm,.60),sleeve=forearm(rig)
 hand.rotation.x=0;palm.scale.setScalar(.60);palm.children[0].scale.setScalar(1)
 for(let arm of [wrist,sleeve])arm.children[0].scale.set(.69,.69,.76)
 return {rig,frame,slide,pipe,trigger,mag,brass,spent,hand,wrist,palm,digits,sleeve}
}
const pistol=pistolModel()
let sidearm=true,swapAt=-1,swapTo=true,stored=0,emptyLoad=false,pistolTake=0
const equipped=()=>sidearm?P19:AK
const swapping=()=>swapAt>=0
// One shared carry limit, two independent magazines, two reserves.
// Removing a live magazine returns its rounds to the correct reserve once.
const carryLimit=600
const kit={rifle:false,pistol:36,ak:0,grenades:3,canP:false,canAK:false}
let savedKit=null,removeDone=false,pickupText='',pickupUntil=-1
const reserveKey=()=>sidearm?'pistol':'ak'
const reserve=()=>kit[reserveKey()]
const totalAmmo=()=>rounds+stored+kit.pistol+kit.ak
const muted=()=>sidearm?kit.canP:kit.canAK
function rememberKit(){
 const k={...kit}
 let count=rounds
 // Checkpoints may be crossed with the magazine out.
 if(loading&&!reloadSeated){
 let key=reserveKey(),n=Math.min(k[key],equipped().capacity-count)
 k[key]-=n;count+=n
 }
 savedKit={kit:k,sidearm,rounds:count,stored,lockers:lockers.map(r=>r.left)}
}
function issueKit(retry){
 if(!retry)savedKit=null
 let state=savedKit
 Object.assign(kit,state?.kit||{rifle:false,pistol:36,ak:0,grenades:3,canP:false,canAK:false})
 sidearm=swapTo=state?state.sidearm:true
 rounds=state?state.rounds:P19.capacity;stored=state?state.stored:0
 if(state&&!totalAmmo()){
 sidearm=swapTo=true;rounds=P19.capacity
 }
 handling=null;quietShot=false
 removeDone=emptyLoad=false;showUse(null);resetLockers(state?.lockers)
 pickupText='';pickupUntil=-1
}
function kitNote(text,duration=1.8){
 pickupText=text;pickupUntil=clock+duration
}
function kitFree(){return run&&!echoLayer()?.busy()&&!echoLayer()?.horizon?.riding&&!loading&&!swapping()&&!inAction()}
// Accessories use the weapon's local coordinates. The pistol attachment rides
// the short-recoil barrel instead of the moving slide.
function makeCan(parent,small){
 const can=joint(parent,0,0,0)
 can.name=small?'P19 suppressor':'AK suppressor'
 const L=small?.146:.267,R=small?.0176:.034
 function trim(tone,wear,brightness){
 let m=new T.MeshBasicMaterial()
 m.userData.trim=[tone,wear,brightness];return m
 }
 const black=trim(1,.055,1.09),blued=trim(0,.109,1.06),land=trim(0,.183,1.01),bore=trim(5,0,.93)
 function section(mat,profile){
 contour(can,mat,profile.map(([z,w])=>[-L*z,0,R*w,R*w]))
 }
 section(black,[[.979,.845],[.969,.936],[.955,.984],[.913,.984],[.909,.97],[.898,.996],
 [.182,.996],[.16,.968],[.139,.95],[.105,.82],[.09,.79],[.088,.58],[.026,.482],[-.024,.48]])
 section(blued,[[1,.657],[.989,.807],[.976,.874],[.959,.889],[.952,.914]])
 section(blued,[[.185,.96],[.183,1.029],[.092,1.029],[.079,.831],[.046,.78],[.035,.63]])
 function ring(z,w,len,material){tube(can,0,0,-L*z,2*R*w,len*L,material)}
 ring(.995,.712,.012,bore);ring(1.003,.391,.008,land);ring(1.009,.319,.007,bore)
 ring(.059,.799,.014,land);ring(.028,.71,.021,black)
 for(let i=0;i<7;i++)ring(.213+.0165*i,1.009,.006,i===1?land:blued)
 for(let j=0;j<3;j++)ring(.859+.014*j,1.006,.008,blued)
 for(let i=0;i<28;i++){
 let a=6.283185*i/28
 box(Math.cos(a)*R*1.016,Math.sin(a)*R*1.016,-L*.135,R*.097,R*.093,L*.081,i%2===1?black:blued,can).rotation.z=a
 }
 for(let z of [.403,.649,.775])ring(z,1.001,.004,black)
 bakeRifle(can);can.visible=false
 return {can,L,R,base:new V(0,small?-.0003:-.007,small?-.149:-.78)}
}
const pCan=makeCan(pistol.pipe,true),rCan=makeCan(g,false)
let handling=null,quietShot=false
function inAction(){return !!handling}
// The close shell and the shell in flight use the same worn painted metal.
// Smooth ribs in the profile catch the small highlights as it tumbles.
function grenadeModel(){
 const shell=new T.Group()
 let seed=19149
 const next=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const paint=tex((q,n)=>{
 q.fillStyle='#58613b';q.fillRect(0,0,n,n)
 for(let i=0;i<7800;i++){
 q.fillStyle=next()<.5?'#ced5a62a':'#151d12' + (i%3===1?'44':'22')
 q.fillRect(next()*n,next()*n,1+next()*4,1+next()*5)
 }
 q.fillStyle='#c1a855';q.fillRect(0,n*.18,n,15)
 q.fillRect(0,n*.25,n,3)
 q.fillStyle='#d9c584';q.font='bold 24px monospace';q.textAlign='center'
 for(let x of [1,3,5,7])q.fillText('E 04',n*x/8,n*.48)
 q.font='bold 15px monospace'
 for(let x of [1,3,5,7])q.fillText('FRAG',n*x/8,n*.545)
 for(let i=0;i<1500;i++){
 q.fillStyle=i%3?'#1f251743':'#babdad5b'
 q.fillRect(n*next(),n*next(),next()*6,.4+next()*2)
 }
 },512)
 const olive=new T.MeshPhongMaterial({map:paint,specular:0x414030,shininess:19,bumpMap:surfaceMap,bumpScale:.00016})
 const iron=new T.MeshPhongMaterial({color:0x42443e,specular:0x9d9986,shininess:28})
 const rim=new T.MeshPhongMaterial({color:0x898875,specular:0xaeae9e,shininess:37})
 const cap=new T.MeshPhongMaterial({color:0x262a21,specular:0x73746b,shininess:33})
 const meridian=[[0,-42],[13,-42],[21,-40],[28,-35],[30,-31],[30,-29],[28.7,-28.4],[30.1,-27],
 [32.8,-20],[33.5,-13],[33.6,-11.2],[32.2,-10.3],[33.8,-9],[34.75,-1],[34.8,5],[34.5,7.4],
 [33,8.2],[34.3,9.3],[33,16],[31,22.6],[30.7,23.5],[29,24],[29.9,25.4],[27.6,29],[24,33],[17,36],[0,36]]
 const geo=new T.LatheGeometry(meridian.map(([x,y])=>new T.Vector2(x*.001,y*.001)),42)
 let attr=geo.attributes
 for(let i=0;i<attr.uv.count;i++){
 let v=attr.position.getY(i)
 attr.uv.setY(i,(v+.042)/.078)
 }
 mesh(geo,0,0,0,1,1,1,olive,shell)
 for(let [y,w,d,m] of [[.035,.043,.006,cap],[.039,.038,.004,rim],[.044,.035,.008,iron],[.048,.034,.002,cap],[.051,.031,.003,iron]])cyl(0,y,0,w,d,w,m,shell)
 for(let i=0;i<12;i++){
 let a=i*Math.PI/6
 box(.0176*Math.cos(a),.044,.0176*Math.sin(a),.002,.007,.0034,cap,shell).rotation.y=-a
 }
 box(-.004,.056,0,.037,.011,.022,iron,shell)
 tube(shell,.007,.055,0,.007,.025,cap)
 tube(shell,-.014,.057,0,.01,.026,rim)
 tube(shell,-.014,.057,0,.006,.027,iron)
 const lever=joint(shell,0,0,0)
 box(.001,.063,0,.046,.004,.017,rim,lever)
 box(.001,.065,0,.042,.001,.012,iron,lever)
 box(.031,.046,0,.005,.043,.018,rim,lever).rotation.z=.523
 box(.041,-.004,0,.004,.064,.018,rim,lever).rotation.z=-.026
 box(.043,-.004,0,.002,.06,.013,iron,lever)
 const ring=joint(shell,.007,.055,.015)
 mesh(new T.TorusGeometry(.0158,.00135,8,36),-.013,.001,.003,1,1,1,rim,ring)
 tube(ring,0,0,-.014,.0027,.039,rim)
 return {shell,ring,lever}
}
// Each digit is a continuous leather sleeve swept along three moving bones.
// Tendon roll, joint folds, fingertips and the thumb have separate timing.
function throwGlove(grip){
 const skin=gloveSurface(),seam=0x474a50
 skin.sweep([[.043,-.041,.079,0],[.046,-.036,.067,.035,.031],[.047,-.024,.044,.029,.042],
 [.046,-.011,.029,.028,.047],[.047,-.006,.011,.024,.047],[.046,-.005,-.009,.019,.046],[.042,-.004,-.022,0]],crossHand,hide,24)
 skin.sweep([[.06,-.016,.058,0],[.066,-.01,.042,.012,.026],[.064,-.005,.014,.011,.042],[.058,-.005,-.001,0]],crossHand,canvasPad)
 skin.sweep([[.059,-.016,.055,0],[.074,-.009,.037,.009,.023],[.074,-.004,.013,.009,.036],[.065,-.004,.003,0]],crossHand,glovePatch)
 for(let i=0;i<4;i++){
 let y=.024-i*.019
 skin.sweep([[.056,y,.011,0],[.064,y,.008,.009,.009],[.067,y,-.006,.009,.01],[.056,y,-.019,.008,.009],[.045,y,-.022,0]],crossHand,i===3?hide:canvasPad)
 skin.sweep([[.052,y,.047,0],[.074,y,.033,.001,.0016],[.078,y,.025,.0012,.0017],[.061,y,.011,0]],crossHand,seam,8)
 }
 grip.add(skin.finish())
 let thumb=joint(grip,.041,.006,.033)
 thumb.add(finger([[.007,-.017,.004],[-.006,-.003,.009],[-.017,.013,.01],[-.045,.023,.009],[-.064,.019,0],[-.074,.016,-.009]],.0138,crossHand))
 const bones=[],skinAxis=new V(),right=new V(),along=new V(),down=new V(),tmp=new V()
 const profile=[[0,.62,.5],[.08,1,1],[.26,.94,1],[.354,1.05,1.2],[.39,.925,.68],[.448,.993,1],[.56,.955,1],[.669,.982,1.1],[.708,.889,.65],[.748,.94,.98],[.87,.851,1],[.93,.789,.85],[.98,.47,.92],[1,.05,1]]
 const count=14
 for(let i=0;i<4;i++){
 let skin=gloveSurface()
 skin.sweep(profile.map(([u,r,k])=>[0,0,-.089*u,r,r,k]),crossHand,hide,count)
 let digit=skin.finish()
 grip.add(digit);digit.frustumCulled=false
 bones.push({i,digit,joints:Array.from({length:4},()=>new V())})
 }
 let prior=-1
 function flex(open){
 if(prior===open)return
 prior=open
 thumb.rotation.set(-.62*open,.89*open,-.373*open)
 for(let {i,digit,joints} of bones){
 let x=ease(open,.058*i,.824+.058*i)
 let width=[.0112,.0117,.0111,.0098][i]
 const length=[.092,.096,.091,.079][i]
 joints[0].set(.045,.024-i*.019,-.012+.002*i)
 for(let j=0;j<3;j++){
 let yaw=[.646,1.73,2.566][j]*(1-x)+(.11*j-.077)*x
 let fan=(1.39-i)*(.017+.128*x)
 along.set(-Math.sin(yaw),fan,-Math.cos(yaw)).normalize()
 joints[j+1].copy(joints[j]).addScaledVector(along,length*[.418,.331,.251][j])
 }
 let {position:p,normal:n}=digit.geometry.attributes
 for(let k=0;k<profile.length;k++){
 const [u,r]=profile[k],idx=u<.418?0:u<.749?1:2
 let f=(u-[0,.418,.749][idx])/[.418,.331,.251][idx]
 let p0=joints[idx],p1=joints[idx+1]
 tmp.lerpVectors(p0,p1,f)
 skinAxis.subVectors(p1,p0).normalize()
 if(f<.39&&idx>0)skinAxis.lerp(along.subVectors(p0,joints[idx-1]).normalize(),.5*(1-f/.39))
 else if(f>.61&&idx<2)skinAxis.lerp(along.subVectors(joints[idx+2],p1).normalize(),.5*(f-.61)/.39)
 skinAxis.normalize();right.crossVectors(crossHand,skinAxis).normalize()
 down.crossVectors(skinAxis,right)
 for(let q=0;q<=count;q++){
 let a=q/count*6.283185,b=Math.cos(a),d=Math.sin(a),ix=k*(count+1)+q
 along.copy(right).multiplyScalar(b).addScaledVector(down,d)
 p.setXYZ(ix,tmp.x+width*r*along.x,tmp.y+width*r*along.y,tmp.z+width*r*along.z)
 if(u>.876)along.addScaledVector(skinAxis,(u-.876)*11).normalize()
 n.setXYZ(ix,along.x,along.y,along.z)
 }
 }
 p.needsUpdate=n.needsUpdate=true
 }
 }
 return flex
}
const tossRig=joint(weaponScene,0,0,0),grip=joint(tossRig,0,0,0)
const throwArm=forearm(tossRig),pinArm=forearm(tossRig),pinHand=joint(tossRig,0,0,0)
const openPalm=throwGlove(grip),pinFingers=supportHand(pinHand,.67)
const heldFrag=grenadeModel()
grip.add(heldFrag.shell)
tossRig.visible=false
const releaseTime=.918,throwKeys=[
 // Time, camera-space palm centre, pitch, turn and roll
 [.092,.273,-.49,-.285,-.743,.22,-.65],
 [.215,.162,-.197,-.349,-.212,.246,-.333],
 [.343,.042,-.089,-.315,.098,.113,.234],
 [.464,.028,-.075,-.292,.074,.096,.281],
 [.57,.038,-.085,-.314,.162,.101,.272],
 [.655,.107,-.086,-.321,.004,.14,.042],
 [.766,.283,-.031,-.248,-.255,.232,-.522],
 [.817,.348,.071,-.185,-.488,.91,-.704],
 [.864,.208,.161,-.293,-.08,.742,-.881],
 [releaseTime,.061,.032,-.539,.245,.167,-.474],
 [1.013,-.023,-.094,-.541,.631,.343,-.568],
 [1.105,-.016,-.146,-.456,.694,.39,-.61],
 [1.211,.071,-.241,-.363,.545,.31,-.739],
 [1.35,.258,-.464,-.241,.535,.08,-.786]
]
function palmFrame(t){
 let [x,y,z,rx,ry,rz]=keyAt(throwKeys,t)
 let narrow=1-ease(c.aspect,.62,1.51)
 grip.position.set(x*(1-.57*narrow),y,z-.065*narrow)
 grip.rotation.set(rx,ry,rz,'YXZ')
}
function pullPin(t){
 const {shell,ring}=heldFrag
 let fit=ease(t,.234,.408),pull=ease(t,.461,.607),full=ease(t,.581,.728)
 let extend=Math.sin(pull*2.52)
 shell.visible=t<releaseTime
 ring.visible=t<.71
 ring.position.set(.007-.122*pull-.125*full,.055+.041*extend-.19*full,.015+.084*pull)
 ring.rotation.set(-.53+.81*pull,.22-.414*pull,.338-1.36*pull)
 let p=new V(-.012,-.015,.008).add(ring.position).applyQuaternion(grip.quaternion).add(grip.position)
 pinHand.position.lerpVectors(new V(-.292,-.321,-.31),p,fit)
 pinHand.position.x-=.025
 pinHand.position.y-=.008+.153*full
 // Carry the pin down with the off hand after it clears the spoon.
 if(full>0)ring.position.add(new V(.003*full,-.153*full,0).applyQuaternion(grip.quaternion.clone().invert()))
 pinHand.rotation.set(.027+.411*fit,.277+.369*fit,-.376+.602*pull)
 for(let [i,digit] of pinFingers.entries())digit.rotation.z=.461*fit-.33*(1-pull)*(i===3?1:0)
 pinHand.visible=pinArm.visible=t>.177&&t<.718
 sizeCuff(pinArm,pinHand,new V(-.341,-.5,-.034),false)
}
function sizeCuff(arm,hand,to,right){
 let anchor=right?new V(.045,-.032,.058):new V(-.038,-.018,.052)
 anchor.applyQuaternion(hand.quaternion).add(hand.position)
 to.sub(anchor)
 let reach=to.length()
 arm.position.copy(anchor);arm.quaternion.setFromUnitVectors(handAxis,to.normalize())
 arm.children[0].scale.setScalar(.839)
 arm.children[1].scale.set(.74,.74,Math.max(.19,reach-.025))
 arm.children[1].position.z=.028
}
function drawThrow(rig,preview){
 tossRig.visible=false
 if(preview>=0||handling?.type!=='throw')return
 let t=clock-handling.at
 let holster=ease(t,0,.19)-ease(t,1.17,1.52)
 rig.position.y-=.71*holster;rig.rotation.z+=.461*holster;rig.rotation.x-=.63*holster
 rig.visible=holster<.999
 if(t<.105||t>1.34)return
 weaponLens.fov=c.fov;weaponLens.updateProjectionMatrix()
 tossRig.visible=true
 palmFrame(t)
 openPalm(ease(t,.857,.978)-.47*ease(t,1.08,1.321))
 pullPin(t)
 const arc=ease(t,.58,.88)-ease(t,.897,1.11)
 sizeCuff(throwArm,grip,new V(.37+.115*arc,-.389+.34*arc,-.046),true)
}
// A short hand-off sweep prevents a throw from skipping a close wall.
// With fixed maximum substeps the fuse and bounce height are independent of
// the draw rate. Unused shells stay off-scene and reuse the same geometry.
const shells=Array.from({length:3},()=>{
 const shell=heldFrag.shell.clone()
 shell.children[heldFrag.shell.children.indexOf(heldFrag.ring)].visible=false
 shell.children[heldFrag.shell.children.indexOf(heldFrag.lever)].visible=false
 return {shell,v:new V(),spin:new V(),active:false}
})
const sweepFrag=new T.Raycaster(),fragDir=new V(),fragNormal=new V(),fragTargets=[]
function clearFrags(){
 for(let item of shells){
 s.remove(item.shell);item.active=false
 }
 tossRig.visible=false
}
function throwGrenade(){
 if(echoLayer()?.busy())return
 if(!kitFree())return
 if(!kit.grenades){kitNote('نفدت القنابل · فتّش عتاد المدرّع');return}
 if(shells.every(f=>f.active))return
 stopCheck();focusGun(false);held=queued=false
 handling={type:'throw',at:clock,duration:1.52,pin:false,thrown:false}
 stereoTake('holster',.23,1.114)
 clip('fabric',.31,.36,1.183,.146)
}
function fragSweep(from,travel,distance,bodies){
 if(distance<1e-6)return
 sweepFrag.set(from,travel);sweepFrag.far=distance+.045
 fragTargets.length=0
 fragTargets.push(...solid,...dynamic)
 if(bodies)for(let a of bots)fragTargets.push(a.body)
 return sweepFrag.intersectObjects(fragTargets,false)[0]
}
function launchFrag(at){
 if(echoLayer()){echoLayer().input();echoLayer().capture?.record('grenade')}
 const item=shells.find(f=>!f.active)
 if(!item||!kit.grenades)return
 kit.grenades--;palmFrame(releaseTime)
 let {shell,v,spin}=item
 s.add(shell);item.active=shell.visible=true
 // At release the two lenses have the same FOV. Start exactly inside
 // the curled hand, even in portrait or while crouching.
 fragDir.copy(grip.position).applyQuaternion(c.quaternion)
 let len=fragDir.length(),h=fragSweep(c.position,fragDir.normalize(),len,true)
 shell.position.copy(c.position).addScaledVector(fragDir,h?Math.max(.012,h.distance-.066):len)
 shell.quaternion.copy(c.quaternion).multiply(grip.quaternion)
 let lob=stance>.55?.188:.176
 v.set(-.0058,lob,-1).normalize().applyQuaternion(c.quaternion).multiplyScalar(11.9)
 v.addScaledVector(playerMotion,.273)
 spin.set(-13.4,4.29,-6.24)
 item.due=at+1.79;item.last=at;item.hits=0;item.resting=false;item.rolling=false
 clip('casing',.243,.53,1.257)
 warnFrag(item)
 roll-=.031;driveUp+=.35
}
function tossBeats(h,t){
 if(!h.pin&&t>=.443){
 h.pin=true
 clip('pinOut',.284,-.38,1.25)
 clip('casing',.253,-.48,1.39,.053)
 clip('fabric',.516,.46,1.19,.218)
 }
 if(!h.thrown&&t+1e-7>=releaseTime){
 h.thrown=true;launchFrag(h.at+releaseTime)
 }
 if(!h.back&&t>1.191){h.back=true;stereoTake('draw',.313,sidearm?1.141:1.02)}
}
function ricochetFrag(f,n,soil=false){
 let v=f.v,p=f.shell.position,normal=v.dot(n)
 if(normal>=0)return
 let speed=-normal
 if(speed>.82){
 if(soil)located('leaf1',p,.36,1.26)
 else located('stock',p,.39,.87+Math.min(f.hits,4)*.12)
 located('casing',p,soil?.09:.218,.76+.089*Math.min(f.hits,4),.008)
 f.hits++
 }
 let floor=n.y>.63,elasticity=soil?.225:floor?.342:.418
 v.addScaledVector(n,speed).multiplyScalar(soil?.471:floor?.68:.793)
 if(!floor||elasticity*speed>.785)v.addScaledVector(n,speed*elasticity)
 else{f.rolling=true;v.y=0}
 f.spin.multiplyScalar(.72)
}
function flyFrag(f,dt){
 const o=f.shell,p=o.position,v=f.v
 if(f.rolling&&p.y>(expedition?expedition.floor(p):0)+.066){
 // Roll off a crate or parapet instead of hanging at its last height.
 fragDir.set(0,-1,0)
 if(!fragSweep(p,fragDir,.061,false))f.rolling=false
 }
 if(f.rolling){
 v.multiplyScalar(Math.exp(-(groundCover(p)?9.41:5.216)*dt))
 f.spin.set(v.z/.046,0,-v.x/.046)
 if(v.lengthSq()<.018){f.resting=true;return}
 }else v.y-=10.94*dt*.5
 let dist=v.length()*dt
 fragDir.copy(v).normalize()
 let h=fragSweep(p,fragDir,dist,true)
 if(h?.object.fragile==='glass'){
 smash(h.object,h.point,1);v.multiplyScalar(.76);h=null
 }
 if(h){
 p.addScaledVector(fragDir,Math.max(0,h.distance-.047))
 if(h.object.bot)fragNormal.copy(fragDir).negate()
 else fragNormal.copy(h.face.normal).transformDirection(h.object.matrixWorld)
 if(fragNormal.dot(fragDir)>0)fragNormal.negate()
 p.addScaledVector(fragNormal,.006)
 ricochetFrag(f,fragNormal)
 }else p.addScaledVector(v,dt)
 if(!f.rolling)v.y-=10.94*dt*.5
 let landing=.044+(expedition?expedition.floor(p):0)
 if(p.y<landing){p.y=landing;ricochetFrag(f,upAxis,groundCover(p))}
 o.rotation.x+=dt*f.spin.x;o.rotation.y+=dt*f.spin.y;o.rotation.z+=dt*f.spin.z
}
function stepFrags(){
 for(let f of shells){
 if(!f.active)continue
 let end=Math.min(clock,f.due)
 while(f.last+1e-8<end&&!f.resting){
 let span=Math.min(1/120,f.due-f.last)
 if(end+1e-8<f.last+span)break
 flyFrag(f,span);f.last+=span
 }
 let p=f.shell.position
 for(let a of bots){
 if(a.dangerUntil>clock||a.position.distanceToSquared(p)>11.56||shieldedFromBlast(p,a))continue
 a.dangerUntil=f.due+.09
 blastReflex(a,p,8.85)
 }
 if(clock+1e-8>=f.due){
 f.active=false;s.remove(f.shell)
 const pos=p.clone();pos.y=Math.max(.159,p.y)
 burst(pos,23,true);detonate(pos)
 }
 }
}
function toggleCan(){
 if(!kitFree())return
 stopCheck();focusGun(false);held=queued=false
 handling={type:'thread',at:clock,duration:1.23,install:!muted(),key:sidearm?'canP':'canAK',cue:0}
 clip('fabric',expedition?.enhanced?.42:.29,-.34,1.04)
}
function stepHandling(){
 if(!handling)return
 let h=handling,t=clock-h.at
 if(h.type==='throw')tossBeats(h,t)
 if(h.type==='thread'){
 let v=h.install?t:h.duration-t
 kit[h.key]=v>=.602
 const beats=h.install?[.477,.642,.823,1.014]:[.188,.371,.567,.873]
 while(h.cue<beats.length&&t>=beats[h.cue]){
 let i=h.cue++
 if(i===0)clip(h.install?'metalFit':'metalRelease',.54,-.13,1)
 else if(i===2&&h.install)clip('metalSeat',.36,-.08,1)
 else if(i===3)clip('fabric',.20,-.17,1)
 }
 }
 if(t+1e-8>=h.duration){handling=null;queued=held=false}
}
function poseCans(preview){
 pCan.can.visible=preview<0&&kit.canP
 rCan.can.visible=preview<0&&kit.canAK
 pCan.can.position.copy(pCan.base);rCan.can.position.copy(rCan.base)
 pCan.can.rotation.set(0,0,0);rCan.can.rotation.set(0,0,0)
}
function handlingTilt(rig){
 const h=handling
 if(!h||h.type!=='thread')return
 let t=clock-h.at,f=ease(t,.019,.36)-ease(t,.902,1.23)
 let thin=1-ease(c.aspect,.61,1.73)
 rig.rotation.y+=f*(sidearm?.637:.657)*(1-.36*thin)
 rig.rotation.x+=f*(sidearm?.115:.064)
 rig.rotation.z-=f*(sidearm?.249:.317)
 rig.position.x+=f*(sidearm?.074:.128)*(1-.59*thin)
 rig.position.y+=f*(sidearm?.033:.027)
 rig.position.z+=f*(sidearm?.038:.104)
}
function poseThreads(palm,fingers,arm,elbow){
 if(handling?.type!=='thread'||demoAt!==null)return
 const h=handling,t=h.install?clock-h.at:h.duration-(clock-h.at)
 let {can,L,R,base}=sidearm?pCan:rCan
 let reach=ease(t,.037,.289),slip=ease(t,.889,1.176),approach=ease(t,.254,.517)
 let twist=ease(t,.5,.677)+ease(t,.733,.889)
 let turn=ease(t,.493,.658)-ease(t,.658,.746)+ease(t,.735,.885)
 let enter=t<.25?reach:1,grip=enter*(1-slip),fall=1-approach
 let aspect=sidearm?.54:1
 can.visible=t>.196
 can.rotation.z=1.428*twist
 can.position.x-=.145*aspect*fall
 can.position.y-=.92*aspect*fall
 can.position.z-=aspect*(.051*fall+.018*(1-.5*twist))
 can.rotation.x=.49*fall
 let angle=-.43+turn*1.012
 let point=new V(-.004,-R*.996,-L*.48).applyAxisAngle(handAxis,angle).applyAxisAngle(new V(1,0,0),can.rotation.x).add(can.position)
 palm.position.lerp(point,grip)
 palm.position.y-=.157*aspect*Math.sin(Math.PI*slip)
 palm.position.x-=.068*aspect*Math.sin(Math.PI*slip)
 palm.rotation.x=T.MathUtils.lerp(palm.rotation.x,can.rotation.x,grip)
 palm.rotation.y*=1-grip
 palm.rotation.z=T.MathUtils.lerp(palm.rotation.z,angle,grip)
 for(let f of fingers)f.rotation.z+=.185*grip-.62*Math.sin(Math.PI*slip)
 fitArm(arm,palm,elbow)
}
const ammoIcon=tex((q,n)=>{
 let g=q.createRadialGradient(64,60,2,64,60,62)
 g.addColorStop(0,'#151916f5');g.addColorStop(.44,'#14201cd8');g.addColorStop(1,'#141b1a00')
 q.fillStyle=g;q.fillRect(0,0,n,n)
 q.fillStyle='#ffe0a0'
 for(let x of [44,59,74]){
 q.fillRect(x,45,10,25);q.fillRect(x,72,10,4)
 q.fillRect(x+2,37,6,9);q.fillRect(x+4,33,2,6)
 }
 for(let j=0;j<17;j++)q.fillRect(46+j*2,92-Math.abs(8-j),4,4)
},128)
const supplyMarker=new T.SpriteMaterial({map:ammoIcon,transparent:true,depthWrite:false,fog:false})
const fragMarker=new T.SpriteMaterial({map:tex((q,n)=>{
 let g=q.createRadialGradient(64,60,2,64,60,62)
 g.addColorStop(0,'#10171bf2');g.addColorStop(.38,'#17211bcf');g.addColorStop(1,'#141b1a00')
 q.fillStyle=g;q.fillRect(0,0,n,n)
 q.fillStyle='#ffce6f'
 q.fillRect(48,30,33,5);q.fillRect(56,35,10,6);q.fillRect(78,34,5,24)
 for(let i=-20;i<21;i++){
 if(Math.abs(i)%13<2)continue
 let w=17*Math.sqrt(1-(i/21)**2)
 q.fillRect(58-w,60+i,w-.97,1);q.fillRect(59,60+i,w-.97,1)
 }
 for(let j=0;j<17;j++)q.fillRect(46+j*2,92-Math.abs(8-j),4,4)
},128),transparent:true,depthWrite:false,fog:false})
const lootRay=new T.Raycaster(),lootDir=new V(),lootPoint=new V()
const fragLimit=12
const lockers=[
 ['wood',1.56,178.81,3],['wood',4.52,157.81,3],['wood',-5.81,144.41,3],
 ['wood',2.78,134.46,2],['wood',.91,112.38,2],
 ['town',-4.31,80.67,3],['town',2.43,68.61,3],['town',4.10,48.63,3],['town',-2.87,27.61,3],
 ['port',1.64,-11.32,3],['port',-2.18,-32.32,3],['port',-3.49,-47.91,3],
 ['port',3.61,-66.27,3],['port',-.77,-82.54,3]
].map(([zone,x,z,n])=>({zone,pos:new V(x,.18,z),n,left:n,near:false}))
function stockLocker(item){
 let group=joint(s,item.pos.x,.024,item.pos.z)
 item.group=group;item.shells=[]
 box(0,.077,0,.63,.151,.342,0x414837,group)
 box(0,.153,0,.58,.012,.305,0x161e1a,group)
 for(let side of [-1,1]){
 box(side*.193,.076,0,.046,.153,.35,0x282c25,group)
 box(side*.193,.11,.18,.04,.059,.015,0xb39459,group)
 }
 box(0,.272,-.162,.64,.255,.035,0x4e5540,group).rotation.x=-.36
 box(0,.291,-.147,.36,.026,.013,0xf3c779,group)
 for(let j=0;j<item.n;j++){
 let frag=heldFrag.shell.clone();group.add(frag)
 frag.scale.setScalar(1.555);frag.rotation.y=j*1.83;frag.visible=true
 frag.position.set((j-(item.n-1)*.5)*.151,.206,.036)
 item.shells.push(frag)
 }
 let icon=item.icon=new T.Sprite(fragMarker)
 icon.scale.setScalar(.366);group.add(icon)
}
function resetLockers(snapshot){
 lockers.forEach((r,i)=>{
 r.left=snapshot?snapshot[i]:r.n;r.near=false
 if(r.group)r.group.visible=false
 })
}
function pickupReach(pos,limit=1.71){
 if(Math.abs(c.position.y-1.62+.67*stance-pos.y)>1.06)return false
 if(Math.hypot(c.position.x-pos.x,c.position.z-pos.z)>limit)return false
 lootPoint.copy(pos).y+=.11;lootDir.subVectors(lootPoint,c.position)
 lootRay.far=lootDir.length()-.082
 if(lootRay.far<=0)return true
 lootRay.set(c.position,lootDir.normalize())
 return !lootRay.intersectObjects([...solid,...dynamic],false).length
}
function makeRoomForPickup(){
 front.pickupUntil=clock+.746
 front.tune=0
}
function pickupNoise(type){
 makeRoomForPickup()
 if(type==='frag'){
 clip('stock',.378,-.29,.81)
 clip('tin',.817,.29,1,.079)
 clip('casing',.382,.191,1.41,.194)
 }else{
 clip('ammo',.708,-.33)
 clip('stock',.297,-.112,1.38,.112)
 clip('cStock',.593,.348,1,.187)
 clip('casing',.266,.28,1.094,.204)
 }
}
function collectFrag(r){
 const count=Math.min(r.left,Math.max(0,fragLimit-kit.grenades))
 if(count){
 kit.grenades+=count;r.left-=count
 pickupNoise('frag')
 kitNote('قنابل ⁦+'+count+'  ·  '+kit.grenades+'/12⁩')
 }else if(!r.near)kitNote('حزام القنابل ممتلئ  ⁦12 / 12⁩',1.25)
 r.near=true
}
function searchLockers(){
 if(expedition)return
 const area=woods?'wood':city?'town':'port'
 for(let r of lockers){
 const d=r.pos.distanceTo(c.position)
 if(area!==r.zone||!r.left||d>17){
 if(r.group)r.group.visible=false
 r.near=false;continue
 }
 if(!r.group)stockLocker(r)
 r.group.visible=true;r.icon.visible=d<13
 r.icon.scale.setScalar(clamp(d*.071,.281,.82))
 r.icon.position.y=.68+.045*Math.sin(clock*3.8+r.pos.z)
 const near=d<2.5&&pickupReach(r.pos,1.48)
 if(near)collectFrag(r)
 else r.near=false
 for(let [j,m] of r.shells.entries())m.visible=j<r.left
 r.group.visible=r.left>0
 }
}
function restWeapon(gun){
 // Ground the loose rifle on the visible receiver.
 gun.position.y=0
 gun.updateWorldMatrix(true,true)
 const bounds=new T.Box3()
 for(let part of gun.children)if(part.isMesh)bounds.expandByObject(part,true)
 if(!bounds.isEmpty())gun.position.y=.0032-bounds.min.y
 gun.updateWorldMatrix(true,true)
}
function armDrop(a){
 let pos=a.rifle.getWorldPosition(new V())
 const icon=new T.Sprite(supplyMarker)
 a.loot={pos,icon,weapon:'ak',ak:a.elite?48:30,pistol:a.elite?12:6,frag:a.elite?1:0,near:false}
 if(echoLayer()){let supply=rangeSystems?rangeSystems.level.supply:HavenRules.supplies(expedition.state)
  a.loot.ak=Math.round(a.loot.ak*supply);a.loot.pistol=Math.round(a.loot.pistol*supply)
 }
 // Remain attached to the actor for cleanup on area changes.
 a.add(icon);icon.position.copy(a.rifle.position)
 icon.visible=false
}
function syncLoot(a){
 let item=a.loot
 a.collected=!item.weapon
 if(item.weapon)item.icon.material=supplyMarker
 else if(item.frag){
 item.icon.material=fragMarker
 if(!item.spare){
 item.spare=heldFrag.shell.clone();item.spare.visible=true
 a.add(item.spare);item.spare.position.copy(a.rifle.position)
 item.spare.rotation.set(0,a.rifle.rotation.y,1.64);item.spare.scale.setScalar(1.28)
 }
 }
 else if(!item.ak&&!item.pistol){
 if(item.spare)a.remove(item.spare)
 a.remove(item.icon);a.loot=null
 }
}
function takeSupply(a){
 const item=a.loot
 if(!item)return
 let space=Math.max(0,carryLimit-totalAmmo())
 let rifle=Math.min(space,item.ak),pistol=Math.min(space-rifle,item.pistol)
 let frag=Math.min(fragLimit-kit.grenades,item.frag)
 if(rifle+pistol+frag){
 kit.pistol+=pistol;kit.ak+=rifle;kit.grenades+=frag
 item.ak-=rifle;item.pistol-=pistol;item.frag-=frag
 if(rifle+pistol)pickupNoise('ammo')
 if(frag)pickupNoise('frag')
 let gained=(rifle+pistol?'⁦+'+(rifle+pistol)+'⁩ طلقة':'')+(frag?(rifle+pistol?'  ·  ':'')+'قنبلة ⁦+1⁩':'')
 kitNote(gained+'   ⁦'+totalAmmo()+'/600⁩',1.73)
 }else if(!item.near&&(item.ak||item.pistol||item.frag)){
 kitNote(item.frag&&!item.ak&&!item.pistol?'حزام القنابل ممتلئ':'العتاد مكتمل · 600 / 600',1.14)
 }
 item.near=true
 syncLoot(a)
}
// A dropped rifle stays in the world until the player explicitly takes it.
// Ammunition and grenades transfer separately, up to their carry limits.
let offer=null
function showUse(candidate){
 offer=candidate
 if(expedition?.field)return
 const node=$('use')
 node.hidden=!candidate
 if(!candidate)return
 node.setAttribute?.('aria-disabled',String(!kitFree()))
 $('actionText').textContent='خذ كلاشنكوف ⁦AK-47⁩'
}
function pickupWeapon(owner){
 if(!kitFree()||kit.rifle||owner?.loot?.weapon!=='ak'||!pickupReach(owner.loot.pos))return false
 takeSupply(owner)
 kit.rifle=true
 stored=Math.min(AK.capacity,kit.ak)
 kit.ak-=stored
 owner.loot.weapon=null
 syncLoot(owner);showUse(null)
 makeRoomForPickup()
 changeWeapon(false)
 clip('fabric',.462,-.27,1.04)
 clip('cCatch',.639,-.24,1,.042)
 clip('stock',.407,.206,.87,.17)
 clip('cFold',.637,.125,1,.332)
 kitNote('تم التقاط ⁦AK-47⁩  ·  ⁦'+(kit.ak+stored)+'⁩ طلقة',1.62)
 return true
}
function useNearby(){
 if(expedition?.perform()||rangeSystems?.perform())return
 if(offer)pickupWeapon(offer.owner)
}
function gatherSupplies(){
 searchLockers()
 let best=null,closest=Infinity
 for(const a of fallen){
 const item=a.loot
 if(!item)continue
 const pos=item.pos,d=Math.hypot(c.position.x-pos.x,c.position.z-pos.z)
 item.icon.visible=d<12&&!item.near&&!!(item.ak||item.pistol||item.frag||item.weapon&&!kit.rifle)
 if(item.icon.visible){
 item.icon.position.y=a.rifle.position.y+.416+.037*Math.sin(3.17*clock+a.home)
 item.icon.scale.setScalar(clamp(.09*d,.245,.92))
 }
 if(d>1.71||!pickupReach(pos)){item.near=false;continue}
 takeSupply(a)
 if(!item.weapon||kit.rifle||d>=closest)continue
 closest=d;best={owner:a}
 }
 if(best||offer)showUse(best)
}

function changeWeapon(to=!sidearm){
 if(!kitFree()||sidearm===to)return
 if(!to&&!kit.rifle){kitNote('اقترب من السلاح واضغط على اسمه لالتقاطه');return}
 stopCheck();focusGun(false)
 swapAt=clock;swapTo=to;held=queued=false
 stereoTake('holster',.32)
}
function equipStep(){
 if(!swapping())return
 let age=clock-swapAt
 if(age>=.252&&sidearm!==swapTo){
 let ammo=rounds;rounds=stored;stored=ammo
 sidearm=swapTo;firedAt=-2;kick=0;previousReport=-2
 stereoTake('draw',.39,sidearm?1.043:.951)
 }
 if(age>=.62)swapAt=-1
}
function positionCarry(rig){
 if(demoAt!==null)return
 stressedMotion(rig)
 handlingTilt(rig)
 if(expedition?.dawn)expedition.motionRig.carry(rig)
 if(!swapping())return
 let age=clock-swapAt,down=ease(age,0,.244)-ease(age,.263,.617)
 rig.position.y-=.513*down;rig.position.x+=.043*down
 rig.rotation.x-=.61*down;rig.rotation.z+=.43*down
}

let climb=0,driveUp=0,driftX=0,driveX=0,pace=0,lag=0,settle=0,ads=0,sway=0,roll=0,shock=0
let reloadAudio=[],reloadSeated=false,checkAt=-2,checkAudio=[]
let demoAt=null,demoPistol=false
const pistolBeats=[0,.304,.608,.912]
const loadBeat=()=>demoPistol?1.052:1.996
const demoBeats=[0,.882,.97,1.058,1.146,1.234,1.322]
function demoTime(){return demoAt===null?-1:Math.max(0,ctx.currentTime-demoAt)}
function stopCheck(){
 for(let src of checkAudio)if(playing.has(src))src.stop()
 checkAt=-2;checkAudio=[]
}
function reloadAge(){return loading?clamp(clock-loading+equipped().duration,0,equipped().duration):0}
function impulseStep(dt){
 equipStep()
 // Exact critically damped kick and return. The last shot still cycles before reload.
 let k=16.8,d=Math.exp(-k*dt),v=driveUp+k*climb,x=driveX+k*driftX
 climb=(climb+dt*v)*d;driveUp=(driveUp-k*dt*v)*d
 driftX=(driftX+dt*x)*d;driveX=(driveX-k*dt*x)*d
 if(!loading)return
 let t=reloadAge(),round=equipped()
 if(t>=round.out&&!removeDone){kit[reserveKey()]+=rounds;rounds=0;removeDone=true}
 if(t>=round.seat&&!reloadSeated){
 rounds=Math.min(reserve(),round.capacity);kit[reserveKey()]-=rounds;reloadSeated=true
 }
 if(clock+1e-8>=loading){next=Math.max(next,loading);loading=0;reloadAudio=[]}
}
const reloadKeys=[
 // time, camera-space position, elevation, yaw, cant
 [0,.233,-.195,-.387,.041,-.010,.085],
 [.12,.214,-.193,-.399,.095,.005,-.027],
 [.29,.255,-.117,-.458,.512,.074,-.44],
 [.47,.323,-.064,-.502,.881,.165,-.77],
 [.59,.361,-.086,-.51,1.086,.199,-.84],
 [.79,.395,-.115,-.527,1.197,.21,-.908],
 [1.02,.385,-.116,-.53,1.225,.225,-.86],
 [1.37,.374,-.12,-.541,1.2,.222,-.85],
 [1.62,.342,-.103,-.525,1.13,.173,-.823],
 [1.76,.325,-.103,-.523,1.011,.16,-.86],
 [1.804,.34,-.077,-.49,1.09,.172,-.9],
 [1.92,.306,-.103,-.514,.928,.193,-.804],
 [2.13,.265,-.104,-.485,.789,.217,-.65],
 [2.3,.202,-.11,-.466,.62,.24,-.564],
 [2.429,.191,-.108,-.447,.583,.195,-.52],
 [2.575,.209,-.132,-.446,.555,.205,-.478],
 [2.675,.205,-.155,-.43,.399,.197,-.33],
 [2.795,.206,-.198,-.40,.179,.107,-.074],
 [2.895,.228,-.206,-.389,.029,.001,.088],
 [2.96,.233,-.195,-.387,.041,-.01,.085]]
// Smoothly traverse unevenly spaced reference poses with zero velocity at extrema.
function keyAt(keys,t){
 let i=0
 while(i<keys.length-2&&t>keys[i+1][0])i++
 let a=keys[i],b=keys[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1)
 function slope(i,j){
 if(!i||i===keys.length-1)return 0
 let left=keys[i-1],m=keys[i],right=keys[i+1]
 let l=(m[j]-left[j])/(m[0]-left[0]),r=(right[j]-m[j])/(right[0]-m[0])
 return l*r>0?2*l*r/(l+r):0
 }
 let out=[]
 for(let j=1;j<a.length;j++)
 out.push(a[j]+(b[j]-a[j])*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(i,j)-u*slope(i+1,j)))
 return out
}
function workAction(t,age,tilt,checking=1){
 const {mag,spent,carrier,feed,palm,fingers,arm,right,firing}=ak
 const remove=ease(t,.518,.778),stow=ease(t,.672,1.039)
 let reach=ease(t,.043,.386),loose=ease(t,1.827,2.117)
 let take=ease(t,1.23,1.536),seat=ease(t,1.493,AK.seat)
 let bump=ease(t,1.712,1.773)-ease(t,1.773,1.873)
 let close=t>=.304&&t<1.205
 let oldOut=close?remove:0,far=close?stow:(t>=1.205?1-take:0)
 let offset=close?oldOut:(t>=1.205?1-seat:0)
 spent.visible=close;mag.visible=!close
 const piece=close?spent:mag
 piece.position.set(-.042*offset-.118*far,-.063-.199*offset-.388*far+.009*bump,-.138+.026*offset+.253*far)
 piece.rotation.set(-.468*offset-.31*far,.118*offset,.093*offset+.21*far)
 // Opening the carrier reveals a deep channel, then two rounds under the claw.
 let reciprocate=ease(age,0,.019)-ease(age,.029,.071)
 let unlocked=ease(t,.236,.452)-ease(t,1.712,1.846)
 let pull=ease(t,AK.pull-.088,AK.pull+.069)-ease(t,AK.release-.051,AK.release+.013)
 let travel=Math.max(unlocked,pull,reciprocate,expedition?.dawn ? .51*expedition.motionRig.press() : 0)
 carrier.position.z=.164*travel
 feed.visible=travel>.18&&(t? t>=1.695:rounds>0)
 feed.position.y=-.021*(1-travel)
 const home=new V(-.008,-.089,-.301)
 let grip=new V(-.023,-.147,-.096).applyQuaternion(piece.quaternion).add(piece.position)
 let hold=reach*(1-loose)
 let latch=(ease(t,1.92,2.244)-ease(t,2.618,2.903))*checking
 palm.position.lerpVectors(home,grip,hold)
 palm.position.x-=.085*Math.sin(Math.PI*hold)
 palm.position.lerp(new V(-.096,-.018,carrier.position.z-.064),latch)
 palm.position.x-=.096*Math.sin(Math.PI*latch)
 palm.position.y+=.071*Math.sin(Math.PI*latch)
 palm.rotation.set((1.09+piece.rotation.x)*hold-.12*latch,-.08*hold+.065*latch,.04*hold-.79*latch)
 for(let [i,f] of fingers.entries()){
 let d=i*.012
 let open=ease(t,.045+d,.181+d)-ease(t,.265+d,.413+d)+ease(t,1.796+d,1.949+d)-ease(t,2.13+d,2.222+d)+ease(t,2.535+d,2.68+d)-ease(t,2.757+d,2.895+d)
 f.rotation.z=-.8*open+.22*hold+.105*latch+.038*kick
 }
 firing.children[0].rotation.y=.25*Math.exp(-age*28)
 if(expedition?.dawn)expedition.motionRig.grip(palm,fingers)
 let inverse=g.quaternion.clone().invert()
 let elbow=new V(-.041-.218*tilt,-.516,-.253).sub(g.position).applyQuaternion(inverse)
 fitArm(arm,palm,elbow)
 poseThreads(palm,fingers,arm,elbow)
 fitArm(right,firing,new V(.324,-.54,-.097).sub(g.position).applyQuaternion(inverse),true)
}
// Time, translation, muzzle elevation, yaw and wrist roll. The magazine
// meets the well at 1.19 s, with a separate impulse as the slide goes home.
const pistolPoses=[
 [0,.112,-.114,-.301,.101,.105,.009],
 [.115,.109,-.116,-.298,.096,.095,.006],
 [.267,.126,-.103,-.282,.43,.41,-.133],
 [.468,.123,-.059,-.271,.592,.61,-.291],
 [.558,.123,-.054,-.263,.528,.583,-.36],
 [.735,.112,-.041,-.25,.66,.711,-.42],
 [.94,.114,-.036,-.249,.669,.764,-.44],
 [1.137,.11,-.044,-.253,.592,.712,-.372],
 [1.204,.105,-.032,-.242,.645,.725,-.373],
 [1.326,.114,-.049,-.269,.572,.57,-.244],
 [1.51,.127,-.073,-.292,.444,.377,-.162],
 [1.61,.127,-.079,-.303,.462,.375,-.193],
 [1.698,.126,-.103,-.311,.252,.198,-.076],
 [1.82,.11,-.12,-.305,.077,.079,.022],
 [1.88,.112,-.114,-.301,.101,.105,.009]]
function pistolPose(dt,preview=-1){
 const {rig,slide,pipe,trigger,mag,brass,spent,hand,wrist,palm,digits,sleeve}=pistol
 let age=Math.max(0,clock-firedAt),t=reloadAge(),check=clock-checkAt
 let showing=preview>=0
 if(showing){
 t=clamp(preview-loadBeat(),0,P19.duration)
 age=2;check=-2
 for(let beat of pistolBeats)if(preview>=beat+.014)age=preview-beat-.014
 }
 let cycling=showing?t>0:emptyLoad&&loading
 const checking=!loading&&check>=0&&check<clips.p19Check[1]
 const inspect=checking?ease(check,0,.16)-ease(check,.29,.50):0
 const action=ease(t,.1,.46)-ease(t,1.35,1.85)
 let [x,y,z,rx,ry,rz]=keyAt(pistolPoses,t)
 const narrow=1-ease(c.aspect,.55,1.52)
 x*=1-.57*narrow;z-=narrow*(.079+.074*action);y-=.012*narrow
 rx+=.24*inspect;ry+=.29*inspect-.063*narrow;rz-=.35*inspect
 const sprint=pace*(1-action)*(1-ads),bounce=Math.sin(2*step-.36)
 const burst=Math.exp(-age*14)-Math.exp(-age*138),snapback=Math.exp(-age*13)*Math.sin(age*31)
 const punch=(.225*burst+.115*snapback)*(1-.68*ads)
 // Rotate around the web of the firing hand, never around the muzzle.
 let display=ease(t,.151,.444)-ease(t,1.28,1.62)
 x-=display*(.002+.014*narrow)
 y+=display*(.06+.016*narrow)
 z+=display*(.02-.038*narrow)
 rx+=display*.112
 ry-=display*(.439-.136*narrow)
 rz-=display*.354
 let carry=1-ads
 rig.position.set(carry*(x+sway*.16)+.0065*sprint*Math.sin(step)+.015*driftX,
 carry*(y+.022*inspect+settle*.56+.0017*Math.sin(1.98*clock))-.01903*ads+
 .006*sprint*bounce-.012*sprint+.081*punch,
 z*carry-.314*ads+.088*punch+.024*burst+.006*sprint*Math.cos(step))
 rig.rotation.set(rx*carry+lag*carry+punch+sprint*(-.028+.017*bounce),
 ry*carry+sway*carry+.115*driftX-.052*punch,rz*carry+.017*sprint*Math.sin(step)+roll*.97-.12*punch)
 positionCarry(rig)
 const stroke=ease(age,0,.021)-ease(age,.039,.099)
 let lock=cycling?(1-ease(t,P19.release-.049,P19.release+.008))*ease(age,0,.022):!showing&&!rounds?ease(age,0,.022):0
 const press=checking?ease(check,.04,.183)-ease(check,.218,.275):0
 let cycle=Math.max(stroke,lock,press,expedition?.dawn ? .54*expedition.motionRig.press() : 0)
 slide.position.z=.0355*cycle
 pipe.position.z=.0043*ease(cycle,0,.4);pipe.rotation.x=.027*ease(cycle,.29,.86)
 pipe.position.y=-.0021*ease(cycle,.18,.95)
 trigger.rotation.x=-.217*Math.exp(-age*21)
 hand.children[0].rotation.y=.116*Math.exp(-age*19)-.087*action
 // Gravity takes the old magazine after release. The other hand brings
 // in a fresh magazine on the true grip axis and then moves to the slide.
 let oldDrop=clamp(t-P19.out,0,.38),fresh=t>=.664&&t<1.514
 let push=.365*ease(t,.643,.887)+.635*ease(t,.904,P19.seat),dist=fresh?1-push:0
 let hook=ease(t,.49,.685)-ease(t,1.169,1.381)
 let catchSlide=inspect
 let release=ease(t,1.216,1.441)-ease(t,1.566,1.852)
 hand.rotation.x=.102*(ease(t,1.272,1.521)-ease(t,1.567,1.71))
 let snap=.004*(ease(t,1.14,1.194)-ease(t,1.194,1.248))
 spent.visible=t>=.24&&t<.901;mag.visible=t<.24||t>=.664
 function insert(part,h){
 part.position.set(0,-.007-h,.003+.234*h)
 part.rotation.set(-.223,0,0)
 }
 insert(spent,Math.min(.46,3.68*oldDrop*oldDrop+.29*oldDrop))
 spent.position.x-=.139*oldDrop*oldDrop
 spent.rotation.x-=2.21*oldDrop;spent.rotation.z+=1.3*oldDrop
 insert(mag,.226*dist-.040*Math.sin(Math.PI*dist)-snap)
 mag.position.x-=.031*dist*dist;mag.rotation.y+=.12*dist
 mag.rotation.z+=.107*dist;mag.rotation.x-=.091*dist
 brass.visible=fresh||cycle>.49&&rounds>0
 const home=new V(-.017,-.094,-.012)
 let detach=ease(t,.112,.398)-ease(t,.7,.917)
 home.y-=.27*detach;home.x-=.055*detach
 let grip=new V(-.019,-.088-.031*push,.009).applyQuaternion(mag.quaternion).add(mag.position)
 palm.position.lerpVectors(home,grip,hook)
 palm.position.x-=.068*release
 palm.position.y-=.139*release
 palm.position.lerp(new V(-.034,-.036,.008+.02*cycle),catchSlide)
 palm.position.x+=.025*(1-catchSlide)*(1-hook)
 palm.position.y-=.016*(1-hook)*(1-catchSlide)
 palm.position.x-=.032*Math.sin(Math.PI*catchSlide)+.013*Math.sin(Math.PI*hook)
 palm.rotation.set(.16+1.15*hook-.37*catchSlide,-.06-.12*hook,.048+.09*hook-.65*catchSlide)
 for(let [i,f] of digits.entries())f.rotation.z=.435*hook-.33*detach-.76*release-.205*catchSlide+i*.017
 if(expedition?.dawn)expedition.motionRig.grip(palm,digits)
 let inverse=rig.quaternion.clone().invert()
 fitArm(wrist,hand,new V(.295,-.469,-.069).sub(rig.position).applyQuaternion(inverse),true)
 const elbow=new V(-.147,-.441,-.03).sub(rig.position).applyQuaternion(inverse)
 fitArm(sleeve,palm,elbow)
 poseThreads(palm,digits,sleeve,elbow)
 for(let arm of [wrist,sleeve]){
 arm.children[1].position.z=.019
 arm.children[1].scale.x=arm.children[1].scale.y=.71
 }
 weaponLens.aspect=c.aspect;weaponLens.fov=62+7*narrow-22*ads-10*action*(1-.44*narrow)
 weaponLens.updateProjectionMatrix()
 updateMuzzle(age,preview)
}
function pose(dt){
 const preview=demoTime(),check=clock-checkAt
 const checking=check>=0&&check<clips.akCheck[1]&&preview<0&&!loading
 let age=clock-firedAt,t=reloadAge(),inspect=1
 if(preview>=0){
 t=clamp(preview-1.996,0,AK.duration);age=2
 for(let beat of demoBeats)if(preview>=beat+.014)age=preview-beat-.014
 }else if(checking){
 // A full magazine needs only a quick chamber check.
 t=2.19+check;inspect=ease(check,0,.148)
 }

 const handGun=preview<0?sidearm:demoPistol
 g.visible=!handGun;pistol.rig.visible=handGun
 poseCans(preview)
 ads+=((zoom&&!loading&&!swapping()&&!inAction()&&preview<0?1:0)-ads)*(1-Math.exp(-18*dt))
 if(handGun){pistolPose(dt,preview);return}
 const carrying=1-ads,tilt=ease(t,.01,.49)-ease(t,2.42,2.954),walk=pace*(1-.87*tilt)
 let [x,y,z,rx,ry,rz]=t?keyAt(reloadKeys,t):reloadKeys[0].slice(1)
 let closeUp=(ease(t,.142,.512)-ease(t,2.435,2.946))*inspect
 let narrow=1-ease(c.aspect,.52,1.69)
 x-=(.083+.008*ease(t,1.8,2.35))*closeUp
 y-=(.027+.05*ease(t,1.89,2.25))*closeUp
 rx+=(.119+.139*ease(t,1.78,2.21))*closeUp
 ry+=.037*closeUp
 rz-=(.194+.117*ease(t,1.8,2.31))*closeUp
 let rackView=(ease(t,2.08,2.393)-ease(t,2.568,2.847))*(1-.69*narrow)
 y+=.113*rackView;z-=.044*rackView;rx-=.099*rackView;rz+=.19*rackView;ry-=.094*rackView
 if(checking){
 x=T.MathUtils.lerp(.233,x,inspect);y=T.MathUtils.lerp(-.195,y,inspect);z=T.MathUtils.lerp(-.387,z,inspect)
 rx=T.MathUtils.lerp(.041,rx,inspect);ry=T.MathUtils.lerp(-.01,ry,inspect);rz=T.MathUtils.lerp(.085,rz,inspect)
 }
 x*=1-.49*narrow
 z-=narrow*(.108+.147*tilt*inspect)
 y-=.052*narrow
 ry+=narrow*(.061-.15*tilt)
 if(mode==='intro'&&preview<0){
 x=.349;y=-.158;z=-.65;rx=.325;ry=.226;rz=-.28
 if(c.aspect<1){x=.135;y=.131;z=-.81;rx=.31;ry=.275;rz=-.26}
 }
 let carry=carrying*(1-tilt)
 let stepX=Math.sin(step),stepY=Math.sin(2*step-.48)
 let thrust=Math.sin(age*40)*Math.exp(-age*22),rise=Math.exp(-age*18)-Math.exp(-age*102)
 let kickScale=(1-.54*ads)*(1-.85*tilt)
 let bounce=.006*stepY*walk+.0028*Math.sin(clock*1.87)+settle
 g.position.set(x*carrying+.009*stepX*walk*carry+sway*.25+driftX*.158,
 y*carrying-.093*ads+carry*(bounce-.015*walk)+kickScale*(.031*thrust+.014*rise),
 z*carrying-.425*ads+kickScale*(.066*rise+.03*thrust)+.011*carry*walk*Math.cos(step))
 g.rotation.set(rx*carrying+kickScale*(.071*rise+.046*thrust)+carry*(lag-.032*walk+.009*walk*stepY),
 ry*carrying+sway*carry+.21*driftX,
 rz*carrying+roll*.88+.021*walk*carry*stepX-.49*driftX)
 positionCarry(g)
 workAction(t,age,tilt,inspect)
 weaponLens.aspect=c.aspect;weaponLens.fov=62+8*narrow-21*ads-16*closeUp*(1-.52*narrow)
 weaponLens.updateProjectionMatrix()
 updateMuzzle(age,preview)
}
// Five asymmetric gas jets with a short bright core, then slower amber spill.
const flameMap=tex((q,n)=>{
 for(let i=0;i<5;i++){
 let a=i*Math.PI*.4+.22*Math.sin(4*i)
 for(let j=19;j>=0;j--){
 let u=j/20,r=n*(.064+.055*u),len=n*u*(.39+.045*Math.cos(i*5.3))
 let x=n/2+Math.cos(a)*len+rand()*6,y=n/2+Math.sin(a)*len+rand()*6
 let h=q.createRadialGradient(x,y,0,x,y,r)
 h.addColorStop(0,'rgba(255,219,152,'+(.56*(1-u))+')')
 h.addColorStop(.47,'rgba(238,155,94,'+(.17*(1-u))+')')
 h.addColorStop(1,'rgba(246,150,75,0)')
 q.fillStyle=h;q.fillRect(x-r,y-r,2*r,2*r)
 }
 }
})
// A short, uneven gas bloom for the pistol. Each take uses a different
// turbulent boundary. The AK retains its longer jets.
const pistolBloom=[19,53,78].map(seed=>{
 let size=128,pixels=new Uint8Array(size*size*4)
 function point(x,y){let a=Math.sin(x*234.66+y*32.961+seed)*4937.53;return a-Math.floor(a)}
 function cloud(x,y,n){
 x*=n;y*=n
 let i=Math.floor(x),j=Math.floor(y),u=ease(x-i,0,1),v=ease(y-j,0,1)
 return (point(i,j)*(1-u)+point(i+1,j)*u)*(1-v)+(point(i,j+1)*(1-u)+point(i+1,j+1)*u)*v
 }
 for(let i=0;i<size*size;i++){
 let x=i%size/size-.5,y=Math.floor(i/size)/size-.5
 let r=Math.hypot(x,y),a=Math.atan2(y,x)
 let noise=.51*cloud(x,y,9)+.29*cloud(x,y,19)+.16*cloud(x,y,43)+.04*cloud(x,y,88)
 let wave=.71+.28*noise+.15*Math.cos(3*a+seed)+.087*Math.sin(8*a+seed)
 let heat=1-ease(r/wave+.152*(.5-noise),.031,.412)
 let alpha=(.21+.79*heat)*heat*(.59+.65*noise)+.24*heat*ease(noise,.46,.73)
 pixels[4*i]=255
 pixels[4*i+1]=120+127*heat
 pixels[4*i+2]=68+152*heat*heat
 pixels[4*i+3]=Math.round(255*Math.min(1,alpha))
 }
 let t=new T.DataTexture(pixels,size,size)
 t.magFilter=t.minFilter=T.LinearFilter;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true
 return t
})
const jet=new T.Sprite(new T.SpriteMaterial({map:flameMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
g.add(jet);jet.position.set(0,-.006,-.831)
flash.position.set(0,-.006,-.843);flash.visible=jet.visible=false
let fireAngle=0,lastFlash=-2
function updateMuzzle(age,preview){
 let flashAge=age,rig=pistol.rig.visible?pistol.rig:g
 drawThrow(rig,preview)
 if(jet.parent!==rig)rig.add(jet,flash)
 const quiet=preview<0&&muted()
 if(rig===g){
 jet.position.set(0,-.006,quiet?-1.067:-.831);flash.position.set(0,-.006,quiet?-1.061:-.843)
 }else{
 jet.position.set(0,.004,quiet?-.309:-.19);flash.position.set(0,.004,quiet?-.302:-.161)
 }
 if(preview<0&&firedAt>=0&&lastFlash!==firedAt&&age<.09){flashAge=0;lastFlash=firedAt}
 let power=quiet?.062*(1-ease(flashAge,.004,.026)):1-ease(flashAge,.007,.054)
 if(expedition?.dawn&&expedition.prefs.noFlash)power*=.047
 jet.visible=flash.visible=power>.001
 let size=(quiet?.21:1)*(preview>=0?(demoPistol?.238:.491):flashSize)*(1+.27*ease(flashAge,0,.045))
 jet.scale.set(size,size*.94,1);jet.material.rotation=preview>=0?Math.floor((preview+.03)/AK.period)*1.68:fireAngle
 if(jet.visible){
 let index=preview>=0?Math.floor(preview/.304)%3:Math.floor(fireAngle*3/6.28)%3
 jet.material.map=rig===g?flameMap:pistolBloom[index]
 }
 jet.material.opacity=(rig===g?.83:.96)*power
 flash.material.opacity=power*.96
 flash.scale.set(size*.52,size*.49,1)
 flashLight.position.copy(jet.position).applyQuaternion(rig.quaternion).add(rig.position)
 flashLight.intensity=power*1.5
 let u=rifleFinish.uniforms
 u.flame.value=power;u.heading.value=yaw
 u.exposure.value=(woods?.937+.071*duskShift.value:city&&inside(c.position.z)?.88:1.055)+.025*Math.sin(yaw*2)
}
// One reduced world pass during a reload. The hands and sights stay sharp.
let defocus=null
function renderEcho(){
 winter.update();impactFilm.draw()
 if(expedition?.renderWorld?.())return
 if(!r.clearDepth){r.render(s,c);return}
 const t=demoAt===null?reloadAge():demoTime()-loadBeat(),reloadBlur=pistol.rig.visible?ease(t,.18,.47)-ease(t,1.32,1.76):ease(t,.155,.509)-ease(t,1.53,1.99)
 const blur=Math.max(reloadBlur,expedition?.motionRig?.blur||0)
 if(blur>.002){
 if(!defocus){
 let target=new T.WebGLRenderTarget(1,1)
 let material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
 uniforms:{picture:{value:target.texture},radius:{value:new T.Vector2()}},
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;uniform sampler2D picture;uniform vec2 radius;
 void main(){
 vec3 color=texture2D(picture,coord).rgb*.2;
 for(int i=0;i<8;i++){
 float a=float(i)*2.39996;
 vec2 delta=radius*vec2(cos(a),sin(a))*sqrt((float(i)+1.)*.125);
 color+=.1*texture2D(picture,coord+delta).rgb;
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`})
 let pass=new T.Mesh(new T.PlaneGeometry(2,2),material);pass.frustumCulled=false
 defocus={target,pass,material}
 }
 let {target,pass,material}=defocus
 let scale=Math.min(.73,840/Math.max(renderWidth,renderHeight))
 target.setSize(Math.max(1,Math.round(renderWidth*scale)),Math.max(1,Math.round(renderHeight*scale)))
 material.uniforms.radius.value.set(.009*blur/c.aspect,.009*blur)
 r.setRenderTarget(target);r.render(s,c);r.setRenderTarget(null);r.render(pass,c)
 }else r.render(s,c)
 r.autoClear=false;r.clearDepth()
 if(!echoLayer()?.hideHands)r.render(weaponScene,weaponLens);r.autoClear=true
}
// Analytic capsule intersection. The original broad mesh stays in the scene for
// picking, but the ray sees the bones of the CURRENT stance, including at a ledge.
const hitP=new V(),hitQ=new V(),hitAxis=new V(),hitStart=new V(),hitPivot=new V()
function capsuleEntry(ray,p,q,radius){
 const ba=hitAxis.subVectors(q,p),oa=hitStart.subVectors(ray.origin,p),rd=ray.direction
 const len=ba.lengthSq(),axis=ba.dot(rd),along=ba.dot(oa),proj=oa.dot(rd)
 const d=oa.lengthSq()-radius*radius
 let A=len-axis*axis,B=len*proj-along*axis,C=len*d-along*along
 let disc=B*B-A*C,best=Infinity
 if(A>1e-9&&disc>=0){
 let t=(-B-Math.sqrt(disc))/A,y=along+t*axis
 if(t>0&&y>=0&&y<=len)return t
 }
 let cap=proj*proj-d
 if(cap>=0&&proj<0)best=-proj-Math.sqrt(cap)
 let end=proj-axis
 cap=end*end-d+2*along-len
 if(cap>=0&&end<0)best=Math.min(best,-end-Math.sqrt(cap))
 return best
}
// Only the early part of a collapse is still a bullet target. Once the
// body is down it cannot shield the next man or trigger another kill.
function reactive(a){
 return a.directHit&&!!a.motion&&clock-a.down<Math.min(.931,a.motion.landsAt*.671)
}
function followThrough(h){
 let a=h.object.bot,f=a.motion
 if(!reactive(a))return
 let at=clock-a.down
 let local=ray.ray.direction.clone().applyAxisAngle(upAxis,-a.rotation.y)
 let sign=h.side||Math.sign((h.point.x-a.position.x)*f.cs-(h.point.z-a.position.z)*f.sn)||f.side
 if(!f.shocks)f.shocks=[]
 if(f.shocks.length>=4)f.shocks.shift()
 f.shocks.push({at,local,zone:h.zone,j:sign,power:sidearm?.636:1})
 let d=a.drop
 if(d&&d.delay>at&&(h.zone==='arm'||h.zone==='shoulder')&&sign===-1){
 d.delay=Math.min(d.delay,at+.048)
 d.v.x-=.813;d.v.z-=.377
 }
}
function residualHits(a,f,age){
 if(!f.shocks)return
 let settle=1-ease(age/f.landsAt,.68,.924)
 if(!settle)return
 for(let b of f.shocks){
 let t=age-b.at
 if(t<0||t>.346)continue
 let j=b.j,arm=b.zone==='arm'||b.zone==='shoulder',head=b.zone==='head',leg=b.zone==='leg'
 let kick=ease(t,0,.049)*(1-ease(t,.051,.221))*b.power*settle
 let give=ease(t,0,.134)*(1-ease(t,.158,.346))*b.power*settle
 a.root.position.x+=b.local.x*(.027*kick+.012*give)
 a.root.position.z+=b.local.z*(.034*kick+.018*give)
 a.chest.rotateX((b.zone==='abdomen'?.163:leg?.041:b.local.z*.131)*kick)
 a.chest.rotateY(j*(arm?.181:.098)*kick-j*.064*give)
 a.chest.rotateZ(-j*(arm?.136:leg?.086:.052)*kick)
 a.head.rotateX((head?-.296:.064)*kick+.106*give)
 a.head.rotateY(-j*(head?.231:.063)*kick)
 if(leg){
 let l=a.legs[(j+1)/2]
 l.hip.rotation.x-=.111*kick;l.knee.rotation.x+=.194*kick
 }
 }
}
function pickInfantry(caster,hits){
 const a=this.bot,ray=caster.ray
 if(a.hp<=0&&!reactive(a))return
 hitPivot.setFromMatrixPosition(a.chest.matrixWorld)
 if(ray.distanceSqToPoint(hitPivot)>1.68)return
 let near=Infinity,zone,side
 function test(name,j,r){
 let d=capsuleEntry(ray,hitP,hitQ,r)
 if(d>caster.near&&d<=caster.far&&d<near){
 near=d;zone=name;side=j
 }
 }
 function segment(name,j,r,start,end){
 hitP.setFromMatrixPosition(start.matrixWorld);hitQ.setFromMatrixPosition(end.matrixWorld)
 test(name,j,r)
 }
 function vertical(name,j,r,bone,x,lo,hi,z){
 hitP.set(x,lo,z).applyMatrix4(bone.matrixWorld)
 hitQ.set(x,hi,z).applyMatrix4(bone.matrixWorld)
 test(name,j,r)
 }
 vertical('head',0,a.elite?.144:.135,a.head,0,.003,.093,.005)
 vertical('chest',0,a.elite?.21:.185,a.chest,0,.279,.426,.019)
 vertical('abdomen',0,.189,a.chest,0,-.003,.126,.015)
 for(let i=0;i<2;i++){
 let {hip,knee,boot,j}=a.legs[i]
 vertical('shoulder',j,a.elite?.134:.107,a.chest,.189*j,.413,.511,-.016)
 segment('arm',j,.092,a.arms[i],a.elbows[i])
 segment('arm',j,.074,a.elbows[i],a.hands[i])
 segment('leg',j,.117,hip,knee)
 segment('leg',j,.086,knee,boot)
 hitP.set(0,-.056,-.046).applyMatrix4(boot.matrixWorld)
 hitQ.set(0,-.051,.148).applyMatrix4(boot.matrixWorld)
 test('leg',j,.081)
 }
 if(zone)hits.push({object:this,point:ray.at(near,new V()),distance:near,zone,side})
}
// Transfer the impact to the struck side first. A grazing hit drops the
// affected shoulder, a low hit unloads one foot and a body hit folds the vest.
function hitMotion(a){
 let elapsed=clock-a.struckAt
 if(!(elapsed>=0&&elapsed<.78))return 0
 let j=a.struckSide,leg=a.lowStrike,arm=a.zone==='arm'||a.zone==='shoulder'
 let gut=a.zone==='abdomen'
 let pulse=ease(elapsed,0,.061)*(1-ease(elapsed,.082,.346))*(a.chain?1.12:1)
 let catchUp=ease(elapsed,.074,.241)*(1-ease(elapsed,.27,.78))
 let spring=Math.sin(Math.min(1,elapsed/.39)*Math.PI*2)*Math.exp(-elapsed*5)
 a.root.position.x+=j*(.025*pulse+(leg?-.093:.052)*catchUp)
 a.root.position.z+=a.impulse.z*(.047*pulse+.024*catchUp)
 a.root.rotation.y+=j*(.098*pulse-.058*catchUp)
 a.chest.rotation.x+=(gut?.46:leg?.087:-.197)*pulse+(gut?.248:.118)*catchUp
 a.chest.rotation.y+=j*((arm?.482:.266)*pulse-.152*catchUp)
 a.chest.rotation.z-=j*((arm?.252:.133)*pulse+(leg?.166:.054)*catchUp)
 a.head.rotation.x+=(gut?.14:.22)*spring+(arm?.043:.112)*catchUp
 a.head.rotation.y-=j*(.134*pulse+.067*catchUp)
 a.rifle.rotation.x+=(arm?.433:gut?.226:.138)*pulse+.172*catchUp
 a.rifle.rotation.z-=j*((arm?.317:.116)*pulse+.19*catchUp)
 let buckle=(leg?.22:gut?.135:.045)*catchUp
 a.root.position.y-=buckle
 return buckle
}
// SpriteMaterial requires a Sprite center. Enemy flashes and tracers are meshes.
// Suppress the apparent full-screen stripe as an incoming round reaches
// the lens. Keep a small white tip and a fading amber streak in the distance.
const tracerMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying float head;varying float depth;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 head=position.z+.5;depth=-p.z;gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying float head;varying float depth;
 void main(){
 float a=smoothstep(.61,3.17,depth)*(.072+.743*head);
 gl_FragColor=vec4(1.,.49+head*.289,.125+head*.393,a);
 }`
})
// The articulated bones still drive each mesh. Draw shared parts in batches for all six actors.
const actorBatches=new Map(),actorPaint=new T.MeshLambertMaterial({color:0xffffff})
const gunPaint=shine(new T.MeshPhongMaterial({specular:0x545b60,shininess:30}),.064)
function bindActor(actor){
 actor.parts=[]
 actor.traverse(m=>{
 if(!m.isMesh||!m.material.isMeshLambertMaterial)return
 let fabric=m.material===cloth,steelPart=m.parent===actor.rifle&&!m.timber,key=m.geometry.uuid+(fabric?'cloth':steelPart?'rifle':'plain')
 let group=actorBatches.get(key)
 if(!group){
 let paint=m.geometry.webbing?webbingPaint:m.geometry===patrolAK?gunPaint.clone():fabric?cloth:steelPart?gunPaint:actorPaint
 if(m.geometry===patrolAK)finishRifle(paint)
 let batch=new T.InstancedMesh(m.geometry,paint,512)
 batch.count=0;batch.frustumCulled=false;batch.castShadow=true;batch.receiveShadow=true
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group={batch,colors:[]};actorBatches.set(key,group);s.add(batch)
 }
 actor.parts.push({m,group,gun:m.parent===actor.rifle||m.parent===actor.actionHandle});m.visible=false
 })
}
// Four vertices per projected limb. One draw for all moving shadows in
// the woods, with soft edges under the canopy and harder ones near a lamp.
function patrolShadows(){
 const limit=16*12,buffer=new T.BufferGeometry()
 const vertices=new T.BufferAttribute(new Float32Array(limit*12),3).setUsage(T.DynamicDrawUsage)
 const metrics=new T.BufferAttribute(new Float32Array(limit*16),4).setUsage(T.DynamicDrawUsage)
 const indices=[]
 for(let i=0;i<limit;i++){
 let j=i*4;indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 buffer.setIndex(indices);buffer.setAttribute('position',vertices);buffer.setAttribute('shape',metrics)
 let shadow=new T.Mesh(buffer,new T.ShaderMaterial({
 depthWrite:false,transparent:true,side:T.DoubleSide,
 vertexShader:`attribute vec4 shape;varying vec4 strip;
 void main(){strip=shape;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec4 strip;
 void main(){
 float d=length(vec2(strip.x,max(0.,abs(strip.y)-strip.z)));
 float a=(1.-smoothstep(.28,.995,d))*strip.w;
 gl_FragColor=vec4(.037,.04,.039,a);
 }`
 }))
 shadow.frustumCulled=false;shadow.renderOrder=-4;shadow.visible=false
 s.add(shadow)
 let at=0,level=0,lit=0,plane=0
 const p=new V(),q=new V(),bulb=new V(),light=new V()
 function project(out,bone){
 let e=bone.matrixWorld.elements,y=Math.max(.003,e[13]),x=e[12],z=e[14]
 let spill=lit*Math.min(.86,y/Math.max(.69,bulb.y-y))
 return out.set(x-light.x*y+(x-bulb.x)*spill,plane,z-light.z*y+(z-bulb.z)*spill)
 }
 function limb(first,second,w,k=1){
 if(at>=limit*4)return
 project(p,first);project(q,second)
 let vx=q.x-p.x,vz=q.z-p.z,l=Math.hypot(vx,vz)
 let x=l<.001?w:w*vx/l,z=l<.001?0:w*vz/l
 let half=l*.5/w,edge=half+1
 vertices.setXYZ(at,p.x-x-z,plane,p.z-z+x)
 vertices.setXYZ(at+1,p.x-x+z,plane,p.z-z-x)
 vertices.setXYZ(at+2,q.x+x+z,plane,q.z+z-x)
 vertices.setXYZ(at+3,q.x+x-z,plane,q.z+z+x)
 let a=k*level
 metrics.setXYZW(at,-1,-edge,half,a)
 metrics.setXYZW(at+1,1,-edge,half,a)
 metrics.setXYZW(at+2,1,edge,half,a)
 metrics.setXYZW(at+3,-1,edge,half,a)
 at+=4
 }
 return {
 begin(){at=0},
 cast(a,d){
 if(d>21||a.high||a.hp<=0&&d>14)return
 let spot=bayLights[0]
 bulb.copy(spot.position)
 let dist=Math.hypot(a.position.x-bulb.x,a.position.z-bulb.z)
 lit=bulb.y>2.8?(1-ease(dist,1.22,5.07))*clamp(spot.intensity/16,0,1):0
 level=(.198+.155*lit)*(1-ease(d,11.5,21))
 plane=woods&&atBooth(a.position)?.021:.011
 light.copy(sun.position).sub(sun.target.position).multiplyScalar((woods?.064:.039)*(1-lit))
 if(a.hp<=0){
 let close=a.landed?1:ease((clock-a.down)/a.fallDuration,.56,.898)
 light.multiplyScalar(1-.847*close)
 level*=woods?1+.307*close:.136+1.11*close
 }
 limb(a.root,a.head,.294,.98)
 limb(a.head,a.head,.186,.87)
 for(let i=0;i<2;i++){
 let {hip,knee,boot}=a.legs[i]
 limb(hip,knee,.16,.99);limb(knee,boot,.136,1.19)
 limb(a.arms[i],a.elbows[i],.117,.83);limb(a.elbows[i],a.hands[i],.097,.81)
 }
 if(!a.collected&&(a.hp>0||!a.drop))limb(a.rifle,a.flash,.081,.781)
 },
 end(){
 shadow.visible=at>0
 if(!at)return
 buffer.setDrawRange(0,at*1.5);vertices.needsUpdate=metrics.needsUpdate=true
 }}
}
const movingShadows=patrolShadows()
const eyeDir=new V(),actorDelta=new V()
function animateActors(camera=c){
 visorLight.value=woods?1-duskShift.value:0
 movingShadows.begin()
 if(woods)camera.getWorldDirection(eyeDir)
 for(let {batch} of actorBatches.values())batch.count=0
 for(let a of (echoLayer()?[...bots,...fallen,...echoLayer().extras()]:[...bots,...fallen])){
 // Stop skinning distant bodies in dense fog. Physics, AI and all
 // off-camera sounds remain active even for patrols behind the player.
 let dist=actorDelta.copy(a.position).sub(camera.position).length()
 a.visible=!woods||dist<(expedition?(a.hp>0?62:36):(a.hp>0?34:26))&&actorDelta.dot(eyeDir)>-3.21
 if(expedition?.suppressModel?.(a))a.visible=false
 if(!a.visible)continue
 a.halo.visible=a.flash.visible&&!echoLayer()?.prefs.noFlash
 if(a.halo.visible)a.halo.scale.setScalar(.83+.32*Math.sin(clock*81+a.home))
 a.updateMatrixWorld(true)
 if(woods||a.hp<=0)movingShadows.cast(a,dist)
 for(let {m,group,gun} of a.parts){
 if(gun&&(a.collected||a.unarmed))continue
 let {batch,colors}=group,i=batch.count++
 batch.setMatrixAt(i,m.matrixWorld)
 if(colors[i]!==m.material){
 batch.setColorAt(i,m.material.color);colors[i]=m.material
 batch.instanceColor.needsUpdate=true
 }
 }
 }
 movingShadows.end()
 for(let {batch} of actorBatches.values())batch.instanceMatrix.needsUpdate=true
}

// Shared chamfered fabric geometry avoids a separate draw per pouch.
const softPanel=new T.BoxGeometry(1,1,1,3,3,3)
{
 let {position:p,normal:n}=softPanel.attributes
 for(let i=0;i<p.count;i++){
 let v=new V().fromBufferAttribute(p,i)
 for(let k of ['x','y','z'])if(Math.abs(v[k])<.4)v[k]*=2.03
 let center=v.clone().clampScalar(-.337,.337),dir=v.sub(center).normalize()
 p.setXYZ(i,center.x+.163*dir.x,center.y+.163*dir.y,center.z+.163*dir.z)
 n.setXYZ(i,dir.x,dir.y,dir.z)
 }
}
softPanel.webbing=true
softPanel.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(softPanel.attributes.position.count*3).fill(1),3))
// Retain the head, torso and lower body from the existing mesh. The old
// sleeves were welded in a fixed carry pose. Knit separate rounded sections
// onto the articulated elbows and add the player's fitted glove surfaces
// in the same indexed skin. One draw still renders the complete uniform.
const elbowBind=[new V(-.033,-.227,.132),new V(-.097,-.227,.183)]
const gripBind=[new V(-.111,.42,.282),new V(-.096,.44,.489)]
function tailorUniform(){
 const src=bodyGeo.attributes,tri=bodyGeo.index.array
 const data={position:[],normal:[],uv:[],color:[],skinIndex:[],skinWeight:[],clothPart:[]}
 let index=[],use=new Int32Array(src.position.count).fill(-1)
 function old(v){
 if(use[v]>=0)return use[v]
 use[v]=data.clothPart.length;data.clothPart.push(0)
 for(let key of Object.keys(src)){
 let attr=src[key],count=attr.itemSize
 for(let j=0;j<count;j++)data[key].push(attr.array[count*v+j]/(attr.normalized?127:1))
 }
 return use[v]
 }
 function sleeveVertex(v){
 let k=src.skinIndex.getX(v)
 return (k===3||k===4)&&(src.position.getZ(v)>.043||src.position.getY(v)<1.421)
 }
 for(let i=0;i<tri.length;i+=3){
 let j=tri[i],k=tri[i+1],l=tri[i+2]
 if(!sleeveVertex(j)&&!sleeveVertex(k)&&!sleeveVertex(l))index.push(old(j),old(k),old(l))
 }
 function vertex(p,n,u,v,shade,kind,bone,second,weight){
 data.position.push(p.x,p.y,p.z);data.normal.push(n.x,n.y,n.z)
 data.uv.push(u,v);data.color.push(shade,shade,shade)
 data.clothPart.push(kind);data.skinIndex.push(bone,second,0,0)
 data.skinWeight.push(1-weight,weight,0,0)
 }
 function fabric(start,end,bone,child,profile,kind,side){
 let dir=end.clone().sub(start),length=dir.length()
 dir.normalize()
 let tangent=new V().crossVectors(crossHand,dir).normalize(),across=new V().crossVectors(dir,tangent)
 const bands=14,begin=data.clothPart.length
 for(let i=0;i<profile.length;i++){
 let [h,w,tone,blend=0]=profile[i]
 let slope=profile[Math.max(i-1,0)],next=profile[Math.min(i+1,profile.length-1)]
 let tilt=clamp((next[1]-slope[1])/((next[0]-slope[0])*length),-1.85,1.85)
 for(let j=0;j<bands;j++){
 let angle=Math.PI*2*j/bands
 let ripple=.046*Math.sin(3*angle+h*5)+.041*Math.cos(7*angle-4*h)+.019*Math.sin(angle*3+h*18)
 let fold=.009*Math.sin(2*angle+h*4)+.004*Math.sin(angle*4-h*8)
 let n=tangent.clone().multiplyScalar(Math.cos(angle)).addScaledVector(across,Math.sin(angle)*.912)
 let p=start.clone().addScaledVector(dir,h*length+fold).addScaledVector(n,w*(1+ripple))
 n.addScaledVector(dir,-tilt).normalize()
 vertex(p,n,p.x+.267*p.z,p.y+.39*p.z,tone*(1+1.53*ripple),kind,bone,child,blend)
 if(i){
 let k=begin+i*bands+j,l=begin+i*bands+(j+1)%bands
 index.push(k-bands,l-bands,k,k,l-bands,l)
 }
 }
 }
 }
 for(let i=0;i<2;i++){
 let sign=2*i-1,shoulder=new V(.21*sign,1.48,-.05)
 let elbow=shoulder.clone().add(elbowBind[i]),grip=gripBind[i].clone().add(new V(0,.96,0))
 // The sleeve rolls over the bicep, bunches at the inside elbow and
 // tapers into a dark elastic cuff. Adjacent caps hide deep bends.
 fabric(shoulder,elbow,3+i,11+i,[
 [-.347,.019,.51],[-.248,.082,.89],[-.12,.106,1],[.045,.118,1.08],[.224,.108,.91],
 [.33,.111,.97],[.36,.104,.75],[.404,.111,.99],[.62,.098,.92],[.718,.1,.93],
 [.802,.091,.67],[.851,.103,.946,.054],[.946,.095,.83,.139],[1.12,.066,.72,.39],[1.235,.015,.58,.48]
 ],1,sign)
 fabric(elbow,grip,11+i,13+i,[
 [-.21,.014,.6],[-.137,.065,.86],[-.025,.09,.97],[.114,.094,.97],[.232,.091,.94],
 [.331,.079,.76],[.36,.083,.97],[.432,.079,.94],[.48,.074,.87],[.553,.079,.977,.053],
 [.634,.066,.72,.12],[.688,.073,.91,.22],[.744,.062,.84,.29],[.795,.065,.687,.48],
 [.827,.054,.68,.66],[.887,.043,.58,.92]
 ],1,sign)
 fabric(elbow,grip,11+i,13+i,[[.758,.056,.66,.4],[.803,.065,.91,.58],[.822,.062,.676,.71],
 [.846,.065,1,.79],[.902,.055,.984,.94],[.934,.054,.7,1],[.988,.031,.68,1]],2,sign)
 // Remap each glove into the rifle's scale and handedness. The trigger
 // finger and the support fingers still curl separately from the palms.
 let template=i?supportTemplate:triggerTemplate
 template.updateMatrixWorld(true)
 template.traverse(o=>{
 if(!o.isMesh)return
 let offset=data.clothPart.length,part=o.geometry,attr=part.attributes
 let flex=i?o.parent!==template:o.parent===template.children[0]
 let m=o.matrixWorld
 for(let k=0;k<attr.position.count;k++){
 let pt=new V().fromBufferAttribute(attr.position,k).applyMatrix4(m).multiply(new V(-.818,.819,-.818)).add(grip)
 let normal=new V().fromBufferAttribute(attr.normal,k).transformDirection(m)
 normal.x*=-1;normal.z*=-1
 let tint=clamp(attr.color.getY(k)*46,.23,1.721)
 vertex(pt,normal,pt.x+.4*pt.z,pt.y,tint,3,13+i,15+i,flex?.71:0)
 }
 for(let idx of part.index.array)index.push(offset+idx)
 })
 }
 for(let key of Object.keys(data)){
 let n=key==='clothPart'?1:src[key].itemSize
 let Attr=key==='skinIndex'?T.Uint8BufferAttribute:T.Float32BufferAttribute
 bodyGeo.setAttribute(key,new Attr(data[key],n))
 }
 bodyGeo.setIndex(index)
 bodyGeo.computeBoundingSphere()
}
tailorUniform()
const fieldKits=[0x655f47,0x475046,0x705841]
// The cloth is evaluated in the bind pose so its pattern moves with the skin.
// Keep the original atlas for seams, scuffs and creases, glaze it with twill
// on the vest and sleeves, and use a denser weave below the belt.
const uniforms=[0xada787,0x979f94,0xbfa489,0x818e9b].map(tint=>{
 let m=armor.clone();m.color.setHex(tint);m.specular.setScalar(.009);m.shininess=9
 m.onBeforeCompile=shader=>{
 shader.uniforms.weave={value:surfaceMap}
 shader.vertexShader='attribute float clothPart; varying float section; varying vec3 fitPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 fitPosition=position;section=clothPart;
 `)
 shader.fragmentShader='uniform sampler2D weave; varying float section; varying vec3 fitPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 cut=fitPosition;
 vec2 fabric=vec2(cut.x+.52*cut.z,cut.y+cut.z*.13);
 vec3 warp=texture2D(weave,fabric*.91).rgb;
 vec2 twill=fabric*vec2(3.35,4.1)+.09*vec2(warp.r,warp.b);
 float field=texture2D(weave,twill).r;
 float grain=texture2D(weave,fabric*5.4).b;
 float stain=smoothstep(.39,.44,field*.73+warp.r*.27);
 vec3 khaki=mix(vec3(.185,.17,.123),vec3(.334,.306,.232),stain);
 khaki=mix(khaki,vec3(.069,.075,.059),smoothstep(.52,.573,warp.b*.40+field*.6));
 float upper=smoothstep(.955,1.106,cut.y);
 vec3 webbing=mix(vec3(.335,.392,.4),vec3(1.13,1.046,1.005),upper);
 float lightness=dot(diffuseColor.rgb,vec3(.58,.32,.1));
 float creases=.44+.33*grain+.18*warp.r;
 vec3 stained=khaki*webbing*creases*(.49+2.31*lightness);
 float glove=1.-smoothstep(.332,.405,cut.z);
 float kit=smoothstep(.07,.28,cut.y)*(1.-smoothstep(1.515,1.599,cut.y))*glove;
 diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.233,.251,.268),stained,kit);
 if(section>.5){
 vec3 dye=khaki*vec3(.733,.786,.731)*(.36+.316*grain+.15*warp.r);
 if(section>1.5)dye=vec3(.051,.057,.044)*(.36+.64*grain);
 if(section>2.5)dye=vec3(.037,.039,.035)*(.65+.6*grain);
 diffuseColor.rgb=dye;
 }
 `)
 }
 return m
})
// The mask, helmet, straps and carrier share one instanced material. Sampling
// in object metres keeps the stitch size constant when a pouch is resized.
const webbingPaint=new T.MeshPhongMaterial({vertexColors:true,specular:0x141617,shininess:13})
webbingPaint.onBeforeCompile=shader=>{
 shader.uniforms.fiberMap={value:surfaceMap}
 shader.vertexShader='varying vec3 localKit; varying vec3 clothSide;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 vec3 measure=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 localKit=position*measure;
 clothSide=normal;
 `)
 shader.fragmentShader='uniform sampler2D fiberMap; varying vec3 localKit; varying vec3 clothSide;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 clothN=abs(normalize(clothSide));
 vec2 mill=vec2(localKit.x+.69*localKit.z,localKit.y+.44*localKit.z);
 vec3 thread=texture2D(fiberMap,mill*vec2(8.4,11.24)).rgb;
 vec3 dye=texture2D(fiberMap,mill*2.47).rgb;
 float nap=mix(thread.r,thread.b,.75);
 float spread=.59+.33*nap+.37*dye.r;
 float high=1.-max(max(clothN.x,clothN.y),clothN.z);
 float scratch=pow(max(0.,thread.g-.55),2.);
 float mask=smoothstep(.39,.53,.68*dye.r+.32*thread.r);
 diffuseColor.rgb*=spread*(.774+.349*mask)+.57*high;
 diffuseColor.rgb+=vec3(.223,.212,.184)*high*(.15+.48*nap+scratch);
 `)
}
// One curved sweep can describe a fabric hem, the rolled edge of a helmet
// or the padding on a carrier. Per-ring shading keeps the folds legible
// at a distance without adding extra shadow passes.
function kitForm(){
 const point=[],tone=[],index=[]
 function vertex(x,y,z,k){
 point.push(x,y,z);tone.push(k,k,k)
 }
 function sheet(around,rows,sample,loop=true){
 let base=point.length/3,n=loop?around:around+1
 for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
 vertex(...sample(j/around,i))
 if(i===0||(!loop&&j===around))continue
 let a=base+(i-1)*n+j,b=a-j+(j+1)%n
 index.push(a,b,a+n,a+n,b,b+n)
 }
 }
 function shape(profile,angle=24,warp=null){
 sheet(angle,profile.length,(f,i)=>{
 let [y,w,d,z,k]=profile[i],a=2*Math.PI*f,x=Math.sin(a),t=Math.cos(a)
 let v=[w*x,y,z+d*t,k]
 if(warp)warp(v,x,t,i,a)
 return v
 })
 }
 function pad(x,y,z,w,h,d,k=1,tilt=0,roll=0,swing=0){
 let {position:p}=softPanel.attributes,q=new V(),start=point.length/3
 let rot=new T.Quaternion().setFromEuler(new T.Euler(tilt,swing,roll)),size=new V(w,h,d)
 for(let i=0;i<p.count;i++){
 q.fromBufferAttribute(p,i).multiply(size).applyQuaternion(rot)
 vertex(x+q.x,y+q.y,z+q.z,k*(.967+.116*p.getY(i)))
 }
 for(let i of softPanel.index.array)index.push(start+i)
 }
 function finish(){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(point,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();g.webbing=true
 return g
 }
 return {shape,sheet,pad,finish}
}
const helmetMesh=(()=>{
 let shell=kitForm()
 shell.shape([[.043,.109,.14,-.02,.192],[.044,.127,.155,-.014,.18],
 [.05,.13,.156,-.014,.39],[.055,.13,.156,-.014,.46],[.058,.128,.154,-.014,.34],
 [.06,.128,.153,-.014,.83],[.078,.126,.154,-.014,.91],[.085,.125,.152,-.016,.94],
 [.085,.13,.154,-.016,.13],[.106,.129,.155,-.016,.28],[.109,.126,.154,-.016,.59],
 [.112,.125,.154,-.016,.76],[.137,.123,.149,-.021,1],
 [.168,.114,.135,-.021,.95],[.197,.095,.111,-.022,1.04],
 [.217,.067,.078,-.023,1],[.228,.035,.042,-.024,1.07],[.232,0,0,-.023,1]],32,
 (v,x,z,i,a)=>{
 v[1]+=(.034*ease(z,.2,.94)+.026*ease(Math.abs(x),.79,.967)-.018*ease(-z,.16,.737))*(1-ease(i,4,14))
 v[2]+=.015*ease(z,.91,1)*(1-ease(i,4,8))
 if(i>4&&i<17){
 v[3]*=1+.091*Math.cos(a*12)+.085*Math.sin(i*4+a*6)
 v[0]+=.0012*Math.sin(a*9+i)
 }
 })
 // Web keepers, lower rim fasteners and a low profile front plate.
 for(let j of [-1,1]){
 shell.pad(.095*j,.125,.082,.022,.056,.012,.42,-.04,-.077*j,.83*j)
 shell.pad(.098*j,.121,-.121,.023,.074,.014,.491,.12,.08*j,-.79*j)
 shell.pad(.119*j,.13,-.027,.021,.042,.053,.411,0,.17*j)
 shell.pad(.132*j,.139,-.03,.006,.012,.012,.19)
 shell.pad(.042*j,.114,.134,.012,.079,.01,.47,-.12,.095*j,.31*j)
 }
 shell.pad(0,.151,.127,.071,.059,.01,.266,-.363)
 shell.pad(0,.147,.135,.043,.052,.012,.79,-.31)
 shell.pad(0,.151,.142,.027,.034,.012,.119,-.312)
 shell.pad(0,.159,.151,.028,.008,.008,.467,-.35)
 return shell.finish()
})()
const maskMesh=(()=>{
 let head=kitForm()
 head.shape([[-.163,.095,.082,-.023,.369],[-.133,.097,.103,-.02,.58],
 [-.116,.09,.107,-.017,.72],[-.108,.08,.109,-.014,.91],[-.094,.077,.104,-.01,.58],
 [-.082,.082,.109,-.006,.81],[-.07,.082,.119,-.006,.88],
 [-.065,.084,.116,-.006,.64],[-.061,.085,.121,-.006,.98],
 [-.04,.092,.119,-.005,.697],[-.034,.094,.123,-.005,.97],
 [-.028,.095,.116,-.005,.682],[-.012,.102,.119,-.006,.952],
 [.004,.102,.119,-.006,.76],[.023,.102,.119,-.007,.94],
 [.039,.102,.117,-.008,.611],[.077,.104,.117,-.006,.65],[.116,.099,.113,-.01,.35]],32,(v,x,z,i,a)=>{
 let front=ease(z,.34,.92),nose=ease(z,.939,1)*ease(i,9,13)*(1-ease(i,13,16))
 v[2]+=.022*nose
 v[1]+=.008*Math.sin(a*2+i*.29)*(1-ease(i,11,15))+.005*front
 v[3]*=.88+.168*Math.cos(3*a+i*.48)+.048*Math.sin(9*a+i)
 if(i<9){v[2]+=.0034*Math.sin(3*a+1.53*i)*front;v[0]+=.003*Math.cos(4*a+.63*i)}
 })
 return head.finish()
})()
function visorBand(rim){
 let visor=kitForm(),layers=rim?[[-1,-.019,.21],[-1,.001,.87],[-.87,.004,1],[-.77,.003,.7],[.77,.003,.56],[.89,.004,.91],[1,.001,.92],[1,-.016,.39]]:[[-1,0,1],[-.74,.002,1],[-.21,.004,1],[.51,.003,1],[1,0,1]]
 visor.sheet(30,layers.length,(v,i)=>{
 let [h,inset,k]=layers[i],x=v*2-1,side=Math.abs(x)
 let chin=.019*(1-ease(side,0,.294)),top=.077-.005*side*side
 let bottom=.008+chin+.016*ease(side,.73,1)
 let wx=x*(rim?.108:.105)
 let y=T.MathUtils.lerp(bottom,top,.5+.5*h*(rim?1:.86))
 let z=.14-.071*side**2.21-.006*h*h+inset+(rim?0:.002)
 return [wx,y,z,k]
 },false)
 return visor.finish()
}
const maskFrame=visorBand(true),lenses=visorBand(false)
const visorLight={value:0}
goggles.color.setHex(0x161d1c);goggles.specular.setHex(0x757e76);goggles.shininess=46
goggles.onBeforeCompile=shader=>{
 shader.uniforms.tintHorizon={value:s.fog.color}
 shader.uniforms.woodsLight=visorLight
 shader.uniforms.dustLens={value:surfaceMap}
 shader.fragmentShader='uniform vec3 tintHorizon; uniform float woodsLight; uniform sampler2D dustLens;\n'+shader.fragmentShader.replace('#include <envmap_fragment>',`
 vec3 reflectWorld=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float arch=reflectWorld.y+.06*reflectWorld.x;
 vec2 u=reflectWorld.xy*vec2(1.48,.16);
 float trees=smoothstep(.29,.64,texture2D(dustLens,u).r);
 float sky=smoothstep(.01,.24,arch-trees*woodsLight*.34);
 float line=exp(-abs(arch-.32)*23.)+.21*exp(-abs(arch-.13)*74.);
 float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
 outgoingLight+=tintHorizon*vec3(.88,.85,.77)*(.012+(.142-.065*woodsLight)*sky+.189*line+.137*edge);
 `)
}
function headwear(a,pad){
 let h=a.head,web=a.elite?0x37434d:fieldKits[a.voice]
 a.wrap=mesh(maskMesh,0,0,0,1,1,1,[0x414338,0x3a403c,0x514233][a.voice],h)
 mesh(helmetMesh,0,0,0,1,1,1,web,h).scale.setScalar(a.elite?1.093:1)
 mesh(maskFrame,0,0,0,1,1,1,0x292a24,h)
 mesh(lenses,0,0,0,1,1,1,goggles,h)
 for(let j of [-1,1]){
 pad(h,j*.102,.046,.079,.015,.041,.041,0x353732).rotation.y=.439*j
 pad(h,j*.08,-.03,.051,.02,.116,.021,0x57553e).rotation.x=-.375
 }
}
// Reuse the large profiles of the hero model. The close view's tiny bolts,
// internal mechanism and bevel rings stay out of the crowd draw list.
const patrolAK=(()=>{
 let src=ak.body.children[0].geometry,idx=src.index.array
 let {position:p,finish:f}=src.attributes
 let colors=[0x393c3d,0x212427,0x7d7d7c,0x9c5931,0x764331,0x121417,0xcd9951,0xb17043].map(x=>new T.Color(x))
 let points=[],color=[],mapping=new Map(),index=[]
 let snap=v=>Math.round(v*205)

 for(let i=0;i<idx.length;i+=3){
 let tri=[]
 for(let k=0;k<3;k++){
 let v=idx[i+k],x=snap(p.getX(v)),y=snap(p.getY(v)),z=snap(p.getZ(v)),key=x+','+y+','+z
 let target=mapping.get(key)
 if(!target){
 let col=colors[f.getX(v)].clone().multiplyScalar(f.getZ(v)*(.93+.19*f.getY(v)))
 target={slot:points.length/3,bright:col};mapping.set(key,target)
 points.push(-.811*x/205,y*.817/205+.008,-.811*z/205)
 color.push(col.r,col.g,col.b)
 }
 tri.push(target.slot)
 }
 if(tri[0]!==tri[1]&&tri[0]!==tri[2]&&tri[1]!==tri[2])index.push(...tri)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))

 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere()
 return geo
})()
// The carrier and compression straps are stamped once. Use one batch for
// the whole patrol, with real relief on the buckles and loops.
const carrierMesh=(()=>{
 let pouch=kitForm(),pad=pouch.pad
 pad(0,.284,.117,.361,.338,.103,.713)
 pad(0,.302,-.163,.328,.373,.121,.85)
 pad(0,.253,-.205,.287,.285,.083,.772)
 pad(0,.375,-.223,.243,.105,.051,.993,.061)
 pad(0,.185,-.233,.218,.121,.046,.584,-.111)
 for(let j=0;j<4;j++){
 let y=.23+j*.047
 pad(0,y,.168,.315,.027,.015,.45)
 pad(0,y+.009,.176,.307,.003,.004,1.52)
 pad(0,y-.01,.176,.307,.003,.004,.71)
 pad(0,y,-.252,.281,.019,.017,.432)
 }
 for(let j of [-1,1]){
 let x=.114*j
 pad(x,.376,.145,.059,.315,.059,.642,0,-j*.138)
 pad(x,.464,.151,.038,.177,.027,.882,.22,-j*.135)
 pad(x,.395,.176,.067,.059,.023,.146,-.014,-j*.102)
 pad(x,.402,.19,.043,.035,.014,.816,-.014,-j*.102)
 pad(x,.381,.196,.041,.008,.01,.369,-.014,-j*.102)
 pad(x,.298,.181,.057,.088,.024,.981,0,-j*.074)
 pad(x,.303,-.245,.037,.349,.024,.653,.041,.081*j)
 pad(x,.428,-.246,.05,.028,.022,.159)
 pad(x,.426,-.257,.036,.018,.019,.819)
 pad(x,.177,-.251,.048,.041,.028,.241,-.107)
 pad(x,.183,-.261,.035,.017,.018,.871,-.107)
 }
 // Pouches taper around the waist, clear of the bent thighs.
 for(let j of [-1,0,1]){
 let x=.107*j,z=.181-.006*Math.abs(j),turn=.113*j
 pad(x,.175,z,.103,.175,.073,.29,0,.025*j,turn)
 pad(x,.167,z+.009,.097,.134,.066,.667,-.035,.022*j,turn)
 pad(x,.213,z+.032,.102,.077,.036,.99,-.103,.018*j,turn)
 pad(x,.18,z+.051,.089,.009,.009,.474,-.103,0,turn)
 pad(x,.179,z+.053,.027,.064,.009,.623,-.018,.016*j,turn)
 pad(x,.157,z+.057,.033,.026,.01,.291,.077,.016*j,turn)
 pad(x,.159,z+.062,.021,.011,.007,1.24,.077,.016*j,turn)
 }
 return pouch.finish()
})()
function finishRifle(m){
 m.vertexColors=true
 m.onBeforeCompile=shader=>{
 shader.uniforms.etch={value:surfaceMap}
 shader.vertexShader='varying vec3 partPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n partPos=position;')
 shader.fragmentShader='uniform sampler2D etch; varying vec3 partPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 metal=vec2(partPos.z,partPos.y+.58*partPos.x);
 vec3 steel=texture2D(etch,metal*3.15+vec2(.43,.27)).rgb;
 float fibre=texture2D(etch,metal*vec2(2.11,26.)).r;
 float wood=smoothstep(.025,.084,diffuseColor.r-diffuseColor.b);
 diffuseColor.rgb*=.66+.45*steel.r+.19*fibre+.97*wood*(fibre-.411);
 diffuseColor.rgb+=vec3(.164,.178,.193)*steel.g*smoothstep(.49,.77,steel.r)*(1.-wood);
 `)
 }
}
// Profiled plates follow the actual joints, including during a fall. The
// sleeve bands and raised helmet rim remain readable through the rain.
const plateShapes=(()=>{
 const shell=kitForm(),collar=kitForm(),vest=kitForm(),guard=kitForm()
 shell.shape([[-.159,.073,.094,.055,.39],[-.147,.1,.122,.053,.341],
 [-.129,.104,.121,.052,.82],[-.083,.112,.125,.036,.91],[-.015,.116,.128,.019,1],
 [.044,.104,.114,-.001,1.06],[.078,.089,.091,-.011,1.13],[.108,.048,.069,-.015,.98],[.116,0,0,0,1]],18)
 collar.shape([[.401,.204,.178,-.024,.3],[.472,.221,.197,-.04,.7],[.569,.178,.163,-.025,1],
 [.578,.159,.133,-.019,.419],[.536,.105,.1,-.018,.25]],20,(v,x,z)=>{
 v[1]+=.074*Math.max(-z,0)-.041*Math.max(z,0)
 })
 vest.shape([[.237,.193,.184,-.018,.39],[.266,.224,.221,-.02,.54],[.314,.218,.227,-.019,.89],
 [.386,.202,.217,-.021,1.04],[.493,.14,.185,-.024,1.07],[.495,.119,.161,-.021,.64]],22)
 for(let j of [-1,1]){
 vest.pad(.062*j,.35,.189,.131,.137,.036,1.23,0,-.01*j,.24*j)
 vest.pad(.164*j,.379,.112,.051,.223,.083,.831,0,-.23*j,.49*j)
 vest.pad(.162*j,.218,.137,.058,.136,.119,.82,.12,-.06*j,.68*j)
 guard.pad(.055*j,-.042,.105,.09,.099,.046,.813,.35,.261*j,.48*j)
 }
 for(let i=0;i<3;i++){
 vest.pad(0,.299+i*.035,.217,.177,.011,.011,.474)
 guard.pad(0,-.023-.014*i,.144,.071-.008*i,.008,.014,.323,.13)
 }
 return {shell:shell.finish(),collar:collar.finish(),vest:vest.finish(),guard:guard.finish()}
})()
function heavyPlates(a,pad){
 const steel=0x4a5760,edge=0x23292d,band=0xe8a247,plate=0x3a464e
 let b=a.chest,h=a.head,gun=a.rifle
 mesh(plateShapes.collar,0,0,0,1,1,1,edge,b)
 mesh(plateShapes.vest,0,0,0,1,1,1,steel,b)
 mesh(plateShapes.guard,0,0,0,1,1,1,plate,h)
 pad(h,0,.13,.141,.139,.065,.039,edge).rotation.x=-.12
 pad(h,0,.136,.161,.09,.021,.006,band).rotation.x=-.12
 for(let j of [-1,1]){
 let i=(j+1)/2,arm=a.arms[i]
 mesh(plateShapes.shell,j*.04,-.012,0,1,1,1,steel,arm)
 pad(arm,j*.132,-.049,.042,.047,.139,.153,plate).rotation.z=.17*j
 pad(arm,j*.059,-.079,.145,.157,.046,.029,band).rotation.y=j*.34
 pad(arm,j*.147,-.087,.032,.022,.046,.178,band).rotation.z=.17*j
 pad(arm,j*.143,-.011,.055,.032,.021,.064,edge)
 pad(a.legs[i].knee,0,-.049,.126,.135,.161,.046,steel).rotation.x=-.15
 pad(a.legs[i].hip,j*.051,-.192,.089,.137,.197,.052,plate).rotation.y=j*.559
 pad(h,j*.117,.007,.05,.052,.119,.084,plate).rotation.x=-.14
 pad(h,j*.119,.117,.048,.018,.026,.104,band).rotation.y=.467*j
 pad(b,.136*j,.311,.168,.032,.091,.036,edge)
 }
 // A longer muzzle shroud, ribbed fore-end and a compact optic.
 for(let [z,len,d,col] of [[.618,.129,.048,edge],[.661,.02,.054,steel],[.682,.013,.049,plate],[.69,.004,.03,0x111113],[.087,.089,.056,edge],[.114,.021,.061,plate]]){
 cyl(0,z<.4?.102:.012,z,d,len,d,col,gun).rotation.x=Math.PI/2
 }
 box(0,.073,.086,.042,.043,.071,steel,gun)
 for(let i=0;i<7;i++)box(0,.01,.171+.023*i,.071,.083,.014,plate,gun)
 a.flash.position.z=a.halo.position.z=.721
}
function outfit(a){
 let type=a.voice,web=a.elite?0x3b454c:fieldKits[type],rubber=0x242722,thread=0x97845d
 let h=a.head,b=a.chest
 let pad=(p,x,y,z,w,d,l,col)=>mesh(softPanel,x,y,z,w,d,l,col,p)
 headwear(a,pad)
 if(a.elite)heavyPlates(a,pad)
 // Curved brow and headset, with a pivoting microphone on the radio operator.
 for(let j of [-1,1]){
 pad(h,j*.111,.051,-.045,.045,.112,.088,rubber)
 pad(h,j*.131,.049,-.046,.019,.078,.054,web)
 box(j*.105,.136,-.033,.025,.024,.152,rubber,h)
 box(j*.11,.11,-.102,.023,.039,.053,thread,h).rotation.x=.24
 box(j*.085,.002,.013,.014,.124,.019,rubber,h).rotation.x=-.56
 pad(b,.124*j,.35,.123,.069,.31,.046,web).rotation.z=-j*.13
 pad(b,.131*j,.321,.152,.06,.038,.017,rubber)
 let arm=a.arms[(j+1)/2]
 pad(arm,.079*j,-.074,.066,.032,.086,.087,web).rotation.x=-.49
 box(.098*j,-.069,.072,.006,.018,.061,type===1?0xc2b17b:0x292c29,arm).rotation.x=-.48
 let leg=a.legs[(j+1)/2]
 pad(leg.knee,0,-.032,.077,.141,.162,.063,web).rotation.x=-.16
 pad(leg.knee,0,-.028,.102,.11,.115,.04,rubber).rotation.x=-.16
 pad(leg.hip,.091*j,-.166,-.013,.062,.177,.145,web)
 }
 mesh(carrierMesh,0,0,0,1,1,1,web,b)
 if(type===1){
 pad(b,-.171,.346,-.184,.103,.199,.111,rubber)
 cyl(-.173,.576,-.191,.009,.306,.009,rubber,b).rotation.z=.1
 box(-.115,.009,.033,.014,.014,.14,rubber,h).rotation.x=.42
 pad(h,-.099,-.022,.099,.052,.03,.031,rubber)
 }else if(type===2){
 pad(b,.169,.136,-.129,.127,.136,.146,web)
 pad(h,0,.116,-.172,.13,.075,.047,rubber)
 }
}
// Visibility is sampled from eye height. A patrol remembers a contact and
// can investigate the noise, but cannot fire through an opaque obstruction.
const lookRay=new T.Raycaster()
function observes(a){
 let eyePoint=a.position.clone().add(new V(0,1.55-.65*a.duck,0))
 let d=c.position.clone().sub(eyePoint),far=d.length()
 lookRay.set(eyePoint,d.normalize());lookRay.far=far-.19
 return !lookRay.intersectObjects([...solid,...dynamic],false).some(h=>h.object.fragile!=='glass')
}
// Static path field for the fallen timber and the truck. Runtime checks
// retain crates, other actors and the player's collision radius.
const gridSize=.455,cols=33,rows=173
const trailGrid=new Uint8Array(cols*rows),queue=new Int16Array(cols*rows),came=new Int16Array(cols*rows)
const gridX=n=>(n%cols-16)*gridSize,gridZ=n=>Math.floor(n/cols)*gridSize+111.4
const gridCell=(x,z)=>clamp(Math.round(x/gridSize)+16,0,cols-1)+clamp(Math.round((z-111.4)/gridSize),0,rows-1)*cols
function mapPasses(){
 for(let i=0;i<trailGrid.length;i++){
 let x=gridX(i),z=gridZ(i)
 trailGrid[i]=forestSolid.some(o=>inWay(o,x,z,.398))?0:1
 }
}
function navigate(a,x,z){
 if(expedition)return expedition.path(a,x,z)
 if(rangeSystems&&a.team)return rangeSystems.path(a,x,z)
 let p=a.position
 function outside(x,z){return dynamic.some(o=>inWay(o,x,z,.375))}
 let n=gridCell(p.x,p.z),dest=gridCell(x,z)
 if(a.repath>clock&&a.hop!==undefined){
 let u=gridX(a.hop),v=gridZ(a.hop)
 if(Math.hypot(u-p.x,v-p.z)>.29)return [u,v]
 }
 a.repath=clock+.235;a.hop=undefined
 let len=Math.hypot(p.x-x,p.z-z),blocked=false
 if(len<.25)return [x,z]
 for(let step=.28;step<len+.18;step+=.31){
 let t=Math.min(1,step/len),u=p.x+(x-p.x)*t,v=p.z+(z-p.z)*t
 if(!trailGrid[gridCell(u,v)]||outside(u,v)){blocked=true;break}
 }
 if(!blocked)return [x,z]
 came.fill(-1);came[n]=n;queue[0]=n
 let stop=n,dist=Infinity
 for(let i=0,end=1;i<end;i++){
 let cur=queue[i],d=(gridX(cur)-x)**2+(gridZ(cur)-z)**2
 if(d<dist){dist=d;stop=cur}
 if(cur===dest)break
 for(let off of [1,-1,cols,-cols,1+cols,cols-1,1-cols,-1-cols]){
 let other=cur+off
 if(!trailGrid[other]||came[other]!==-1||Math.abs(other%cols-cur%cols)>1)continue
 let dz=Math.trunc(other/cols)-Math.trunc(cur/cols)
 if(Math.abs(off)>1&&Math.abs(off)!==cols&&(!trailGrid[cur+dz*cols]||!trailGrid[other-dz*cols]))continue
 if(outside(gridX(other),gridZ(other)))continue
 came[other]=cur;queue[end++]=other
 }
 }
 let target=stop
 while(came[stop]!==n&&stop!==n){target=stop;stop=came[stop]}
 a.hop=target
 return [gridX(target),gridZ(target)]
}
function chooseHide(a){
 let p=a.position,best=10,goal=null
 for(let o of solid){
 if(!o.takeCover&&!o.barrier)continue
 let q=o.position,sign=Math.sign(c.position.z-q.z)
 if(!sign||Math.abs(p.z-q.z)>5.9||Math.abs(q.z-c.position.z)<2.27)continue
 if(bots.some(b=>b!==a&&b.cover===o))continue
 let x=clamp(p.x,q.x-o.scale.x*.32,q.x+o.scale.x*.32),z=q.z-sign*((o.foot?.d||o.scale.z)*.5+.59)
 let d=Math.hypot(p.x-x,p.z-z)
 if(d>best||d>6||!trailGrid[gridCell(x,z)]||dynamic.some(k=>inWay(k,x,z,.36)))continue
 goal={cover:o,x,z};best=d
 }
 return goal
}
function alertSquad(a,force,source){
 if(expedition?.dawn)return expedition.inContact(a,force,source)
 if(expedition)expedition.inContact(a,force)
 if(a.alert)return
 a.alert=true;a.reactAt=clock+((force?.095:.34)+.084*a.voice)*(echoLayer()?.level?.delay??1)
 a.actionAt=clock;a.changeAt=clock+.85;a.repath=0;a.salvo=0
 a.memory.copy(c.position)
 a.wait=Math.max(.47,a.wait-.28)
 if(force)a.startle=clock
 for(let mate of bots)if(!mate.alert&&mate!==a&&mate.position.distanceToSquared(a.position)<14*14){
 mate.heard=Math.min(mate.heard,clock+.39+.123*mate.voice)
 }
}
function steerPatrol(a,dt){
 if(expedition)return expedition.patrol(a,dt)
 let p=a.position,dist=c.position.distanceTo(p)
 if(clock>=a.scanAt){
 a.scanAt=clock+.1+rand()*.057
 a.visibleTarget=dist<26&&observes(a)
 if(a.visibleTarget){
 a.memory.copy(c.position);a.lastSight=clock;a.lostContact=false
 }
 }
 let loud=dist<(quietShot?(sidearm?4.5:7.4):26)&&clock-firedAt<.64,hit=clock-a.struckAt<.85,noise=pace>.5&&!crouched&&dist<10.8
 if(!a.alert&&(loud||hit||noise||a.heard<=clock||dist<5.4||a.visibleTarget&&dist<(crouched?10.9:16.35)&&clock>.91+.21*(a.watch||0)))alertSquad(a,loud||hit)
 if(loud||noise)a.memory.copy(c.position)
 if(!a.alert&&dist<19&&!a.searchCall&&a.watch===1&&!a.visibleTarget&&pace>.66&&clock>1.42&&clock-lastSighting>7){
 a.searchCall=callout(a,'heard')
 }
 a.patrol=!a.alert
 a.moveGoal=null;a.face=null;a.takeKnee=false
 if(a.high){
 if(!a.alert)a.face=new V(p.x-3.1+Math.sin(clock*1.24)*3.5,p.y,p.z+8.6)
 else if(!a.visibleTarget)a.face=a.memory
 if(!a.jump&&a.alert&&a.visibleTarget&&!a.seen&&clock>=a.reactAt&&samples)a.seen=callout(a,'eyes')
 return
 }
 if(a.pressTo>clock||a.jump)return
 if(!a.alert){
 if(!a.route||clock>a.actionAt||p.distanceToSquared(a.route)<.115){
 a.routeIndex*=-1
 let x=clamp(a.home+a.routeIndex*(a.watch===1?1.69:1.04),-6.4,6.4)
 let z=a.rallyZ+a.routeIndex*(a.watch===0?1.84:-.77)
 a.route=new V(x,0,z);a.actionAt=clock+4.46+.5*a.voice
 a.linger=clock+(.17+a.watch*.425)
 }
 if(clock>=a.linger){
 a.moveGoal=[a.route.x,a.route.z,.89+.13*a.voice]
 }else a.face=a.route
 return
 }
 if(clock<a.reactAt)return
 if(!a.visibleTarget&&a.seen&&!a.lostContact&&clock-a.lastSight>2.25&&clock-firedAt>1.92&&clock-lastSighting>4){
 a.lostContact=callout(a,'lost')
 }
 if(a.visibleTarget&&dist<20&&!a.seen&&clock>=voiceUntil&&samples){
 if(callout(a,a.watch===1?'eyes':'contact'))a.seen=true
 }
 if(a.magTime>clock){a.takeKnee=!!a.cover;return}
 if(a.salvo>0)return
 if(!a.visibleTarget&&dist>2){
 // A short detour out of cover is preferable to running against a wall.
 let m=a.memory
 if(Math.hypot(m.x-p.x,m.z-p.z)<1.07){
 // No tracking through walls. Check the flanks of the last known position.
 if(!a.sweepAt||clock>=a.sweepAt){
 a.sweepAt=clock+1.9
 a.flank*=-1
 a.searchPoint=new V(clamp(m.x+a.flank*2.49,-6.5,6.5),0,clamp(m.z+Math.sin(clock)*2.47,112,189))
 }
 a.face=a.searchPoint
 a.moveGoal=[a.searchPoint.x,a.searchPoint.z,1.34];return
 }
 if(clock<a.hideUntil&&a.cover&&a.plan){a.takeKnee=true;return}
 a.moveGoal=[m.x,m.z,2.59];return
 }
 if(clock>=a.actionAt||!a.plan){
 let position=chooseHide(a),cover=position&&dist>5&&(a.under>clock||a.watch===1||a.bursts>0&&a.watch!==2)
 if(cover){
 a.cover=position.cover
 a.plan=[position.x,position.z,2.95]
 if(a.under>clock)a.hideUntil=Math.max(a.hideUntil,clock+.77)
 a.actionAt=clock+1.53+rand()*1.09
 }else{
 a.cover=null
 let sign=Math.sign(c.position.z-p.z)||1,toward=clamp(dist-(a.watch===0?5.71:8.18),-.56,a.watch===0?5.5:3.5)
 a.flank=rand()<.68?-a.flank:a.flank
 let x=clamp((a.watch===0?c.position.x*.38+p.x*.62:p.x)+a.flank*(a.watch===2?3.4:1.62),-6.53,6.53)
 a.plan=[x,clamp(p.z+sign*toward,112,189),a.watch===0?3.26:2.75]
 a.actionAt=clock+2.26+rand()
 }
 a.repath=0
 }
 let [x,z,rate]=a.plan
 let gap=Math.hypot(p.x-x,p.z-z)
 if(a.under>clock&&a.cover&&gap<1.04||a.cover&&clock<a.hideUntil&&gap<.91)a.takeKnee=true
 if(dist<3.32){
 let dx=c.position.x-p.x,dz=c.position.z-p.z,l=Math.max(.025,Math.hypot(dx,dz))
 a.moveGoal=[clamp(p.x+(-dx+dz*.75*a.flank)/l,-7.2,7.2),p.z+(-dz-dx*.75*a.flank)/l,1.72]
 }else if(gap>.32&&!a.takeKnee&&(a.wait>.47||a.under>clock||!a.visibleTarget))a.moveGoal=[x,z,rate]
}
function patrolVelocity(a){
 let goal=a.moveGoal
 if(!goal)return [0,0]
 let [tx,tz,rate]=goal,[x,z]=navigate(a,tx,tz)
 let dx=x-a.position.x,dz=z-a.position.z,dist=Math.hypot(dx,dz)
 const remaining=Math.hypot(tx-a.position.x,tz-a.position.z)
 let speed=(expedition?.dawn&&a.station?DawnTactics.waypointSpeed(rate,remaining,dist):Math.min(rate,remaining*3.45))/Math.max(.001,dist)
 if(expedition?.dawn&&a.station&&dist>.08&&rate>.25&&typeof DawnTactics!=='undefined'){
  // The next traversable animation waypoint drives the hips and body
  // orientation. Maintain only a separate, bounded head glance toward a
  // remembered stimulus, instead of sliding while staring at the camera.
  const facing=DawnTactics.moveFacing(a.position,{x,z},a.face,a.activityName)
  if(facing){a.navFace??=new V();a.face=a.navFace.set(facing.x,facing.y,facing.z)}
 }else if((!expedition?.dawn||!a.face)&&(a.patrol||!a.visibleTarget||a.wait>.78&&rate>2.54&&dist>1))a.face=new V(x,0,z)
 return [dx*speed,dz*speed]
}
function fieldReload(a){
 const due=a.magTime-clock,age=1.94-due
 if(!(due>0&&age>=0)){
 a.tug=0
 return 0
 }
 let down=ease(age,.138,.364)-ease(age,1.57,1.9)
 a.tug=ease(age,1.295,1.457)-ease(age,1.583,1.886)
 a.actionHandle.position.z-=.093*(ease(age,1.419,1.506)-ease(age,1.534,1.604))
 a.rifle.rotation.z-=.38*down
 a.rifle.rotation.x-=.29*down
 a.rifle.rotation.y-=.187*down
 a.head.rotation.x+=.38*down
 a.head.rotation.y-=.091*down
 a.chest.rotation.z+=.114*down
 let out=ease(age,.357,.755)-ease(age,.966,1.299)
 let item=a.boxMag
 item.position.set(-.071*out,-.062-.237*out,.091-.064*out)
 item.rotation.set(.45*out,Math.PI,.07*out)
 return down
}
// React to the nearest point on the actual bullet segment. A round stopped
// on the other side of a building cannot suppress everyone behind it.
const nearEar=new V(),passing=new V(),fireSide=new V()
function suppressNearMiss(h){
 let end=h?h.distance:72
 for(let b of bots){
 if(h?.object.bot===b||clock-b.lastNear<.674)continue
 let eye=b.head.getWorldPosition(nearEar)
 eye.y-=.183
 let along=passing.subVectors(eye,ray.ray.origin).dot(ray.ray.direction)
 if(along<0||along>end+.171||along>(expedition?53:32))continue
 let point=ray.ray.at(Math.min(end,along),passing)
 let distance=point.distanceTo(eye)
 if(distance>1.14)continue
 if(woods)alertSquad(b,true,expedition?.dawn?point:undefined)
 b.lastNear=clock;soldierStress(b,.316+.28*(1-distance))
 b.under=clock+.796;b.actionAt=clock
 b.dodge=fireSide.subVectors(eye,point).applyAxisAngle(upAxis,-b.rotation.y).x>=0?1:-1
 if(distance>.766&&b.ready>.55)continue
 b.startle=clock;b.salvo=0
 b.hideUntil=clock+.72;b.wait=Math.max(.37,b.wait)
 }
}
// Test a finite segment, without disturbing the player's active shot ray.
// Broken sections are removed by crack/smash before a blast is resolved.
const obstructionProbe=new T.Raycaster(),segmentDir=new V(),observerEye=new V(),aimRegion=new V()
function screened(from,to){
 if(expedition?.visibility&&expedition.props)return expedition.visibility.sight(from,to)
 segmentDir.subVectors(to,from)
 let span=segmentDir.length()
 if(span<.22)return false
 obstructionProbe.set(from,segmentDir.multiplyScalar(1/span))
 obstructionProbe.far=span-.081
 return obstructionProbe.intersectObjects(solid,false).some(h=>h.object.fragile!=='glass')
}
function shieldedFromBlast(pos,a){
 if(!a){
 // The player's eye and centre of mass change height when crouching.
 if(!screened(pos,c.position))return false
 return screened(pos,aimRegion.copy(c.position).setY(c.position.y*.586))
 }
 // Allow low parapets to uncover a standing soldier and protect a
 // crouching one. A full wall still transmits the noise of the blast.
 if(!screened(pos,a.head.getWorldPosition(aimRegion)))return false
 return screened(pos,a.chest.localToWorld(aimRegion.set(0,.287,0)))&&screened(pos,a.root.getWorldPosition(aimRegion))
}
function seeBuddyFall(victim){
 let buddy=null,near=13.2**2
 victim.head.getWorldPosition(aimRegion)
 for(let other of bots){
 if(other===victim||other.hp<=0)continue
 let d=victim.position.distanceToSquared(other.position)
 if(d>=near||screened(other.head.getWorldPosition(observerEye),aimRegion))continue
 near=d;buddy=other
 }
 if(!buddy)return
 victim.witness=buddy
 buddy.replyAt=clock+.48+(buddy.voice%3)*.097
 buddy.glance=victim.position.clone()
 buddy.glanceAt=clock+.091+.081*buddy.voice
 if(near<6.25**2){
 buddy.under=Math.max(buddy.under,clock+.67)
 buddy.actionAt=clock+.185
 if(!buddy.salvo)buddy.wait=Math.max(buddy.wait,.293)
 }
}
function reflex(a){
 let look=clock-a.glanceAt,blast=clock-a.shockAt,dodge=clock-a.lastNear
 if(look>=0&&look<.9&&a.glance){
 let dx=a.glance.x-a.position.x,dz=a.glance.z-a.position.z
 let angle=Math.atan2(dx,dz)-a.rotation.y
 let gesture=ease(look,0,.21)*(1-ease(look,.32,.9))*(1-.78*a.ready)
 let glance=clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-1.07,1.07)*gesture
 a.head.rotation.y+=.65*glance
 a.head.rotation.x+=.21*gesture
 a.chest.rotation.y+=.113*glance
 a.rifle.rotation.x+=.187*gesture
 }
 if(dodge>=0&&dodge<.67){
 let flinch=ease(dodge,0,.102)*(1-ease(dodge,.191,.67))
 a.chest.rotation.z-=.181*a.dodge*flinch
 a.head.rotation.x+=.121*flinch
 a.rifle.rotation.z+=.167*flinch*a.dodge
 }
 if(blast>=0&&blast<1.15){
 let recoil=ease(blast,0,.142)*(1-ease(blast,.272,1.15))*a.blastForce
 a.head.rotation.x+=.374*recoil
 a.head.rotation.y+=a.dodge*.293*recoil
 a.chest.rotation.x+=.26*recoil
 a.chest.rotation.z-=.25*recoil*a.dodge
 a.rifle.rotation.x+=.247*recoil
 a.rifle.rotation.z+=a.dodge*.289*recoil
 }
}
function blastReflex(a,pos,dist,behindCover=false){
 if(dist>14)return
 let dx=a.position.x-pos.x,dz=a.position.z-pos.z
 a.shockAt=clock+dist/343
 a.blastForce=(1-ease(dist,5,14))*(behindCover?.37:1)
 a.dodge=dx*Math.cos(a.rotation.y)-dz*Math.sin(a.rotation.y)>0?1:-1
 if(woods)alertSquad(a,true,pos)
 soldierStress(a,.89)
 a.under=clock+1.35;a.actionAt=clock+.31
 a.salvo=0;a.hideUntil=clock+1.14
 a.wait=Math.max(a.wait,.347+.473*a.blastForce)
}
function shoulderGesture(a,dt){
 const target=clock<a.speaking?1:0
 a.talking+=(target-a.talking)*(1-Math.exp(-12*dt))
 let phase=clock*15+a.voice*.9
 let bearing=a.signalTo?Math.atan2(a.signalTo.position.x-a.position.x,a.signalTo.position.z-a.position.z)-a.rotation.y:0
 let sign=clamp(Math.atan2(Math.sin(bearing),Math.cos(bearing))*1.35,-1,1)
 if(a.wrap?.parent)a.wrap.position.y=-a.talking*(.0032+.0024*Math.sin(clock*34)+.0014*Math.sin(clock*19))
 if(a.openForestPortrait){
  const weights=a.openForestPortrait.morphTargetInfluences
  const blink=(clock+a.voice*.71)%3.91
  weights[0]=clamp(1-Math.abs(blink-.08)*13,0,1);weights[1]=a.talking*.66
 }
 let shift=a.talking*(1-a.ready*.84)
 let snap=clock-a.startle,duck=snap<.52?Math.sin(Math.PI*snap/.52):0
 // Head reacts a beat before the vest and rifle. Weight settles over
 // the outside boot on a change of direction.
 let change=clamp((a.velocity-a.lastV)/Math.max(.01,dt),-9,9)
 a.lastV=a.velocity
 a.weight+=(-.014*change-a.weight)*(1-Math.exp(-9.1*dt))
 let idle=(1-a.ready)*(1-a.gait)
 let search=Math.sin(clock*1.922+a.home)*.26+Math.sin(clock*.991+a.voice)*.17
 a.head.rotation.y+=(a.patrol?.82:.21)*search*(1-a.ready)+shift*.294*sign
 a.head.rotation.x+=.066*shift*Math.sin(phase)+.127*duck
 a.head.rotation.z+=.044*shift*Math.sin(.41*phase)+.29*a.weight
 a.root.position.x+=.012*idle*Math.sin(clock*1.62+a.home)
 a.root.rotation.z+=.43*a.weight
 a.root.position.y-=.068*duck
 a.chest.rotation.x+=.139*duck+.026*shift*Math.cos(phase)
 a.chest.rotation.z+=.75*a.weight-.143*duck*a.flank
 a.chest.rotation.y+=.114*shift*sign
 let corner=(a.cover&&clock>=a.hideUntil?1-ease(a.duck,.025,.17):0)*a.ready*a.flank
 a.chest.rotation.z-=corner*.145
 a.head.rotation.z+=corner*.09
 if(shift>.01){
 a.head.rotation.y+=sign*.136*shift
 a.rifle.rotation.x+=shift*.075*(1-a.brace)
 }
 a.rifle.rotation.z-=.061*duck
 a.rifle.rotation.x+=(a.patrol?.29:.146)*idle+.15*duck
 if(a.patrol){
 a.chest.rotation.y+=.127*search
 a.rifle.rotation.y+=.213+.092*search
 a.rifle.rotation.x+=.17*a.gait
 a.rifle.rotation.z-=.17
 }
}
function refillGuard(a){
 a.magTime=clock+1.94;a.wait=.52;a.salvo=0
 a.hideUntil=a.magTime+.13
 let p=a.position.clone().add(new V(0,1.12,0))
 callout(a,'reload')
 if(samples)a.handling=[located('clipOut',p,.39,1,.36),located('clipSeat',p,.45,1,1.21),located('clipBolt',p,.37,1,1.51)]
}
function trackTarget(a,dt){
 let focus=a.face||(a.human?(a.visibleTarget?a.memory:null):c.position)
 if(!focus){a.turnRate*=Math.exp(-12*dt);a.turnError=0;return}
 let target=Math.atan2(focus.x-a.position.x,focus.z-a.position.z)
 let offset=target-a.rotation.y
 let delta=Math.atan2(Math.sin(offset),Math.cos(offset))
 const acting=expedition?.dawn&&a.station&&a.manner
 // Anticipatory head movement precedes the hips; different character
 // temperaments turn at slightly different speeds without changing input.
 const gain=acting?5.8+1.3*a.manner.tempo:8
 const cap=acting?(a.moveGoal?3.55:3.05)+.45*a.manner.tempo:4.25
 let rate=clamp(delta*gain,-cap,cap)
 a.turnRate+=(rate-a.turnRate)*(1-Math.exp(-(acting?10:14)*dt))
 let angle=clamp(a.turnRate*dt,Math.min(0,delta),Math.max(0,delta))
 a.rotation.y+=angle
 a.turnError=delta-angle
 a.torsoLead+=(clamp(a.turnError,-.59,.59)-a.torsoLead)*(1-Math.exp(-15*dt))
 a.lookLead+=(clamp(a.turnError-a.torsoLead,-.45,.45)-a.lookLead)*(1-Math.exp(-22*dt))
}
const enemyBlast=flash.material.clone()
let legacyForestSculpt=null
function openLegacyForestFace(a){
 if(typeof havenSculpt!=='function')return
 legacyForestSculpt??=havenSculpt()
 const old=new Set();a.head.traverse(m=>old.add(m))
 a.parts=a.parts.filter(q=>!old.has(q.m))
 for(const m of a.head.children.slice())m.removeFromParent()
 const portrait=legacyForestSculpt.head(3+a.voice%3)
 portrait.position.y=-.029;portrait.castShadow=true;portrait.receiveShadow=true
 a.head.add(portrait);a.openForestPortrait=portrait
}
function soldier(a){
 a.report={shots:[],at:-4,drive:0,shoulder:0,heel:0,twist:0,bolt:0}
 a.lastNear=a.glanceAt=a.shockAt=-6;a.dodge=1;a.blastForce=0
 a.struckAt=-5;a.salvo=0;a.sweep=a.voice===1?-1:1
 a.under=a.speaking=a.restVoice=a.magTime=0
 a.weight=a.talking=a.lastV=a.bursts=0
 a.alert=a.patrol=a.takeKnee=false;a.memory=a.position.clone();a.startle=-4
 a.heard=Infinity;a.scanAt=0;a.actionAt=0;a.routeIndex=a.voice===1?1:-1
 a.turnRate=a.turnError=a.torsoLead=a.lookLead=0
 let root=a.root=joint(a,0,.9,0),chest=a.chest=joint(root,0,.06,0)
 a.flank=a.home<0?-1:1;a.stride=a.home*1.37;a.gait=0;a.brace=0;a.velocity=0;a.advance=0
 a.head=joint(chest,0,.66,.015)
 a.legs=[-1,1].map(j=>{
 let hip=joint(root,j*.105,0,0),knee=joint(hip,0,-.365,0),boot=joint(knee,0,-.407,.01)
 return {hip,knee,boot,j}
 })
 a.arms=[-1,1].map(j=>joint(chest,.21*j,.52,-.05))
 let gun=a.rifle=joint(chest,-.105,.515,.31)
 a.elbows=a.arms.map((arm,i)=>joint(arm,...elbowBind[i].toArray()))
 a.hands=gripBind.map(v=>joint(chest,...v.toArray()))
 a.fingers=a.hands.map(hand=>joint(hand,0,.018,.022))
 a.ready=0;a.lastForward=0;a.inertia=0
 for(let hand of a.hands)hand.anchor=hand.position.clone().sub(gun.position)
 for(let i=0;i<2;i++){
 let arm=a.arms[i],side=i?1:-1
 box(.052*side,-.07,.069,.055,.106,.102,cloth,arm).rotation.x=-.48
 box(.084*side,-.059,.069,.009,.037,.067,0x35372c,arm).rotation.x=-.48
 box(.018*side,.004,-.035,.124,.118,.105,gear,a.elbows[i]).rotation.x=.32
 }
 mesh(patrolAK,0,0,0,1,1,1,0xffffff,gun)
 a.actionHandle=joint(gun,-.031,.026,.047)
 box(-.017,0,-.008,.059,.014,.023,0x565857,a.actionHandle).rotation.y=.19
 box(.009,.001,-.069,.009,.021,.127,0x282828,a.actionHandle)
 a.boxMag=mesh(ak.magazineLOD,0,-.062,.091,.85,.83,.85,0x232528,gun);a.boxMag.rotation.y=Math.PI
 a.flash=new T.Sprite(enemyBlast);gun.add(a.flash);a.flash.position.set(0,.012,.64);a.flash.scale.set(.26,.24,1);a.flash.visible=false
 a.halo=new T.Sprite(muzzleBloom);gun.add(a.halo);a.halo.position.copy(a.flash.position);a.halo.visible=false
 outfit(a)
 bindActor(a);infantry(a)
 if(woods&&!expedition)openLegacyForestFace(a)
 a.runBlend=0
 for(let [i,e] of a.elbows.entries()){
 let hand=a.hands[i]
 e.upperAxis=e.position.clone()
 e.lowerAxis=hand.position.clone().sub(a.arms[i].position).sub(e.position)
 e.upperLength=e.upperAxis.length();e.lowerLength=e.lowerAxis.length()
 e.upperAxis.normalize();e.lowerAxis.normalize()
 hand.anchor.set(i?.0065:-.0033,i?-.0649:-.1015,i?.244:-.0754)
 }
 shoulderRifle(a,0,0)
}
// Infantry locomotion. One beat is a single step. A boot in stance is a
// world-space contact; the next contact is predicted only for the free leg.
// Turning, stopping and sidestepping use the same skeleton as forward travel.
const nearAngle=(r,a)=>r+Math.atan2(Math.sin(a-r),Math.cos(a-r))
function startGait(a){
 const {x,z}=a.position,yaw=a.rotation.y
 const variation=Math.sin(a.home*2.78+a.voice*2.04)
 const first=variation>0?1:0
 const f={x,z,yaw,bearing:0,beat:0,rate:0,next:first,move:0,dash:0,flight:0,load:0,
  width:.114,step:0,settled:true,variation:(1+.029*variation)*(a.characterRig?.tempo??1),adjust:0,air:false,first}
 for(const leg of a.legs){
  const j=leg.j
  leg.step={x:x+Math.cos(yaw)*.114*j,z:z-Math.sin(yaw)*.114*j,yaw:yaw+.055*j,
   tilt:0,rise:0,t:0,swing:0,contact:0,duty:1,run:0,weight:1,arc:0,drive:0}
  leg.planted=null
 }
 return a.paceState=f
}
function footfall(a,l,dist){
 const v=l.step
 if(dist>17||a.high||a.jump||v.drive<.12||a.duck>.5)return
 if(rangeSystems?.active&&!a.team&&woods&&a.position.z>142){
  rangeSystems.ambient.footprint(a.position,a.rotation.y+Math.PI,l.j)
 }
 if(expedition?.soundscape){
  const pos=new V(v.x,a.position.y+.07,v.z)
  // The same contact drives the sound and the tread on the ground.
  if(expedition.trial&&a.human)pos.footYaw=v.yaw
  expedition.soundscape.step(pos,expedition.world.surface(pos),l.j,v.drive,true)
  if(a.characterRig&&typeof DawnCharacterRig!=='undefined'){
   const cue=DawnCharacterRig.contact(a.characterRig,clock,v.run,dist)
   if(samples&&playing.size<36){
    if(cue.gear)located('fabric',pos,.047+.028*v.run,.91+.12*a.characterRig.seed,.035)
    if(cue.breath)located('pant'+a.voice%3,a.chest.getWorldPosition(new V()),.046,.94+.1*a.characterRig.seed,.17)
   }
  }
  return
 }
 const sound=expedition&&expedition.bridge(a.position)?'ep_deck'+a.voice:
  woods&&(expedition?expedition.onSoil(a.position):a.position.z>141)?'leaf'+Math.floor(fieldNoise()*6):'boot'+a.voice
 const level=(.146+.128*v.run+.038*v.drive)*(1-.48*a.duck)
 located(sound,new V(v.x,a.position.y+.07,v.z),level,.968+.074*fieldNoise()+l.j*.017)
}
function paceInfantry(a,dt,travel,side,forward,dist){
 const p=a.position,heading=a.rotation.y,mag=travel/Math.max(.00001,dt)
 let f=a.paceState
 // Respawns, teleports, vaults and jumps must not pull an old foot across town.
 if(!f||Math.hypot(p.x-f.x,p.z-f.z)>.62||f.air&&!a.jump)f=startGait(a)
 f.air=!!a.jump
 const turn=Math.abs(nearAngle(f.yaw,heading)-f.yaw)/Math.max(.00001,dt)
 f.x=p.x;f.z=p.z;f.yaw=heading
 const lateral=side*2.6,longitudinal=forward*2.6
 const moving=mag>.116&&dt>0&&!a.high&&!a.jump
 const pivot=turn>.63&&dt>0&&!a.high&&!a.jump
 const active=moving||pivot
 const speed=clamp(mag,0,4.55)
 const surge=ease(speed,1.5,2.84)
 const stride=clamp((speed+.16*Math.min(3,turn))/1.03,0,1)
 const decay=1-Math.exp(-dt*12)
 f.move+=(stride-f.move)*decay
 f.dash+=(surge-f.dash)*decay
 // Let the pelvis follow the path, but keep the shoulders free to aim.
 // A back step keeps the knees facing the target. Do not flip when a
 // nearly lateral velocity changes sign by a few centimetres per second.
 let bearing=0
 if(moving){
  const sideAngle=Math.atan2(lateral,Math.abs(longitudinal)+.001)
  const reverse=ease(-longitudinal,.06,Math.max(.34,Math.abs(lateral)*.89))
  bearing=sideAngle*(.63+.287*surge-.146*a.ready)*(1-1.93*reverse)
 }
 const yawStep=clamp((bearing-f.bearing)*(1-Math.exp(-dt*10)),-4.46*dt,4.46*dt)
 f.bearing+=yawStep
 const aim=heading+f.bearing,rx=Math.cos(aim),rz=-Math.sin(aim)
 const vx=a.velocity,vz=a.advance,along=-vx*rz+vz*rx,across=vx*rx+vz*rz
 // Walking includes double support. Running includes a short free-flight
 // interval. Both rates follow measured displacement, not rendered frames.
 const reverse=ease(-along,.22,1.1)
 const duty=.549-.217*surge+.016*ease(Math.abs(across),.35,1.45)
 // Keep stance within the reach of the two legs even on a reverse step.
 const frequency=clamp(Math.max(Math.min(2.85,turn*.81),(1.18+.586*speed+.236*surge+.16*Math.abs(across)+.082*Math.min(turn,3))*f.variation,
  speed*duty/(.344-.034*reverse)),1.17,3.89)
 const beat=dt*(active?frequency:Math.max(2.51,f.rate))
 f.rate=frequency
 f.width=.112-.022*f.move-.014*f.dash+.038*ease(Math.abs(across),.22,.92)+.017*a.ready+.018*a.duck+(a.characterRig?.posture??0)*.22
 // Foot placement in actor space. Moving laterally calls for a wider, shorter
 // step. Moving in a straight line draws the boots under the centre of mass.
 let push=clamp(along*duty/frequency,-.308,.347+.008*surge)
 const lead=clamp(across*duty/frequency,-.086,.086)
 const loaded=a.ready*(1-.78*f.move)
 let brace=.037*(1-f.move)+.062*loaded+.235*a.duck
 const anchor=(l,seconds,axis)=>{
  let sideways=l.j*f.width+lead
  let fore=push+l.j*brace
  return axis?(p.z+vz*seconds+rz*sideways+rx*fore):(p.x+vx*seconds+rx*sideways-rz*fore)
 }
 if(a.jump){f.move=0;f.dash=0;return f}
 if(!active)f.adjust=Math.max(0,f.adjust-dt)
 if(active&&f.settled){
  f.settled=false;f.beat=1
  if(Math.abs(across)>.41)f.next=across>0?1:0
 }
 f.beat+=beat
 let landing=0,air=1
 const live=a.legs[0].step.swing||a.legs[1].step.swing
 if(!active&&!live){
  f.settled=true
  if(!a.high&&f.adjust<=0){
   let index=-1,err=.117
   for(let i=0;i<2;i++){
    const l=a.legs[i],q=l.step
    let value=Math.hypot(anchor(l,0,0)-q.x,anchor(l,0,1)-q.z)+.11*Math.abs(nearAngle(aim,q.yaw)-aim)
    if(value>err){index=i;err=value}
   }
   if(index!==-1){f.next=index;f.beat=1;f.adjust=.156}
  }
 }
 const free=a.legs[f.next],q=free.step
 if(f.beat>=1&&!q.swing&&(active||!live&&f.adjust>.15)){
  f.beat=active&&!f.settled?Math.min(f.beat-1,.2):0
  q.swing=active?2-2*duty:.478
  q.t=f.beat-beat;q.toX=null;q.run=surge;q.originX=q.x;q.originZ=q.z;q.from=q.yaw;q.startTilt=q.tilt
  q.drive=active?Math.max(stride,pivot?.36:0):.041
  q.arc=(active?.024+.027*stride+.178*surge-.012*reverse:.026)/(a.characterRig?.mass??1)
  q.duty=2*duty
  f.next=1-f.next;f.step++
 }
 for(let l of a.legs){
  const q=l.step,j=l.j
  if(q.swing){
   q.t+=beat
   const u=clamp(q.t/q.swing,0,1)
   const time=(q.swing-q.t)/frequency
   const x=anchor(l,Math.max(0,time),0),z=anchor(l,Math.max(0,time),1)
   const w=u*u*(3-2*u)
   // Track new steering early in swing; avoid dragging the boot away at
   // touchdown, for example when the soldier stops for a short burst.
   const adjust=q.toX===null?1:1-Math.exp(-dt*(3+28*(1-u)))
   q.toX=adjust===1?x:q.toX+(x-q.toX)*adjust
   q.toZ=adjust===1?z:q.toZ+(z-q.toZ)*adjust
   q.x=q.originX+(q.toX-q.originX)*w
   q.z=q.originZ+(q.toZ-q.originZ)*w
   q.yaw=q.from+(nearAngle(q.from,aim+.052*j)-q.from)*w
   const arc=Math.sin(u*Math.PI),h=arc*arc
   q.rise=q.arc*h*(1+.31*Math.cos(Math.PI*u))
   const direction=clamp(along/.91,-.235,1),rear=.345+.57*q.run
   q.tilt=q.startTilt*(1-ease(u,0,.42))+
    q.drive*direction*(rear*ease(u,0,.33)*(1-ease(u,.34,.78))-.19*ease(u,.66,.94))
   if(u>=1){
    q.contact=q.t-q.swing;q.swing=0;q.rise=0
    q.strike=q.tilt
    footfall(a,l,dist)
   }
  }
  if(!q.swing){
   const t=q.contact/q.duty
   const roll=(.403+.122*q.run)*q.drive*clamp(along/1.15,-.39,1)
   q.tilt=(q.strike||0)*(1-ease(t,0,.28))+roll*ease(t,.63,1)
   q.rise=0
   q.contact+=beat
   if(!active)q.tilt*=1-ease(t,.7,1)
   landing=Math.max(landing,ease(t,0,.23)*(1-ease(t,.27,.82)))
   air=0
  }else air=Math.min(air,clamp(q.rise/.067,0,1))
 }
 f.flight=air
 // The upper body oscillates at the same frequency as the plant sequence.
 if(active||live)a.stride=(f.step+Math.min(1,f.beat)+(f.first||0))*Math.PI
 f.load=landing
 return f
}

// Solve the two rigid segments in pelvis space. The knee plane follows
// the toes, never the free leg's lateral excursion. The desired boot angle
// is independent of the shin angle so that heel and toe can roll naturally.
function floorUnderBoot(a,leg,i){
 const bones=a.skin.skeleton.boneInverses,index=i?9:6
 const shin=soleShin.multiplyMatrices(leg.knee.matrixWorld,bones[index]).elements
 const boot=soleBoot.multiplyMatrices(leg.boot.matrixWorld,bones[index+1]).elements
 let y=Infinity
 for(const sample of a.human?.soles[i]||soleSamples[i]){
  const x=sample[0],h=sample[1],z=sample[2],w=sample[3]
  const u=boot[1]*x+boot[5]*h+boot[9]*z+boot[13]
  const v=shin[1]*x+shin[5]*h+shin[9]*z+shin[13]
  y=Math.min(y,u+(v-u)*w)
 }
 return y-a.position.y
}
const gaitIK=(()=>{
 const thigh=.365,shin=Math.hypot(.407,.01),bendOffset=Math.atan2(.01,.407)
 const reach=thigh+shin-.0042,sideAxis=new V(),hinge=new V(),ray=new V()
 const desired=new V(),upper=new V(),matrix=new T.Matrix4()
 const inv=new T.Quaternion(),bootQ=new T.Quaternion(),footAngles=new T.Euler(0,0,0,'YXZ')
 function solve(a,l,q,i){
  const {hip,knee,boot}=l
  const root=a.root
  desired.set(q.localX,q.high,q.localZ).sub(root.position).applyQuaternion(inv)
  desired.y/=root.scale.y
  ray.subVectors(desired,hip.position)
  const distance=clamp(ray.length(),.088,reach)
  ray.normalize()
  const yaw=root.rotation.y+.33*(q.angle-root.rotation.y)+.064*l.j
  hinge.set(Math.sin(yaw),0,Math.cos(yaw)).applyQuaternion(inv)
  sideAxis.crossVectors(hinge,ray).normalize()
  hinge.crossVectors(ray,sideAxis).normalize()
  const cosine=clamp((thigh*thigh+distance*distance-shin*shin)/(2*thigh*distance),-1,1)
  upper.copy(ray).multiplyScalar(-cosine).addScaledVector(hinge,-Math.sqrt(1-cosine*cosine))
  hinge.crossVectors(sideAxis,upper)
  matrix.makeBasis(sideAxis,upper,hinge)
  hip.quaternion.setFromRotationMatrix(matrix)
  knee.rotation.set(Math.acos(clamp((distance*distance-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1))+bendOffset,0,0)
  bootQ.setFromEuler(footAngles.set(q.tilt-(q.incline||0),q.angle,q.crossSlope||0,'YXZ'))
  boot.quaternion.copy(root.quaternion).multiply(hip.quaternion).multiply(knee.quaternion).invert().multiply(bootQ)
  let patch=a.footShade[i]
  patch.position.set(q.localX+.038*Math.sin(q.angle),.015+(q.ground||0),q.localZ+.038*Math.cos(q.angle))
  patch.scale.set(.38*(1-.72*ease(q.rise,.018,.2)),.599*(1-.65*ease(q.rise,.038,.22)),1)
  patch.rotation.set(-Math.PI*.5,0,q.angle)
  l.planted=!q.swing?q:null
 }
 return function fit(a){
  const p=a.position,root=a.root
  let h=root.position.y
  const hurt=clock-a.struckAt
  const injured=a.lowStrike&&hurt>=0&&hurt<.62?ease(hurt,0,.138)*(1-ease(hurt,.193,.61)):0
  const cs=Math.cos(a.rotation.y),sn=Math.sin(a.rotation.y)
  const turn=Math.cos(root.rotation.y),sin=Math.sin(root.rotation.y)
  for(const l of a.legs){
   const q=l.step,side=l.j
   // Keep toe direction inside a normal pivot range while a planted
   // heel swivels under a turning hip. Clamp relative to the pelvis.
   const facing=a.rotation.y+root.rotation.y
   const yaw=q.angle=root.rotation.y+clamp(nearAngle(facing,q.yaw)-facing,-.32,.32)
   const roll=q.tilt
   const toe=roll>0?.175:-.106,si=Math.sin(roll),co=Math.cos(roll)
   const rollZ=.128*si+toe*(1-co)
   const dx=q.x-p.x,dz=q.z-p.z
   let x=dx*cs-dz*sn+rollZ*Math.sin(yaw)-root.position.x
   let z=dx*sn+dz*cs+rollZ*Math.cos(yaw)-root.position.z
   // Place the boot on its own side of the hip line, including on a
   // rapid reversal. Never use a negative spread to mimic strafing.
   let outward=side*(turn*x-sin*z)
   const align=clamp(outward,.057,.234)-outward
   x+=align*turn*side;z-=align*sin*side
   const hx=turn*side*.105,hz=-sin*side*.105
   const span=Math.hypot(x-hx,z-hz)
   if(span>.463){x=hx+(x-hx)*.463/span;z=hz+(z-hz)*.463/span}
   q.localX=x+root.position.x;q.localZ=z+root.position.z
   if(expedition?.dawn){
    const x=q.x,z=q.z
    const sample=q.surfaceSample
    if(!sample||!a.characterRig||Math.hypot(x-sample.x,z-sample.z)>.060||Math.abs(nearAngle(sample.yaw,q.yaw)-sample.yaw)>.13||Math.abs(p.y-sample.base)>.23||clock-sample.at>.24){
     const height=expedition.floor({x,z,y:p.y})
     const ahead=expedition.floor({x:x+.17*Math.sin(q.yaw),z:z+.17*Math.cos(q.yaw),y:p.y})
     let cross=0
     if(a.characterRig){
      const cx=.09*Math.cos(q.yaw),cz=-.09*Math.sin(q.yaw)
      const left=expedition.floor({x:x-cx,z:z-cz,y:p.y}),right=expedition.floor({x:x+cx,z:z+cz,y:p.y})
      cross=clamp(Math.atan2(right-left,.18),-.24,.24)
     }
     q.surfaceSample={x,z,yaw:q.yaw,base:p.y,at:clock,height,ahead,cross}
    }
    const floor=q.surfaceSample
    q.ground=clamp(floor.height-p.y,-.238,.238)
    q.incline=clamp(Math.atan2(floor.ahead-p.y-q.ground,.17),-.34,.34)
    q.crossSlope=floor.cross
   }
   q.high=.132*co+toe*si+q.rise+(side===a.struckSide?.109*injured:0)+(q.ground||0)
   const inside=reach*reach-((x-hx)**2+(z-hz)**2)
   // A straight knee is the height limit, not the animation target.
   let limit=q.high+Math.sqrt(Math.max(0,inside))*root.scale.y-.105*side*Math.sin(root.rotation.z)
   h=Math.min(h,limit)
  }
  root.position.y=h
  inv.copy(root.quaternion).invert()
  solve(a,a.legs[0],a.legs[0].step,0);solve(a,a.legs[1],a.legs[1].step,1)
  // Use the actual weighted sole vertices for the final millimetres of
  // contact. Limit airborne time to the unloaded part of a running step.
  root.updateWorldMatrix(true,false)
  let low=Infinity
  for(let i=0;i<2;i++){
   const l=a.legs[i]
   l.hip.updateWorldMatrix(false,true)
   l.sole=floorUnderBoot(a,l,i)
   low=Math.min(low,l.sole-(l.step.ground||0))
  }
  const intent=Math.min(.043,a.legs[0].step.rise,a.legs[1].step.rise)
  const offset=.004+intent*ease(a.runBlend,.43,.84)-low
  root.position.y+=offset
  for(const l of a.legs)l.sole+=offset
  a.body.scale.y=1.859-.756*a.duck+clamp((h-.858+.443*a.duck)*.456,-.128,.058)
  a.body.position.y=a.body.scale.y*.5
 }
})()


// Solve the elbow in chest space. The shoulder and grip are constraints,
// the elbow pole changes from tucked at a sprint to flared when aiming.
const spanAxis=new V(),poleAxis=new V(),foreAxis=new V(),foreTurn=new T.Quaternion()
// A second, slower response travels through the shoulder into the trunk.
// Read impulses against simulation time so that a burst has the same shape
// on the phone and on a high refresh display.
function returnSpring(t,k,d){
 return Math.sin(k*t)*Math.exp(-t*d)
}
function firePosture(a){
 let r=a.report,shots=r.shots
 r.drive=r.shoulder=r.heel=r.twist=r.bolt=0
 while(shots.length&&clock-shots[0].at>.591)shots.shift()
 for(let pulse of shots){
 let t=clock-pulse.at,g=pulse.weight
 let snap=2.12*returnSpring(t,32,19.6)*g
 let lift=1.91*returnSpring(t,21.3,11.28)*g
 let torso=1.88*returnSpring(t,13.8,7.25)*g
 r.drive+=snap
 r.shoulder+=lift
 r.heel+=torso
 r.twist+=pulse.bias*(.83*snap+.42*lift)
 if(t<.092)r.bolt=Math.max(r.bolt,ease(t,0,.026)*(1-ease(t,.032,.089)))
 }
 a.brace=Math.max(0,r.drive)
}
function bracePosture(a,breath){
 let r=a.report
 let ready=a.ready*(1-a.runBlend)*(1-a.duck)
 let load=ready*(1-.3*a.gait),kick=r.shoulder
 // The forward foot accepts weight, then the shoulder gives and recovers.
 a.root.position.x+=.028*load+.012*r.twist
 a.root.position.z+=.021*load-.029*r.heel
 a.root.rotation.y-=.102*load
 a.root.rotation.z+=.026*r.heel
 a.chest.rotation.x+=.113*load-.078*kick+.01*breath
 a.chest.rotation.y-=.184*load+.043*kick
 a.chest.rotation.z-=.063*load+.034*r.twist
 a.head.position.set(-.062*load,.66-.037*load+.007*kick,.015+.017*load-.018*kick)
 a.head.rotation.x-=.072*load-.052*kick
 a.head.rotation.y+=.267*load+.038*kick
 a.head.rotation.z+=.052*load-.021*r.twist
 a.actionHandle.position.z=.047-.092*r.bolt
}
// Aim from the stock in chest space. Both hands are solved after all of
// these turns so the forward hand can't drift away from the handguard.
const stockWorld=new V(),sightLine=new V(),sightRight=new V(),sightUp=new V()
const gunBasis=new T.Matrix4(),aimLocal=new T.Quaternion(),gunParent=new T.Quaternion()
function mountRifle(a,gun,breath,load,loadingMag){
 let r=a.report,run=a.runBlend,aim=a.ready
 let steady=ease(aim,.106,.978)*(1-loadingMag)*(1-ease(a.flinch,.02,.61))*ease(clock-a.struckAt,.175,.648)
 gun.position.set(-.141+.026*run+.015*aim+.011*r.twist,
 .477+.046*aim-.055*run+.008*breath-.012*load-.008*r.shoulder,
 -.039-.045*r.drive-.024*run)
 if(steady>.001){
 gunParent.copy(a.quaternion).multiply(a.root.quaternion).multiply(a.chest.quaternion)
 stockWorld.copy(gun.position).applyQuaternion(a.chest.quaternion).add(a.chest.position)
 stockWorld.multiply(a.root.scale).applyQuaternion(a.root.quaternion).add(a.root.position)
 stockWorld.applyQuaternion(a.quaternion).add(a.position)
 let point=a.salvo&&a.track?a.track:expedition?.dawn&&a.station&&!a.visibleTarget?a.memory:c.position
 sightLine.subVectors(point,stockWorld)
 let dist=sightLine.length()
 sightLine.normalize()
 sightRight.crossVectors(upAxis,sightLine).normalize()
 sightUp.crossVectors(sightLine,sightRight)
 if(dist>.1&&sightRight.lengthSq()>.99){
 aimLocal.setFromRotationMatrix(gunBasis.makeBasis(sightRight,sightUp,sightLine))
 aimLocal.premultiply(gunParent.invert())
 gun.quaternion.slerp(aimLocal,steady)
 }
 if(!a.salvo)a.sweep=((a.bursts+a.voice)%2===0?1:-1)
 let target=((a.salvo||3)-1.8)*a.sweep
 let delay=Math.max(0,clock-r.at)
 let offset=target+(a.salvo?1-ease(delay,.019,.101):0)*a.sweep
 gun.rotateY(clamp(offset*(.82+.039*dist)/Math.max(2,dist),-.164,.164)*steady)
 }
 let moving=(1-.79*aim)*a.gait
 gun.rotateX(-.097*r.drive+.013*r.shoulder+.019*moving*Math.sin(a.stride-.55)-.006*breath)
 gun.rotateY(.022*r.twist+.012*moving*Math.sin(a.stride))
 gun.rotateZ(-.084*aim+.041*r.twist-.03*r.shoulder)
 gun.position.sub(spanAxis.set(0,-.04,-.39).applyQuaternion(gun.quaternion))
}
function enemyRound(a,origin,dist,lag){
 const r=a.report,index=a.salvo?3-a.salvo:0
 r.at=clock-lag
 let sign=Math.sin(a.home*1.16+clock*16+.871*index)
 r.shots.push({at:r.at,bias:sign,weight:(.94+.08*Math.cos(a.home+clock*5.4))*(1-.056*index)*(a.elite?1.19:1)})
 a.flashUntil=clock+.043
 a.flash.visible=true
 a.flash.position.x=sign*.004
 a.flash.scale.set(.287+.037*sign,.179+.049*sign,1).multiplyScalar(a.elite?1.31:1)
 let rot=a.rifle.getWorldQuaternion(gunParent)
 if(dist<17){
 // The case leaves the receiver on the soldier's right, in rifle space.
 let casing=new T.Object3D()
 casing.position.set(-.051,.036,.029).applyQuaternion(rot).add(a.rifle.getWorldPosition(stockWorld))
 casing.scale.setScalar(.88)
 casing.spent=casing.enemy=true;casing.bounces=0;casing.spin=25+9*sign
 casing.v=new V(-1.615+.364*sign,1.44-.29*sign,.289*sign).applyQuaternion(rot)
 casing.rotation.set(.69,.84*index,1.42);s.add(casing);bits.push(casing)
 }
 let smoke=new V(.031*sign,.265,.43+.125*sign).applyQuaternion(rot)
 puff(origin,smoke,.19+.037*index,.34+.046*index)
 if(index===2&&dist<13)puff(origin,new V(.131,.38,.21).applyQuaternion(rot),.28,.64)
}
// Off-duty carry: a calm sentry who is standing still lets the rifle hang in
// one hand. Visual only. It drops away quickly on any alert, step or reload.
const restHand=new T.Quaternion().setFromEuler(new T.Euler(1.35,0,0))
const restAim=new T.Quaternion().setFromEuler(new T.Euler(.66,-.12,0,'YXZ'))
const restStates=new Set(['warm','chat','station','watch'])
// Vigil: a standing lookout who is not shooting shifts weight, scans with the
// head and shoulders, and eases the muzzle down now and then. Visual only.
const vigilStates=new Set(['overwatch','hold','watch','listen'])
function vigil(a,dt){
 const on=!!expedition?.dawn&&a.hp>0&&vigilStates.has(a.activityName)&&!a.salvo&&!a.jump&&
  clock-(a.report?.at??-9)>1.4&&a.gait<.18&&a.duck<.1&&a.flinch<.05
 a.vigil=(a.vigil||0)+(Number(on)-(a.vigil||0))*(1-Math.exp(-dt*(on?1.8:14)))
 a.dip=0
 const w=a.vigil
 if(w<.001)return
 const seed=(a.voice||0)*2.37+(a.home||0)*.91,t=clock*(.86+.07*((a.voice||0)%4))+seed
 const look=clamp(1.7*Math.sin(t*.83)+.7*Math.sin(t*.37+seed),-1,1)
 const weight=clamp(1.5*Math.sin(t*.49+1.3),-1,1)
 a.head.rotation.y+=.34*look*w
 a.chest.rotation.y+=.11*Math.sin(t*.83-.6)*w
 a.chest.rotation.z-=.035*weight*w
 a.root.position.x+=.035*weight*w
 a.dip=ease(Math.sin(t*.61+seed),.45,.9)*w
}
function restWeight(a,loadMag){
 const calm=!!expedition?.dawn&&a.hp>0&&restStates.has(a.activityName)&&!a.visibleTarget&&!a.salvo&&
  !a.jump&&a.ready<.08&&a.gait<.18&&a.duck<.1&&a.flinch<.05&&loadMag<.01
 const passed=clamp(clock-(a.restCarryAt??clock),0,.12)
 a.restCarryAt=clock
 a.rest=(a.rest||0)+(Number(calm)-(a.rest||0))*(1-Math.exp(-passed*(calm?2.4:14)))
 return a.rest
}
function shoulderRifle(a,breath,load){
 let gun=a.rifle,run=a.runBlend,aim=a.ready,loadMag=fieldReload(a)
 mountRifle(a,gun,breath,load,loadMag)
 if(a.human)expedition.human.mount(a,gun,loadMag)
 const rest=restWeight(a,loadMag),lower=Math.max(rest,.3*(a.dip||0))
 if(lower>.001){
  gun.position.x-=.085*lower;gun.position.y-=.17*lower;gun.position.z-=.035*lower
  gun.quaternion.slerp(restAim,lower)
 }
 if(expedition&&a.gesture)expedition.sling(a)
 if(expedition?.dawn&&a.characterRig)expedition.heldClearance?.(a,gun)
 for(let i=0;i<2;i++){
 let hand=a.hands[i],arm=a.arms[i],elbow=a.elbows[i],side=i*2-1
 hand.position.copy(hand.anchor)
 if(i&&loadMag){
 let goal=a.boxMag.position.clone().add(new V(.013,-.092,.023))
 hand.position.lerp(goal,loadMag*(1-a.tug))
 if(a.tug>0)hand.position.lerp(poleAxis.set(-.053,.008,a.actionHandle.position.z),a.tug)
 }
 hand.position.applyQuaternion(gun.quaternion).add(gun.position)
 hand.quaternion.copy(gun.quaternion)
 if(i&&rest>.001){
  hand.position.lerp(poleAxis.set(arm.position.x+.035,arm.position.y-(elbow.upperLength+elbow.lowerLength)*.93,arm.position.z+.045),rest)
  hand.quaternion.slerp(restHand,rest)
 }
 if(i&&a.jump?.reach){
 let open=a.jump.reach
 let sweep=a.jump.sweep
 hand.position.lerp(poleAxis.set(.743+.11*sweep,.278+.263*sweep,.171-.108*sweep),open)
 hand.rotateZ(-1.157*open);hand.rotateX(.821*open)
 }
 if(expedition&&(a.gesture||expedition.dawn&&(a.performance?.gestureWeight>.005||a.characterRig?.shield>.005)))expedition.hand(a,hand,i,breath)
 if(a.human&&(a.human.environment.reach>.001||a.human.feet.crawl>.01))expedition.human.surroundings.hand(a,i,hand)
 if(i&&a.tug>0)hand.rotateZ(-1.02*a.tug)
 spanAxis.subVectors(hand.position,arm.position)
 let d=Math.max(.001,spanAxis.length()),u=elbow.upperLength,l=elbow.lowerLength
 spanAxis.multiplyScalar(1/d)
 let along=clamp((d*d+u*u-l*l)/(2*d),-.93*u,.985*u)
 poleAxis.set(side*(.55+.284*aim-.24*run+.12*a.report.shoulder),-1,-.24-.131*a.brace)
 poleAxis.addScaledVector(spanAxis,-spanAxis.dot(poleAxis)).normalize()
 poleAxis.multiplyScalar(Math.sqrt(u*u-along*along)).addScaledVector(spanAxis,along)
 foreAxis.subVectors(hand.position,arm.position).sub(poleAxis).normalize()
 arm.quaternion.setFromUnitVectors(elbow.upperAxis,poleAxis.normalize())
 foreTurn.setFromUnitVectors(elbow.lowerAxis,foreAxis)
 elbow.quaternion.copy(arm.quaternion).invert().multiply(foreTurn)
 a.fingers[i].rotation.x=i?-.062-.033*aim+.23*loadMag+.272*(a.jump?.reach||0):-.03-.075*aim-.22*a.brace-.024*run-.015*load
 if(expedition?.dawn&&a.period&&a.hp>0){
 const t=clock+6*(a.period.manner||0)
 a.fingers[i].rotation.x+=.067*Math.sin(3.13*t+i)+.235*(a.warm||0)+.16*(a.tug||0)
 }
 }
}
function watchPost(a){
 let breath=Math.sin(clock*2.3+a.home),scan=Math.sin(clock*.81+a.home)
 a.chest.rotation.set(.072+.014*breath,.106*scan,-.03)
 a.head.rotation.set(-.046,.25*Math.sin(clock*.81+a.home+.6),.03)
 a.rifle.rotation.set(.25+.019*breath,.19+.049*scan,-.14)
 shoulderRifle(a,breath,0)
}
// Probe the sole vertices in the animated boot and shin transforms. The two
// weights are collected only once, since they are shared by the whole squad.
const soleSamples=[[],[]],soleShin=new T.Matrix4(),soleBoot=new T.Matrix4()
{
 const {position:p,skinIndex:b,skinWeight:w}=bodyGeo.attributes
 for(let i=0;i<p.count;i++){
 if(p.getY(i)>.022)continue
 let side=p.getX(i)>0?1:0,shin=side?9:6,weight=0
 for(let j=0;j<4;j++)if(b.array[4*i+j]===shin)weight+=w.array[4*i+j]
 soleSamples[side].push([p.getX(i),p.getY(i),p.getZ(i),weight])
 }
}
function landFromJump(a){
 const j=a.jump,air=ease(j.time,-.016,.193)*(1-ease(j.land,-.119,.007))
 const cs=Math.cos(a.rotation.y),sn=Math.sin(a.rotation.y)
 let low=Infinity
 a.root.updateWorldMatrix(true,false)
 for(let i=0;i<2;i++){
  const leg=a.legs[i],shade=a.footShade[i]
  leg.hip.updateWorldMatrix(false,true)
  leg.sole=floorUnderBoot(a,leg,i)
  low=Math.min(low,leg.sole)
  const pt=leg.boot.matrixWorld.elements,x=pt[12]-a.position.x,z=pt[14]-a.position.z
  shade.position.x=x*cs-z*sn;shade.position.z=x*sn+z*cs+.041
  shade.rotation.set(-Math.PI*.5,0,0)
 }
 const offset=(.004-low)*(1-air)
 a.root.position.y+=offset
 a.body.scale.y=1.866-.761*a.duck+Math.min(.052,offset*.68)
 a.body.position.y=a.body.scale.y*.5
 for(let i=0;i<2;i++){
  const l=a.legs[i]
  l.sole+=offset
  a.footShade[i].scale.x*=1-.71*ease(l.sole,.017,.155)
 }
}
// An elevated guard can choose to enter the fight on foot. Pick a free
// landing and check the clearance of the whole descent before committing.
function stepClear(a,x,z,air=false){
 if(expedition)return expedition.stepClear(a,x,z,air)
 if(rangeSystems&&a.team)return rangeSystems.stepClear(a,x,z)
 if(!(air?separated(x,z,c.position):keepingSpace(x,z,c.position,a.position.x,a.position.z))||Math.abs(x)>7.49||
    (woods?z<111||z>190:city?z<24||z>99:z>6||z< -85.9)||
    (stage&&z>=shutters[stage-1].position.z-.6))return false
 for(let group of [solid,dynamic])for(let m of group)if(inWay(m,x,z,.34))return false
 for(let b of bots){
 if(b===a)continue
 if(!b.high&&Math.hypot(b.position.x-x,b.position.z-z)<.69)return false
 if(b.jump&&!b.jump.grounded&&Math.hypot(b.jump.x-x,b.jump.z-z)<(air?1.03:.73))return false
 }
 return true
}
function chooseJump(a){
 if(expedition&&a.sentry)return expedition.jump(a)
 if(!a.high||!a.perch||a.jump||a.wait<.067||a.salvo||clock<a.magTime||
    clock-a.struckAt<.427||clock<a.tryAgain||clock-a.shockAt<.45)return
 let p=a.position,dx=c.position.x-p.x,dz=c.position.z-p.z,dist=Math.hypot(dx,dz)
 if(woods&&!a.alert||dz<.05||dist>17.5)return
 let first=a.perch==='trail',near=clock-a.lastNear<1.27,hit=clock-a.struckAt<2.1
 if(!a.contactAt)a.contactAt=clock
 let reacting=clock-a.contactAt
 if(!first&&!near&&!hit&&dist>7.09&&reacting<5.77)return
 let delay=near?.08:hit?.11:first?(clock-firedAt<1.65?.22:.735):.48
 if(reacting<delay||woods&&clock<a.reactAt)return
 a.tryAgain=clock+.282
 if(!observes(a))return
 const up=first?.517:.382,flight=(up+Math.sqrt(up*up+19.62*p.y))/9.81
 let forward=clamp(dz-2.01,1.57,first?2.61:2.36)
 let side=clamp(dx*.47,-1.49,1.49)
 let prep=first?.249:.273
 let ahead=c.position.clone().addScaledVector(playerMotion,flight+prep)
 for(let stride of [forward,1.74,2.98]){
 for(let reach of [side,0,-.93,.93,-1.86,1.86]){
 let x=p.x+reach,z=p.z+stride
 if(!stepClear(a,x,z,true)||!separated(x,z,ahead))continue
 let blocked=false
 for(let k=1;k<=6&&!blocked;k++){
 let u=k/7,t=flight*u,h=p.y+up*t-4.905*t*t+.075
 for(let group of [solid,dynamic]){
 for(let m of group){
 if(m.position.y+m.scale.y*.5<h||m.position.y-m.scale.y*.5>h+1.82)continue
 if(!m.passUnder&&inWay(m,p.x+reach*u,p.z+.19+(stride-.19)*u,.323)){
 blocked=true;break
 }
 }
 }
 }
 if(blocked)continue
 a.jump={at:clock,takeoff:clock+prep,arrival:clock+prep+flight,up,flight,x,z,
 from:p.clone(),lead:reach<0?1:-1,vx:reach/flight,vz:(stride-.19)/flight}
 a.salvo=0;a.cover=a.plan=null;a.wait=.345;a.takeKnee=false;a.startle=-2
 for(let l of a.legs)l.planted=null
 return
 }
 }
}
function descent(a){
 const j=a.jump,p=a.position
 let time=clock-j.takeoff,land=clock-j.arrival
 j.time=time;j.land=land
 if(land>=.343){a.jump=null;return}
 a.takeKnee=false;a.face=null;a.salvo=0
 if(land>=0){
 if(!j.grounded){
 j.grounded=true;a.high=false
 p.set(j.x,0,j.z)
 a.velocity=j.vx*.42;a.advance=j.vz*.43
 a.contactAt=0;a.alert=true;a.repath=a.changeAt=0;a.hop=undefined
 a.patrol=false;a.actionAt=0;a.lastNear=-2;a.wait=Math.max(a.wait,.195)
 a.ready=0;a.shadow.visible=true
 for(let pad of a.footShade)pad.visible=true
 let soft=groundCover(p),heel=p.clone().setY(.041)
 located(soft?'fallSoil':'fallStone',heel,.603,1.17)
 located(soft?'leaf3':'boot1',heel,.489,.97,.061)
 located('fabric',heel,.394,1.064,.087)
 if(clock-a.struckAt>.54&&clock>=a.speaking&&!squadReply)located('strain',a.head.getWorldPosition(new V()),.467,.934,.018)
 puff(heel,new V(-.14,.42,.192),soft?.51:.36,.455)
 a.pressTo=clock+(j.hurt?.65:2.31);a.memory.copy(c.position)
 }
 if(land>.261&&!j.signal&&clock-a.struckAt>.408){
 j.signal=true;a.pushAt=clock+.214
 }
 return
 }
 let t=Math.max(0,time)
 if(time>=0&&!j.airborne){
 j.airborne=true
 a.shadow.visible=false
 for(let pad of a.footShade)pad.visible=false
 located('fabric',p.clone().add(upAxis),.55,1.185)
 located(a.perch==='tower'?'stock':'boot2',p,.27,.9)
 }
 let push=ease(time,-.127,.035)
 p.x=j.from.x+j.vx*t
 p.z=j.from.z+.19*push+j.vz*t
 p.y=j.from.y+j.up*t-4.905*t*t
 j.vy=time<0?0:j.up-9.81*t
}
// A light step off the lip, split knees, open the support arm for balance.
// The first boot lands ahead of the second. The pelvis catches up before
// the shoulders. All tracks use the simulation clock, including the grip.
function jumpPose(a){
 let j=a.jump
 if(!j)return
 let t=j.time,d=j.land,s=j.lead
 let load=ease(t,-.239,-.112)*(1-ease(t,-.094,.057))
 let lift=ease(t,-.065,.264)*(1-ease(d,-.35,.011))
 let split=ease(t,-.094,.178)*(1-ease(d,-.082,.169))
 let open=ease(t,-.088,.216)*(1-ease(d,-.181,.173))
 let sweep=j.sweep=ease(t,-.041,.534)
 let wound=j.hurt?ease(clock-a.struckAt,0,.228):0
 let land=ease(d,-.052,.112)*(1-ease(d,.136,.343))
 let follow=ease(d,-.016,.132)*(1-ease(d,.176,.343))
 let flex=.62*load+land*(1+.131*wound)
 a.root.rotation.z+=s*(.086*load-.102*split+.119*land)
 a.root.rotation.y+=s*(.188*split-.123*land)
 a.root.position.x+=s*(.053*load-.069*land)
 a.root.position.y-=.316*flex
 a.root.position.z+=.037*load+.082*split+.04*land
 a.chest.rotation.x+=.38*load+(.041-.214*sweep)*open+(.631+.124*wound)*follow
 a.chest.rotation.y-=s*(.139*load+.239*split-.077*follow)
 a.chest.rotation.z+=s*((-.057+.191*sweep)*open+.149*land)+a.side*.259*wound*land
 a.head.rotation.x-=.295*load-.124*open+.456*follow
 a.head.rotation.y+=s*(.186*split-.121*follow)
 a.rifle.rotation.x+=.201*load-(.162+.243*sweep)*open-.17*lift+.04*follow
 a.rifle.rotation.y-=(.583+.292*sweep)*open+.111*follow
 a.rifle.rotation.z+=.54*open-.296*follow
 j.reach=open;j.flex=flex;j.split=split;j.lift=lift
}
function jumpLeg(a,leg){
 let j=a.jump,{hip,knee,boot}=leg
 let lead=leg.j===j.lead,flex=j.flex*(lead?.896:1.16)
 let k=flex+(lead?.49:.64)*j.lift+(lead?0:.39)*j.split
 let step=(lead?-.413:.474)*j.split*(1-.174*j.sweep)
 hip.rotation.x+=step-k
 knee.rotation.x+=k*1.89
 hip.rotation.z+=leg.j*(.121*j.flex+.233*j.split)
 boot.rotation.x-=step+.89*k-(lead?.101:.596)*j.split-.218*j.lift
 boot.rotation.z-=leg.j*(.121*j.flex+.188*j.split)
}
// Clear the landing area before levelling the rifle. The soldier runs
// toward the last sighting and checks his advance for a short aimed burst.
function chaseFromCover(a){
 let j=a.jump
 if(j&&!j.grounded)return [0,0]
 let weight=j?ease(j.land,.064,.336):1
 if(!weight||a.salvo||a.magTime>clock||clock-a.struckAt<.28)return [0,0]
 let p=a.position,point=woods&&!a.visibleTarget?a.memory:c.position
 let dx=point.x-p.x,dz=point.z-p.z,range=Math.hypot(dx,dz)
 if(range<3.27||clock>=a.pressTo){
 a.pressTo=0;a.actionAt=0;a.wait=Math.min(.238,a.wait)
 return [0,0]
 }
 a.face=point;a.takeKnee=false
 let rate=weight*Math.min(3.84,3.38*(range-2.86))
 if(woods){
 let [x,z]=navigate(a,point.x,point.z);dx=x-p.x;dz=z-p.z
 }
 let k=rate/Math.max(.01,Math.hypot(dx,dz))
 return [dx*k,dz*k]
}
// The second man checks his stride and angles round the exposed side of
// a falling teammate. The body is a steering cue, never a permanent wall.
const mateHip=new V(),mateHead=new V()
function passTeammate(a,vx,vz){
 let rate=Math.hypot(vx,vz)
 if(!fallen.length||a.jump||rate<.49||a.high||a.salvo||clock-a.struckAt<.47)return
 let p=a.position,m=a.bypass
 if(m){
 let dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz)
 if(clock<m.until&&d>.159&&stepClear(a,m.x,m.z))return [dx*rate/d,dz*rate/d]
 a.bypass=null
 if(m.next&&clock<m.next.until&&stepClear(a,m.next.x,m.next.z)){
 a.bypass=m.next
 return passTeammate(a,vx,vz)
 }
 }
 let dx=vx/rate,dz=vz/rate
 for(let k=fallen.length-1;k>=0;k--){
 let friend=fallen[k]
 if(clock-friend.down>9||Math.abs(p.z-friend.position.z)>4.61)continue
 let hip=friend.root.getWorldPosition(mateHip)
 let head=friend.head.getWorldPosition(mateHead)
 if(hip.y>1.24)continue
 let cx=.71*hip.x+.29*head.x,cz=.71*hip.z+.29*head.z
 let forward=(cx-p.x)*dx+(cz-p.z)*dz,side=(cx-p.x)*dz-(cz-p.z)*dx
 let width=.694+.62*Math.abs((hip.x-head.x)*dz-(hip.z-head.z)*dx)
 if(forward<.064||forward>1.675+rate*.245||Math.abs(side)>width)continue
 let j=side>.067?-1:side<-.067?1:a.flank
 let deep=.461+.83*Math.abs((hip.x-head.x)*dx+(hip.z-head.z)*dz)
 for(let sign of [j,-j]){
 let shift=sign*(width+.245)
 let x=cx+dz*shift,z=cz-dx*shift
 if(!stepClear(a,x,z)||!stepClear(a,(p.x+x)/2,(p.z+z)/2))continue
 let goalX=x+dx*deep,goalZ=z+dz*deep
 a.bypass={x,z,until:clock+Math.min(1.36,Math.hypot(x-p.x,z-p.z)/rate+.37)}
 // A second point prevents steering straight back through the shoulders.
 if(stepClear(a,goalX,goalZ))a.bypass.next={x:goalX,z:goalZ,until:a.bypass.until+.417}
 let scale=rate/Math.max(.12,Math.hypot(x-p.x,z-p.z))
 return [(x-p.x)*scale,(z-p.z)*scale]
 }
 }
}
function walk(a,dt){
 let distance=a.position.distanceTo(c.position)
 // Retreat behind a nearby low barrier between shots. Stand to engage.
 if(!woods&&!a.team&&!a.high&&clock>a.changeAt&&!a.jump&&!(a.pressTo>clock)){
 a.cover=findCover(a)
 if(rand()<.56)a.flank*=-1
 a.changeAt=clock+1.25+rand()*1.18
 a.dest=a.cover?a.cover.position.x+a.flank*.56:a.position.x+a.flank*1.35
 }
 let cover=a.cover
 let protectedSide=cover&&(c.position.z-cover.position.z)*(a.position.z-cover.position.z)<0
 let hiding=woods||a.team?a.takeKnee:protectedSide&&distance<22&&distance>4&&clock<a.hideUntil

 // Move in the ground plane, with a shorter stride when closing on the player.
 let dx=c.position.x-a.position.x,dz=c.position.z-a.position.z
 let dist=Math.max(.01,Math.hypot(dx,dz))
 let closing=!protectedSide&&!hiding&&dist>3.8&&dist<18&&a.flinch<.3
 let desired=hiding&&cover?cover.position.x:closing?c.position.x:a.dest
 let vx=clamp((desired-a.position.x)*5,-2.4,2.4)
 let vz=closing?2.6*dz/dist:hiding&&cover?clamp((cover.position.z-Math.sign(c.position.z-cover.position.z)*1.12-a.position.z)*4,-2.3,2.3):0
 if(closing){
 let flank=a.flank*(dist<9?1.05:.47)
 vx=(2.5*dx+flank*dz)/dist;vz=(2.5*dz-flank*dx)/dist
 }else if(dist<3.85&&!hiding){
 // Backpedal and sidestep in the player's frame, even behind the original line.
 let retreat=clamp((3.12-dist)*2.45,0,2.15)
 vx=(a.flank*1.32*dz-retreat*dx)/dist
 vz=(-a.flank*1.32*dx-retreat*dz)/dist
 }
 if(a.rushing){
 if(a.position.z<71.1){vx=(2.14-a.position.x)*3;vz=2.85}
 else a.rushing=false
 }
 if(woods||a.team)[vx,vz]=a.vector||[0,0]
 if(a.jump||a.pressTo>clock)[vx,vz]=chaseFromCover(a)
 if(!(a.evadeUntil>clock)&&(a.magTime>clock||a.salvo>0&&a.ready>.58)){vx*=.09;vz*=.09}
 let startle=clock-a.lastNear
 if(!a.jump&&!a.cover&&startle<.541&&startle>=0&&clock>=a.magTime){
 let evade=a.dodge*Math.sin(Math.PI*startle/.541)*1.96
 vx=.47*vx+evade*Math.cos(a.rotation.y)
 vz=.47*vz-evade*Math.sin(a.rotation.y)
 }
 if(a.high){vx=0;vz=0}
 else if(a.lowStrike&&clock-a.struckAt<.58){vx*=.24;vz*=.24}
 else if(!a.jump&&a.directHit&&clock-a.struckAt<.352){
 // Carry the shot into a step instead of just twisting at the waist.
 let u=(clock-a.struckAt)/.352
 let brace=Math.sin(u*Math.PI)
 let m=a.impulse,cs=Math.cos(a.rotation.y),sn=Math.sin(a.rotation.y)
 vx=vx*(.193+.807*u)+(m.x*cs+m.z*sn)*brace*1.39
 vz=vz*(.193+.807*u)+(m.z*cs-m.x*sn)*brace*1.39
 }
 let detour=passTeammate(a,vx,vz)
 if(detour)[vx,vz]=detour
 let response=1-Math.exp(-10*dt)
 if(a.human&&!a.jump){
  const intent=expedition.human.surroundings.crowded(a,dt,vx,vz)
  expedition.human.velocity(a,dt,intent[0],intent[1],hiding)
 }
 else if(expedition?.dawn&&a.station&&a.characterRig&&!a.jump){
  // The desired velocity comes from the existing game brain. Acceleration
  // and stopping now feed the same body controller as the measured feet.
  [a.velocity,a.advance]=DawnCharacterRig.steer(a.characterRig,vx,vz,a.velocity,a.advance,dt)
 }else{a.velocity+=(vx-a.velocity)*response;a.advance+=(vz-a.advance)*response}
 let prevX=a.position.x,prevZ=a.position.z
 if(stepClear(a,prevX+a.velocity*dt,prevZ))a.position.x+=a.velocity*dt;else a.velocity=0
 if(stepClear(a,a.position.x,prevZ+a.advance*dt))a.position.z+=a.advance*dt;else a.advance=0
 if(!expedition?.dawn&&!a.high&&Math.abs(a.velocity)+Math.abs(a.advance)<.14&&!hiding&&(closing||dist<3.85)){
 a.flank*=-1;a.changeAt=clock+.68
 }
 let dirX=Math.sin(a.rotation.y),dirZ=Math.cos(a.rotation.y)
 let speed=clamp((a.velocity*dirZ-a.advance*dirX)/2.6,-1,1)
 let forward=clamp((a.velocity*dirX+a.advance*dirZ)/2.6,-1,1)
 let travel=Math.hypot(a.position.x-prevX,a.position.z-prevZ)
 if(expedition?.dawn&&a.station&&!a.jump&&!a.high){
  // Update terrain before solving the current frame, not afterwards.
  a.position.y=expedition.floor(a.position)
  a.motionFrame??={};a.motionFrame.side=speed*2.6;a.motionFrame.forward=forward*2.6;a.motionFrame.groundX=a.position.x;a.motionFrame.groundZ=a.position.z
 }
 if(a.human){
  a.motionDt=dt
  if(!a.jump&&!a.high){expedition.human.walk(a,dt,travel,dist,hiding);return}
  if(!a.human.feet.air)startGait(a)
  a.human.feet.air=true
 }
 const step=paceInfantry(a,dt,travel,speed,forward,dist)
 let power=clamp(Math.hypot(a.position.x-prevX,a.position.z-prevZ)/Math.max(.0001,dt*2.6),0,1)

 const duckBlend=expedition?.dawn&&a.station&&a.manner?1-Math.exp(-dt*(hiding?7.2+1.1*a.manner.tempo:4.3+.9*a.manner.tempo)):Math.min(1,dt*8)
 a.duck+=((hiding&&(woods||a.team||Math.abs(a.position.x-cover.position.x)<1.25)?1:0)-a.duck)*duckBlend
 a.body.scale.y=1.9-.88*a.duck;a.body.position.y=a.body.scale.y/2
 a.flinch=Math.max(0,a.flinch-dt*4.5)
 a.root.scale.y=1-.076*a.duck
 firePosture(a)
 a.rifle.rotation.x=-.092+.14*forward+.055*power*Math.cos(a.stride)
 a.head.rotation.x=.08*Math.sin(clock*1.72+a.home)+a.flinch*.19
 a.head.rotation.y=-.13*speed+.055*Math.sin(clock*2.15+a.home)
 a.root.rotation.y=step.bearing
 a.root.position.z=0
 a.gait+=(power-a.gait)*(1-Math.exp(-11*dt))
 const running=step.dash
 const weightTransfer=.023*step.move*(1-.59*running)*Math.cos(a.stride-.35)
 a.root.position.x=.016*speed+weightTransfer*Math.cos(step.bearing)
 a.root.position.z=-weightTransfer*Math.sin(step.bearing)
 let cadence=Math.cos(a.stride)*a.gait
 a.root.rotation.z=-.024*cadence-.033*speed
 a.root.rotation.y+=.061*Math.sin(a.stride)*forward
 a.head.rotation.z=-a.root.rotation.z*.74
 a.rifle.rotation.z=.051*cadence
 let stride=Math.sin(a.stride)
 a.root.position.y=.876+(.038-.016*a.ready)*(1-step.move)*(1-a.duck)-.464*a.duck+step.move*(-.011-.025*running-.015*Math.cos(2*a.stride+.59))+.026*step.flight
 a.chest.rotation.set(.105+.015*stride*power+.012*Math.sin(clock*3+a.home),-.09+.049*stride*power,speed*.035)
 a.chest.rotation.x+=.296*a.duck+.12*forward
 a.chest.rotation.y-=(.68+.27*a.ready)*step.bearing+.057*stride*forward
 a.chest.rotation.z+=a.side*a.flinch*.031
 // Lift the stock to fire and lower both arms together on the run.
 let carry=.18*a.gait+.17*a.duck+.085*a.flinch
 let swing=.054*cadence-.06*speed
 a.chest.rotation.z+=swing*.43
 a.rifle.rotation.x+=carry-.14*forward
 // Anticipate the next shot, settle the cheek on the stock and damp the stride.
 let ready=(!a.jump&&!a.patrol&&a.canEngage!==false&&(!woods||clock>a.reactAt&&a.visibleTarget)&&clock>=a.magTime&&!(Math.abs(a.advance)>1.95&&distance>7)&&!hiding&&dist<(expedition?51:20)&&a.wait<.72&&a.flinch<.3)?1:0
 a.ready+=(ready-a.ready)*(1-Math.exp(-dt*(ready?10:6)))
 let aim=a.ready,load=Math.pow(Math.abs(stride),6)*a.gait
 // The pelvis leads. Shoulders counter-rotate later, the stock lags a footfall.
 let drive=a.gait*(1-.76*aim)*(1-.67*a.duck)
 let shoulder=Math.sin(a.stride-.48)*drive,shockPulse=Math.sin(a.stride*2-.74)*drive
 let lean=clamp((forward-a.lastForward)/Math.max(dt,.012),-6,6)
 a.lastForward=forward
 a.inertia+=(lean*.015-a.inertia)*(1-Math.exp(-dt*9))
 a.chest.rotation.y-=.146*shoulder
 a.chest.rotation.z+=.032*shoulder
 a.chest.rotation.x+=.018*shockPulse+.043*drive+a.inertia
 a.head.rotation.y+=.105*shoulder
 a.head.rotation.x-=.038*shockPulse+.06*drive+a.inertia*.65
 a.head.rotation.z-=.05*shoulder
 a.rifle.rotation.z-=.087*shoulder
 vigil(a,dt)
 a.rifle.rotation.x+=.067*Math.sin(2*a.stride-1.34)*drive
 // Settle into the shoulder as the last stride ends. Both hands follow the stock.
 let sprint=running*Math.max(Math.abs(speed)*.7,forward)*(1-aim)*(1-a.duck)
 a.runBlend+=(sprint-a.runBlend)*(1-Math.exp(-dt*(sprint>a.runBlend?8:15)))
 let runWeight=a.runBlend,breath=Math.sin(clock*2.36+a.home)*(1-runWeight)*(1-.76*aim)
 let weightShift=Math.sin(a.stride-.82)*runWeight
 a.root.position.x+=.009*weightShift
 a.root.rotation.y+=.047*weightShift
 a.chest.rotation.y-=.108*weightShift+.083*runWeight
 a.chest.rotation.x+=.051*runWeight+.012*breath
 a.chest.rotation.z+=.054*weightShift-.046*speed
 braceGuard(a,dt)
 a.head.rotation.y+=.083*weightShift+.083*runWeight-.20*step.bearing
 a.head.rotation.x-=.19*runWeight
 a.rifle.rotation.x+=.088*runWeight+.023*breath
 a.rifle.rotation.z-=.31*runWeight+.058*weightShift
 a.root.position.y-=.017*step.load*step.dash
 a.chest.rotation.x+=.042*load-.045*aim
 a.head.rotation.y+=.09*aim
 a.head.rotation.z+=.113*aim
 a.rifle.rotation.x=T.MathUtils.lerp(a.rifle.rotation.x,
 -a.chest.rotation.x-Math.atan2(c.position.y-a.position.y-1.475,dist),aim)
 a.rifle.rotation.y=.31*runWeight-(a.chest.rotation.y+a.root.rotation.y)*(.54+.46*aim)
 a.chest.rotation.y+=a.torsoLead
 a.head.rotation.y+=a.lookLead
 if(!expedition?.dawn||a.visibleTarget)a.head.rotation.x-=.41*Math.atan2(c.position.y-a.position.y-1.56,dist)
 a.root.rotation.z-=a.turnRate*.015
 a.rifle.rotation.y+=clamp(a.turnError-a.torsoLead,-.125,.125)*aim
 shoulderGesture(a,dt)
 reflex(a)
 bracePosture(a,breath)
 jumpPose(a)
 let buckle=hitMotion(a)
 if(expedition?.dawn){a.motionDt=dt;expedition.posture(a)}
 shoulderRifle(a,breath,load)
 if(!a.jump){gaitIK(a);return}
 // Preserve the jump's airborne silhouette, its braced landing and collision
 // probes. Ground locomotion reacquires the floor once the jump is complete.
 for(const leg of a.legs){
  const {hip,knee,boot,j}=leg
  leg.planted=null
  hip.rotation.set(-.19-buckle,0,.047*j)
  knee.rotation.set(.35+2*buckle,0,0)
  boot.rotation.set(-.16-buckle,.059*j,-.047*j)
  const patch=a.footShade[j===1?1:0]
  patch.scale.set(.443,.635,1)
  jumpLeg(a,leg)
 }
 landFromJump(a)
}

const shadeGeo=new T.PlaneGeometry(),shadeMat=new T.MeshBasicMaterial({
 map:tex((q,n)=>{let a=q.createRadialGradient(128,128,2,128,128,124)
 a.addColorStop(0,'#000000bd');a.addColorStop(.6,'#00000057');a.addColorStop(1,'#00000000')
 q.fillStyle=a;q.fillRect(0,0,n,n)}),transparent:true,depthWrite:false})
// Soft contact patches for the chassis and tyres, batched once.
{
 let shade=new T.InstancedMesh(shadeGeo,shadeMat,wrecks.length*5),o=new T.Object3D(),index=0
 o.rotation.x=-Math.PI/2
 for(let [x,z] of wrecks)for(let [dx,dz] of [[0,0],[1,1.39],[1,-1.39],[-1,1.39],[-1,-1.39]]){
 o.position.set(x+dx,.012,z+dz);o.scale.set(dx?.86:3.58,dx?1.16:6.23,1)
 o.updateMatrix();shade.setMatrixAt(index++,o.matrix)
 }
 s.add(shade)
}
function groundShade(parent,y,w,d){
 let pad=mesh(shadeGeo,0,y,0,w,d,1,shadeMat,parent)
 pad.rotation.x=-Math.PI/2;parent.shadow=pad
}
const endurance={
 normal:{max:10,ak:1,pistol:2,blast:10},
 heavy:{max:210,ak:14,pistol:30,blast:105}
}
function durability(a){return a.elite?endurance.heavy:endurance.normal}
function shotLoss(a,zone){
 if(zone==='head')return a.hp
 const rule=durability(a)
 return sidearm?rule.pistol:rule.ak
}
function spawn(x,z,upper=false,elite=false){
 // A player can already be at a reinforcement point when the first wave ends.
 if(!expedition&&!upper&&!separated(x,z,c.position)){
 search:for(let radius of [2,3,4])for(let i=0;i<16;i++){
 let u=x+radius*Math.cos(i*Math.PI/8),v=z+radius*Math.sin(i*Math.PI/8)
 if(Math.abs(u)>7.4||!separated(u,v,c.position)||bots.some(b=>Math.hypot(u-b.position.x,v-b.position.z)<.8))continue
 if([...solid,...dynamic].some(m=>Math.abs(m.position.x-u)<m.scale.x/2+.37&&Math.abs(m.position.z-v)<m.scale.z/2+.37))continue
 x=u;z=v;break search
 }
 }
 let a=new T.Group();s.add(a);a.position.set(x,0,z);a.voice=bots.length%3;a.seen=false;a.travelled=0;bots.push(a);a.elite=elite;a.hp=durability(a).max;a.wait=1+rand()*.69;a.home=x;a.dest=x;a.changeAt=.66+clock;a.hideUntil=0;a.duck=0
 a.cover=findCover(a);a.flinch=0;a.side=1
 soldier(a);groundShade(a,.021,1.52,1.06)
 a.footShade=[-1,1].map(j=>{
 let patch=mesh(shadeGeo,j*.13,.023,0,.49,.76,1,shadeMat,a)
 patch.rotation.x=-Math.PI/2;return patch
 })
 a.body=box(0,.95,0,.82,1.9,.63,dark,a);a.body.visible=false;a.body.bot=a;a.body.raycast=pickInfantry
 if(rangeSystems?.active)rangeSystems.readyGuard(a)
}
function prop(x,z,boom){
 let a=boom?cyl(x,.7,z,.99,1.4,.99,drum):box(x,.8,z,1.6,1.6,1.6,wood)
 if(boom){
 for(let y of [-.48,-.33,.33,.48])cyl(0,y,0,1.027,.024,1.027,iron,a)
 box(0,0,.505,.305,.226,.015,0xd5a955,a).rotation.z=.785
 box(0,0,.52,.052,.121,.01,0x241e1b,a)
 }
 a.castShadow=true;a.receiveShadow=true;groundShade(a,-.486,2.29,2.29);a.boom=boom;a.hp=boom?1:4;dynamic.push(a)
 for(let j of [-1,1])if(boom)cyl(0,j*.29,0,1.04,.066,1.04,stripe,a)
 else box(0,0,.51,.09,1.27,.05,0x573821,a).rotation.z=j*.78
}
// Shorten and bend the exposed part while preserving the structural wall
// behind it. Keep the CPU hit geometry and the instanced mesh in sync.
function setTrimDamage(part,level){
 if(part.damage===level)return
 part.damage=level
 part.original.decompose(part.position,part.quaternion,part.scale)
 if(level){
 let side=part.slot%2?1:-1
 if(part.trimType==='rib'){
 part.scale.y*=1-.145*level;part.position.y+=side*.18*level
 if(part.scale.x>.11)part.rotation.z=side*.049*level
 else part.rotation.x=side*.051*level
 }else{
 part.rotation.x=side*.072*level;part.rotation.y=side*.035*level
 part.scale.z*=1-.128*level;part.position.z+=side*.18*level
 }
 }
 part.updateMatrixWorld(true)
 part.batch.setMatrixAt(part.slot,part.matrixWorld)
 part.batch.instanceMatrix.needsUpdate=true
 for(let mark of marks)if(mark.trim===part)mark.visible=false
}
// A single instanced draw for the brief impact cloud, droplets and rain-washed
// marks. Analytic motion keeps the same arc at 20 Hz and 120 Hz. Cosmetic
// noise has its own state so burst patterns and patrol decisions don't change.
const impactFilm=(()=>{
 let seed=5271
 const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const atlas=tex((q,n)=>{
 function dot(x,y,r,k,soft=.42){
 let g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba(255,255,255,'+k+')')
 g.addColorStop(soft,'rgba(255,255,255,'+k*.65+')')
 g.addColorStop(1,'#fff0')
 q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r)
 }
 dot(64,64,51,.37,.12)
 for(let i=0;i<65;i++){
 let a=noise()*Math.PI*2,d=39*noise()
 dot(64+Math.sin(a)*d,64+Math.cos(a)*d,4+17*noise(),.09+.185*noise(),.12)
 }
 dot(192,64,51,1,.81);dot(192,64,29,.95,.94)
 for(let j=0;j<2;j++){
 for(let i=0;i<128;i++){
 let a=6.283*noise(),d=52*Math.pow(noise(),.57+.66*j)
 let w=(i%4===0?5:1)+Math.pow(noise(),3)*(j?11:5)
 dot(64+128*j+Math.cos(a)*d,192+Math.sin(a)*d*(.72+.28*j),Math.min(w,60-d),.59+noise()*.39,.74)
 }
 }
 },256)
 const limit=200,geo=new T.PlaneGeometry(1,1)
 const mix=new T.InstancedBufferAttribute(new Float32Array(limit*3),3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('spatter',mix)
 const mat=new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec3 spatter; varying float depthTint;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=vMapUv*.5+spatter.xy;depthTint=spatter.z;')
 shader.fragmentShader='varying float depthTint;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=depthTint;')
 }
 const mesh=new T.InstancedMesh(geo,mat,limit)
 mesh.frustumCulled=mesh.visible=false;mesh.renderOrder=3;mesh.count=0
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);s.add(mesh)
 let list=[],marks=[],rayBack=new T.Raycaster(),pose=new T.Object3D(),normal=new V(0,0,1)
 function mark(p,n,w,delay,surface=null,rich=false){
 if(marks.length>=42)marks.shift()
 marks.push({born:clock+delay,life:surface?9.4:inside(p.z,p.x)?18:8.7,p:p.clone().addScaledVector(n,.009),surface,
 rot:new T.Quaternion().setFromUnitVectors(normal,n),turn:noise()*6.28,w,rich})
 }
 function spray(h,dir){
 const a=h.object.bot,head=h.zone==='head',plate=a.elite&&['chest','shoulder'].includes(h.zone)&&a.hp>0
 let power=(head?1.1:h.zone==='leg'||h.zone==='arm'?.76:1)*(sidearm?.94:1)*(plate?.41:1)
 const from=h.point
 let count=plate?10:head?24:20
 while(list.length+count>limit-42)list.shift()
 let ground=false
 for(let i=0;i<count;i++){
 let mist=i<3,back=i===0||i%3===1
 let v=new V(noise()-.5,noise()-.397,noise()-.5).multiplyScalar(mist?1.4:3.73)
 v.addScaledVector(dir,(back?-1:1)*(.72+noise()*(mist?1:3.7))).multiplyScalar(power)
 let p=from.clone().addScaledVector(dir,back?-.084:.094)
 let size=(mist?.237+noise()*.15:.008+noise()*.019)*power
 let life=mist?.236+.063*noise():.36+.284*noise()
 list.push({p,v,mist,size,life,born:clock,turn:noise()*6.283,tint:plate&&i>3?0xffb34d:i%2?0x8e0a07:0xb1160d})
 if(!mist&&!ground&&!plate){
 let t=(v.y+Math.sqrt(v.y*v.y+19.62*Math.max(.001,p.y)))/9.81
 if(t<.79&&Math.hypot(v.x,v.z)*t<1.37){
 let q=p.clone().addScaledVector(v,t).setY(.007)
 mark(q,upAxis,(.25+noise()*.19)*power,t,null,a.hp<1);ground=true
 }
 }
 }
 if(plate){located('helm',from,.291,1.18);return}
 rayBack.set(from,dir);rayBack.far=1.9
 let wall=rayBack.intersectObjects([...solid,...dynamic],false)[0]
 if(wall?.face&&!wall.object.fragile&&!dynamic.includes(wall.object)){
 let n=wall.face.normal.clone().transformDirection(wall.object.matrixWorld)
 if(n.dot(dir)<-.33)mark(wall.point,n,(.31+.152*noise())*power,.05,wall.object)
 }
 }
 const col=new T.Color()
 function instance(x,y,opacity,tint){
 let i=mesh.count++
 mix.setXYZ(i,x,y,opacity)
 pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
 mesh.setColorAt(i,col.setHex(tint))
 }
 function draw(){
 mesh.count=0
 for(let i=marks.length-1;i>=0;i--){
 let f=marks[i],t=clock-f.born
 if(t>=f.life||f.surface&&!solid.includes(f.surface)){marks.splice(i,1);continue}
 if(t<0||c.position.distanceToSquared(f.p)>324)continue
 pose.position.copy(f.p);pose.quaternion.copy(f.rot);pose.rotateZ(f.turn)
 pose.scale.set(f.w,f.w,1)
 instance(f.rich?.5:0,0,.87*(1-ease(t/f.life,.26,1)),0x5c0c08)
 }
 for(let i=list.length-1;i>=0;i--){
 let f=list[i],t=clock-f.born,u=t/f.life
 pose.position.copy(f.p).addScaledVector(f.v,t)
 pose.position.y-=(f.mist?1.5:4.905)*t*t
 if(u>=1||pose.position.y<.01+(expedition?expedition.floor(pose.position):0)){list.splice(i,1);continue}
 let size=f.size*(f.mist?.56+1.42*u:1)
 pose.quaternion.copy(c.quaternion)
 pose.rotateZ(f.mist?f.turn+t*1.3:f.turn*(1-u))
 pose.scale.set(size,size*(f.mist?.79:1.73),1)
 instance(f.mist?0:.5,.5,(f.mist?.86:.97)*(1-ease(u,f.mist?.11:.65,1)),f.tint)
 }
 mesh.visible=mesh.count>0
 if(mesh.visible)mix.needsUpdate=mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 function clear(){list.length=marks.length=mesh.count=0;mesh.visible=false}
 return {spray,draw,clear,mesh}
})()
function setup(retry=0,restore=!!retry){
 saidAt.clear();lastSighting=-10
 issueKit(restore);swapAt=-1;previousReport=-2
 climb=driveUp=driftX=driveX=0;reloadAudio=[];reloadSeated=false;checkAt=lastFlash=-2;checkAudio=[]
 resetCombat()
 crouched=false;stance=0
 voiceUntil=painUntil=bedAt=0;lastStride=-1
 if(outdoorMix)outdoorMix.updateAt=0
 for(let part of breakableTrim)setTrimDamage(part,0)
 for(let core of blastCores){
 core.visible=core.spray.visible=core.cloud.visible=false
 for(let d of core.dust)d.visible=false
 }
 burnIndex=0;for(let patch of burns)patch.visible=false
 flare.intensity=0
 clock=0;pace=lag=settle=0;restoreSections();sway=roll=shock=0
 for(let fx of [...marks,...smokePool])fx.visible=false;ads=0
 for(let a of [...dynamic,...bots,...bits,...fallen]){a.skin?.skeleton.dispose();s.remove(a)}
 firedAt=-2
 fallen.length=dynamic.length=bots.length=bits.length=0
 if(fieldOnly){
  noticeUntil=ambienceAt=clock=step=next=loading=hurt=hit=kick=pitch=yaw=0
  hp=100;wave=1;marker.visible=false
  return
 }
 for(let [x,z] of [[-2,-7],[-1.25,-15],[1,-28],[-4,-32]])prop(x,z,true)
 for(let [x,z] of [[-4,0],[5,-8],[-5,-16],[4,-25]])prop(x,z,false)
 noticeUntil=ambienceAt=0
 for(let i=0;i<3;i++)shutter(i,i<retry,true)
 c.position.set(0,1.62,[3,-39,-57,-74.6][retry])
 if(!retry){spawn(0,-8);spawn(3.3,-6.8);spawn(-2,-17,false,true)}
 for(let [x,z] of [[4,-46],[-4,-63],[2,-78]])prop(x,z,true)
 for(let [x,z] of [[-3,-44],[4,-49],[-3,-67],[3,-75]])prop(x,z,false)
 clock=step=next=loading=hurt=hit=kick=pitch=yaw=0;hp=100;wave=1;marker.visible=false
 deploy(retry)

}
// Recycle billboard particles and marks to keep memory bounded on mobile.
const smokeTex=tex((q,n)=>{
 for(let i=0;i<45;i++){
 let theta=rand()*6.28,rad=rand()*67,x=128+Math.cos(theta)*rad,y=128+Math.sin(theta)*rad
 let a=q.createRadialGradient(x,y,0,x,y,32+rand()*27)
 a.addColorStop(0,'#ffffff60');a.addColorStop(.6,'#eeeeee22');a.addColorStop(1,'#ffffff00')
 q.fillStyle=a;q.fillRect(0,0,n,n)
 }})
// Distinct flame profiles: broken outer wisps around a continuous, brighter base.
const tongues=Array.from({length:8},(_,i)=>tex((q,n)=>{
 for(let trail=0;trail<3;trail++)for(let j=0;j<23;j++){
 let u=j/23,phase=i*2.39+trail*2.1
 let x=n*(.5+(trail-1)*.114+u*(.089*Math.sin(phase+u*8)+.058*Math.sin(13*u+i)))
 let y=n*(.79-u*(trail===1?.72:.43+.16*Math.cos(phase)))
 let w=n*(.14-.109*u)*(.83+.22*Math.sin(j*1.1+i))
 let f=q.createRadialGradient(x,y,0,x,y,w)
 f.addColorStop(0,u<.25?'#ffef98c4':u<.58?'#ff8711ac':'#f7480876')
 f.addColorStop(.56,'#ff45002e');f.addColorStop(1,'#fa230000')
 q.fillStyle=f;q.fillRect(0,0,n,n)
 }
},128))
const embersGeo=new T.BufferGeometry(),sparks=new Float32Array(5*14*3)
const sparkPos=new T.BufferAttribute(sparks,3).setUsage(T.DynamicDrawUsage)
embersGeo.setAttribute('position',sparkPos)
const embers=new T.Points(embersGeo,new T.PointsMaterial({map:flashTex,color:0xffac4b,size:.092,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
embers.frustumCulled=false;s.add(embers)

// Turbulent heat and soot profiles, baked once. The outer border is
// fully transparent so neither the outline nor the diagonal of a quad shows.
function profile(soot){
 let n=128,data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let u=x/63.5-1,v=y/63.5-1,r=Math.hypot(u,v),i=(y*n+x)*4
 let wave=Math.sin(u*14+Math.cos(v*17))*Math.cos(v*11-u*6)
 let fine=Math.sin(53*u-16*v)*Math.cos(43*v+13*u)
 let edge=1-T.MathUtils.smoothstep(r,.73,.99)
 let density=clamp(1-r*1.14+.18*wave+.07*fine+(soot?.26*rand()-.12:0),0,1)
 data[i]=data[i+1]=data[i+2]=255
 data[i+3]=255*edge*(soot?Math.sqrt(density):density*density)
 }
 let map=new T.DataTexture(data,n,n,T.RGBAFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const flameMaterial=new T.MeshBasicMaterial({map:profile(false),vertexColors:true,
 transparent:true,depthWrite:false,side:T.DoubleSide})
flameMaterial.forceSinglePass=true
const corners=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]
function fireCore(parent){
 let geo=new T.BufferGeometry(),uv=[],colors=[]
 for(let j=0;j<7;j++)for(let r=0;r<7;r++)for(let k=0;k<6;k++){
 let u=r/6
 uv.push(.5+.5*corners[k*2],.5+.5*corners[k*2+1])
 colors.push(1,.028+.54*(1-u)**3,.003+.034*(1-u)**5,.83-.52*u)
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(7*7*6*3),3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4))
 let core=new T.Mesh(geo,flameMaterial)
 core.frustumCulled=false;core.renderOrder=2;parent.add(core)
 return core
}
function curl(core,t,seed){
 let pos=core.geometry.attributes.position
 let rightX=Math.cos(yaw),rightZ=-Math.sin(yaw)
 for(let j=0;j<7;j++){
 let phase=seed+j*2.4,beat=t*(5.9+.37*j)+phase
 let height=(j===0?1.37:.87)+.23*Math.sin(beat)+.15*Math.cos(beat*.63)
 let spread=j===0?0:.31+.12*Math.cos(phase)
 for(let r=0;r<7;r++){
 let u=r/6,wave=beat-u*5.7
 let x=spread*Math.cos(phase)+u*(.14*Math.sin(wave)+.25*Math.cos(.97*t+seed))
 let z=spread*Math.sin(phase)+u*.17*Math.sin(wave*.82)
 let radius=(.43+.07*Math.sin(wave*1.48))*(1-.68*u)
 let lean=.34*Math.sin(wave)
 for(let k=0;k<6;k++){
 let up=corners[2*k+1],across=radius*(corners[2*k]+lean*up)
 pos.setXYZ((j*7+r)*6+k,x+across*rightX,.09+height*u+radius*up*1.35,z+across*rightZ)
 }
 }}
 pos.needsUpdate=true
}
// Seven explosive barrels. Scorch decals outlive the temporary particle pool.
const ashMat=new T.MeshBasicMaterial({map:profile(true),color:0x0e0b09,opacity:.94,
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
const burns=Array.from({length:7},()=>{
 let patch=mesh(shadeGeo,0,.02,0,1,1,1,ashMat)
 patch.rotation.x=-Math.PI/2;patch.visible=false;return patch
})
let burnIndex=0,shockAge=0,shockSide=0
function shakeAt(pos){
 let distance=c.position.distanceTo(pos)
 let intensity=1/(1+(distance/5)**2)
 if(intensity<shock)return
 shock=intensity;shockAge=0
 shockSide=clamp(((pos.x-c.position.x)*Math.cos(yaw)-(pos.z-c.position.z)*Math.sin(yaw))/Math.max(.1,distance),-1,1)
}
const sparkCount=touch?32:56
function sparkSpray(){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(sparkCount*6),3).setUsage(T.DynamicDrawUsage))
 let lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffbd65,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 lines.frustumCulled=false;lines.visible=false;lines.renderOrder=6;s.add(lines)
 lines.paths=Array.from({length:sparkCount},()=>{
 let angle=rand()*6.28,speed=1.4+rand()*6
 return new V(Math.cos(angle)*speed,1.2+rand()*6,Math.sin(angle)*speed)
 })
 return lines
}
function shockWave(core,time){
 let cloud=core.cloud
 cloud.visible=time<1.635
 if(cloud.visible){
 cloud.material.uniforms.age.value=time
 let pulse=cloud.pulse
 pulse.visible=time<.185
 if(pulse.visible){
 pulse.scale.setScalar(4.23+time*14.82)
 pulse.material.opacity=.99*(1-ease(time,.026,.185))
 }
 }
 let lines=core.spray
 lines.visible=time<.93
 if(lines.visible){
 let points=lines.geometry.attributes.position
 lines.material.opacity=(1-time/.93)**.68
 for(let i=0;i<sparkCount;i++){
 let v=lines.paths[i]
 for(let k=0;k<2;k++){
 let t=Math.max(0,time-k*.024),travel=1-Math.exp(-t)
 points.setXYZ(2*i+k,v.x*travel,v.y*t-6.8*t*t,v.z*travel)
 }}
 points.needsUpdate=true
 }
 for(let [i,d] of core.dust.entries()){
 let t=(time-.055-i*.009)/1.1
 d.visible=t>0&&t<1
 if(!d.visible)continue
 let radius=(2.8+.42*Math.sin(i*3.8))*(1-Math.exp(-4*t))
 let angle=i*6.283/core.dust.length+core.position.z
 d.position.set(core.position.x+radius*Math.cos(angle),.1+.32*t,core.position.z+radius*Math.sin(angle))
 d.scale.set(.76+2.44*t,.31+1.04*t,1)
 d.material.opacity=.66*Math.sin(Math.PI*Math.sqrt(t))*(1-t)
 }
}
// Tileable turbulence shared by all pressure plumes. Bake it on the CPU
// once so the phone only needs two texture taps per fragment.
const sootField=(()=>{
 const n=128,bytes=new Uint8Array(n*n*4),seeds=new Float32Array(n*n)
 let hash=77
 for(let k=0;k<seeds.length;k++){
 hash=(Math.imul(hash,1664525)+1013904223)>>>0
 seeds[k]=hash/4294967296
 }
 function f(x,y,step){
 let a=Math.floor(x/step)*step,b=Math.floor(y/step)*step
 let u=ease(x-a,0,step),v=ease(y-b,0,step)
 let p=a+((b+step)%n)*n,q=a+b*n,w=a+step===n?step-n:step
 return (1-v)*((1-u)*seeds[q]+u*seeds[q+w])+v*((1-u)*seeds[p]+u*seeds[p+w])
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let i=(y*n+x)*4
 let noise=.409*f(x,y,16)+.291*f(x,y,8)+.159*f(x,y,4)+.094*f(x,y,2)+.047*f(x,y,1)
 bytes[i]=255*noise;bytes[i+1]=255*f(y,x,16)
 bytes[i+2]=255*f(x,y,4);bytes[i+3]=255
 }
 let map=new T.DataTexture(bytes,n,n,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
})()
function pressurePlume(){
 let geo=new T.BufferGeometry(),v=[],uv=[],shape=[]
 const total=touch?9:14
 for(let i=0;i<total;i++){
 let rise=i/(total-1),angle=i*2.39996
 let width=i?(1.49-.818*rise)*(.86+.19*Math.cos(1.23*i)):0
 let radius=.886+.231*Math.cos(i*4.19),lag=i?.016+.122*rise:0
 for(let j=0;j<6;j++){
 v.push(width*Math.cos(angle),.053+rise*1.47,width*Math.sin(angle))
 uv.push(corners[j*2],corners[j*2+1])
 shape.push(radius*(i?1:1.717),angle,lag)
 }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('plume',new T.Float32BufferAttribute(shape,3))
 let material=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{age:{value:0},noiseTile:{value:sootField},seed:{value:0}},
 vertexShader:`attribute vec3 plume;uniform float age,seed;varying vec2 st;varying vec3 ash;
 void main(){
   float elapsed=max(0.,age-plume.z),a=seed+plume.y;
   float radius=plume.x*(1.-exp(-elapsed*13.))*(1.07+.268*elapsed);
   vec3 delta=position*(1.-exp(-elapsed*7.81));
   delta.xz=mat2(cos(seed),sin(seed),-sin(seed),cos(seed))*delta.xz;
   delta.y+=elapsed*(.84+.34*cos(a*4.));
   delta.x+=elapsed*elapsed*.39;
   vec4 p=modelViewMatrix*vec4(delta,1.);
   p.xy+=uv*radius*vec2(1.,.839+.341*elapsed);
   gl_Position=projectionMatrix*p;
   st=uv;
   ash=vec3(elapsed,a,plume.z*7.);
 }`,
 fragmentShader:`uniform sampler2D noiseTile;varying vec2 st;varying vec3 ash;
 void main(){
   float t=ash.x,phase=ash.y;
   vec2 uv=st*.39+vec2(phase*.24,-t*.52);
   vec3 f=texture2D(noiseTile,uv*.88).rgb;
   vec3 g=texture2D(noiseTile,uv*1.77+f.rg*.29+vec2(.06*t,-.32*t)).rgb;
   float n=.51*f.r+.16*g.b+.33*g.r;
   float rho=length(st)+.677*(.5-n)+.14*(.5-f.g);
   float mass=(1.-smoothstep(.39,.903,rho))*(1.-smoothstep(.78,.995,length(st)));
   float heat=clamp(1.52-2.21*t+.945*(n-.5)-.52*rho-.142*ash.z,0.,1.);
   vec3 smoke=vec3(.052,.046,.041)*(.36+n+g.g*.49)+vec3(.088,.086,.081)*t;
   vec3 hot=mix(vec3(.387,.038,.002),vec3(1.28,.279,.009),smoothstep(.24,.69,heat));
   hot=mix(hot,vec3(1.44,1.11,.612),smoothstep(.61,1.,heat));
   vec3 col=mix(smoke,hot,smoothstep(.073,.41,heat));
   float alpha=mass*(.93-.377*smoothstep(.21,.87,t))*(1.-smoothstep(.59,1.493,t));
   gl_FragColor=vec4(col,alpha);
   #include <colorspace_fragment>
 }`
 })
 let cloud=new T.Mesh(geo,material)
 cloud.frustumCulled=false;cloud.visible=false;cloud.renderOrder=4;s.add(cloud)
 let pulse=new T.Sprite(new T.SpriteMaterial({map:flashTex,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
 pulse.visible=false;pulse.renderOrder=5;cloud.add(pulse);cloud.pulse=pulse
 return cloud
}
const blastCores=Array.from({length:3},()=>{
 let core=fireCore(s);core.visible=false;core.spray=sparkSpray();core.cloud=pressurePlume()
 core.dust=Array.from({length:touch?8:12},()=>{
 let d=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xc8a780,depthWrite:false,transparent:true}))
 d.visible=false;s.add(d);return d
 })
 return core
})
let nextBlast=0
const burnSites=[]
function burning(x,y,z,scale){
 let group=joint(s,x,y,z);group.scale.setScalar(scale)
 let flames=[],smoke=[]
 function sprite(map,add){
 let b=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,color:add?0xffffff:0x353432}))
 group.add(b);return b
 }
 for(let i=0;i<5;i++)flames.push(sprite(tongues[i%4],true))
 for(let i=0;i<6;i++)smoke.push(sprite(smokeTex,false))
 let glow=sprite(flashTex,true);glow.position.y=.4;glow.scale.set(3.6,3.6,1)
 burnSites.push({core:fireCore(group),group,flames,smoke,glow,seed:burnSites.length*13+3})
}
for(let [x,z] of wrecks)burning(x,.91,z+1.45,1)
burning(-7.9,3.03,-12,.85);burning(7.9,3.03,-18,.83)
const fireLight=new T.PointLight(0xff7a24,0,6)
s.add(fireLight)
let fireTime=0
function updateFires(dt){
 fireTime+=dt
 let near=Infinity,count=0
 for(let core of blastCores)if(core.visible){
 shockWave(core,clock-core.born)
 let u=(clock-core.born)/1.86
 if(u>=1){core.visible=false;continue}
 let scale=(1-Math.exp(-u*25))*(1-u)**1.59
 core.scale.set(3.17*scale,1.722*scale,3.17*scale)
 curl(core,fireTime*1.4,core.position.z)
 }
 for(let {core,group,flames,smoke,glow,seed} of burnSites){
 let d=c.position.distanceTo(group.position),t=fireTime+group.position.z
 group.visible=d<31
 if(!group.visible)continue
 core.visible=d<(touch?16:23)
 if(core.visible)curl(core,fireTime,seed)
 if(d<near){near=d;fireLight.position.copy(group.position);fireLight.position.y+=.84}
 glow.material.opacity=.43+.11*Math.sin(t*15)
 let gust=.3*Math.sin(t*2.1)+.13*Math.sin(t*4.76+seed)
 for(let [i,b] of flames.entries()){
 b.visible=core.visible?i%2===0:i<3
 let phase=t*(1.13+.22*Math.sin(i+seed))+i*.42+seed
 let u=phase-Math.floor(phase)
 b.material.map=tongues[(Math.floor(phase)*3+i+seed)&7]
 b.position.set((i-2)*.20+gust*u,.19+u*(.51+.18*Math.cos(seed+i)),Math.sin(i*3.8)*.29)
 b.scale.set(.98-u*.32+gust*.2,1.25+.37*Math.sin(i*3+t*7)+.32*u,1)
 b.material.opacity=(core.visible?.46:.85)*Math.sin(Math.PI*u);b.material.rotation=-gust*.48+.18*Math.sin(t*6+i)
 }
 for(let [i,b] of smoke.entries()){
 let v=fireTime*(.158+.019*Math.sin(i+seed))+i/6+seed*.163,u=v-Math.floor(v)
 b.position.set(u*u*2.41+gust*u,.69+u*6.54,-u*.63+.24*Math.cos(i+u*6))
 let w=1.18+u*(3.84+.52*Math.sin(i*3.1+seed))
 b.scale.set(w,w*(.88+.16*Math.sin(i+u*6)),1)
 b.material.color.setRGB(.068+.19*u,.052+.187*u,.046+.18*u)
 b.material.opacity=.73*Math.sin(Math.PI*Math.sqrt(u))*(1-u*.46)
 b.material.rotation=u*(i%2?2:-2.6)+i+seed
 }
 if(d<19)for(let i=0;i<14;i++){
 let v=fireTime*(.42+.18*Math.sin(i+seed))+i*.618+seed,u=v-Math.floor(v)
 let p=group.position
 sparkPos.setXYZ(count++,p.x+.42*Math.sin(i*4+u*3)+u*(gust+.8*u),p.y+.29+u*(1.8+Math.sin(i)*.83),p.z+.41*Math.cos(i*2+u*4))
 }
 }
 sparkPos.needsUpdate=true;embersGeo.setDrawRange(0,count)

 fireLight.intensity=near<12?(expedition?.dawn?.46:1)*(15+2.7*Math.sin(fireTime*23)+2*Math.cos(fireTime*11.6))*clamp((12-near)/4,0,1):0
}

// Backlit haze in the distance, depth tested against the skyline.
const halo=new T.Sprite(new T.SpriteMaterial({map:flashTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:.54}))
halo.position.set(13,10,-56);halo.scale.set(34,34,1);s.add(halo)
const plume=[]
for(let i=0;i<9;i++){
 let sprite=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x3b3b3d,depthWrite:false,transparent:true,fog:false}))
 s.add(sprite);plume.push(sprite)
}
function drift(){
 for(let [i,a] of plume.entries()){
 let u=(i/9+clock*.049)%1
 let w=4+u*10
 a.position.set(-9+u*8,5+u*16,-39+u*2)
 a.scale.set(w,w,1);a.material.opacity=.38*Math.sin(u*Math.PI);a.material.rotation=u*2+i
 }
}
const smokePool=[],marks=[]
let cursor=0
function puff(pt,v,w,time,fire=false){
 let a=smokePool.find(p=>!p.visible)
 if(!a){
 if(smokePool.length>=(touch?42:62))return
 a=new T.Sprite(new T.SpriteMaterial({depthWrite:false,transparent:true}))
 smokePool.push(a);s.add(a)
 }
 a.position.copy(pt);a.visible=true;a.v=v;a.size=w;a.fire=fire;a.born=clock;a.life=time
 let m=a.material;m.map=fire?flashTex:smokeTex;m.rotation=rand()*6.28
 m.blending=fire?T.AdditiveBlending:T.NormalBlending;m.color.set(fire?0xffd07a:w>2?0x48403b:0xc9b89e)
 a.renderOrder=fire?3:1
}
function effects(dt){
 updateScatter(dt)
 for(let a of smokePool)if(a.visible){
 let u=(clock-a.born)/a.life
 if(u>=1){a.visible=false;continue}
 a.position.addScaledVector(a.v,dt);a.material.rotation+=dt*.42
 if(a.size>=2){
 let m=a.material
 if(a.fire){
 m.map=u<.13?flashTex:tongues[(Math.floor(u*9)+Math.floor(a.life*87))&7]
 m.color.setRGB(1,.86-.68*u,.48*(1-u)**2)
 m.opacity=(u<.13?.32:.48)*(1-u**1.4)
 m.rotation*=Math.exp(-dt*8);m.rotation+=dt*a.v.x*.82
 let w=a.size*(.32+.48*Math.sin(u*Math.PI))
 a.scale.set(w,w*(.88+u*.53),1)
 }else{
 let rise=1-Math.exp(-dt*1.6)
 a.v.x+=(.72-a.v.x)*rise;a.v.y+=(1.23-a.v.y)*rise;a.v.z*=1-rise
 let fade=T.MathUtils.smoothstep(u,.03,.68)
 m.color.setRGB(.066+.26*fade,.058+.235*fade,.054+.21*fade)
 m.opacity=(.667-.186*ease(u,.097,.173))*ease(u,0,.097)*(1-u)**1.52
 let width=a.size*(.26+Math.sqrt(u)*.94)
 a.scale.set(width,width*(.74+u*.41),1)
 }
 continue
 }
 a.material.opacity=a.fire?1-u*u:Math.min(.72,u*10)*(1-u)
 let size=a.size*(.35+u*1.32);a.scale.set(size,size,1)
 }}
// Pre-bake chipped edges, cracks and exposed metal; reuse a bounded decal pool.
const scarPlane=new T.PlaneGeometry()
function scarMaterial(hard){
 let map=tex((q,n)=>{
 let grad=q.createRadialGradient(64,64,1,64,64,63)
 grad.addColorStop(0,'#08090b');grad.addColorStop(.22,'#161317')
 grad.addColorStop(.45,'#171514ac');grad.addColorStop(1,'#18150d00')
 q.fillStyle=grad;q.fillRect(0,0,n,n)
 for(let i=0;i<116;i++){
 let angle=i*2.4,r=13+rand()*(hard?6:17),w=2+rand()*(hard?4:7)
 q.fillStyle=hard?(Math.sin(angle)>0?'#d2c5ab':'#504839'):(i%2?'#bcb19c':'#6b6156')
 q.fillRect(64+Math.cos(angle)*r,64+Math.sin(angle)*r,w,w*.7)
 }
 for(let j=0;j<(hard?4:10);j++){
 let a=j*2.4,x=64,y=64
 q.fillStyle='#211d1bdc'
 for(let k=0;k<19+j;k++){
 x+=1.82*Math.cos(a)+rand()-.5;y+=1.82*Math.sin(a)+rand()-.5
 q.fillRect(x,y,2.6-k*.055,2.6-k*.055)
 }}
 q.fillStyle='#0d0c0b'
 for(let y=-13;y<=13;y++){let w=Math.sqrt(170-y*y);q.fillRect(64-w,64+y,2*w,1)}
 },128)
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
}
const metalScar=scarMaterial(true),stoneScar=scarMaterial(false)
const facadeDetail=[...s.children].filter(m=>m.isInstancedMesh&&m.geometry===cube&&
 (m.material===mats[0x505953]||m.material===mats[dark]||m.material===wall))

// Bound impact debris to two draw calls, even during overlapping bursts.
const splinters=[],hotTrails=[],chipLimit=touch?72:144
const spall=new T.InstancedMesh(chipGeo,new T.MeshLambertMaterial(),chipLimit)
const sparkPath=new T.BufferGeometry()
const streakXYZ=new T.BufferAttribute(new Float32Array(chipLimit*6),3).setUsage(T.DynamicDrawUsage)
const streakRGB=new T.BufferAttribute(new Float32Array(chipLimit*6),3).setUsage(T.DynamicDrawUsage)
sparkPath.setAttribute('position',streakXYZ);sparkPath.setAttribute('color',streakRGB)
const streaks=new T.LineSegments(sparkPath,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
spall.frustumCulled=streaks.frustumCulled=false
spall.visible=streaks.visible=false
s.add(spall,streaks)
const shardFrame=new T.Object3D()
function scatter(pt,n,material,metal,soil=false){
 let timber=material===wood||material===plank
 let pigment=soil?0x503c27:timber?0xb48352:material===brick?0xa15b3e:material===aqua?0x889c9a:0xb3a99c
 let pool=metal?hotTrails:splinters
 let reflected=ray.ray.direction.clone().reflect(n)
 for(let i=0;i<(metal?9:5);i++){
 let v=new V(rand()-.5,rand()-.32,rand()-.5).multiplyScalar(metal?9:4)
 v.addScaledVector(reflected,metal?4+rand()*8:1)
 if(soil)v.multiplyScalar(.64)
 v.addScaledVector(n,Math.max(.5,.6-v.dot(n)))
 if(pool.length>=chipLimit)pool.shift()
 pool.push({p:pt.clone(),v,w:soil?.017+rand()*.048:.025+rand()*.06,timber,soil,life:metal?.11+rand()*.26:.58+rand()*.72,
 color:new T.Color(pigment).multiplyScalar(.53+rand()*.68)})
 }
}
function updateScatter(dt){
 for(let pool of [hotTrails,splinters]){
 let hot=pool===hotTrails
 for(let i=pool.length-1;i>=0;i--){
 let m=pool[i],p=m.p,v=m.v
 m.life-=dt
 if(m.life<=0){let lastPiece=pool.pop();if(i<pool.length)pool[i]=lastPiece;continue}
 v.y-=dt*13;p.addScaledVector(v,dt)
 let bed=m.w*.38+(expedition?expedition.floor(p):0);if(p.y<bed){p.y=bed;v.y=Math.abs(v.y)*(m.soil?.075:.29);v.x*=m.soil?.27:.63;v.z*=m.soil?.23:.63}
 if(hot){
 let glow=Math.min(1,m.life*7),j=i*2
 streakXYZ.setXYZ(j,p.x,p.y,p.z)
 streakXYZ.setXYZ(j+1,p.x-v.x*.022,p.y-v.y*.022,p.z-v.z*.022)
 streakRGB.setXYZ(j,glow*3,glow*1.37,glow*.49)
 streakRGB.setXYZ(j+1,.43*glow,.06*glow,.005)
 }else{
 let w=m.w*Math.min(1,m.life*5)
 shardFrame.position.copy(p)
 shardFrame.rotation.set(m.life*11,m.w*81,m.life*19)
 shardFrame.scale.set(w*.62,w*.46,w*(m.timber?3.4:1.26))
 shardFrame.updateMatrix()
 spall.setMatrixAt(i,shardFrame.matrix);spall.setColorAt(i,m.color)
 }
 }
 }
 spall.count=splinters.length;spall.visible=spall.count>0
 if(spall.visible)spall.instanceMatrix.needsUpdate=spall.instanceColor.needsUpdate=true
 streaks.visible=hotTrails.length>0
 sparkPath.setDrawRange(0,hotTrails.length*2)
 if(streaks.visible)streakXYZ.needsUpdate=streakRGB.needsUpdate=true
}
function impact(h){
 let a=h.object
 if(expedition&&a.episodeFragile&&a.episodeFragile!=='glass'){expedition.fracture(a,h.point,1);if(a.dead)return}
 if(a.bot)return
 // Resolve raised ribs and the visible facade in front of the collision box.
 let surface=h
 if(!expedition&&(a.flutes||a.material===plaster||a.material===panels)){
 let detail=ray.intersectObjects(a.flutes||facadeDetail,false)[0]
 if(detail&&detail.distance<h.distance&&h.distance-detail.distance<.68)surface=detail
 }
 let trim=surface.object.trimType?surface.object:surface.object.trimParts?.[surface.instanceId]
 if(trim&&trim.damage<2){
 setTrimDamage(trim,trim.damage+1)
 surface=ray.intersectObject(trim,false)[0]||h
 if(surface.distance>=h.distance){surface=h;trim=null}
 }
 let pt=surface.point,n=surface.face.normal.clone()
 let matrix=surface.object.matrixWorld
 if(surface.instanceId!==undefined){
 matrix=new T.Matrix4();surface.object.getMatrixAt(surface.instanceId,matrix)
 matrix.premultiply(surface.object.matrixWorld)
 }
 n.transformDirection(matrix)
 let material=surface.object.material
 let hard=(!a.coverKind||a.coverKind==='steel')&&!a.earth&&![wall,panels,plaster,street,wood,brick,rawWall,tile,aqua,plank,gravel].includes(material)&&a!==floor&&a!==cityFloor
 const soil=!!(a.earth&&(rangeSystems?.onSoil(pt)||expedition?.onSoil(pt)))
 const woody=a.coverKind==='wood'||material===wood||material===plank||a.fragile==='door'
 if(woody||soil)hard=false
 scatter(pt,n,woody?wood:material,hard,soil)
 if(expedition)expedition.impact(a,pt,n,hard)
 if(!dynamic.includes(a)){
 let mark=marks[cursor]
 if(!mark){mark=rangeSystems?new T.Object3D():mesh(scarPlane,0,0,0,1,1,1,metalScar);marks.push(mark)}
 mark.echoKind=soil?'earth':woody?'wood':hard?'metal':material===brick?'brick':'stone'
 mark.material=rangeSystems?rangeSystems.scar(mark.echoKind):expedition?.scar?.(mark.echoKind)??(hard?metalScar:stoneScar)
 let radius=(soil?.165:woody?.127:hard?.139:.204)*(.86+rand()*.3)
 mark.scale.set(radius,radius,1)
 cursor=(cursor+1)%(rangeSystems?.markLimit??(expedition?128:48));mark.surface=a;mark.trim=trim;mark.visible=true;mark.position.copy(pt).addScaledVector(n,.008)
 mark.quaternion.setFromUnitVectors(new V(0,0,1),n);mark.rotateZ(rand()*6.28)
 if(!hard&&a!==floor&&a!==woodFloor&&!woody){
 for(let i=0;i<3;i++)puff(pt,n.clone().multiplyScalar(.42+rand()).add(new V(rand()-.5,rand(),rand()-.5)),.44+rand()*.52,.68+rand()*.81)
 }
 }
 if(!soil||rangeClimate.value.x<.23)puff(pt,n.clone().multiplyScalar(.46),a.coverKind==='wood'?.261:hard?.45:.813,.54+rand()*.48)
 if(hard){
 located("steel",pt,.18,.69+rand()*.57)
 for(let i=0;i<4;i++)puff(pt,n.clone().multiplyScalar(2).add(new V(rand()*4-2,rand()*4,rand()*4-2)),.13,.1+rand()*.18,true)
 }else if(a.earth){
 located(expedition?(expedition.bridge(pt)?'steel':expedition.onSoil(pt)?'leaf2':'stoneHit'):pt.z>142?'leaf2':'stoneHit',pt,.16,.82+rand()*.26)
 }else if(a.coverKind==='wood'||material===wood||material===plank||a.fragile==='door'){
 located('woodHit',pt,.39,.87+rand()*.22)
 }else located('stoneHit',pt,.28,.86+rand()*.24)
}
function burst(pos,n,fire=false){
 if(fire){
 if(rangeSystems?.active)rangeSystems.direction(pos,'blast')
 let core=blastCores[nextBlast++%blastCores.length]
 core.position.copy(pos);core.position.y=Math.max(.03,pos.y-.63);core.born=clock;core.visible=true
 core.spray.position.copy(pos);core.spray.rotation.y=rand()*6.28
 core.cloud.position.copy(pos);core.cloud.material.uniforms.seed.value=core.spray.rotation.y
 // A few chunks carry their glow through the first bounce.
 for(let [i,v] of core.spray.paths.entries()){
 if(i%3)continue
 if(hotTrails.length>=chipLimit)hotTrails.shift()
 let impulse=v.clone().applyAxisAngle(upAxis,core.spray.rotation.y)
 impulse.multiplyScalar(1.31);impulse.y+=1.07
 hotTrails.push({p:pos.clone(),v:impulse,w:.025,life:.39+.541*Math.abs(Math.cos(i*38.1))})
 }
 let patch=burns[burnIndex++%burns.length]
 patch.visible=true;patch.position.set(pos.x,inside(pos.z,pos.x)?.022:.018,pos.z)
 patch.rotation.z=rand()*6.28;patch.scale.set(3.9+rand(),3.3+rand(),1)
 for(let i=0;i<(touch?6:10);i++){
 let dir=new V(rand()-.5,rand(),rand()-.5)
 puff(pos,dir.clone().multiplyScalar(3.5),2+rand()*1.6,.43+rand()*.56,true)
 puff(pos,dir.multiplyScalar(2.6).add(new V(.45,1,0)),3+rand()*2,3.6+rand()*1.9)
 }}
 for(let i=0;i<n;i++){
 let w=.012+rand()*(fire?.072:.042)
 let b=mesh(fire?chipGeo:oval,...pos.toArray(),w,w*.56,w*1.52,i%2?0x714127:0x665a51)
 b.v=new V(rand()-.5,rand(),rand()-.5).multiplyScalar(fire?10:5);bits.push(b)}
}
// All airborne cases use a single instanced lathe. The profile folds back
// inside the neck, and the primer and extractor groove have darker rings.
const caseCloud=(()=>{
 let rings=[[0,-.034,.24],[.001,-.034,.46],[.0038,-.034,1.14],[.004,-.033,.19],
 [.0047,-.033,.17],[.0052,-.033,1],[.012,-.033,1],[.013,-.032,.96],[.013,-.029,1],
 [.011,-.029,.57],[.011,-.026,.43],[.013,-.025,.85],[.012,.014,1],[.009,.021,1.1],
 [.009,.032,1],[.008,.033,1.36],[.007,.032,.32],[.007,.016,.061],[0,.015,.014]]
 let wall=new T.LatheGeometry(rings.map(([x,y])=>new T.Vector2(x,y)),16)
 let colors=[]
 for(let i=0;i<wall.attributes.position.count;i++){
 let value=rings[i%rings.length][2];colors.push(value,value,value)
 }
 wall.setAttribute('color',new T.Float32BufferAttribute(colors,3));brass.vertexColors=true
 let instances=new T.InstancedMesh(wall,brass,64)
 instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
 instances.count=0;instances.frustumCulled=false
 s.add(instances);return instances
})()
function renderCases(){
 let used=0
 for(let i=bits.length-1;i>=0;i--){let b=bits[i];if(!b.spent||used>=caseCloud.instanceMatrix.count)continue;
 b.updateMatrix();caseCloud.setMatrixAt(used++,b.matrix)
 }
 caseCloud.count=used
 if(used)caseCloud.instanceMatrix.needsUpdate=true
}
function eject(){
 // Convert the close-up lens to the world projection before ballistic flight.
 function fromLens(x,y,z){
 let rig=sidearm?pistol.rig:g,p=new V(x,y,z).applyQuaternion(rig.quaternion).add(rig.position)
 let slope=Math.tan(c.fov*Math.PI/360)/Math.tan(weaponLens.fov*Math.PI/360)
 p.x*=slope;p.y*=slope
 return p.applyQuaternion(c.quaternion).add(c.position)
 }
 let b=new T.Object3D();b.position.copy(sidearm?fromLens(.009,.009,-.022):fromLens(-.064,.032,-.013))
 if(sidearm)b.scale.set(.51,.54,.51)
 b.spent=true;b.bounces=0;b.spin=17+rand()*21
 b.v=(sidearm?new V(1.13+rand()*.38,1.48+rand()*.67,-.19+rand()*.26):new V(-1.77-rand()*.49,1.49+rand()*.49,.68+rand()*.37)).applyQuaternion(c.quaternion)
 b.rotation.set(.72,rand()*2.1,1.25);s.add(b);bits.push(b)
 if(sidearm){
 puff(fromLens(0,.004,quietShot?-.301:-.158),new V(.02,.27,-.21),quietShot?.086:.115,.376)
 puff(fromLens(.014,.012,-.024),new V(.064,.13,0),.047,.17)
 return
 }
 puff(fromLens(0,-.007,quietShot?-1.062:-.841),new V(.06,.32,-.16),quietShot?.169:.255,.49)
 if(burstCount%2===0)puff(fromLens(-.057,.026,.015),new V(-.17,.31,-.09),.114,.24)
}
let flare=new T.PointLight(0xff7000,0,8);s.add(flare)
// Chapter one, the old exchange. The port keeps its own collision list.
let city=false,cityStep=0,citySave=0,crouched=false,stance=0,dispatchAt=0
const urban=new T.Group(),townSolid=[],fragile=[],cityFires=[]
const citySteel=0x404b4b,soot=0x201c1a,trim=0x8a8171
const brick=masonry('broken_brick_wall',2,3,0xd0c0ad)
const rawWall=masonry('broken_wall',2,2,0xaaa395)
const aqua=masonry('blue_plaster_weathered',2,2,0xbab5a4)
const gravel=masonry('concrete_debris',2,2,0x99928a)
const tile=masonry('concrete_floor_damaged_01',3,3,0xbeb6a6)
const plank=masonry('brown_planks_04',1,1,0x8d7258)
const glazing=shine(new T.MeshPhongMaterial({color:0x8fb9ca,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide,specular:0xe7ffff,shininess:53}),.34)
const fragments=new T.MeshPhongMaterial({color:0xa9d3db,specular:0xffffff,side:T.DoubleSide,shininess:81})
const cityFloor=box(0,-.065,62,34,.12,110,street,urban)
cityFloor.visible=false
function obstacle(...args){
 let o=box(...args);townSolid.push(o);return o
}
function pane(x,y,z,w,h,side=false){
 let o=obstacle(x,y,z,side?.024:w,h,side?w:.024,glazing)
 o.fragile='glass';fragile.push(o)
 return o
}
function placard(x,y,z,w,h,text,angle=0,col='#253932'){
 let t=tex((q,n)=>{
 q.fillStyle=col;q.fillRect(0,0,n,n);q.fillStyle='#dfcdaa'
 q.fillRect(5,10,n-10,5);q.fillRect(5,n-15,n-10,5)
 q.textAlign='center';q.font='bold 109px Arial'
 q.fillText(text,n/2,n*.63,n-18)
 for(let i=0;i<120;i++){q.fillStyle='#160e083b';q.fillRect(rand()*n,rand()*n,rand()*7,rand()*4)}
 })
 box(x,y,z,w,h,.06,new T.MeshLambertMaterial({map:t})).rotation.y=angle
}
function rubble(x,z,radius,n){
 for(let i=0;i<n;i++){
 let a=rand()*6.28,d=rand()*radius,size=.055+rand()**2*.41
 let o=mesh(chipGeo,x+d*Math.cos(a),size*.16,z+d*Math.sin(a),size,size*.64,size*1.31,i%3?gravel:brick)
 o.rotation.set(rand(),rand()*6.2,rand())
 }
}
// Street dressing for the old quarter. All repeating trim joins the district batches.
const ivory=0xdbc997,oxide=0x8b4535,verdigris=0x39605b
const shades=[oxide,verdigris,0x775534,0x3a5264]
const enamel=new T.MeshBasicMaterial({color:0xffdb90})
function bazaar(x,z,j,i){
 let X=d=>x-j*d,ink=shades[(i+(j===1?2:0))%4]
 for(let side of [-1,1]){
 let u=z+side*1.85
 box(X(.19),1.28,u,.068,2.41,2.98,0x302e28)
 for(let k of [-1,0,1]){
 box(X(.235),1.26,u+.96*k,.09,2.38,.895,wood)
 box(X(.291),1.63,u+.96*k,.044,1.27,.749,(i+k)%3?0x414945:0x7f7460)
 box(X(.32),1.69,u+.96*k,.039,.048,.75,ink)
 box(X(.32),1.67,u+.96*k,.04,1.28,.052,ink)
 box(X(.298),.46,u+.96*k,.054,.68,.74,ink)
 }
 let slats=i%3===0?7:3
 for(let n=0;n<slats;n++)box(X(.37),2.58-n*.171,u,.089,.152,3.05,iron).rotation.x=.019*n*side
 }
 if(i%2===0){
 for(let k=0;k<13;k++){
 if(i===2&&k===8)continue
 let fabric=k%2?ivory:ink,u=z+(k-6)*.37
 box(X(.93),2.85,u,1.23,.053,.37,fabric).rotation.z=j*.27
 box(X(1.495),2.58,u,.045,.23+rand()*.085,.37,fabric)
 }
 for(let side of [-1,1])link(X(.3),2.13,z+side*2.3,X(1.46),2.66,z+side*2.3,.026,iron)
 }else{
 cyl(X(.51),1.68,z,.108,3.37,.108,iron)
 link(X(.48),3.03,z,X(1.47),3.31,z,.065,iron)
 cyl(X(1.48),3.19,z,.062,.29,.062,iron)
 cyl(X(1.48),3.06,z,.47,.087,.47,ink)
 cyl(X(1.48),2.94,z,.184,.19,.184,enamel)
 }
}
function wireless(){
 let dialMap=tex((q,n)=>{
 q.fillStyle='#ce9951';q.fillRect(0,0,n,n)
 q.fillStyle='#3f2918'
 for(let i=0;i<45;i++)q.fillRect(8+i*5.4,37,1.5,i%5?33:64)
 q.font='bold 23px monospace';q.fillText('550  800  1200',15,147)
 q.fillText('AM    1968',21,205)
 q.fillStyle='#9b2716';q.fillRect(99,22,3,202)
 })
 box(4.91,1.32,65,.97,.66,.5,wood)
 box(4.91,1.33,65.258,.892,.54,.026,0x403e32)
 box(4.75,1.415,65.282,.475,.18,.019,new T.MeshBasicMaterial({map:dialMap}))
 for(let i=0;i<9;i++)box(5.16,1.17+i*.038,65.279,.236,.017,.027,soot)
 for(let i=0;i<3;i++){
 let x=4.574+i*.172
 cyl(x,1.19,65.31,.121,.07,.121,iron).rotation.x=Math.PI/2
 box(x,1.219,65.349,.012,.034,.006,ivory).rotation.z=i*.54
 }
 link(5.3,1.61,65,5.6,2.87,65,.026,iron)
 for(let j of [-1,1])box(4.89+j*.16,1.7,65,.037,.127,.045,leather)
 box(4.89,1.764,65,.359,.037,.043,leather)
 // Switchboard, cloth-bound folders and wall calendar.
 box(2.4,1.69,64.23,1.56,1.2,.2,wood)
 for(let i=0;i<5;i++)for(let k=0;k<9;k++){
 cyl(1.78+.152*k,1.37+.164*i,64.35,.065,.055,.065,i===1&&k%4===0?enamel:iron).rotation.x=Math.PI/2
 }
 for(let i=0;i<4;i++)box(3.92,1+i*.058,65.09,.43,.053,.37,i%2?ivory:verdigris).rotation.y=i*.09
 placard(4.21,2.32,64.18,1.35,.66,'تموز  ١٩٦٨',0,'#853e29')
}
function ruinedWindow(x,y,z,side,lit){
 box(x,y,z,.12,1.88,1.66,lit?0xc6955b:0x242931)
 if(y<9){
 for(let j of [-1,1]){
 box(x-side*.155,y,z+j*.832,.285,1.9,.086,wood)
 if(rand()<.58){
 let shutter=box(x-side*.43,y,z+j*1.075,.065,1.82,.75,side===1?verdigris:wood)
 shutter.rotation.y=j*side*(.42+rand()*.59)
 }
 }
 box(x-side*.16,y+.944,z,.29,.087,1.79,trim)
 if(lit)box(x-side*.082,y+.04,z+.39,.027,1.72,.41,ivory)
 }
 box(x-side*.08,y-.96,z,.32,.17,1.98,wall)
 for(let j of [-1,1])box(x-side*.09,y,z+j*.87,.15,2,.085,trim)
 box(x-side*.11,y+.44,z,.072,.06,1.7,iron).rotation.x=rand()<.29?rand()*.42:0
 if(rand()<.67)box(x-side*.11,y,z,.07,1.88,.056,iron)
 for(let i=0;i<7;i++){
 let u=z-.82+i*.234,v=x-side*.155
 splinter([v,y+.94,u],[v,y+.94,u+.23],[v,y+.93-rand()*.44,u+.1],i%2?0x869e9e:0x45545a)
 if(i%2)splinter([v,y-.9,u],[v,y-.9,u+.23],[v,y-.9+rand()*.36,u+.13],0x607979)
 }
}
function buildDistrict(){
 let start=s.children.length,first=shards.length,portCount=solid.length
 // Shelled apartment, three sightlines: front glass, side light and a boarded exit.
 box(0,-.06,105,10,.12,10,tile)
 for(let j of [-1,1])obstacle(j*3.17,1.85,110,3.66,3.7,.36,aqua)
 box(0,3.26,110,2.72,.88,.36,brick)
 shutterGate=obstacle(0,1.41,110,2.68,2.82,.22,paint(0x4f5650))
 for(let i=0;i<10;i++)box(0,-.44+i*.099,.52,.99,.017,.11,iron,shutterGate)
 for(let j of [-1,1])obstacle(4.9*j,1.85,105,.28,3.7,10,aqua)
 box(0,3.72,105,10,.23,10,wall)
 obstacle(-3.32,1.84,100,3.38,3.68,.34,brick)
 obstacle(.94,1.84,100,.6,3.68,.34,wall)
 obstacle(4.07,1.84,100,1.86,3.68,.34,aqua)
 obstacle(-.49,.42,100,2.28,.84,.31,wall)
 box(-.49,3.21,100,2.31,1.02,.39,brick)
 box(2.19,3.11,100,1.9,1.2,.39,wall)
 box(-.49,.84,100,2.56,.11,.65,wall)
 for(let j=0;j<2;j++)pane(-1.06+j*1.13,1.77,100,1.11,1.73)
 for(let j=0;j<3;j++)box(-1.63+j*1.13,1.78,100,.058,1.8,.11,iron)
 for(let j=0;j<14;j++){
 let x=-1.6+j*.16
 splinter([x,2.68,100.1],[x+.15,2.68,100.1],[x+.05,2.6-rand()*.34,100.1],0xa7bbc2)
 }
 let door=obstacle(2.19,1.26,100,1.89,2.52,.16,plank)
 door.fragile='door';fragile.push(door)
 for(let j of [-1,1])box(0,j*.16,.65,.99,.06,.29,wood,door).rotation.z=j*.23
 box(-.3,.06,.69,.132,.093,.34,stripe,door)
 placard(2.19,2.92,100.24,1.38,.43,'خروج ←')
 for(let i=0;i<6;i++)box(-4.56,.3+i*.5,104,.42,.05,2.26,wood)
 for(let j=0;j<2;j++)box(-4.57,1.5,103+j*2,.36,3,.1,wood)
 obstacle(-2.9,.43,102.2,2.46,.86,.83,wood)
 box(-2.92,.9,102.2,2.63,.095,.99,plank)
 box(-2.88,1.11,102.2,.54,.32,.28,iron)
 for(let i=0;i<6;i++)box(-3.09+i*.044,1.12,102.35,.022,.19,.01,soot)
 link(-3.1,1.21,102.17,-3.16,1.86,102.18,.015,iron)
 for(let i=0;i<20;i++)box(-3+rand()*2,.023,101+rand()*3,.23,.006,.31,0xb0a38b).rotation.y=rand()*6
 for(let i=0;i<17;i++)box(-1.73-rand()*.38,.1+i*.205,100.23,.39,.17,.17,brick).rotation.z=rand()*.15
 for(let j=0;j<4;j++)link(2.8+j*.12,3.62,102,2.55+j*.18,2.85+rand()*.42,102.6,.022,soot)
 rubble(-2,100.95,1.27,58);rubble(4,104,1.75,43)
 // Street blocks, balconies, torn masonry, overhead lines and shop thresholds.
 box(0,-.115,59,25,.22,83,street)
 for(let j of [-1,1])for(let i=0;i<10;i++){
 let z=96-i*8,w=8.54+(i===5||i===6?2:0),x=j*w
 let h=9.45+3.1*((i*7+(j+1))%4),skin=[plaster,brick,panels,aqua][(i+(j+1))%4]
 obstacle(x+j*2.54,h/2,z,5,h,7.96,skin)
 box(x+j*2.5,h,z,5.64,.24,8.07,wall)
 box(x-j*.83,.052,z,1.74,.12,7.98,panels)
 box(x-j*.15,2.98,z,.65,.24,8,wall)
 bazaar(x,z,j,i)
 if(i%2===0)placard(x-j*.51,3.49,z,4.02,.77,(j<0?['مقهى النخيل','سينما الشرق','خياط السراي','دار البريد','الخطوط الأهلية']:['مذياع وقطع غيار','صيدلية الحياة','فندق النهر','مطبعة الهلال','سوق النحاسين'])[i/2],-j*Math.PI/2,i%4?'#2c4b44':'#713f31')
 for(let k=4.64;k<h-.45;k+=3.1){
 for(let l of [-1,0,1])ruinedWindow(x,k,z+2.5*l,j,rand()<.09)
 if(rand()<.53){
 box(x-j*.55,k-1.13,z,1.45,.15,4.1,wall)
 for(let l=-5;l<=5;l++)box(x-j*1.23,k-.68,z+l*.39,.042,.86,.039,iron)
 box(x-j*1.23,k-.24,z,.065,.061,4.19,iron)
 }}
 if(i%3===0){
 box(x-j*.31,4.62,z+1.13,.51,3.67,2.76,soot)
 for(let m=0;m<27;m++)box(x-j*.61,3.02+.127*m,z+1.13+(m%2?1:-1)*(1.19+rand()*.45),.19,.21,.56,brick).rotation.x=rand()*.36
 for(let m=0;m<5;m++)link(x-j*.51,3.15,z+m*.54,x-j*1.5,2.68+rand()*.52,z+.61*m,.036,iron)
 }
 rubble(x-j*1.31,z,1.93,29)
 }
 for(let z of [96,82,62,40,32]){
 for(let l=0;l<3;l++)for(let i=0;i<10;i++)link(-9+i*1.8,8+l*.25-2*Math.sin(i*.314),z+l*.45,-9+(i+1)*1.8,8+l*.25-2*Math.sin((i+1)*.314),z+l*.45,.025,soot)
 }
 for(let [x,z] of [[-3.25,91],[5.7,80],[-5.42,69],[3.86,55],[-4.35,39],[4.69,29]]){
 sedan(x,z)
 let shadow=mesh(shadeGeo,x,.012,z,3.85,6.27,1,shadeMat);shadow.rotation.x=-Math.PI/2
 rubble(x,z,2.6,21)
 }
 // Firing positions on the mezzanines. Keep the firing slit open.
 for(let [x,z] of [[-4.8,78],[4.54,46]]){
 obstacle(x,1.53,z,4.3,3.06,3.4,brick)
 box(x,4.55,z-1.55,4.3,3,.19,soot)
 for(let j of [-1,1])box(x+2*j,4.55,z,.27,3,3.22,wall)
 // The centre of the parapet has sheared off. The sill is solid
 // underfoot. The missing section is also the fall corridor.
 for(let j of [-1,1]){
 obstacle(x+j*1.559,3.52,z+1.67,1.321,.72,.24,wall)
 for(let i=0;i<4;i++){
 box(x+j*(.84+i*.053),3.247+.17*i,z+1.66,.32,.16,.268,brick).rotation.z=j*.09
 }
 link(x+j*1.18,3.59,z+1.7,x+j*.624,3.42,z+1.79,.038,iron)
 }
 obstacle(x,3.08,z,4.5,.14,3.62,wall).passUnder=true
 box(x,6,z,4.82,.24,3.95,wall)
 for(let k=0;k<8;k++)box(x-1.95+k*.54,5.8,z+1.76,.39,.25+rand()*.43,.11,brick)
 }
 // Exchange kiosk with a glass front, a side entrance and a live radio panel.
 obstacle(4.25,1.72,64,6.46,3.44,.24,brick)
 obstacle(7.43,1.72,67, .28,3.44,6,aqua)
 obstacle(1,1.72,65.8,.23,3.44,3.6,wall)
 box(4.26,3.42,67,7.07,.27,6.65,wall)
 obstacle(5.36,.45,70,4.3,.9,.26,brick)
 for(let i=0;i<3;i++)pane(3.95+i*1.42,1.77,70,1.4,1.72)
 for(let i=0;i<=3;i++)box(3.24+i*1.42,1.8,70,.055,1.86,.13,iron)
 box(4.25,3,70,6.48,.68,.28,iron)
 placard(4.25,3,70.19,5.66,.62,'مركز البريد والاتصالات')
 obstacle(4.9,.48,65.1,2.68,.96,.84,wood)
 wireless()
 // Concrete barricades, two routes round the island and the extraction arch.
 for(let [x,z,w] of [[1,88,3.1],[-2,81,2.3],[4.8,75,3.6],[-2.7,57,3],[.8,50,2.4],[-2.1,42,2.2],[2,34,3]]){
 let a=obstacle(x,.52,z,w,1.04,.9,wall)
 a.barrier=true;a.fragile='cover';fragile.push(a)
 for(let j of [-1,0,1])box(j*.25,0,.507,.108,.51,.027,stripe,a).rotation.z=-.41
 rubble(x,z,1.81,19)
 }
 obstacle(0,.48,45,2.64,.96,2.61,panels)
 box(0,1.65,45,1.19,1.34,1.25,brick)
 box(.1,2.64,45,.74,1.19,.74,rawWall).rotation.z=-.12
 for(let j of [-1,1]){
 obstacle(j*5.15,2.1,24,6.3,4.2,.66,brick)
 box(j*2.02,2,24,.34,4,.89,iron)
 }
 box(0,4,24,4.3,.7,1,wall)
 placard(0,4.03,24.56,3.65,.65,'المرفأ  07')
 box(0,3.6,15,24,7.2,.5,panels)
 for(let i=0;i<3;i++)pane(-6+i*1.2,1.52,83,1.17,1.9)
 for(let i=0;i<4;i++)box(-6.6+i*1.2,1.53,83,.06,2.96,.1,iron)
 obstacle(-4.81,.28,83,3.7,.56,.33,brick)
 let broken=new T.BufferGeometry()
 broken.setAttribute('position',new T.Float32BufferAttribute(shards.slice(first),3))
 broken.setAttribute('color',new T.Float32BufferAttribute(tints.slice(first),3))
 broken.computeVertexNormals();s.add(new T.Mesh(broken,glassGeoMaterial()))
 townSolid.push(...solid.splice(portCount))
 let groups=new Map()
 for(let m of s.children.slice(start)){
 if(m.wreck){m.updateMatrixWorld(true);s.remove(m);continue}
 if(m.fragile||m.children.length||![cube,round,chipGeo].includes(m.geometry)){
 urban.add(m);m.castShadow=m.geometry!==shadeGeo&&!m.fragile;m.receiveShadow=true;continue
 }
 let key=m.geometry.uuid+m.material.uuid
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(m)
 }
 for(let parts of groups.values()){
 let first=parts[0],batch=new T.InstancedMesh(first.geometry,first.material,parts.length)
 parts.forEach((o,i)=>{o.updateMatrixWorld();batch.setMatrixAt(i,o.matrixWorld);s.remove(o)})
 batch.castShadow=batch.receiveShadow=true;urban.add(batch)
 }
 s.add(urban);urban.visible=false
 for(let [x,y,z] of [[-3.25,.98,92.34],[5.7,.94,81.25],[-7.8,3.1,73],[3.86,.93,56.43],[-4.35,.97,40.24]]){
 burning(x,y,z,1.13);cityFires.push(burnSites.pop())
 }
}
function glassGeoMaterial(){return new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0xdedede,shininess:46})}
const harbourFires=burnSites.slice()
const cityDoor=()=>fragile.find(m=>m.fragile==='door')
const townGlass=new T.BufferGeometry()
townGlass.setAttribute('position',new T.Float32BufferAttribute([-.5,-.4,0,.5,-.27,0,-.28,.64,0],3));townGlass.computeVertexNormals()
const paneDebris=[]
function smash(o,point,strength=1){
 if(expedition&&o.episodeFragile)return expedition.fracture(o,point,strength)
 if(!o.visible)return
 o.health-=strength
 let glass=o.fragile==='glass',door=o.fragile==='door'
 if(o.health>0){burst(point,4);puff(point,new V(0,.8,.2),.68,.41);return}
 o.visible=false
 let slot=solid.indexOf(o);if(slot>=0)solid.splice(slot,1)
 for(let a of bots)if(a.cover===o)a.cover=null
 for(let mark of marks)if(mark.surface===o)mark.visible=false
 if(glass)located('shatter',point,.88,.9+rand()*.16)
 else located(door?'woodBreak':'stoneBreak',point,.86,.93+rand()*.12)
 if(door){shakeAt(o.position);notice='الطريق مفتوح · انزل للشارع';noticeUntil=clock+1.6}
 for(let i=0;i<(glass?23:13);i++){
 let w=glass?.07+rand()*.19:door?.12+rand()*.35:.16+rand()*.23
 let b=mesh(glass?townGlass:door?cube:chipGeo,o.position.x+(rand()-.5)*o.scale.x,.12+o.position.y+(rand()-.5)*o.scale.y,o.position.z,w,door?w*1.6:w,door?.065:w,glass?fragments:door?wood:gravel)
 b.v=new V(rand()*4-2,rand()*2,(rand()-.62)*5);b.shard=glass;b.rubble=!glass;bits.push(b)
 }
 if(glass&&!net.broken&&run&&point.distanceTo(c.position)<5){net.broken=true;radio('breach',5,2.7)}
 if(glass)paneDebris.push(o.position.clone())
 else for(let i=0;i<4;i++)puff(point,new V(rand()-.5,rand(),rand()-.5),1.7,.72+rand())
}
function townSpawn(x,z,upper=false,elite=false){
 spawn(x,z,upper,elite)
 let a=bots[bots.length-1]
 if(upper){
 let tower=upper==='tower'
 a.perch=tower?'tower':upper==='trail'?'trail':'balcony'
 a.high=true;a.position.y=tower?lookout.deck:upper==='trail'?trailPost.deck:3.15
 a.lip=tower?lookout.z+1.28:upper==='trail'?trailPost.lip:z>60?79.81:47.81
 a.position.z=a.lip-.231
 a.cover=null;a.wait=2.2
 }
}
function plaza(){
 rememberKit()
 for(let a of fallen){a.skin.skeleton.dispose();s.remove(a)}
 fallen.length=0;showUse(null)
 townSpawn(-3.2,53,false,true);townSpawn(4.54,46.62,true);townSpawn(.3,37)
 cityStep=citySave=2;hp=Math.min(100,hp+32);hold=0
 notice='تم حفظ التقدّم · ساحة البريد';noticeUntil=clock+2

}
// Direction of the window beam follows the key light. Motes only catch light
// between the window frame and its projection on the guardroom floor.
const motesGeo=new T.BufferGeometry(),moteCount=touch?76:142
const motePos=new T.BufferAttribute(new Float32Array(moteCount*3),3).setUsage(T.DynamicDrawUsage)
const moteColor=new T.BufferAttribute(new Float32Array(moteCount*3),3).setUsage(T.DynamicDrawUsage)
motesGeo.setAttribute('position',motePos);motesGeo.setAttribute('color',moteColor)
const motes=new T.Points(motesGeo,new T.PointsMaterial({size:.018,transparent:true,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}))
motes.frustumCulled=false;urban.add(motes)
const lightPool=tex((q,n)=>{
 let glow=q.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
 glow.addColorStop(0,'#fff5cbcb');glow.addColorStop(.45,'#ffc0716b');glow.addColorStop(1,'#fe984400')
 q.fillStyle=glow;q.fillRect(0,0,n,n)
})
const muzzleBloom=new T.SpriteMaterial({map:lightPool,blending:T.AdditiveBlending,transparent:true,opacity:.28,depthWrite:false})
const spill=mesh(shadeGeo,-1.3,.013,100.94,4.1,2.04,1,new T.MeshBasicMaterial({map:lightPool,transparent:true,depthWrite:false,opacity:.34,blending:T.AdditiveBlending}),urban)
spill.rotation.x=-Math.PI/2
const originalLights=bayLights.map(l=>({color:l.color.clone(),p:l.position.clone(),range:l.distance}))
let adaptation=0
function districtLight(dt,indoor){
 let p=c.position,room=p.z>90
 let blend=1-Math.exp(-dt*4)
 adaptation+=((indoor?1:0)-adaptation)*(1-Math.exp(-dt*(indoor?2.1:5.8)))
 sun.intensity+=(2.04+.57*adaptation-sun.intensity)*blend
 skylight.intensity+=(1.53-.47*adaptation-skylight.intensity)*blend
 skylight.color.setRGB(.645+.076*adaptation,.81,1)
 skylight.groundColor.setRGB(.42-.225*adaptation,.356-.18*adaptation,.287-.109*adaptation)
 let lamp=bayLights[0]
 lamp.position.set(room?-1.04:4.7,room?1.89:2.16,room?100.49:65.71)
 lamp.color.setHex(room?0xffd392:0x86dbff)
 lamp.distance=room?6.8:5
 lamp.intensity+=( (indoor?(room?9.8:5.6):0)-lamp.intensity)*blend
 let muzzle=bayLights[1],closest=Infinity
 muzzle.color.setHex(0xffb463);muzzle.distance=4.4
 muzzle.intensity*=Math.exp(-dt*34)
 for(let a of bots)if(a.flash.visible){
 let d=a.position.distanceToSquared(p)
 if(d<closest){closest=d;a.flash.getWorldPosition(muzzle.position);muzzle.intensity=2.8+Math.min(2.4,d*.03)}
 }
 motes.visible=spill.visible=p.z>93
 if(!motes.visible)return
 let t=fireTime
 for(let i=0;i<moteCount;i++){
 let u=(i*.61803+t*.039)%1,v=(i*.38111+t*.028)%1
 let x=-1.53+2.06*u,h=.97+1.56*((i*.754877)%1)
 let drop=h*v
 motePos.setXYZ(i,x-drop*11/24+.056*Math.sin(t+i),h-drop,100.19+drop*.5)
 let l=.56*Math.sin(Math.PI*v)*Math.sin(Math.PI*u)*(.76+.24*Math.sin(i+t*2))
 moteColor.setXYZ(i,l,l*.84,l*.53)
 }
 motePos.needsUpdate=moteColor.needsUpdate=true
}
function switchDistrict(enabled){
 retreatWoods()
 adaptation=0
 bayLights.forEach((l,i)=>{
 let base=originalLights[i];l.color.copy(base.color);l.position.copy(base.p);l.distance=base.range
 })
 city=enabled;urban.visible=enabled
 for(let o of portScenery)o.visible=!enabled
 for(let f of [...burnSites,...cityFires])f.group.visible=false
 burnSites.splice(0,burnSites.length,...(enabled?cityFires:harbourFires))
 for(let o of townSolid){let i=solid.indexOf(o);if(i>=0)solid.splice(i,1)}
 if(enabled)solid.push(...townSolid)
 for(let o of fragile){o.visible=true;o.health=o.fragile==='glass'?1:o.fragile==='door'?2:5}
 for(let lamp of bayLights)lamp.intensity=0
 paneDebris.length=0;crouched=false;stance=0
 $('crouch').textContent='انحنِ'
 s.fog.color.set(0x8698a8);s.background.copy(s.fog.color)
 s.fog.density=enabled?.038:.033
 sun.color.setHex(0xd1e1f5);halo.visible=sunset.visible=false
}
function enterDistrict(retry=false){
 setup(0,retry)
 for(let m of [...bots,...dynamic]){m.skin?.skeleton.dispose();s.remove(m)}
 bots.length=dynamic.length=0
 switchDistrict(true);cityStep=0;dispatchAt=.3
 if(!retry)citySave=0
 c.position.set(0,1.62,105.7);pitch=-.03
 for(let [x,z] of [[-2,90],[4.5,79],[-4.9,54],[3.14,39]])prop(x,z,true)
 if(citySave===2){
 c.position.set(2.2,1.62,68.7);dispatchAt=-1;plaza()
 }else{
 townSpawn(.2,85.5,false,true);townSpawn(-4.8,78.52,true);townSpawn(5.15,74.4)
 }
}
function cityMission(dt){
 let p=c.position,indoor=inside(p.z),focus=p.z-9
 sun.position.z=focus-12;sun.target.position.z=focus
 districtLight(dt,indoor)
 let x=2.19,z=100,task=cityDoor().visible?'أطلق على باب الخروج الخشبي':'اخرج إلى الشارع'
 if(!cityStep&&p.z<99.55){cityStep=1}
 if(cityStep===1){
 if(!ambushed&&p.z<90&&p.z>72&&(!bots.length||p.z<84&&bots.length===1))counterAttack()
 if(bots.length){
 let foe=bots.reduce((a,b)=>a.position.distanceTo(p)<b.position.distanceTo(p)?a:b)
 x=foe.position.x;z=foe.position.z
 task=foe.high?'راقب الشرفة فوق الشارع':ambushed?'صدّ الكمين':'أمّن شارع المحطّة'
 }else{
 x=4.88;z=66.33;task='شغّل الراديو داخل مركز الاتصالات'
 if(p.z>70.4){x=2.13;z=69.4;task='ادخل مركز الاتصالات من اليمين'}
 else if(p.x>1.1&&Math.hypot(p.x-x,p.z-z)<1.34){
 hold+=dt;task='إرسال الإشارة  '+Math.floor(100*hold/1.25)+'%'
 if(hold>=1.25)plaza()
 }else hold=0
 }
 }
 if(cityStep===2){
 if(bots.length){
 let foe=bots.reduce((a,b)=>a.position.distanceTo(p)<b.position.distanceTo(p)?a:b)
 x=foe.position.x;z=foe.position.z
 task=foe.high?'مصدر النار على الشرفة':'أمّن ساحة البريد'
 if(p.x>1&&p.z>64&&p.z<70){x=1;z=68.95;task='اخرج من الباب الجانبي'}
 }else{cityStep=3}
 }
 if(cityStep===3){
 if(!lastStand&&p.z<44){
 lastStand=true
 townSpawn(-3.82,25.45);townSpawn(3.24,26,false,true)
 let lead=bots[0],guard=bots[1]
 lead.flank=1;lead.wait=.75;guard.wait=1.18
 guard.cover=findCover(guard)
 notice='تعزيزات عند البوابة · احتمِ';noticeUntil=clock+1.8
 callout(lead,'gate')
 }
 if(bots.length){
 let foe=bots[0];x=foe.position.x;z=foe.position.z;task='افتح طريقاً إلى المرفأ'
 }else{
 x=0;z=23;task='اعبر إلى المرفأ'
 if(Math.hypot(p.x,p.z-z)<1.4){
 rememberKit();switchDistrict(false);setup(0,true);citySave=0;bedAt=0
 notice='الفصل الثاني · المرفأ';noticeUntil=2.5;return
 }
 }
 }
 marker.visible=cityStep>0&&(!bots.length||cityStep===2&&p.x>1&&p.z>64)
 marker.position.set(x,1.53+.095*Math.sin(clock*3),z);marker.rotation.set(0,clock,.785);marker.scale.setScalar(.37)
 let dir=new V(x-p.x,0,z-p.z).applyAxisAngle(upAxis,-yaw)
 let arrow=Math.abs(Math.atan2(dir.x,-dir.z))>.44?(dir.x<0?' ◀ ':' ▶ '):''
 $('info').textContent='✚ '+hp+'  |  '+['غرفة الحراسة','شارع المحطّة','ساحة البريد','طريق المرفأ'][cityStep]
 $('progress').textContent=cityStep===0?'الفصل الأول · خطّ الصمت':bots.length?'المتبقّي '+bots.length:cityStep===1&&!ambushed?'تقدّم بحذر':cityStep===3&&!lastStand?'راقب البوابة':'✓ تم تأمين المنطقة'
 $('note').textContent=clock<noticeUntil?notice:arrow+task+(marker.visible&&!hold?' · '+Math.ceil(Math.hypot(x-p.x,z-p.z))+' م':'')
}
const portScenery=s.children.filter(o=>o.visible&&o!==dome&&o!==sunset&&o!==marker&&o!==embers&&o!==halo&&!plume.includes(o)&&(o.isMesh||o.isInstancedMesh))
// Chapter one opens on a continuous stretch of forest, ruins and road.
// Both sides of the guardroom share the same world coordinates.
let woods=false,groveStep=0,groveSave=0,treesAt=0,gateOpen=0
const grove=new T.Group(),forestSolid=[],groveLights=[],standBatches=[],weather=[]
const gateCenter=110,forestStart=188.7,forestBounds=[-7.55,7.55]
s.add(grove);grove.visible=false
const pineFog=new T.Color(0x576981),townFog=new T.Color(0x8292a2)
const parkSun=new T.Color(0xa8c6ff),ruinSun=new T.Color(0xd2def1)
// Wet soil, snow cover, daylight and wind use one shared uniform.
const rangeClimate={value:new T.Vector4(.76,0,1,1)}
const undergrowthTime={value:0},duskShift={value:0},hazeTint={value:pineFog.clone()},hazeFall={value:.047}
const floorFlash={value:new V(0,0,0)}
let woodFloor,shutterGate,forestMask,farShutter,watchLamp
const watchGlass=[]
function atBooth(p){return p.z>142.61&&p.z<146.89&&p.x< -3.257&&p.x> -7.673}
function trailAt(z){
 return (1.96*Math.sin((z-188)*.17)+.59*Math.sin((z-188)*.371))*ease(z,134,146)
}
function woodsMap(key,color=true){
 let map=loader.load('textures/'+key+'.webp')
 map.wrapS=map.wrapT=T.RepeatWrapping
 if(color)map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
function terrain(){
 const w=256,h=512
 const shade=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=(i+.5)/w*60-30,z=(j+.5)/h*100+105,o=4*(j*w+i)
 let pattern=Math.sin(.66*x+.97*z+1.3*Math.cos(.78*z-.831*x))*.41+Math.cos(3*x-1.42*z+.94*Math.sin(z*3.2))*.25+Math.sin(x*5-z*4)*.23
 let clearing=1-ease(Math.abs(trailAt(z)-x)+pattern*.76,.63,2.97)
 let bank=1-ease(Math.abs(x)+pattern*2,4,14)
 shade[o]=253
 shade[o+1]=(142+pattern*109+clearing*28)*bank+61*(1-bank)
 shade[o+2]=clamp(251*clearing,0,255)
 shade[o+3]=0
 }
 // Pre-baked occlusion and soft directional shadows, never a shadow map per tree.
 function stamp(x,z,sx,sz,strength,skew=0,light=false){
 let reach=sx+Math.abs(skew)*sz
 let x0=clamp(Math.floor((x+30-reach)*w/60),0,w)
 let x1=clamp(Math.ceil((x+30+reach)*w/60),0,w)
 let z0=clamp(Math.floor((z-105-sz)*h/100),0,h)
 let z1=clamp(Math.ceil((z-105+sz)*h/100),0,h)
 for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
 let dz=(j+.5)*100/h+105-z,dx=(i+.5)*60/w-30-x+skew*dz
 let b=1-Math.min(1,dx*dx/(sx*sx)+dz*dz/(sz*sz))
 let o=4*(j*w+i)
 if(light)shade[o+3]=Math.min(255,shade[o+3]+255*strength*b*b)
 else shade[o]*=1-b*b*strength
 }
 }
 forestMask=new T.DataTexture(shade,w,h)
 forestMask.needsUpdate=true;forestMask.magFilter=forestMask.minFilter=T.LinearFilter
 let soil=new T.ShaderMaterial({
 uniforms:{stones:{value:woodsMap('trail',false)},loam:{value:woodsMap('needles',false)},
 bump:{value:woodsMap('nor',false)},lightField:{value:forestMask},
 mist:hazeTint,density:hazeFall,dawn:duskShift,spark:floorFlash,climate:rangeClimate},
 vertexShader:`
 varying vec3 site;
 varying float depth;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   site=(modelMatrix*vec4(position,1.)).xyz;
   depth=-p.z;
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D stones,loam,bump,lightField;
 uniform vec3 mist,spark;
 uniform float density,dawn;
 uniform vec4 climate;
 varying vec3 site;
 varying float depth;
 void main(){
   vec2 p=site.xz;
   vec4 shade=texture2D(lightField,(p-vec2(-30.,105.))/vec2(60.,100.));
   vec2 st=p*vec2(.265,.243);
   vec2 uv=mat2(.82,.57,-.57,.82)*st;
   vec3 grit=texture2D(stones,uv*.87).rgb;
   vec3 decay=texture2D(loam,st*1.23).rgb;
   vec3 q=texture2D(bump,uv*.87).xyz*2.-1.;
   float fuzz=texture2D(loam,st*.265).r;
   float trail=smoothstep(.07,.91,shade.b+(fuzz-.28)*1.14+(decay.r-.32)*.7);
   float road=1.-smoothstep(134.,144.,p.y+3.*grit.r);
   vec3 base=mix(decay*.89,grit*.86,trail);
   base=mix(base,grit.bgr*.83,road);
   // The recessed centre collects water before the banks of the trail.
   float rut=sin((p.x+sin(p.y*.61)*.27)*3.64+fuzz*.9);
   float earth=(1.-road)*(.4+.6*trail);
   float mud=smoothstep(.28,.74,(1.-decay.r)*.47+fuzz*.47+rut*.129)*earth*climate.x;
   float powder=climate.y*(1.-road*.96)*smoothstep(.19,.69,shade.g*.54+fuzz*.61+.18*grit.r-.14*trail);
   base=mix(base,base*vec3(.81,.698,.586),mud*.9);
   base=mix(base,vec3(.69,.75,.81)*(.84+.32*grit.r),powder);
   vec3 normal=normalize(vec3(q.r,q.b*(1.34+mud*.37),q.g));
   vec3 view=normalize(cameraPosition-site);
   vec3 light=normalize(vec3(.52,.84,-.64));
   float rim=max(0.,dot(normal,normalize(view+light)));
   float wet=(pow(rim,57.)*(.39+.67*trail)*.259+mud*.051*rim)*climate.x;
   float spot=smoothstep(.33,.88,shade.g+.69*(fuzz-.28));
   float cover=(.71+.43*spot+.052*trail)*(.271+.729*sqrt(shade.r));
   float direct=max(0.,dot(normal,light));
   vec3 moon=mix(vec3(.653,.796,.992),vec3(.871,.897,.941),dawn);
   vec3 col=(base*(.64+.45*direct)+wet*spot)*moon*cover*climate.z;
   col+=shade.a*vec3(1.0,.55,.18)*(.263+.77*base)*shade.r;
   col+=vec3(.74,.39,.09)*base*spark.z*max(0.,1.-length(site.xz-spark.xy)*.26);
   float fog=1.-exp(-depth*depth*density*density);
   col=mix(col,pow(mist,vec3(.454545)),fog);
   gl_FragColor=vec4(pow(max(col,vec3(.0001)),vec3(2.2)),1.);
   #include <colorspace_fragment>
 }`})
 let grid=new T.PlaneGeometry(60,96,48,72)
 grid.rotateX(-Math.PI/2)
 let pos=grid.attributes.position
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i)+158,bank=ease(Math.abs(x)+1.39*Math.sin(.31*z+.42*x),7.93,14.4)
 let high=Math.max(bank,ease(z,190,199))
 let relief=2.81+1.4*Math.sin(.34*x+.15*z)+1.03*Math.cos(.57*x-.43*z)+.89*Math.sin(.26*z)
 pos.setY(i,-.006+high*relief)
 }
 grid.computeVertexNormals()
 let carpet=mesh(grid,0,0,158,1,1,1,soil,grove)
 // Flat collision under the playable lane. The steep bank lies outside it.
 woodFloor=box(0,-.066,158,60,.12,96,gravel,grove);woodFloor.visible=false
 woodFloor.earth=true
 return stamp
}
// Arched fronds and conifer boughs use the alpha channels from actual plant scans.
function leafGeometry(kind){
 const pos=[],uv=[],idx=[],tint=[]
 function leaf(a,b,half,sag,slices,rect,arc,light){
 let base=pos.length/3,[l,t,r,d]=rect
 for(let i=0;i<=slices;i++){
 let u=i/slices
 let center=a.clone().lerp(b,u).addScaledVector(sag,Math.sin(u*Math.PI))
 for(let k=0;k<2;k++){
 let v=center.clone().addScaledVector(half,(k*2-1)*(1+arc*(u-.5)))
 pos.push(...v.toArray());uv.push(k?r:l,1-(t*u+d*(1-u)))
 let brightness=light*(.48+u*.62);tint.push(brightness,brightness,brightness)
 }
 let j=base+i*2
 if(i)idx.push(j-2,j-1,j,j-1,j+1,j)
 }
 }
 function spread(n,fn){
 for(let i=0;i<n;i++){
 let ang=i*2.399963+.48,amount=.5+.5*Math.sin(i*68.7+.83)
 let dx=Math.sin(ang),dz=Math.cos(ang)
 fn(i,amount,(d,y)=>new V(d*dx,y,d*dz),r=>new V(-dz*r,0,dx*r))
 }
 }
 if(kind==='fir'){
 spread(20,(i,v,dir,side)=>{
 let y=.187+.772*i/20,r=(1-i/23)*(.132+.148*v)
 let rect=i%2?[.646,.034,.963,.38]:[.302,.401,.655,.793]
 leaf(dir(.007,y),dir(r,y+.013+v*.03),side(r*.415),dir(0,-r*.22),2,rect,.016,.7+.26*v)
 if(i%5===1)leaf(dir(.007,y),dir(r*.8,y+.012),new V(0,r*.24,0),dir(0,-r*.087),2,rect,0,.87)
 })
 }else if(kind==='bracken'){
 spread(9,(i,v,dir,side)=>{
 let r=.27+.51*v,h=.95-.79*v
 leaf(dir(0,.003),dir(r,h),side(.113),dir(.034,.182+.18*v),3,i%2?[.318,.008,.479,.79]:[.086,.105,.265,.968],.15,.79+.21*v)
 })
 }else if(kind==='tussock'){
 spread(4,(i,v,dir,side)=>leaf(dir(.014,-.04),dir(.08,.34+.17*v),side(.643),dir(0,0),1,[.186,.739,.489,.912],0,.89+.21*v))
 }else{
 spread(21,(i,v,dir,side)=>{
 let d=.158+.45*v,y=.39+.61*((i*7)%17)/16-.218*v
 leaf(dir(d*.5,y-.192),dir(d,y),side(.13),dir(.051,.031),2,i%2?[.31,.36,.599,.805]:[.669,.38,.936,.754],.02,.89+.21*v)
 })
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
function brushedLeaves(kind){
 let reeds=kind==='tussock',fir=kind==='fir'
 let mat=new T.MeshLambertMaterial({map:woodsMap(kind),color:fir?0x859ca2:reeds?0xbfbdaa:0xa0a799,
 alphaTest:fir?.305:.399,side:T.DoubleSide,vertexColors:true})
 // One draw call per patch. The root stays planted as the tops flex.
 mat.onBeforeCompile=shader=>{
 shader.uniforms.echoWind=undergrowthTime;shader.uniforms.forestClimate=rangeClimate
 shader.vertexShader='uniform vec4 forestClimate;uniform float echoWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 stem=instanceMatrix[3].xyz;
 float wave=sin(stem.x*1.13+echoWind*1.61+stem.z*.495+position.y*2.7);
 float sway=(wave+.4*sin(2.45*wave+echoWind))*.016*position.y*position.y;
 transformed.x+=sway*forestClimate.w;
 transformed.z+=sway*.32*sin(stem.z+echoWind*.71)*forestClimate.w;
 #endif`)
 shader.fragmentShader='uniform vec4 forestClimate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 diffuseColor.rgb*=vec3(.93,.99,1.)*(1.-.092*forestClimate.x);
 float caught=smoothstep(.03,.29,diffuseColor.g)*forestClimate.y;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.54,.59),.52*caught);
 `)
 }
 return mat
}
function barkShape(far=false){
 let geo=new T.CylinderGeometry(.2,.5,1,far?5:11,far?3:8,far)
 let p=geo.attributes.position,t=geo.attributes.uv
 for(let i=0;i<p.count;i++){
 let y=p.getY(i)+.5,a=Math.atan2(p.getZ(i),p.getX(i))
 let r=(1+.069*Math.cos(a*7+y*9))*(1+.387*Math.exp(-31*y))
 p.setXYZ(i,p.getX(i)*r+.208*y*y,y,p.getZ(i)*r-.137*y*y)
 t.setY(i,y*4.1)
 }
 geo.computeVertexNormals();return geo
}
function cragShape(){
 let geo=new T.IcosahedronGeometry(.5,2)
 let p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.085*Math.sin(12*x+14*y-6*z)+.077*Math.cos(8*z+11*y)
 p.setXYZ(i,x*r,y*r*(y>.24?.89:1),z*r)
 }
 geo.computeVertexNormals();return geo
}
const trailPost={x:2.179,lip:177.92,deck:2.413}
const lookout={x:5.562,z:155.49,deck:3.48}
function buildWoods(){
 const stamp=terrain(),clusters=new Map()
 const flint=new T.IcosahedronGeometry(.5,0),farPine=barkShape(true),wire=new T.CylinderGeometry(.5,.5,1,5,1,true),stone=new T.IcosahedronGeometry(.5,1),rock=cragShape(),trunk=barkShape(),leaves={},material={}
 let seed=19860327
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const span=(a,b)=>a+(b-a)*rnd()
 for(let k of ['fir','bracken','tussock','shrub']){
 leaves[k]=leafGeometry(k);material[k]=brushedLeaves(k)
 }
 const rind=new T.MeshLambertMaterial({map:woodsMap('bark'),color:0xbfb4ae})
 // Dark wet bark near the soil, with individual colour variation per trunk.
 rind.onBeforeCompile=shader=>{
  shader.uniforms.forestClimate=rangeClimate
  shader.vertexShader='varying vec2 barkSite;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   barkSite=vec2(position.y,0.);
   #ifdef USE_INSTANCING
    barkSite.x=(instanceMatrix*vec4(position,1.)).y;
    barkSite.y=sin(instanceMatrix[3].x*3.93+instanceMatrix[3].z*.752);
   #endif`)
  shader.fragmentShader='varying vec2 barkSite;uniform vec4 forestClimate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float foot=(1.-smoothstep(.04,1.65,barkSite.x+diffuseColor.r*1.41));
   diffuseColor.rgb*=vec3(1.08,.993,.935)*(.95+.104*barkSite.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.47,.64,.505),foot*(.51+.49*forestClimate.x));
   diffuseColor.rgb+=forestClimate.y*vec3(.09,.108,.13)*foot;
   `)
 }
 const lichen=new T.MeshLambertMaterial({map:woodsMap('lichen'),color:0xa09e98})
 const course=new T.MeshLambertMaterial({map:woodsMap('course'),color:0xa7a19b})
 const log=new T.MeshLambertMaterial({map:rind.map,color:0x776453})
 const sprayed=new T.MeshLambertMaterial({map:redsteel,color:0x76685f})
 const hot=new T.MeshBasicMaterial({color:0xffddae})
 const tar=new T.MeshLambertMaterial({color:0x302f2d,map:rust})
 const faded=new T.MeshPhongMaterial({color:0x414945,map:rust,specular:0x1e1b14})
 const stand=(g,m,x,y,z,w,h,d,turn=0,rx=0,rz=0,tone=1)=>{
 if(g===chipGeo&&w<.33)g=flint
 if(g===round&&w<.137)g=wire
 let o=mesh(g,x,y,z,w,h,d,m,grove)
 o.rotation.set(rx,turn,rz,'YXZ');o.brightness=tone
 let botanical=g===leaves.fir||g===trunk||g===farPine,plant=botanical||g===leaves.bracken||g===leaves.tussock||g===leaves.shrub
 let patch=plant?Math.floor((z-109)/17):g===rock||g===chipGeo||g===flint?Math.floor((z-109)/26):0
 let key=g.uuid+o.material.uuid+patch
 if(!clusters.has(key))clusters.set(key,{items:[],range:botanical?36:plant?24:g===flint?23:g===rock||g===chipGeo?32:0})
 clusters.get(key).items.push(o)
 return o
 }
 function barrier(o,kind='stone',low=false){
 o.coverKind=kind;o.takeCover=low;forestSolid.push(o)
 o.updateMatrixWorld(true);return o
 }
 function hole(x,y,z,w,h,d,m,kind,low=false){
 let o=box(x,y,z,w,h,d,m,grove)
 o.visible=false
 return barrier(o,kind,low)
 }
 function wallPart(x,y,z,w,h,d,m,collision=false,kind='stone',low=false){
 let part=stand(cube,m,x,y,z,w,h,d)
 if(collision){
 barrier(part,kind,low)
 stamp(x,z,w*.88+.88,d*.88+.86,.72)
 stamp(x-.34*h,z+.48*h,w*.87+.37,d+.81*h,.48,.63)
 }
 return part
 }
 function beam(a,b,width,m,geo=round){
 let v=b.clone().sub(a),mid=a.clone().addScaledVector(v,.5)
 let part=stand(geo,m,...mid.toArray(),width,v.length(),width)
 part.quaternion.setFromUnitVectors(crossHand,v.normalize());return part
 }
 function bulb(x,y,z,range){
 stand(round,hot,x,y,z,.116,.22,.116)
 for(let sign of [-1,1])stand(round,iron,x,y+sign*.129,z,.183,.04,.183)
 const halo=new T.Sprite(new T.SpriteMaterial({map:flashTex,color:0xff9b52,depthWrite:false,transparent:true,opacity:.64,blending:T.AdditiveBlending}))
 halo.position.set(x,y,z);halo.scale.set(1.52,1.52,1);grove.add(halo)
 groveLights.push({halo,range})
 stamp(x,z,range,range,.81,0,true)
 }
 function noticeBoard(x,y,z,text,w=2.2,rot=0,ink='#293632'){
 let surface=tex((q,n)=>{
 q.fillStyle=ink;q.fillRect(0,0,n,n)
 q.fillStyle='#d5c9a3'
 for(let i of [7,n-11])q.fillRect(3,i,n-6,4)
 q.font='bold 117px Arial';q.textAlign='center';q.fillText(text,n*.5,n*.647,n-26)
 for(let i=0;i<215;i++){
 q.fillStyle=rnd()>.5?'#382b27a1':'#96825c52';q.fillRect(rnd()*n,rnd()*n,1+5*rnd(),1+6*rnd())
 }
 })
 surface.anisotropy=4
 let sign=box(x,y,z,w,.61,.063,new T.MeshLambertMaterial({map:surface,emissive:0x1d1b16}),grove)
 sign.rotation.z=rot
 }
 function plant(k,x,z,size,y=-.004){
 if(z<147.42&&z>142.1&&x< -2.96&&x> -7.95)return
 let tall=k==='bracken'||k==='shrub'
 stand(leaves[k],material[k],x,y,z,size,size*span(.87,1.12),size,rnd()*6.28,0,0,span(.61,1.28))
 if(tall)stamp(x,z,size,size,.42)
 }
 function conifer(x,z,width,height,near=false,dead=false){
 let turn=rnd()*6.28,lean=span(-.059,.059),base=-.21
 stand(near?trunk:farPine,rind,x,base,z,width,height,width,turn,0,lean,span(.67,1.23))
 if(near){
 let o=cyl(x,height*.42,z,width,height*.88,width,rind,grove);o.visible=false
 barrier(o,'wood')
 for(let i=0;i<7;i++){
 let a=turn+.897*i,len=width*span(.92,2.07)
 let end=new V(x+len*Math.sin(a),-.072,z+len*Math.cos(a))
 let bend=new V(x+len*.48*Math.sin(a+.11),width*.24,z+len*.48*Math.cos(a+.11))
 beam(new V(x,width*.64,z),bend,width*.37,rind);beam(bend,end,width*.226,rind)
 }
 for(let i=0;i<6;i++){
 let a=turn+2.17*i,y=span(2.18,Math.min(6,height)),len=span(.39,1.64)
 beam(new V(x-lean*y*Math.cos(turn),y,z+lean*y*Math.sin(turn)),
 new V(x+Math.cos(a)*len,y+len*span(-.52,.47),z+Math.sin(a)*len),width*span(.072,.163),log)
 }
 }
 stamp(x,z,width+1.44,width+1.32,.88)
 stamp(x-.36*height,z+.56*height,.52+width*.91,height*.788,.77,.64)
 if(!dead){
 let w=height*span(.84,1.35)
 // Prune the lowest branches over the culvert so the sentry stays visible.
 let prune=z>175&&z<191&&Math.abs(x)<7.2?Math.min(height*.35,3.55):0
 stand(leaves.fir,material.fir,x,base+prune,z,w,height*1.093-prune,w,turn,0,lean,span(.61,1.22))
 }
 }
 function boulder(x,z,w,h,d,solid=false){
 if(!solid&&z>139&&z<149&&x< -7.5)x=Math.min(x,-8-.5*Math.max(w,d))
 let o=stand(solid?rock:stone,lichen,x,h*.222,z,w,h*1.73,d,rnd()*1.72,span(-.115,.115),span(-.117,.117),span(.75,1.27))
 stamp(x,z,w*.89,d*.94,.91)
 stamp(x-h*.38,z+h*.57,w*.71,d*.7+h,.63,.5)
 if(solid){
 // Raycasts follow the actual crag. The wider foot radius is only for navigation.
 o.foot={w:w*.82,d:d*.82};barrier(o,'stone',h>.69&&h<1.21)
 }
 }
 for(let j of [-1,1])for(let i=0;i<88;i++){
 let x=j*span(8.5,28.5),z=span(130,202),h=span(8.5,20)
 conifer(x,z,span(.32,.94),h,false,i%11===0)
 }
 for(let i=0;i<28;i++)conifer(span(-10,10),span(193,202),span(.3,.86),span(9,19))
 for(let j of [-1,1])for(let i=0;i<30;i++){
 let z=span(141,194)
 conifer(j*span(7.59,11.31),z,span(.28,.68),span(7.9,17.3))
 boulder(j*span(8.3,12),z,span(2.5,7.3),span(1.5,4.1),span(1.9,5.5))
 }
 for(let [x,z,d,h] of [
 [-4.1,190.4,.75,14.2],[3.5,190,.51,11.5],[-2.73,185.16,.67,13.1],[3.39,183.17,.49,14.7],
 [5.84,184,.87,14.23],[-5.57,181.61,.45,11],[5.71,178.551,.71,18.6],[-5.2,176.74,.76,16.5],
 [4.9,175.45,.56,12.5],[-3.72,172.51,.43,11.65],[6.55,171,.66,15],[-6.58,168.1,.7,18.2],
 [-1.48,166.63,.75,14.2],[4.08,165.9,.59,17.6],[-5.35,163.09,.92,14.1],[7.19,161.37,.47,13.5],
 [1.22,158,.41,2.4],[7.671,155.53,.86,18],[-4.83,154.64,.49,13.9],[-6.98,151.08,.81,16.5],
 [5.85,150.4,.56,11.8],[3.81,147.02,.67,14.9],[-2.96,145.9,.78,10.7],[-7.54,147.77,.53,14.3],
 [6.37,141.35,.57,6.2],[-6.64,138.12,.63,4.1]
 ])conifer(x,z,d,h,true,h<7)
 for(let [x,z,w,h,d] of [
 [-4.85,186.26,3.42,1.9,2.42],[3.17,185.52,2.03,1.12,2.72],[4.21,182.14,1.82,1.36,2.12],
 [-4.56,179.2,1.8,.77,1.23],[2.05,175.27,2.1,.96,1.84],[-5.71,171.52,3.05,2.16,3.4],
 [6.04,169.07,2.57,1.91,2.4],[-1.38,168.49,1.98,.91,1.14],[4.47,164.45,2.36,.96,1.12],
 [-5.96,161.66,3.31,2.1,4.42],[-3.48,157.87,1.51,.82,2.1],[3.47,155.9,2.07,1.02,1.24],
 [4.45,152.56,2.17,.52,2.4],[-6.68,148.82,3.03,1.67,2.21],[6.16,146.47,2.2,1.44,2.28]
 ])boulder(x,z,w,h,d,true)
 for(let i=0;i<(touch?1360:2070);i++){
 let z=span(131,195),x=span(-11,11),off=Math.abs(x-trailAt(z))
 if(off<span(1.06,2.31)||z<143&&Math.abs(x)<4.92)continue
 let h=span(.41,1.29)*(.66+.48*ease(off,1,5))
 let type=i%12===0?'shrub':i%4===0?'bracken':'tussock'
 plant(type,x,z,h*(type==='shrub'?1.47:1))
 }
 for(let [x,z] of [[-1.97,184.71],[2.07,183.81],[-3.38,182.12],[-5.07,182.41],[3.65,178.42],[-3.55,178.64],[3.51,173.94],[-.78,168.02],[4.22,164.35],[2.47,158.9],[-3.32,152.97],[-4.11,149.43]]){
 plant('bracken',x,z,1.17)
 for(let n=0;n<10;n++)plant(n%6?'tussock':'bracken',x+span(-.73,.73),z+span(-.5,.5),span(.58,1.16))
 }
 for(let i=0;i<340;i++){
 let z=span(130,192.63),x=span(-7.8,7.8),scale=span(.048,.237)
 stand(chipGeo,lichen,x,.017,z,scale,.58*scale,scale*1.6,span(0,6.2),span(-.42,.42),0,span(.43,1.17))
 stamp(x,z,scale*1.24,scale*1.45,.59)
 }
 // Fallen pine and snapped branches outside the forest patrol's line.
 let start=new V(-6.5,.36,177.66),end=new V(-3.09,.28,173.6)
 beam(start,end,.658,rind)
 let face=stand(round,plank,...end.toArray(),.59,.055,.59)
 face.quaternion.setFromUnitVectors(crossHand,end.clone().sub(start).normalize())
 for(let i=0;i<4;i++){
 let p=start.clone().lerp(end,(i+.34)/4)
 hole(p.x,p.y,p.z,1.11,.62,1.24,rind,'wood')
 stamp(p.x,p.z,1.29,1.67,.918)
 beam(p,p.clone().add(new V(-.09,span(.42,.96),span(.15,.5))),.115,rind)
 }
 for(let i=0;i<6;i++){
 let z=181.6-13.26*i,x=i<3?-3.92:5.05
 if(i===1||i===2)continue
 wallPart(x,1.02,z,.13,2.05,.13,log,true,'wood')
 beam(new V(x-.245,2,z),new V(x+.48,2,z),.117,log,cube)
 bulb(x+.36,1.82,z+.071,3.3)
 if(!i)noticeBoard(x,1.17,z+.128,'المحطّة  ↑',2.05,-.095)
 }
 // Bombed station houses. Each torn facade has an interior, exposed floors,
 // broken joists, plaster lips, hollow windows and irregular courses of brick.
 function heap(x,z,r,n,high=.45){
 stamp(x,z,r*1.55,r*1.14,.75)
 for(let i=0;i<n;i++){
 let a=rnd()*6.28,d=Math.sqrt(rnd()),w=span(.083,.334)*(.9+high)
 let h=high*(1-d)*(.39+rnd()*.57),k=i%4?gravel:brick
 stand(i%4?chipGeo:cube,k,x+Math.cos(a)*d*r,h+w*.13,z+Math.sin(a)*d*r*.784,w,w*.74,w*1.43,span(0,6.28),span(-.57,.57),span(-.51,.51),span(.47,1.22))
 }
 }
 function shell(j,z,h,facing){
 let x=j*(7.47+span(.12,.91)),m=facing?brick:course
 wallPart(x+j*4,h*.47,z,.51,h*.94,8.46,rawWall)
 wallPart(x+j*2.16,h*.47,z-4,4.63,h*.94,.44,brick)
 for(let floor=0;floor<Math.floor(h/3);floor++){
 let y=3.12*floor
 if(floor)stand(cube,rawWall,x+j*2.1,y,z,5.46,.264,8.46,0,.018,j*span(-.106,.05))
 for(let k=0;k<3;k++){
 let u=z-2.76+k*2.76
 if(k===0&&floor>=1&&facing)continue
 let broken=floor===Math.floor(h/3)-1&&rnd()>.41
 wallPart(x,y+.41,u,.53,.82,2.76,m)
 wallPart(x,y+1.66,u-1.16,.59,1.82,.545,m)
 wallPart(x,y+1.66,u+1.16,.59,1.82,.514,m)
 if(!broken){
 wallPart(x,y+2.835,u,.55,.64,2.79,m)
 stand(cube,iron,x-.23*j,y+1.62,u,.059,1.64,.041,0,.15)
 stand(cube,iron,x-.245*j,y+2.01,u,.05,.052,2.21)
 }else{
 for(let a of [-1,1])for(let b=0;b<4;b++)
 stand(cube,brick,x,y+2.56+.198*b,u+a*1.067,.632,.199,span(.26,.893),.04*b,0,.109*b)
 }
 stand(cube,rawWall,x-j*.192,y+.812,u,.6,.117,2.32)
 let t=x-j*.36
 if((floor+2*k)%4===1){
 stand(cube,iron,t-j*.502,y+.14,u,1.58,.091,2.35,0,.065,.13*j)
 for(let p=0;p<7;p++)stand(round,sprayed,t-j*1.24,y+.45,u-.98+.342*p,.038,.76,.038,0,span(-.12,.12),span(-.2,.2))
 beam(new V(t-j*1.24,y+.72,u-1.2),new V(t-j*1.17,y+.94,u+1.2),.055,iron)
 }
 }
 }
 let top=3.12*Math.floor(h/3)
 for(let b=0;b<19;b++){
 let y=span(.245,1.04)*(1.37+Math.sin(b*.36))
 stand(cube,m,x,top+y*.33,z-4+b*.443,.58,y,.462,0,span(-.18,.09),span(-.25,.19))
 if(b%4===0)beam(new V(x,top,z-4+b*.443),new V(x-.81*j,top+span(1,2.35),z-3+b*.463),.045,iron)
 }
 for(let i=0;i<6;i++)beam(new V(x-.21*j,top-.16,z-4+i),new V(x+2.6*j,top+span(-1.5,.84),z-4+i),.197,log,cube)
 if(Math.abs(x)<8.26)hole(x,h*.5,z,.68,h,8.44,m,'stone')
 for(let k of [-2.31,1.15])heap(x-j*.51,z+k,1.59,41,.54)
 }
 for(let j of [-1,1])for(let k=0;k<4;k++)shell(j,116.79+k*8.41,span(6.8,12.9),(k+j)%3)
 for(let j of [-1,1])for(let i=0;i<8;i++){
 let h=span(8,24),z=span(93,144),x=j*span(15,21.1)
 stand(cube,rawWall,x,h*.5,z,5.4,h,7.7)
 for(let k=0;k<4;k++)stand(cube,soot,x-j*2.73,4+k*3.31,z,.14,1.43,5.24)
 }
 // A half-standing arch and a broken field wall divide the two patrols.
 for(let [x,z,w,h] of [[-2.48,153.69,3.89,1.05],[5.61,153.69,4.28,1],
 [.14,141.2,2.79,.91],[4.63,133.07,3.78,1.07],
 [-2.02,120.22,3.06,.97],[3.16,115.53,2.36,.92]]){
 wallPart(x,h*.5,z,w,h,.72,course,true,'stone',true)
 for(let i=0;i<Math.ceil(w*2.28);i++)
 stand(cube,rawWall,x-w*.47+i*.433,h+.041,z,.415,span(.089,.213),.78,span(-.14,.15),span(-.072,.068))
 heap(x+.41*w,z+.23,.84,24,.15)
 }
 for(let [x,h] of [[-1.08,4.74],[3.83,3.7]]){
 wallPart(x,h/2,153.7,.871,h,1.02,brick,true)
 for(let i=0;i<7;i++){
 let sign=x>0?-1:1,t=i/8*Math.PI/2
 let a=x+sign*2.51*(1-Math.cos(t)),y=2.62+1.39*Math.sin(t)
 if(x>0&&i>2)break
 stand(cube,course,a,y,153.71,.61,.47,1.21,0,0,-sign*t)
 }
 heap(x,153.73,1.41,35,.36)
 }
 wallPart(-2.24,3.27,153.69,2.74,1.88,.67,brick)
 for(let i=0;i<8;i++)stand(cube,brick,-3.82+i*.41,4.13,153.71,.42,span(.16,1.53),.71,.02,.21,.093)
 for(let i=0;i<4;i++)beam(new V(-1.42,4.6,153.7+i*.06),new V(.58+i*.25,3.83,153.76+i*.12),.049,iron)
 noticeBoard(-2.17,2.875,154.082,'المحطّة',1.96,.019,'#424342')
 // Cables, a crooked lamp and a pair of broken light standards.
 for(let [i,x] of [-6.65,6.46,-6.5].entries()){
 let z=147.1-i*14.32
 let bottom=new V(x,0,z),top=new V(x+.54,7.66-i*.42,z+.406)
 beam(bottom,top,.172,log)
 beam(top.clone().add(new V(-1.27,-.54,0)),top.clone().add(new V(1.28,-.51,0)),.126,iron,cube)
 hole(x,.86,z,.22,1.72,.22,log,'wood')
 for(let wire=0;wire<3;wire++){
 let p=top.clone().add(new V(-.94+wire*.85,-.39,0))
 stand(round,tar,...p.toArray(),.118,.23,.118)
 if(i!==2){
 let other=new V((i? -6.5:6.46)+.54-.94+wire*.85,7.66-(i+1)*.42-.39,z-14.32+.406)
 let last=p
 for(let j=1;j<=12;j++){
 let q=p.clone().lerp(other,j/12);q.y-=(1.68+.316*wire)*Math.sin(Math.PI*j/12)
 beam(last,q,.025,tar);last=q
 }
 }
 }
 }
 // An abandoned supply lorry across the street. A narrow arcade on the
 // west side stays traversable. All collision proxies match the hard parts.
 let road=127.9
 for(let x of [-2.46,.73,2.78])for(let j of [-1,1]){
 let z=road+.99*j
 for(let [offset,size,depth,k] of [[0,1.19,.39,tar],[.213,.716,.071,faded],[.271,.427,.073,iron]]){
 stand(round,k,x,.59,z+offset*j,size,depth,size,0,Math.PI*.5)
 }
 for(let n=0;n<6;n++)stand(round,iron,x+.278*Math.sin(n*1.047),.59+.278*Math.cos(n*1.047),z+.269*j,.064,.112,.064,0,Math.PI*.5)
 }
 wallPart(-.12,.869,road,7.23,.48,2.05,faded)
 wallPart(-2.11,1.47,road,2.93,.808,2.23,faded)
 wallPart(-3.11,1.84,road,1.06,.293,2.25,sprayed)
 wallPart(-1.596,2.927,road,1.95,.138,2.39,faded)
 for(let j of [-1,1])for(let x of [-2.42,-.787])stand(cube,faded,x,2.344,road+j*1.05,.106,1.148,.118,0,0,x<-1?-.168:0)
 for(let j of [-1,1]){
 stand(cube,tar,-1.675,1.48,road+j*1.131,1.24,.616,.063)
 stand(cube,faded,-1.677,1.48,road+j*1.169,1.183,.561,.043)
 stand(cube,iron,-1.28,1.64,road+j*1.205,.218,.048,.083)
 stand(cube,tar,-3.624,1.383,road+j*.61,.163,.48,.58)
 stand(round,iron,-3.731,1.426,road+j*.61,.34,.122,.34,0,0,1.57)
 }
 wallPart(1.58,1.212,road,4.21,.236,2.51,sprayed)
 for(let i=0;i<3;i++)for(let j of [-1,1])
 stand(cube,plank,1.58,1.43+i*.265,road+j*1.188,4.2,.241,.115,0,.036,span(-.025,.025))
 for(let i=0;i<5;i++)for(let j of [-1,1])stand(cube,tar,-.389+i*.965,1.64,road+j*1.25,.13,1.18,.125)
 for(let i=0;i<3;i++){
 stand(cube,wood,.33+i*1.27,1.874,road,1.09,1.129,1.43,.014)
 stand(cube,wood,.27+i*1.26,2.652,road,.915,.523,1.15,.074)
 }
 hole(-.064,1.146,road,7.291,2.292,2.57,faded,'steel')
 stamp(-.06,road,5.72,3.12,.95)
 heap(5.52,128.27,3.23,129,1.82)
 wallPart(5.89,.86,128.21,4.82,1.76,2.01,rawWall,true)
 stand(cube,rawWall,5.99,1.886,128.79,5.23,.498,3.54,.05,.13,.28)
 for(let j=-4;j<=4;j++)stand(cube,iron,6.2+j*.44,1.5,129.37,.081,2.31,.063,.26,.13,.41)
 noticeBoard(-1.67,1.16,129.33,'الطريق مغلق',2.75,-.084,'#822e21')
 noticeBoard(-2.891,.543,129.38,'←  ممر',1.34,.084,'#333935')
 for(let x of [-3.98,3.65]){
 stand(round,sprayed,x,.61,road+1.59,.084,1.29,.084)
 bulb(x,1.38,road+1.59,2.86)
 }
 for(let j of [-1,1]){
 wallPart(j*6.586,2.48,110.358,3.16,4.96,.91,brick,true)
 stand(cube,rawWall,j*3.2,3.919,110.4,4.109,.33,2.22,.029,0,.214*j)
 for(let i=0;i<9;i++){
 let x=j*(1.28+i*.436)
 stand(cube,brick,x,3.88,110.35,.459,span(.26,2.29),.728,.06,.093,span(-.18,.17))
 }
 heap(j*3.48,111.31,2.47,62,.42)
 }
 noticeBoard(0,3.187,110.32,'نقطة الحراسة',2.44,0,'#47392f')
 bulb(-1.79,2.29,110.64,3.8)
 // The back of the guardroom hides the district until its entrance is near.
 for(let j of [-1,1])stand(cube,course,j*3.17,1.85,110.093,3.66,3.7,.36)
 stand(cube,brick,0,3.32,110.084,2.69,1.01,.36)
 farShutter=box(0,1.41,110.11,2.685,2.82,.161,tar,grove)
 // Optional sentry booth overlooking the lorry. The chamber is open behind
 // and on the right. Its sill is just higher than the crouched eye point.
 {
 const cx=-5.455,front=142.71,back=146.79
 const scuffed=aqua.clone(),timber=plank.clone(),dirty=glazing.clone()
 scuffed.color.setHex(0x4e575a);timber.color.setHex(0x463529)
 dirty.color.setHex(0x7298b6);dirty.opacity=.145;dirty.shininess=82
 function thin(x,y,z,w,h,d,m,kind='stone'){
 let part=wallPart(x,y,z,w,h,d,m)
 part.passUnder=true
 return barrier(part,kind)
 }
 // Solid stone up to the sill, clear breakable panels above.
 wallPart(cx,.505,front,4.34,1.01,.37,course,true,'stone',true)
 for(let j of [-1,1]){
 wallPart(cx+j*1.951,1.92,front,.46,1.94,.37,brick,true)
 wallPart(cx+j*2.04,1.51,back-.324,.36,3.02,.89,brick,true)
 }
 thin(cx,2.716,front,4.34,.596,.41,brick)
 thin(cx,2.739,back,4.34,.573,.41,scuffed)
 wallPart(-7.522,1.52,144.77,.32,3.04,4.2,scuffed,true)
 wallPart(-3.406,1.517,143.324,.294,3.034,1.314,scuffed,true)
 wallPart(-6.399,1.512,back,2.19,3.02,.29,scuffed,true)
 thin(-3.406,2.757,145.168,.314,.57,2.59,scuffed)
 thin(cx,3.076,144.735,4.81,.243,4.694,rawWall)
 thin(cx,.001,144.749,4.17,.028,4.02,tile)
 for(let z of [142.94,144.02,145.13,146.21])thin(cx,2.885,z,4.15,.17,.23,timber,'wood')
 thin(cx,1.026,front,3.818,.068,.521,timber,'wood')
 for(let j of [-1,0,1])thin(cx+j*1.71,1.76,front,.064,1.436,.13,iron,'steel')
 thin(cx,2.124,front,3.422,.053,.089,iron,'steel')
 for(let i of [-1,1])for(let upper of [false,true]){
 let pane=box(cx+i*.854,upper?2.287:1.583,front,1.665,upper?.271:1.04,.017,dirty,grove)
 pane.health=1;pane.fragile='glass'
 pane.updateMatrixWorld(true)
 watchGlass.push(pane);forestSolid.push(pane)
 }
 // Tin flashing, hanging wires, a rusted switchboard, shelves, records and lamp.
 for(let i=0;i<9;i++)stand(cube,tar,cx-2.12+i*.53,3.213,144.737,.49,.06,4.693,0,.016,-.013)
 for(let i=0;i<9;i++){
 let z=143.12+i*.427
 stand(cube,rawWall,-7.38,.084,z,.117,.16,.393)
 }
 stand(cube,tar,-7.289,1.61,144.17,.193,.92,.56)
 for(let i=0;i<6;i++)stand(round,i===1?hot:faded,-7.18,1.23+i*.153,144.17,.054,.1,.078,0,0,Math.PI*.5)
 beam(new V(-7.26,1,144.301),new V(-7.27,2.97,144.315),.031,iron)
 beam(new V(-7.24,2.835,144.325),new V(-5.11,2.927,145.133),.031,iron)
 wallPart(-6.961,.435,145.914,.678,.87,1.256,timber,true,'wood')
 for(let i=0;i<4;i++){
 let y=.162+.19*i
 stand(cube,plank,-6.598,y,145.914,.067,.157,1.15)
 stand(cube,iron,-6.541,y,145.88,.082,.041,.205)
 }
 for(let i=0;i<4;i++)stand(cube,tile,-6.908+i*.036,.883+i*.039,145.77,.387,.038,.351,.066*i)
 for(let i=0;i<16;i++)stand(cube,i%3?gravel:brick,span(-7.29,-6.36),.047,span(143.041,143.799),.12,.079,.17,rnd()*3,.12,.13)
 for(let i=0;i<9;i++)stand(cube,tile,span(-6.62,-3.9),.02,span(143.836,146.29),.22,.009,.293,rnd()*2.84)
 noticeBoard(-6.37,1.95,147.003,'الحرس',1.565,-.043,'#1e2d32')
 stamp(cx,144.71,5.94,5.782,.96)
 // A high white searchlight reveals the guards between the lorry and the booth.
 beam(new V(2.29,0,130.93),new V(2.29,6.33,130.93),.115,iron)
 hole(2.29,3.12,130.93,.13,6.26,.13,iron,'steel')
 beam(new V(2.31,6.16,130.93),new V(1.46,6.16,130.93),.085,iron)
 stand(cube,iron,1.46,5.99,131.02,.62,.42,.33,-.68,.77)
 stand(cube,hot,1.398,5.87,131.123,.548,.391,.078,-.68,.77)
 let glare=new T.Sprite(new T.SpriteMaterial({map:flashTex,color:0xfff2dd,depthWrite:false,transparent:true,opacity:.62,blending:T.AdditiveBlending}))
 glare.position.set(1.29,5.77,131.23);glare.scale.set(3.2,3.2,1);grove.add(glare)
 let beamA=new V(1.39,5.9,131.13),beamB=new V(-1.42,-.71,134.61)
 let axis=beamA.clone().sub(beamB),mid=beamA.clone().add(beamB).multiplyScalar(.5)
 let cone=new T.CylinderGeometry(.211,2.83,axis.length(),16,1,true)
 let fogLight=mesh(cone,...mid.toArray(),1,1,1,new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
 vertexShader:`varying float h;varying float a;
 void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);
 a=abs(dot(normalMatrix*normal,normalize(p.xyz)));
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying float h;varying float a;
 void main(){gl_FragColor=vec4(1.,.91,.781,(.092*h+.053*h*h)*smoothstep(.02,.57,a));}`
 }),grove)
 fogLight.quaternion.setFromUnitVectors(crossHand,axis.clone().normalize())
 watchLamp={fogLight,glare}
 stamp(-1.427,134.61,5.15,6.913,1.23,0,true)
 }

 // Raised stone culvert at the edge of the old track. The broken parapet
 // leaves a clear takeoff lane. The player can still walk underneath.
 {
 const {x,lip:z,deck:y}=trailPost
 const w=2.83,d=1.71
 hole(x,y-.113,z-.5*d,w,.226,d,course,'stone').passUnder=true
 stand(cube,course,x,y-.157,z-.5*d,w,.127,d)
 stand(cube,lichen,x,y-.063,z-.5*d,w+.053,.123,d+.032)
 for(let side of [-1,1]){
 let u=x+1.173*side,h=y-.221
 wallPart(u,.5*h,z-.5*d,.451,h,d-.069,course,true)
 for(let k of [0,h-.17]){
 stand(cube,lichen,u,k+.087,z-.5*d,.59,.177,d+.105)
 }
 for(let k=0;k<7;k++){
 stand(cube,k%3===1?lichen:course,u+.024*side,.25+.271*k,z-.037,.462,.259,.135,.031*Math.sin(k*4),0,0,.68+.046*k)
 }
 let height=side===1?.826:.373
 wallPart(u,y+height*.5,z-.92,.422,height,d-.303,course,true)
 for(let n=0;n<(side===1?8:4);n++){
 let h=height+.064+.128*Math.floor(n/4),depth=(n%4)*.327+.42
 stand(cube,n%3?brick:lichen,u+.077*Math.sin(31*n),y+h,z-depth,.384,.122,.304,n*.115,0,n*.023,.62+.07*n)
 }
 for(let k=0;k<3;k++)stand(cube,tar,u+side*.21,.71+k*.517,z-.052,.041,.056,.103)
 heap(u,z+.095,.39,8,.122)
 stamp(u,z-.85,.96,2.47,.74)
 }
 for(let n=0;n<8;n++)stand(cube,course,x+(n-3.5)*.345,y-.129,z+.009,.327,.168,.092,0,0,.01*n,.62+.28*Math.sin(31*n))
 // Frayed cable, rusted bracket and a small amber lamp on the right pier.
 let hx=x+1.24,hy=y+1.56
 beam(new V(hx,.135,z+.111),new V(hx,hy,z+.111),.06,tar)
 beam(new V(hx,hy,z+.111),new V(hx,hy,z+.62),.05,iron)
 beam(new V(hx,hy-.41,z+.111),new V(hx,hy,z+.506),.027,iron)
 bulb(hx,hy-.166,z+.597,4.16)
 stand(round,tar,hx,hy-.036,z+.597,.329,.054,.332)
 let previous=new V(hx,hy,z+.115)
 for(let n=1;n<=9;n++){
 let t=n/9,p=new V(hx+2.29*t,hy+1.16*t-2.21*t*(1-t),z+.115+.52*t)
 beam(previous,p,.018,tar);previous=p
 }
 stamp(x,z-.82,w,2.48,.81)
 }
 // A timber observation post fixed to the broken end of the station wall.
 // The deck and braces share the forest batches. The front bay is open.
 {
 const {x,z,deck:y}=lookout,span=1.37,rise=2.39,tail=z-1.28
 const end=z+1.28,roof=y+rise
 for(let side of [-1,1]){
 let u=x+side*1.145
 for(let v of [tail+.21,end-.19]){
 wallPart(u,roof*.5,v,.163,roof,.173,log,true,'wood')
 stand(cube,course,u,.21,v,.337,.42,.36)
 for(let k of [.61,y-.37,y+.61,roof-.41]){
 stand(cube,tar,u,k,v,.182,.132,.197)
 stand(round,iron,u,k,v+.092,.051,.041,.051,0,Math.PI*.5)
 }
 beam(new V(u,roof-.69,v),new V(u-side*.68,roof-.08,v),.104,plank,cube)
 }
 beam(new V(u,.48,tail+.19),new V(u,y-.22,end-.17),.113,log,cube)
 beam(new V(u,y-.22,tail+.19),new V(u,.48,end-.17),.118,log,cube)
 stand(cube,log,u,y-.213,z,.224,.23,2.828)
 stand(cube,log,u,roof-.07,z,.195,.17,2.878)
 for(let k=0;k<3;k++){
 stand(cube,plank,u,y+.245+k*.292,z,.074,.219,2.091,0,.011*side*k,0,.75)
 if(side===1)stand(cube,plank,x,y+.245+k*.292,tail+.16,2.34,.223,.072,0,0,.014*k)
 }
 let ox=x+side*1.046
 stand(cube,plank,ox,y+.282,end-.061,.603,.213,.071,0,0,.034*side)
 stand(cube,plank,ox,y+.641,end-.061,.638,.208,.071,0,0,.167*side)
 beam(new V(ox,y+.693,end),new V(ox-side*.46,y+.523,end+.06),.055,plank,cube)
 }
 // Slatted floor and oxidised rain canopy, with bent uneven eaves.
 for(let i=0;i<15;i++){
 let u=x-span+.19*i
 stand(cube,plank,u,y-.066,z,.184,.132,2.56,0,0,.018*Math.sin(i*5))
 stand(cube,i%3?faded:tar,u,roof+.084,z,.208,.06,3.072+.083*Math.sin(i*1.6),0,.083,.232)
 stand(cube,iron,u-.09,roof+.119,z,.022,.021,3.073,0,.083)
 }
 hole(x,y-.071,z,2.83,.142,2.56,plank,'wood').passUnder=true
 stand(cube,log,x,y-.192,end-.084,2.856,.245,.219)
 stand(cube,tar,x,roof-.142,end-.014,2.964,.179,.113)
 for(let i of [-1,1])beam(new V(x+.62+.295*i,0,tail-.46),new V(x+.62+.295*i,y+.25,tail+.016),.073,iron)
 for(let i=0;i<12;i++)stand(round,iron,x+.62,.21+i*.285,tail-.43+.037*i,.034,.647,.034,0,0,Math.PI*.5)
 for(let i=0;i<2;i++){
 let base=new V(x+1.149,y+1.1,tail+.3*i)
 let tip=base.clone().add(new V(.119+i*.21,2.96+i*1.17,-.31))
 beam(base,tip,i?.029:.044,iron)
 if(i)for(let j=0;j<4;j++)stand(round,iron,tip.x-.012*j,tip.y-.157*j,tip.z+.019*j,.027,1.08-.19*j,.027,.31,0,Math.PI*.5)
 }
 let cable=new V(x-.141,roof-.07,tail)
 for(let i=1;i<=9;i++){
 let p=new V(x-.141+1.28*i/9,roof-.07-.38*Math.sin(i*Math.PI/9),tail+.088)
 beam(cable,p,.021,tar);cable=p
 }
 beam(new V(x-.91,roof-.083,end),new V(x-.91,roof-.56,end),.039,iron)
 stand(round,tar,x-.91,roof-.58,end,.388,.077,.361)
 bulb(x-.91,roof-.717,end,3.99)
 stamp(x,z,4.43,3.95,.83)
 noticeBoard(x,y-.319,end+.063,'٠٧',.915,-.036,'#413c2f')
 }
 for(let [key,{items,range}] of clusters){
 let first=items[0],batch=new T.InstancedMesh(first.geometry,first.material,items.length)
 items.forEach((o,i)=>{
 o.updateMatrixWorld(true);batch.setMatrixAt(i,o.matrixWorld)
 if(o.brightness!==1&&!batch.instanceColor)batch.setColorAt(i,new T.Color().setScalar(o.brightness))
 grove.remove(o)
 })
 if(batch.instanceColor)for(let i=0;i<items.length;i++)
 batch.setColorAt(i,new T.Color().setScalar(items[i].brightness))
 batch.computeBoundingSphere();grove.add(batch)
 let head=Math.max(...items.map(o=>o.position.z)),tail=Math.min(...items.map(o=>o.position.z))
 standBatches.push({batch,range:range||33,head,tail})
 }
 for(let i=0;i<(touch?17:29);i++){
 let sheet=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x9bb6d2,transparent:true,opacity:.083,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
 let x=span(-11,11),z=span(134,194),y=span(.48,2.35)
 sheet.position.set(x,y,z);sheet.scale.set(span(8.2,16.9),span(1.1,3.3),1);grove.add(sheet)
 weather.push({sheet,x,y,z})
 }
 forestMask.needsUpdate=true
}
if(!fieldOnly){buildWoods();mapPasses()}
// World-locked rain. One tiled volume follows the camera without turning
// with the view. Roof heights are rasterized once from the level structures.
function stormField(){
 const W=128,H=1280,hmap=new Uint8Array(W*H*4),span=320
 const under=[...forestSolid,...townSolid].filter(o=>o.passUnder&&o.position.y>2&&o.scale.x>1&&o.scale.z>1)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=(i+.5)*32/W-16,z=(j+.5)*span/H-110
 let h=z>99.94&&z<110.23?4.82:
 z>64&&z<70.1&&x>1?4.36:
 z>-55&&z< -42||z>-73&&z< -60?6.56:
 atBooth({x,z})?3.17:0
 for(let q of under){
 if(Math.abs(q.position.x-x)<q.scale.x*.5&&Math.abs(q.position.z-z)<q.scale.z*.5){
 h=Math.max(h,Math.abs(q.position.z-lookout.z)<.5?6.04:q.position.y+.15)
 }
 }
 hmap[(j*W+i)*4]=Math.min(255,h*25.5)
 }
 const roof=new T.DataTexture(hmap,W,H)
 roof.needsUpdate=true
 let seed=4352389
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const key={value:0},gust={value:0},tint={value:new V()},source={value:new V()},light={value:new V()}
 const zoneOffset={value:new T.Vector2(16,110)}
 const rainMix={value:1},winds={value:1},valley={value:0}
 const baseAltitude={value:0}
 const wetUniforms={baseAltitude,rainMix,winds,valley,zoneOffset,dropTime:key,gust,skyTone:tint,bulb:source,lightColor:light,roofs:{value:roof},grainMap:{value:surfaceMap}}
 const common=`
 uniform float dropTime,gust,rainMix,winds,valley,baseAltitude;
 uniform vec3 skyTone,bulb,lightColor;
 uniform sampler2D roofs;
 uniform vec2 zoneOffset;
 float roofAt(vec2 p){
   return 10.*texture2D(roofs,(p+zoneOffset)/vec2(32.,320.)).r;
 }
 `
 let count=touch?2490:4170
 const streaks=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 let drops=new T.InstancedBufferAttribute(new Float32Array(4*count),4)
 for(let i=0;i<count;i++)drops.setXYZW(i,rnd(),rnd(),rnd(),rnd())
 streaks.setAttribute('seed',drops);streaks.instanceCount=count
 const veil=new T.Mesh(streaks,new T.ShaderMaterial({
 uniforms:wetUniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:common+`
 attribute vec4 seed;
 varying vec4 color;
 varying vec2 across;
 void main(){
   float depth=seed.w;
   float closeBand=step(.72,depth);
   float span=mix(29.,11.,closeBand);
   float y=fract(seed.y-dropTime*(.932+seed.x*.379))*8.7;
   vec2 wind=vec2(1.41+gust*.76,-.37)*winds;
   vec2 xz=seed.xz*span+(2.1-y)*wind*.097+vec2(1.3*dropTime,-.395*dropTime);
   xz=cameraPosition.xz+mod(xz-cameraPosition.xz+span*.5,span)-span*.5;
   // Droplets split and jump briefly at the ground plane.
   float spray=step(.913,depth);
   float hop=fract(seed.x*21.+dropTime*2.37);
   vec2 crown=seed.xz*10.+vec2(floor(seed.x*21.+dropTime*2.37)*.732);
   vec2 strike=cameraPosition.xz+mod(crown-cameraPosition.xz+5.,10.)-5.;
   xz=mix(xz,strike+wind*.047*hop,spray);
   y=mix(y,.021+.213*hop*(1.-hop),spray)+baseAltitude;
   vec3 p=vec3(xz.x,y,xz.y);
   vec4 view=viewMatrix*vec4(p,1.);
   float dist=length(p-cameraPosition),sun=1.-smoothstep(.4,4.1,length(p-bulb));
   float size=mix((.106+.278*seed.z)*(.67+.39*seed.w)*(.84+.16*rainMix),.044*(1.-hop),spray);
   float a=(1.-smoothstep(.32*span,.49*span,dist))*smoothstep(.36,1.36,dist);
   a*=step(roofAt(xz)+.017,y)*(.155+.189*seed.w+.172*sun)*(.87+.19*gust);
   a*=mix(1.,1.-smoothstep(.27,.9,hop),spray);
   color=vec4(mix(vec3(.53,.73,.95),lightColor,sun*.65),a*rainMix);
   // The illuminated side of one drop is a fraction of a screen pixel.
   float width=clamp(-view.z*.00395,.011,.046);
   view.xyz+=mat3(viewMatrix)*vec3(-wind.x*.106,1.,-wind.y*.106)*position.y*size;
   view.x+=width*position.x;
   gl_Position=projectionMatrix*view;
   across=uv;
 }`,
 fragmentShader:`
 varying vec4 color;
 varying vec2 across;
 void main(){
   float k=1.-smoothstep(.03,.99,abs(2.*across.x-1.));
   gl_FragColor=vec4(color.rgb,color.a*k*(1.-smoothstep(.072,.99,across.y)));
   #include <colorspace_fragment>
 }`
 }))
 veil.frustumCulled=false;veil.renderOrder=6;veil.material.forceSinglePass=true;s.add(veil)
 // At grazing angles puddles reflect the overcast sky. Broken reflections
 // track the nearest lamp and view angle. The expanding rings are in metres.
 let plane=new T.PlaneGeometry(28,28,1,1)
 plane.rotateX(-Math.PI/2)
 let film=new T.Mesh(plane,new T.ShaderMaterial({
 uniforms:wetUniforms,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 world;
 void main(){
   world=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:common+`
 varying vec3 world;
 uniform sampler2D grainMap;
 vec2 scatter(vec2 c){
   vec3 v=fract(vec3(c.xyx)*vec3(.1031,.103,.0973));
   v+=dot(v,v.yzx+33.33);
   return fract((v.xx+v.yz)*v.zy);
 }
 float field(vec2 p){
   vec2 a=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(scatter(a).x,scatter(a+vec2(1.,0.)).x,f.x),
              mix(scatter(a+vec2(0.,1.)).x,scatter(a+1.).x,f.x),f.y);
 }
 float ring(vec2 p,float phase){
   vec2 q=floor(p),f=fract(p);
   vec2 shift=scatter(q+phase);
   float age=fract(shift.x*17.+dropTime*(1.27+shift.y*.9)+phase);
   float d=length(f-(shift*.51+.245))-.24*age;
   float front=1.-smoothstep(.007,.031,abs(d));
   float tail=1.-smoothstep(.004,.019,abs(d+.041));
   return (front+.44*tail)*(1.-smoothstep(.03,.97,age));
 }
 void main(){
   vec2 p=world.xz;
   vec3 eye=cameraPosition-world;
   float dist=length(eye);
   float fade=(1.-smoothstep(6.,13.,dist))*(1.-smoothstep(6.1,7.68,abs(p.x)*(1.-valley)));
   if(fade<.018||roofAt(p)>1.)discard;
   vec3 noise=texture2D(grainMap,p*.513).rgb;
   vec2 smoothPos=p+vec2(.085,.063)*(noise.rg-.42);
   float patches=field(smoothPos*vec2(.61,1.14))*.56+field(smoothPos*vec2(1.55,2.14))*.28;
   float grit=texture2D(grainMap,p*3.).r;
   float water=smoothstep(.541,.596,patches+.08*(rainMix-.91)+.091*(noise.r+grit)+.055*field(3.35*p));
   float ripples=(ring(p*1.45,.15)+ring(p*1.98+318.18,.74))*(1.-smoothstep(3.7,8.,dist));
   vec3 v=normalize(eye);
   float flicker=field(vec2(p.x*1.96,p.y*31.+dropTime*.724));
   float edge=pow(max(0.,1.-v.y),2.);
   vec2 lookup=p+(3.05+noise.g*.357)*(-v.xz/max(.21,v.y))+.11*ripples;
   float canopy=.072+1.53*smoothstep(.18,.83,field(lookup*vec2(.847,.231)));
   vec3 col=skyTone*(.573+edge*.98)*canopy*(.63+.49*noise.r+.31*flicker);
   vec3 l=normalize(bulb-world);
   float glint=max(0.,dot(reflect(-v,vec3(0.,1.,0.)),l));
   float scatterLight=pow(glint,63.)*(.74+.81*flicker+noise.r*.63+.82*ripples);
   col+=lightColor*scatterLight*(1.-smoothstep(1.,9.,length(bulb-world)));
   col+=vec3(.162,.183,.204)*ripples;
   gl_FragColor=vec4(col,fade*min(1.,rainMix)*clamp((.235+.424*edge)*water+(.11+.142*water)*ripples+.26*scatterLight,.0,.77));
   #include <colorspace_fragment>
 }`
 }))
 film.renderOrder=-7;film.frustumCulled=false;s.add(film)
 function zone(roofs,p){
  if(!expedition)return
  const dx=16-p.x,dz=160-p.z
  zoneOffset.value.set(dx,dz)
  hmap.fill(0)
  for(const b of roofs){
   const x0=Math.max(0,Math.floor((dx+b.x-b.w*.5)*4)),x1=Math.min(W,Math.ceil((dx+b.x+b.w*.5)*4))
   const z0=Math.max(0,Math.floor((dz+b.z-b.d*.5)*4)),z1=Math.min(H,Math.ceil((dz+b.z+b.d*.5)*4))
   const height=clamp(Math.round(Math.max(.23,b.y)*25.5),0,255)
   for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){
    const cell=(z*W+x)*4
    hmap[cell]=Math.max(hmap[cell],height)
   }
  }
  roof.needsUpdate=true
 }
 function inCover(p){
 if(expedition)return expedition.shelter(p)
 let i=clamp(Math.floor((p.x+16)*4),0,W-1),j=clamp(Math.floor((p.z+110)*4),0,H-1)
 return hmap[(j*W+i)*4]/25.5>p.y
 }
 function update(){
 let p=c.position
 key.value=fireTime;gust.value=.5+.32*Math.sin(.79*fireTime)+.18*Math.sin(1.163*fireTime)
 tint.value.set(s.fog.color.r,s.fog.color.g,s.fog.color.b)
 film.position.set(p.x,.011,p.z)
 if(rangeSystems){
  const w=rangeSystems.active?rangeSystems.weather:null
  rainMix.value=w?clamp(w.wetness*1.22,0,1.21):.91
  winds.value=w?.wind??1
  veil.visible=rainMix.value>.105;film.visible=rainMix.value>.16
  streaks.instanceCount=Math.round(count*(rangeSystems.low?.86:1)*Math.min(1,.56+rainMix.value*.49))
 }
 if(expedition){film.visible=(!expedition.field||expedition.weather?.wetness>.12)&&!expedition.bridge(p)&&!expedition.room(p.x,p.z);veil.visible=!expedition.hideRain(p)}
 valley.value=expedition?.dawn?1:0
 if(valley.value){
  const G=expedition
  baseAltitude.value=G.floor(p)
  rainMix.value=G.weather.rain;winds.value=G.weather.wind
  streaks.instanceCount=Math.round(count*[.24,.46,.72,.87,1][G.prefs.weather]*(.36+.64*G.weather.rain))
  veil.visible=veil.visible&&G.weather.rain>.054
  film.visible=film.visible&&G.weather.rain>.23&&Math.abs(baseAltitude.value)<.02
 }
 let lamp=valley.value&&fireLight.intensity>.5?fireLight:bayLights[0]
 source.value.copy(lamp.position)
 if(lamp.intensity<.37)source.value.y=-30
 light.value.set(lamp.color.r,lamp.color.g,lamp.color.b)
 }
 return {update,inCover,zone,veil,film}
}
const winter=stormField()
function inWay(o,x,z,radius){
 if(o.passUnder||o.dead)return false
 if(expedition&&o.episode){const y=ColdAtlas.gallery(x,z);if(o.position.y-o.scale.y*.5>y+1.88||o.position.y+o.scale.y*.5<y+.09)return false}
 return Math.abs(o.position.x-x)<(o.foot?.w??o.scale.x)*.5+radius&&Math.abs(o.position.z-z)<(o.foot?.d??o.scale.z)*.5+radius
}
// Shafts through the canopy, dust in the shafts and a high, cool sky.
// All shafts share one buffer and one lighting pass.
const wildSky=mesh(new T.SphereGeometry(83,30,18),0,0,0,1,1,1,new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{skyColor:hazeTint,day:duskShift,noise:{value:surfaceMap}},
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;
 uniform vec3 skyColor;
 uniform float day;
 uniform sampler2D noise;
 void main(){
  vec3 p=normalize(dir);
  vec2 q=p.xz/(.32+max(0.,p.y));
  vec3 cloud=texture2D(noise,q*.135).rgb;
  float veil=clamp(cloud.r+.48*texture2D(noise,q*.38).b,.01,.92);
  float haze=smoothstep(.029,.535,p.y);
  float sun=clamp(dot(p,normalize(vec3(.41,.63,-.66))),0.,1.);
  vec3 high=mix(vec3(.019,.035,.072),vec3(.17,.215,.28),day);
  vec3 col=mix(skyColor,high*(.72+.62*veil),haze);
  col+=vec3(.057,.079,.109)*pow(sun,9.)*(.5+veil);
  col+=vec3(.056,.072,.08)*pow(sun,64.);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`
}),grove)
wildSky.renderOrder=-10
function slantLight(){
 let points=[],coords=[],strength=[]
 function plume(x,z,h,w,v){
 let k=points.length/3
 let dl=3.87*h,dy=9.04*h,dz=-3.28*h
 for(let [u,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 points.push(x+dl*t+(u-.5)*w*(1.-.44*t),-.37+dy*t,z+dz*t)
 coords.push(u,t);strength.push(v)
 }
 }
 for(let [x,z,h,w] of [[-1.06,180.42,1.1,4.2],[-4.66,172.66,1.13,2.9],[2.44,163.24,1.46,6.7],[-2.05,151.01,1,4.5],[.88,142,1.09,3.11]]){
 plume(x,z,h,w,.089)
 plume(x-.33*w,z-.16,h*.86,w*.24,.066)
 plume(x+.43*w,z-.16,h*.95,w*.12,.073)
 }
 let shaft=new T.BufferGeometry()
 shaft.setAttribute('position',new T.Float32BufferAttribute(points,3))
 shaft.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 shaft.setAttribute('opacity',new T.Float32BufferAttribute(strength,1))
 let glint=new T.ShaderMaterial({
 uniforms:{wind:undergrowthTime,noise:{value:surfaceMap}},transparent:true,depthWrite:false,
 side:T.DoubleSide,blending:T.AdditiveBlending,
 vertexShader:`attribute float opacity;
 varying vec2 vUv;varying float dimmer;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   vUv=uv;dimmer=opacity;
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec2 vUv;varying float dimmer;
 uniform sampler2D noise;uniform float wind;
 void main(){
   float d=gl_FragCoord.z/gl_FragCoord.w;
   float power=sin(vUv.x*3.14159)*sin(vUv.y*3.14159);
   float branches=texture2D(noise,vec2(vUv.x*.53,.003*wind)).b;
   float visible=smoothstep(.51,3.8,d)*(1.-smoothstep(15.,32.,d));
   gl_FragColor=vec4(.62,.754,.93,dimmer*visible*power*(.51+branches));
 }`})
 glint.forceSinglePass=true
 grove.add(new T.Mesh(shaft,glint))
}
if(!fieldOnly)slantLight()
const pollen=(()=>{
 const count=touch?87:168,dust=new T.BufferGeometry()
 let data=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 dust.setAttribute('position',data)
 let system=new T.Points(dust,new T.PointsMaterial({size:.018,color:0xe9d6aa,
 transparent:true,opacity:.46,depthWrite:false,blending:T.AdditiveBlending,map:flashTex}))
 system.frustumCulled=false;grove.add(system)
 return t=>{
 for(let i=0;i<count;i++){
 let z=133.2+(i*3.82891)%58
 data.setXYZ(i,6.51*Math.sin(i*5.3992+t*.15)+1.35*Math.sin(i*.65+t*.413),
 .14+4.4*((1+i*.2238+t*.036)%1),z+.8*Math.sin(i*9+t*.29))
 }
 data.needsUpdate=true
 }
})()
function forestLight(dt){
 let p=c.position,t=fireTime,day=1-ease(p.z,111,157)
 wildSky.position.copy(p);pollen(t)
 undergrowthTime.value=t;duskShift.value=day
 s.fog.color.copy(pineFog).lerp(townFog,day);s.background.copy(s.fog.color)
 hazeTint.value.copy(s.fog.color)
 hazeFall.value=s.fog.density=.055-.014*day+.0025*Math.sin(.379*t)
 sun.color.copy(parkSun).lerp(ruinSun,day)
 sun.position.set(8,12,p.z-14);sun.target.position.z=p.z-4
 sun.intensity=1.26+day*.97
 skylight.color.setRGB(.497+.213*day,.686+.137*day,1)
 skylight.groundColor.setRGB(.194+day*.193,.221+day*.107,.267)
 skylight.intensity=1.57+day*.107
 for(let {batch,range,head,tail} of standBatches){
 let nearest=Math.max(0,p.z-head,tail-p.z)
 let behind=Math.abs(Math.cos(yaw))>.895&&Math.abs(pitch)<.34&&(Math.cos(yaw)>0?tail-p.z>7:p.z-head>7)
 batch.visible=!behind&&nearest<range
 }
 for(let [i,{sheet,x,y,z}] of weather.entries()){
 let d=Math.abs(z-p.z)
 sheet.visible=d<32&&d>1
 if(!sheet.visible)continue
 sheet.position.x=x+2.63*Math.sin(t*.135+i*9)
 sheet.position.y=y+.16*Math.sin(t*.46+i)
 sheet.material.opacity=(.161+.053*Math.sin(i*4.5+t*.57))*ease(d,1,6)*(1-ease(d,23,32))
 }
 let nearest=Infinity,lamp=bayLights[0],ahead=p.z>178.63&&Math.cos(yaw)>.25
 for(let {halo,range} of groveLights){
 let d=p.distanceTo(halo.position)
 if(ahead&&halo.position.z>178&&halo.position.z<179)d*=.634
 halo.visible=d<26
 halo.material.opacity=.71*(1-ease(d,7,26))*(.96+.04*Math.sin(7*t+halo.position.z))
 if(d<nearest){
 nearest=d;lamp.position.copy(halo.position)
 lamp.distance=range*1.65
 }
 }
 lamp.color.setHex(0xffac52);lamp.intensity=(5.57+.17*Math.cos(8*t))*(1-ease(nearest,6,14))
 let flashPower=(quietShot?.035:1)*(1-ease(clock-firedAt,.018,.093))
 let light=bayLights[1];light.intensity=0;light.distance=4.9;light.color.setHex(0xffaa60)
 let source=null
 if(flashPower>.025){
 light.position.set(p.x-.67*Math.sin(yaw),1.26-.66*stance,p.z-.67*Math.cos(yaw))
 light.intensity=7.1*flashPower
 }else for(let a of bots)if(a.flash.visible&&(!source||a.position.distanceToSquared(p)<source.position.distanceToSquared(p)))source=a
 if(source){source.flash.getWorldPosition(light.position);light.intensity=6.12}
 floorFlash.value.set(light.position.x,light.position.z,light.intensity/6)
 urban.visible=p.z<119.8
 farShutter.visible=!urban.visible&&gateOpen<.5
 watchLamp.fogLight.visible=watchLamp.glare.visible=p.z<157.3
 if(p.z<146&&p.z>124.4){
 let wash=ease(p.z,124.4,128.77)*(1-ease(p.z,140.17,146))
 if(wash>.066){
 lamp.position.set(-1.2,3.87,134.58);lamp.distance=7.04;lamp.color.setHex(0xffecce)
 lamp.intensity=22.15*wash
 }
 }
 if(p.z>145)for(let f of cityFires)f.group.visible=false
}
// Stage props live at the skyline. Keep their depth test against roofs,
// tree lines and masonry, even when we can only hear the aircraft.
function makeAirPass(){
 const stage=joint(s,0,0,0),plane=joint(stage,0,0,0)
 stage.visible=false
 let hull=new T.MeshBasicMaterial({color:0x29333c,fog:false,side:T.DoubleSide})
 let glass=new T.MeshBasicMaterial({color:0x6e818e,fog:false})
 function skin(p){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p.flat(2),3))
 let part=new T.Mesh(g,hull)
 plane.add(part)
 }
 const light=(parent,map,tint,add=true)=>{
 const a=new T.Sprite(new T.SpriteMaterial({map,color:tint,fog:false,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}))
 parent.add(a);return a
 }
 const segments=[[-3,.13,.2],[-2.3,.38,.28],[-.89,.56,.33],[1,.32,.26],[1.97,.183,.187],[3.55,.015,.008]]
 for(let i=1;i<segments.length;i++){
 const ring=([x,d,h],k)=>[x,h*Math.sin(k*Math.PI/4),d*Math.cos(k*Math.PI/4)]
 let tri=[]
 for(let j=0;j<8;j++){
 let a=ring(segments[i-1],j),b=ring(segments[i],j),w=ring(segments[i],j+1),f=ring(segments[i-1],j+1)
 tri.push(a,b,w,a,w,f)
 }
 skin(tri)
 }
 ball(plane,glass,1.29,.204,0,1.36,.325,.489)
 let glows=[],trails=[]
 for(let side of [-1,1]){
 skin([[1.59,0,0],[-1.15,0,2.43*side],[-1.82,0,2.35*side],
       [1.59,0,0],[-1.82,0,2.35*side],[-1.43,0,0],
       [-1.23,0,.11*side],[-2.92,.048,1.27*side],[-2.74,0,0],
       [-1.13,.06,.33*side],[-2.86,1.24,.607*side],[-2.68,.02,.302*side]])
 let tip=light(plane,flashTex,side>0?0xff6551:0xbce2fc)
 tip.position.set(-1.38,0,side*2.395);glows.push(tip)
 let trail=mesh(cube,-6.35,-.012,side*2.3,10,.039,.043,new T.MeshBasicMaterial({color:0xeef6ff,fog:false,transparent:true,opacity:.12,depthWrite:false}),plane)
 trails.push(trail)
 let tail=light(plane,flashTex,0xffba80);tail.position.set(-2.84,.06,side*.154);tail.scale.set(.66,.59,1)
 }
 let blasts=[]
 for(let k=0;k<3;k++){
 let root=joint(stage,0,0,0)
 let bloom=light(root,flashTex,0xffb267)
 let cloud=Array.from({length:5},(_,i)=>light(root,smokeTex,i<2?0xff9032:0x343c45,i<2))
 let tracer=mesh(cube,0,0,0,.074,1.26,.074,new T.MeshBasicMaterial({color:0xffc48c,fog:false}),stage)
 blasts.push({root,bloom,cloud,tracer})
 }
 return {stage,plane,hull,glows,trails,blasts}
}
const skyRaid=makeAirPass()
function raidAudio(f,t){
 if(!fieldBank||!ctx||!master||t>=fieldTimes.pass[1]||!run)return
 const roof=winter.inCover(c.position)
 const pan=f.sign*(t<5.9?-.84:.79)
 const src=clip('pass',roof?.145:.268,pan,1,0,roof?938:5690,t)
 if(src){f.audio=src;f.resume=false}
}
function startRaid(sign){
 const {stage,plane,blasts,hull}=skyRaid
 front.flight={at:clock,sign,resume:true,impacts:0}
 front.raids++;front.at=clock
 front.passing=clock+28+fieldNoise()*19
 stage.visible=true;stage.position.copy(c.position);stage.position.y=0
 stage.rotation.y=yaw;plane.rotation.order="YXZ";plane.rotation.y=sign<0?Math.PI:0;plane.scale.setScalar(1.24)
 hull.color.setHex(woods?0x191e26:0x394652)
 for(let [i,b] of blasts.entries()){
 b.root.position.set(sign*(-11+11*i),6.4+i%2*2.72,-60-i*2.8)
 b.tracer.visible=b.root.visible=false
 }
 if(front.raids===1||fieldNoise()<.39)radio('fly',3,3.6)
}
function raidStep(){
 if(!front.flight&&clock<front.until&&clock>=front.passing)startRaid(front.raids%2?1:-1)
 const f=front.flight
 if(!f)return
 const {stage,plane,glows,trails,blasts}=skyRaid
 const t=clock-f.at,sign=f.sign,m=t-5.69
 if(f.resume)raidAudio(f,t)
 let phase=clamp(m*.552,-1,1)
 let pan=clamp(sign*phase*Math.cos(yaw-stage.rotation.y)+Math.sin(yaw-stage.rotation.y)*.69,-.961,.961)
 let ch=f.audio?.channel?.pan
 if(ch?.setTargetAtTime)ch.setTargetAtTime(pan,ctx.currentTime,.048)
 const handlingWeapon=!!loading||clock<front.pickupUntil||clock-checkAt<.68
 if(f.audio?.fader?.setTargetAtTime&&clock>=(f.mixAt||0)){
  const base=winter.inCover(c.position)?.137:.242
  f.audio.fader.setTargetAtTime(base*(handlingWeapon?.382:clock<voiceUntil?.659:1),ctx.currentTime,.089)
  f.mixAt=clock+.109
 }
 plane.visible=Math.abs(m)<3.63
 plane.position.set(31.7*sign*m,15.7+2.5*m+.31*m*m,-42-1.68*m)
 plane.rotation.x=-sign*(.37+.168*Math.sin(t*2.23));plane.rotation.z=.061+.057*m
 for(let glow of glows)glow.scale.setScalar((t*2.3)%1<.16?.55:.193)
 for(let trail of trails)trail.material.opacity=.116*(1-Math.abs(phase))
 for(const [i,b] of blasts.entries()){
 const age=t-(6.28+i*.51)
 b.tracer.visible=age>-.92&&age<0
 if(b.tracer.visible){
 b.tracer.position.copy(b.root.position)
 b.tracer.position.x+=age*sign*11.7
 b.tracer.position.y-=age*(12-3*age)
 b.tracer.position.z-=age*16.3
 b.tracer.rotation.order='YXZ';b.tracer.rotation.set(.846,-sign*.677,0)
 }
 b.root.visible=age>=0&&age<5.76
 if(!b.root.visible)continue
 if(age>.574+i*.073&&f.impacts===i){
 const roof=winter.inCover(c.position),rate=[.776,.954,.682][i]
 let p=clamp((i-1)*.43*sign*Math.cos(yaw-stage.rotation.y)+Math.sin(yaw-stage.rotation.y),-.969,.969)
 clip('thunder',(roof?.267:.426)*(handlingWeapon?.376:clock<voiceUntil?.616:1),p,rate,0,roof?647:1790)
 if(samples)clip('blast',(roof?.072:.125)*(handlingWeapon?.41:1),-p*.59,.805+i*.065,.086,roof?381:717)
 clip('yard',handlingWeapon?.051:.134,-p*.7,.62,.28,1170)
 f.impacts++
 }
 b.bloom.scale.setScalar(11+27*age)
 b.bloom.material.opacity=Math.exp(-age*4.5)*1.33
 for(let [j,obj] of b.cloud.entries()){
 const fire=j<2,time=age*(.77+.067*j),size=(fire?5.48:7.37)+time*2.53
 obj.visible=!fire||age<1.1
 obj.position.set((j%3-1)*(.98+age*.56)-age*.54,time*(fire?3:2.5)+j*.288,0)
 obj.scale.set(size,size*(fire?1.1:1.57),1)
 obj.material.opacity=fire?Math.exp(-time*3.68)*1.6:.54*ease(age,0,.396)*(1-ease(age,1.24,5.73))
 }
 }
 if(t>fieldTimes.pass[1]+.15){stage.visible=false;front.flight=null}
}

function clearTroops(){
 for(let m of [...bots,...dynamic,...fallen]){m.skin?.skeleton.dispose();s.remove(m)}
 bots.length=dynamic.length=fallen.length=0;showUse(null)
}
function retreatWoods(){
 if(!woods)return
 woods=grove.visible=false;sun.castShadow=true;urban.visible=true;gateOpen=0
 shutterGate.position.y=1.41;shutterGate.visible=true
 if(!solid.includes(shutterGate))solid.push(shutterGate)
 for(let o of forestSolid){
 let i=solid.indexOf(o)
 if(i>=0)solid.splice(i,1)
 }
 for(let m of marks)if(m.surface?.coverKind||m.surface===woodFloor)m.visible=false
 dome.visible=true;halo.visible=sunset.visible=false
 for(let o of plume)o.visible=true
 s.background.set(0x8698a8);s.fog.color.set(0x8698a8);s.fog.density=.038
 sun.color.setHex(0xd1e1f5);sun.position.x=11;sun.position.y=24
 sun.intensity=3.51;skylight.intensity=1.38
 for(let l of bayLights)l.intensity=0
}
function beginWatch(x,z,post,upper=false,elite=false){
 townSpawn(x,z,upper,elite);let a=bots[bots.length-1]
 a.watch=post;a.dest=x;a.rallyZ=z
 a.wait=upper==='trail'?2.32:1.08+.34*a.voice
}
function brokenStreet(retry=false){
 groveStep=2;groveSave=1
 if(!retry){rememberKit();hp=Math.min(100,hp+27)}
 beginWatch(-2.45,134.5,0);beginWatch(4.61,131.63,1,false,true);beginWatch(.65,118.86,2)
 notice=retry?'نقطة الحفظ · مدخل المحطّة':'تم الحفظ · احتمِ بالكابينة يسار الدرب'
 noticeUntil=clock+2.38
}
function enterWoods(retry=false){
 let saved=retry&&groveSave
 citySave=0;enterDistrict(!!saved)
 clearTroops()
 woods=grove.visible=true;sun.castShadow=false;cityStep=0;groveStep=groveSave=gateOpen=0
 for(let o of watchGlass){o.health=1;o.visible=true}
 solid.push(...forestSolid)
 dome.visible=sunset.visible=halo.visible=motes.visible=spill.visible=false
 for(let o of plume)o.visible=false
 c.position.set(0,1.62,saved?143.97:forestStart)
 yaw=0;pitch=-.033;dispatchAt=-1;treesAt=0
 if(!saved){
 beginWatch(-1.65,174.19,0);beginWatch(trailPost.x,trailPost.lip,1,'trail',true)
 prop(2.71,151.16,false);prop(-3.01,149.78,true)
 }else brokenStreet(true)
 prop(4.12,135.34,true);prop(-3.35,132.07,false);prop(4.66,121.74,true)
 forestLight(0);s.updateMatrixWorld(true)
}
function throughGate(){
 rememberKit()
 clearTroops();retreatWoods()
 for(let b of bits)s.remove(b)
 bits=[];resetCombat()
 for(let [x,z] of [[-2,90],[4.5,79],[-4.9,54],[3.14,39]])prop(x,z,true)
 townSpawn(.2,85.5,false,true);townSpawn(-4.8,78.52,true);townSpawn(5.15,74.4)
 citySave=groveSave=0;dispatchAt=clock+.57;bedAt=clock
 hp=Math.min(100,hp+22);notice='غرفة الحراسة · تم حفظ التقدّم';noticeUntil=clock+1.98
 cityMission(0)
}
function groveMission(dt){
 const p=c.position
 forestLight(dt)
 if(!bots.length&&groveStep===0&&p.z<173.8){
 groveStep=1
 beginWatch(1.2,151.95,1,false,true);beginWatch(-4.71,151.09,0);beginWatch(lookout.x,lookout.z+1,2,'tower')
 notice='دورية عند القوس · احتمِ بالجدار';noticeUntil=clock+1.82
 }
 if(!bots.length&&groveStep===1&&(p.z<145.8||atBooth(p)))brokenStreet()
 if(!bots.length&&groveStep===2){
 groveStep=3;notice='تم تأمين الطريق · ادخل نقطة الحراسة';noticeUntil=clock+1.9
 located('breach',shutterGate.position,.41,.69)
 }
 if(groveStep===3){
 gateOpen=Math.min(1,gateOpen+dt*1.15)
 shutterGate.position.y=1.41+3.04*ease(gateOpen,0,1)
 if(gateOpen>.71){
 let i=solid.indexOf(shutterGate)
 if(i>=0)solid.splice(i,1)
 }
 if(p.z<109.21){throughGate();return}
 }
 let waypoint=groveStep===0?[-1.42,171.79]:groveStep===1?[1.29,144.76]:[0,109.43]
 let task=['اتبع الدرب بين الأشجار','اعبر من تحت القوس','أمّن مدخل المحطّة','ادخل غرفة الحراسة'][groveStep]
 let enemy=bots.reduce((a,b)=>!a||a.position.distanceToSquared(p)>b.position.distanceToSquared(p)?b:a,null)
 if(enemy){
 waypoint=[enemy.position.x,enemy.position.z]
 task=groveStep===0?'راقب الدورية على الدرب':groveStep===1?'أمّن أطلال المحطّة':'أمّن الشارع'
 }
 if(enemy?.high)task=enemy.perch==='trail'?'انتبه للحارس فوق الجسر يمين الدرب':'راقب برج الحراسة يمين القوس'
 if(groveStep===2&&atBooth(p)&&enemy&&p.z>enemy.position.z){
 task='انحنِ خلف الشبّاك وارفع رأسك للتصويب'
 }
 if((groveStep>=2||p.z<136)&&p.z>126.05&&(!enemy||enemy.position.z<128)){
 waypoint=p.z>130.48?[-5.52,131.07]:[-5.52,125.58];task='الطريق مغلق · مرّ يسار الشاحنة'
 }
 let [x,z]=waypoint
 let target=new V(x-p.x,0,z-p.z).applyAxisAngle(crossHand,-yaw)
 let angle=Math.atan2(target.x,-target.z)
 let arrow=Math.abs(angle)>.49?(angle<0?' ◀ ':' ▶ '):''
 marker.visible=false
 $('info').textContent='✚ '+hp+'  |  '+(atBooth(p)?'كابينة الحرس':p.z>161.8?'غابة الصنوبر':p.z>138.1?'أطلال المحطّة':'الشارع المغلق')
 $('progress').textContent=enemy?'الدورية · '+bots.length:'خطّ الصمت · '+Math.ceil(target.length())+' م'
 $('note').textContent=clock<noticeUntil?notice:arrow+task
}

if(!fieldOnly)buildDistrict()
for(let f of cityFires)f.group.visible=false

const pendingBlasts=[]
let pressure=0,pressureSide=0,ambushed=false,lastStand=false

function resetCombat(){
 resetFront();calm()
 resetDispatch()
 impactFilm.clear();clearFrags()
 playerMotion.set(0,0,0)
 lastBeat=''
 resetNight()
 if(stormMix)stormMix.next=-1
 lastCall='';squadReply=null;lastRequest=-9;heardFire=false
 previousReport=-2;takeIndex=pistolTake=0;caseCloud.count=0
 hotTrails.length=splinters.length=0
 updateScatter(0)
 pendingBlasts.length=0;pressure=0;ambushed=false;lastStand=false
}
function ordnance(dt){
 while(pendingBlasts.length&&clock>=pendingBlasts[0].at){
 let {pos}=pendingBlasts.shift()
 burst(pos,19,true);detonate(pos)
 }
}
function counterAttack(){
 ambushed=true
 let pos=new V(-4.64,1,83)
 burst(pos,18,true);flare.position.copy(pos);flare.intensity=58
 shakeAt(pos);blastReport(pos)
 for(let o of fragile)if(o.position.distanceTo(pos)<2.3)smash(o,o.position,5)
 townSpawn(-4.05,81.8);townSpawn(2.12,67.92)
 let left=bots[bots.length-2],right=bots[bots.length-1]
 left.wait=.68;right.wait=1.51
 right.rushing=true;left.flank=-1
 notice='كمين عند الواجهة · راقب باب المركز';noticeUntil=clock+2
 callout(left,'flank')
}
function roundsIncoming(a,origin,dir,dist){
 // Sweep a short burst across the last sighted position, allowing a dodge.
 if(!a.salvo){
 a.salvo=3;a.track=echoLayer()?.cast?.aimOf(a).clone()||c.position.clone()
 }
 let spread=expedition?expedition.scatter(a,dist):.82+dist*.039
 let drift=(a.salvo-1.8)*spread*a.sweep
 let target=a.track.clone().add(new V(dir.z*drift,rand()*.53-.36,-dir.x*drift))
 dir.subVectors(target,origin).normalize()
 a.salvo--
 a.wait=a.salvo?(a.elite?.101:.114):(a.elite?1.61:1.93)+rand()*.53
 if(!a.salvo){a.hideUntil=clock+1.16;a.wait*=echoLayer()?.level?.delay??1}
 let b=mesh(oval,...origin.toArray(),.011,.011,.588,tracerMaterial)
 b.lookAt(target);b.v=dir.clone().multiplyScalar(39);b.shot=true;b.travel=0;b.power=expedition?expedition.bulletPower(a,dist):a.elite?13:7
 bits.push(b)
}
function advanceShot(b,dt){
 let dir=b.v.clone().normalize(),start=b.position.clone().addScaledVector(b.v,-dt)
 let len=39*dt
 b.travel+=len
 ray.set(start,dir)
 let surface=ray.intersectObjects([...solid,...dynamic,woods?woodFloor:city?cityFloor:floor],false)[0]
 let stop=Math.min(len,surface?.distance??Infinity)
 if(echoLayer()?.cast?.intercept(b,start,dir,stop)){s.remove(b);return}
 let toEye=c.position.clone().sub(start)
 let near=start.clone().addScaledVector(dir,clamp(toEye.dot(dir),0,stop))
 let gap=near.distanceTo(c.position)
 if(gap<.51&&(!surface||surface.distance>toEye.dot(dir))){
 s.remove(b);damage(b.power||7);return
 }
 if(!b.passed&&gap<2.35&&toEye.dot(dir)>=0&&toEye.dot(dir)<=stop){
 b.passed=true
 pressureSide=(near.x-c.position.x)*Math.cos(yaw)-(near.z-c.position.z)*Math.sin(yaw)<0?-1:1
 pressure=Math.max(pressure,1-gap/2.5)
 whiplash(pressureSide,gap)
 expose(.069+.222*pressure)
 roll+=pressureSide*.012*pressure
 }
 if(surface&&surface.distance<=len){
 s.remove(b)
 let o=surface.object
 if(o.fragile){
 if(o.fragile!=='glass')impact(surface)
 smash(o,surface.point,1)
 }else{
 impact(surface)
 if(o.barrier)crack(o,1)
 }
 }else if(b.travel>(expedition?64:36))s.remove(b)
}
let blastTake=0
function blastReport(pos){
 if(nearbyFight(pos))combatContact()
 const d=pos.distanceTo(c.position)
 if(d<15){
  expose(.14+.55*(1-d/15))
  if(d<8&&clock>=strainState.ring){
   clip('ring',.196*(1-d/10),0,.976+fieldNoise()*.05,.17)
   strainState.ring=clock+2.72
  }
 }
 if(!samples)return
 let {distance,pan,atten,cutoff}=perspective(pos)
 let delay=distance/343,gain=Math.sqrt(atten),rate=.936+.09*rand()
 let key=['blast','blastB','blastC'][blastTake++%3]
 let room=inside(pos.z,pos.x)
 stirNight(1.46+gain,delay)
 clip(key,1.07*gain,pan,rate,delay,cutoff)
 clip('rollout',gain*(room?.402:.324),-.72*pan,.876+rand()*.132,delay+(room?.064:.121),room?1930:1430)
 // Each path travels from source to reflector to listener. Cast from the
 // explosion so a barricade beside the player cannot masquerade as one
 // beside the fireball. Varying the filters keeps the return diffuse.
 for(let side of [-1,1]){
 let dir=new V(side*Math.cos(yaw),.085,-side*Math.sin(yaw)).normalize()
 echoProbe.set(pos,dir);echoProbe.far=32
 let bounce=echoProbe.intersectObjects(solid,false).find(h=>h.distance>.24&&h.object.fragile!=='glass')
 if(bounce){
 let path=bounce.distance+bounce.point.distanceTo(c.position)
 let level=gain*.224/(1+.073*bounce.distance)
 let from=bounce.point.clone().sub(c.position).normalize()
 let returnPan=from.x*Math.cos(yaw)-from.z*Math.sin(yaw)
 clip(key,level,clamp(returnPan*.81+.19*side,-1,1),rate*(side>0?.927:.958),path/343+.012,Math.min(cutoff,3220))
 }
 let drift=clamp(.84*pan+side*.497,-1,1)
 clip(side===1?'shingle':'stoneBreak',gain*(side>0?.416:.227),drift,.741+.374*rand(),delay+.239+rand()*.295,cutoff)
 }
}
function detonate(pos){
 if(run&&samples&&woods){
 let witness=bots.find(a=>a.hp>0&&a.position.distanceTo(pos)>5&&a.position.distanceTo(pos)<12.3)
 if(witness)callout(witness,'blast')
 }
 for(let drum of [...dynamic]){
 if(!drum.boom||drum.position.distanceTo(pos)>3.9)continue
 s.remove(drum);dynamic.splice(dynamic.indexOf(drum),1)
 pendingBlasts.push({at:clock+.21,pos:drum.position.clone()})
 }
 flare.position.copy(pos);flare.intensity=65
 blastReport(pos)
 for(let crate of [...dynamic])if(!crate.boom&&crate.position.distanceTo(pos)<3.8){
 dynamic.splice(dynamic.indexOf(crate),1);s.remove(crate);burst(crate.position,10)
 }
 shakeAt(pos)
 if(!expedition)for(let chunk of sections)if(chunk.position.distanceTo(pos)<3.35)crack(chunk,5)
 if(city)for(let o of (expedition?solid.filter(u=>u.episodeFragile):woods?watchGlass:fragile))if(o.position.distanceTo(pos)<4.3)smash(o,o.position,6)
 for(let part of breakableTrim){
 let dist=part.position.distanceTo(pos)
 if(dist<3.65)setTrimDamage(part,Math.max(part.damage,dist<2.55?2:1))
 }
 for(let e of [...bots]){
 let dist=e.position.distanceTo(pos)
 if(dist>=14)continue
 let behindCover=shieldedFromBlast(pos,e)
 if(dist<5&&!behindCover)wound(e,durability(e).blast,pos,null,'blast')
 else blastReflex(e,pos,dist,behindCover)
 }
 if(c.position.distanceTo(pos)<3.6&&!shieldedFromBlast(pos,null))damage(25)
}
if(!fieldOnly)enterWoods()
function damage(n){
 if(echoLayer())n=echoLayer().hit(n)
 if(rangeSystems&&!n)return
 if(n>0){expose(.227+.017*n);clip('impactBody',.54,0,.93+fieldNoise()*.11)}
 hp=Math.max(0,hp-n);hurt=.6;if(!hp)finish('lost')}
// Transfer the grip into free flight without changing its transform. The last
// fingers to let go are on the trigger hand. A blast breaks the grip early.
const upAxis=new V(0,1,0),brassPt=new V(),dropTurn=new T.Quaternion()
function releaseGun(a){
 let gun=a.rifle,f=a.motion
 a.attach(gun)
 let handle=inActor(a,a.hands[0]).sub(gun.position).applyQuaternion(dropTurn.copy(gun.quaternion).invert())
 let v=new V(a.velocity,0,a.advance).applyAxisAngle(upAxis,-a.rotation.y)
 let sign=f.style.face===0?-f.side:a.side
 v.multiplyScalar(.42);v.x+=sign*(1.17+rand()*.57);v.y=-.47;v.z+=.65
 if(f.intro?.kneel){
 sign=-1
 v.set(-.79,-.412,.511)
 }else if(f.leap)v.copy(f.leap.momentum).addScaledVector(f.out,sign).setY(f.leap.vy*.71)
 else if(f.airway)v.copy(f.dir).multiplyScalar(2.46).addScaledVector(f.out,1.13*sign).setY(-.38)
 else if(f.blast)v.addScaledVector(a.impulse,2.2).setY(1.71)
 else v.addScaledVector(a.impulse,a.force*.76)
 if(a.magTime>clock){
 a.boxMag.position.set(0,-.062,.091);a.boxMag.rotation.set(0,Math.PI,0)
 }
 gun.rotation.reorder('YXZ')
 const delay=f.intro?f.intro.hold:f.blast?.012:f.leap?.078:a.zone==='head'?.053:f.airway?.162:a.zone==='arm'?.046:.121
 a.drop={v,sign,handle,spin:sign*(2.41+rand()*2.34),hits:0,delay,solids:f,
 tilt:.19+rand()*.29,angle:gun.rotation.clone(),age:0}
}
function groundCover(p){return expedition?expedition.onSoil(p):woods&&p.z>146.1&&!atBooth(p)}
function rifleTouch(a,side){
 let p=a.rifle.getWorldPosition(brassPt),soft=groundCover(p)
 located('stock',p,soft?.39:.59,.971+side*.071)
 if(soft)located('leaf2',p,.247,.79+side*.07,.027)
}
const looseScale=new V(1,1,1)
function droppedGun(a,dt){
 let d=a.drop
 if(!d)return
 let g=a.rifle,v=d.v,age=clock-a.down
 if(age<=d.delay){
 let reach=ease(age,0,d.delay)
 if(d.solids.intro?.kneel){
 let raise=ease(age,.048,.512),fall=ease(age,.605,.931)
 g.rotation.set(T.MathUtils.lerp(d.angle.x,-1.343,raise)+.465*fall,
   T.MathUtils.lerp(d.angle.y,-.47,raise)-.59*fall,d.angle.z-.179*reach+.861*fall,'YXZ')
 }else g.rotation.set(d.angle.x+.163*reach,d.angle.y+d.sign*.117*reach,d.angle.z+d.sign*.156*reach,'YXZ')
 a.hands[0].getWorldPosition(brassPt);a.worldToLocal(brassPt)
 g.position.copy(brassPt).sub(fallTemp.copy(d.handle).applyQuaternion(g.quaternion))
 return
 }
 let span=Math.min(Math.max(0,age-d.delay-d.age),dt+.000001)
 d.age+=span
 g.scale.lerp(looseScale,1-Math.exp(-17*span))
 // Small bounded steps keep the two collision points from tunnelling on
 // slow devices and give the long barrel some inertia on first contact.
 let steps=Math.max(1,Math.ceil(span*120)),h=span/steps
 for(let step=0;step<steps;step++){
 g.position.addScaledVector(v,h)
 g.position.y-=4.905*h*h;v.y-=9.81*h
 g.rotation.y+=h*d.spin
 g.rotation.x+=(d.tilt*Math.sin(d.age*8.4)*Math.exp(-3.1*d.age)-g.rotation.x)*(1-Math.exp(-6*h))
 g.rotation.z+=(d.sign*Math.PI/2-g.rotation.z)*(1-Math.exp(-5.8*h))
 let f=d.solids
 for(let z of [-.391,0,.613]){
 let arm=fallTemp.set(0,0,z).applyQuaternion(g.quaternion)
 let end=brassPt.copy(g.position).add(arm),x=end.x,w=end.z
 slideAround(f,end,.051,end.y)
 if(Math.abs(x-end.x)+Math.abs(w-end.z)>.00001){
 g.position.copy(end).sub(arm)
 d.spin*=.81;v.x*=.81;v.z*=.81
 }
 }
 let rise=Math.sin(g.rotation.x)
 let low=Math.max(.046+Math.max(.613*rise,-.396*rise),.036+.234*Math.abs(Math.cos(g.rotation.z)))
 if(g.position.y>low)continue
 g.position.y=low
 if(!d.hits)rifleTouch(a,d.sign)
 d.hits++;v.y=Math.abs(v.y)*.192;v.x*=.35;v.z*=.32;d.spin*=-.31;d.tilt*=.21
 if(d.hits>=3||v.y<.24){
 g.rotation.set(0,g.rotation.y,d.sign*Math.PI/2,'YXZ')
 g.scale.copy(looseScale);restWeapon(g);a.drop=null;armDrop(a)
 return
 }
 }
}
// The fall begins with the live pose, including mid-stride and crouching.
// Durations describe loss of support, not a rigid rotation. Each entry has
// its own balance, knee sequence, reach (out, along the spine), and recovery.
const fallPatterns=[
 {name:'slacken',face:-1,hip:.489,splay:[.13,.078],slip:.24,twist:.08,curve:-.04,fold:.48,knees:[.25,.44],arms:[.068,-.561,.276,-.357]},
 {name:'sink',face:-1,hip:.58,splay:[.237,.021],slip:.29,twist:-.21,curve:.18,fold:1.1,knees:[1.864,.346],arms:[.243,-.409,-.176,-.245]},
 {name:'stagger',face:-1,hip:.612,splay:[.362,-.032],slip:.53,twist:.197,curve:-.144,fold:.71,knees:[.668,.185],arms:[.511,.013,.191,.389]},
 {name:'fold',face:1,hip:.543,splay:[-.029,.139],slip:.29,twist:.114,curve:.13,fold:1.27,knees:[.29,1.37],arms:[.13,.209,.025,-.474]},
 {name:'brace',face:1,hip:.647,splay:[.237,.277],slip:.435,twist:-.114,curve:.23,fold:.865,knees:[.752,.29],arms:[.07,.526,.369,.131]},
 {name:'dropKnee',face:0,hip:.57,splay:[.303,.128],slip:.345,twist:.065,curve:.28,fold:1.61,knees:[1.784,.51],arms:[.185,.355,.279,-.18]},
 {name:'shoulder',face:0,hip:.554,splay:[.048,-.077],slip:.41,twist:-.062,curve:.172,fold:.86,knees:[.244,.537],arms:[.196,-.143,.119,-.316]},
 {name:'trip',face:1,hip:.574,splay:[.025,.256],slip:.59,twist:.198,curve:-.181,fold:.57,knees:[.215,1.978],arms:[.051,.365,.542,-.087]},
 {name:'curl',face:0,hip:.51,splay:[.216,.211],slip:.161,twist:.194,curve:.41,fold:1.76,knees:[2.042,1.419],arms:[.148,.341,.166,.06]},
 {name:'reel',face:-1,hip:.59,splay:[.044,.237],slip:.448,twist:.303,curve:.34,fold:.94,knees:[.315,1.967],arms:[.045,-.491,.325,.316]},
 {name:'blast',face:-1,hip:.628,splay:[.39,.221],slip:.699,twist:-.054,curve:-.08,fold:.219,knees:[.48,.21],arms:[.54,-.182,.282,.47]},
 {name:'ledge',face:1,hip:.26,splay:[.12,.27],slip:.37,twist:.23,curve:.161,fold:.49,knees:[.44,.65],arms:[.093,.357,.366,-.139]}
]
let lastCollapse=-1
function reactionFor(a){
 const relativeHeight=a.position.y-(expedition?.dawn?expedition.floor(a.position):0)
 if(relativeHeight>.81||a.jump&&!a.jump.grounded)return 11
 if(a.zone==='blast')return 10
 let fast=Math.hypot(a.velocity,a.advance)>1.61,low=a.duck>.374
 let side=Math.abs(a.impulse.x)>.71
 let options=low?[8,5,3]:a.zone==='head'?fast?[7,0]:[0,1]:
 a.zone==='leg'?fast?[7,5]:[5,8]:a.zone==='abdomen'?[3,4,5]:
 a.zone==='arm'||a.zone==='shoulder'?[6,9]:side?[6,5,9]:fast?[7,3,2]:
 a.impulse.z>.42?[3,4]:[2,9,1,4]
 let fresh=options.filter(i=>i!==lastCollapse)
 return lastCollapse=fresh[Math.floor(rand()*fresh.length)]
}
const groundUp=new V(0,1,0),fallAxis=new V(),footAxis=new V(),kneePole=new V()
const turnBase=new T.Quaternion(),localInv=new T.Quaternion()
const bodyTurn=new T.Quaternion(),armPlane=new V(),bodyInv=new T.Quaternion()
const fallTemp=new V(),fallTemp2=new V(),towardDeck=new V(),legTurn=new T.Matrix4()
const elbowUp=new V(),elbowSide=new V(),localSky=new V()
const fallX=new V(),fallY=new V(),fallZ=new V(),handWorld=new V()
function inActor(a,bone){
 return a.worldToLocal(bone.getWorldPosition(new V()))
}
// Build the clearance list once, in actor space. Minimise displacement
// across a wall while leaving the fallen body free to slide along it.
function nearbyBlocks(a){
 const x=a.position.x,z=a.position.z,list=[],base=expedition?.dawn?a.position.y:0
 for(let o of [...solid,...dynamic]){
 if(o.passUnder||o.position.y-o.scale.y*.5-base>1.26||!inWay(o,x,z,2.8))continue
 let w=(o.foot?.w??o.scale.x)*.5,d=(o.foot?.d??o.scale.z)*.5
 let dx=o.position.x-x,dz=o.position.z-z
 if(Math.abs(dx)<=w&&Math.abs(dz)<=d)continue
 list.push({x:dx,z:dz,w,d,top:o.position.y+.5*o.scale.y-base,object:o})
 }
 return list
}
function slideAround(f,p,pad=.16,h=0){
 let cs=f.cs,sn=f.sn
 let x=p.x*cs+p.z*sn,z=p.z*cs-p.x*sn
 for(let b of f.blocks){
 if(h>b.top)continue
 let dx=x-b.x,dz=z-b.z,wx=b.w+pad-Math.abs(dx),wz=b.d+pad-Math.abs(dz)
 if(wx<=0||wz<=0)continue
 if(wx<wz)x+=Math.sign(dx||-b.x)*wx
 else z+=Math.sign(dz||-b.z)*wz
 }
 p.x=x*cs-z*sn;p.z=z*cs+x*sn
 return p
}
// Per-bone support points reduce the cost of resolving the clothed surface.
// Use the full vertex set only at rest. All distances are in metres.
const floorSkin=(()=>{
 const {position:p,skinIndex:b,skinWeight:w}=bodyGeo.attributes
 let probes=new Set(),axis=new V(),kinds=new Uint8Array(p.count)
 let hi=[],best=[]
 for(let i=0;i<p.count;i++){
 let d=0
 for(let k=1;k<4;k++)if(w.array[i*4+k]>w.array[i*4+d])d=k
 let bone=b.array[i*4+d]
 kinds[i]=bone===2?1:bone>=5&&bone<=10?2+Math.floor((bone-5)/3)*2+(p.getY(i)<.249?1:0):bone===3||bone===4||bone>10?6+(bone-3)%2:0
 }
 for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let z=-1;z<2;z++){
 if(!u&&!v&&!z)continue
 hi.fill(-Infinity);best.fill(-1)
 for(let i=0;i<p.count;i++){
 let d=axis.fromBufferAttribute(p,i),s=d.x*u+d.y*v+d.z*z
 let j=(b.getX(i)*5+Math.floor(w.getX(i)*4))*8+kinds[i]
 if(hi[j]===undefined||s>hi[j]){hi[j]=s;best[j]=i}
 }
 for(let i of best)if(i>=0)probes.add(i)
 }
 const subset=Array.from(probes),m=new T.Matrix4(),rows=new Float64Array(4*17),lows=new Float64Array(8)
 const rowsXZ=new Float64Array(8*17),lowIndex=new Int32Array(8),floorProbe={x:0,y:0,z:0}
 function find(a,all=false){
 if(a.human)return expedition.human.landing.probe(a,all)
 lows.fill(Infinity);lowIndex.fill(-1)
 const terrain=!!(expedition?.dawn&&a.characterRig)
 a.root.updateWorldMatrix(true,true)
 const sk=a.skin.skeleton
 for(let i=0;i<sk.bones.length;i++){
 let mat=m.multiplyMatrices(sk.bones[i].matrixWorld,sk.boneInverses[i]).elements
 for(let k=0;k<4;k++){
  rows[4*i+k]=mat[1+4*k]
  if(terrain){rowsXZ[8*i+k]=mat[4*k];rowsXZ[8*i+4+k]=mat[2+4*k]}
 }
 }
 for(let k=0,n=all?p.count:subset.length;k<n;k++){
 let i=all?k:subset[k],x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=0
 for(let j=4*i;j<4*i+4;j++){
 let weight=w.array[j]
 if(!weight)continue
 let r=b.array[j]*4
 h+=weight*(rows[r]*x+rows[r+1]*y+rows[r+2]*z+rows[r+3])
 }
 let kind=kinds[i]
 if(expedition)h-=expedition.dawn?a.position.y:Math.min(0,a.position.y)
 if(h<lows[kind]){lows[kind]=h;lowIndex[kind]=i}
 }
 // Eight real weighted surface contact points, not a flat world plane.
 // Sample the actual map's terrain/storey beneath each body region. This
 // avoids running a terrain query per vertex in a crowded scene.
 if(terrain)for(let k=0;k<lows.length;k++){
  const i=lowIndex[k];if(i<0)continue
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let wx=0,wz=0
  for(let j=4*i;j<4*i+4;j++){
   const weight=w.array[j];if(!weight)continue
   const r=b.array[j]*8
   wx+=weight*(rowsXZ[r]*x+rowsXZ[r+1]*y+rowsXZ[r+2]*z+rowsXZ[r+3])
   wz+=weight*(rowsXZ[r+4]*x+rowsXZ[r+5]*y+rowsXZ[r+6]*z+rowsXZ[r+7])
  }
  floorProbe.x=wx;floorProbe.y=a.position.y;floorProbe.z=wz
  const local=expedition.floor(floorProbe)
  lows[k]-=clamp(local-a.position.y,-.65,.65)
 }
 return lows
 }
 return find
})()
// Transport the elbow and knee planes along the arc from the current pose.
// A fixed intermediate frame avoids a 180-degree flip when a grip or a
// tucked boot moves past the hip/shoulder during the turn.
function prepareSwing(part,reference){
 part.pole.applyQuaternion(turnBase.setFromUnitVectors(part.axis,reference))
 part.axis=reference
 let axis=part.endAxis
 let goal=fallTemp.copy(part.pole).applyQuaternion(turnBase.setFromUnitVectors(reference,axis))
 part.roll=Math.atan2(axis.dot(kneePole.crossVectors(goal,part.finish)),goal.dot(part.finish))
 part.tracked=true
}
function sweepBend(part,axis,plane,t){
 plane.copy(part.pole).applyQuaternion(turnBase.setFromUnitVectors(part.axis,axis))
 plane.applyAxisAngle(axis,part.roll*t)
}
function fallLeg(a,f,i,u,contact,landing){
 const {hip,knee,boot,j}=a.legs[i],leg=f.legs[i],pattern=f.style,turn=f.yawQ
 const roll=f.side===j?0:1,group=pattern.face
 const flex=pattern.knees[roll],mov=group===0?1:0
 let delay=roll*.098
 let move=ease(u,.191+delay,.995+delay)
 let loose=f.airway||f.blast
 let float=loose?Math.sin(Math.PI*clamp(u,0,1)):0
 let lag=ease(u,.39+delay,1.053+delay),bend=ease(u,.13,.84)
 let hipPos=fallTemp.copy(hip.position).applyQuaternion(a.root.quaternion).add(a.root.position)
 // The trailing boot stays planted until its knee has taken the weight.
 // During an airborne fall both heels lag the pelvis and scissor apart.
 let spread=pattern.splay[roll]*j
 let extent=.759*Math.cos(flex*.5)
 let r=mov?(pattern.name==='curl'?.25:pattern.name==='shoulder'?.081:.146)+spread*.879+roll*.083:spread
 let slide=footAxis.copy(a.root.position).addScaledVector(f.dir,-Math.sqrt(Math.max(.013,extent*extent-r*r)))
 slide.addScaledVector(f.out,r)
 slide.x+=leg.offset.x;slide.z+=leg.offset.z
 slide.y=leg.height+leg.adjust
 if(!loose)slide.lerpVectors(leg.point,slide,move)
 else{
 let prop=f.airway?ease(u,.136,.45):ease(u,.04,.56)
 if(f.leap){
 let follow=fallTemp2.copy(a.root.position).sub(f.start).multiplyScalar(1-prop)
 slide.lerpVectors(leg.point,slide,prop).add(follow)
 }else slide.lerpVectors(leg.point,slide,prop)
 slide.y+=float*(i?.21:.063)+Math.max(0,a.root.position.y-f.rest)*prop*(.74+.29*bend)
 }
 let lift=(.032+.087*roll)*Math.sin(Math.PI*move)*(1-.76*a.duck)
 if(!loose)slide.y+=lift*(.61+.39*pattern.fold)
 if(f.airway&&a.lip&&u<.761&&(!f.leap||f.leap.time<.17)){
 let edge=a.position.z+slide.z*f.cs-slide.x*f.sn-a.lip
 let fold=ease(u,.246,.425)*(1-ease(u,.514,.694))
 slide.addScaledVector(f.dir,.133*fold)
 let clear=ease(edge+.133*fold,.026,.174)
 slide.y+=Math.max(0,f.height+.135-slide.y)*(1-clear)
 }
 let stop=ease(contact,0,.087)*(1-ease(contact,.093,.231))
 slide.y+=stop*(.019+.061*roll)*(f.airway||f.blast?1.8:1)
 if(landing>.31)slideAround(f,slide,.103,slide.y)
 let shaft=slide.sub(hipPos)
 let len=clamp(shaft.length(),.112,.77193)
 shaft.normalize()
 // Knee pole turns with the pelvis, then opens out beside the loaded leg.
 let pole=kneePole.set(.09*j,0,1).applyQuaternion(turnBase.identity().slerp(turn,bend))
 if(!group)pole.addScaledVector(f.out,.49*bend)
 else if(group<0)pole.lerp(towardDeck.set(.39*j,1,.09).applyQuaternion(turn),bend)
 else{
 let open=ease(u,.01,.847)
 pole.lerp(towardDeck.set(.95*j,.042,.21).applyQuaternion(turn),open)
 pole.y+=1.93*open*(1-open)
 }
 pole.addScaledVector(shaft,-pole.dot(shaft)).normalize()
 if(leg.tracked)sweepBend(leg,shaft,pole,ease(u,.083,1.069))
 else{leg.finish.copy(pole);leg.endAxis.copy(shaft)}
 const upper=.365,lower=.40712283
 let along=(len*len+upper*upper-lower*lower)/(2*len)
 let rad=Math.sqrt(Math.max(0,upper*upper-along*along))
 fallY.copy(shaft).multiplyScalar(-along).addScaledVector(pole,-rad).normalize()
 fallX.crossVectors(pole,shaft).normalize();fallZ.crossVectors(fallX,fallY)
 let thigh=turnBase.setFromRotationMatrix(legTurn.makeBasis(fallX,fallY,fallZ))
 let drive=ease(u,0,.294)
 hip.quaternion.copy(leg.hip).slerp(localInv.copy(a.root.quaternion).invert().multiply(thigh),drive)
 knee.quaternion.copy(leg.knee).slerp(localInv.setFromAxisAngle(fallAxis.set(1,0,0),
 .024565+Math.acos(clamp((len*len-upper*upper-lower*lower)/(2*upper*lower),-1,1))),drive)
 // Point the toes on descent, then relax the boot outwards on impact.
 let sole=localInv.copy(leg.world).slerp(leg.end,lag)
 if(float>0)sole.multiply(turnBase.setFromAxisAngle(fallAxis.set(1,0,0),float*(.68+.25*j)))
 boot.quaternion.copy(a.root.quaternion).multiply(hip.quaternion).multiply(knee.quaternion).invert().multiply(sole)
}
// Cache a rotation-minimizing frame along the sweep. The last twist is
// distributed back over the curve before playback so the palm contacts the
// planned spot. Sampling this curve is independent of rendered frame count.
const sweepSteps=12,sweepEnd=1.136
function transportFrame(path,axis,dir,frame,n,u){
 if(n>0){
 frame.copy(path[n-1])
 }else{
 let tick=sweepSteps*clamp(u/sweepEnd,0,1),k=Math.min(sweepSteps-1,Math.floor(tick))
 frame.copy(path[k]).slerp(path[k+1],tick-k)
 }
 frame.premultiply(localInv.setFromUnitVectors(fallTemp.copy(axis).applyQuaternion(frame),dir))
 if(n>0)path.push(frame.clone())
}
function finishSweep(path,target){
 let delta=path[sweepSteps].clone().invert().multiply(target)
 for(let j=1;j<=sweepSteps;j++){
 path[j].multiply(localInv.identity().slerp(delta,ease(j/sweepSteps,.031,1)))
 }
}
// A long arm sweep accelerates, coasts and brakes. Cubic easing alone
// bunches too much of the travel into the middle of a running fall.
function sweepTime(x){
 const ramp=.174,span=1-ramp
 x=clamp(x,0,1)
 return x<ramp?x*x/(2*ramp*span):x>span?1-(1-x)**2/(2*ramp*span):(x-ramp*.5)/span
}
function fallArm(a,f,i,u,contact,landing){
 const arm=a.arms[i],hand=a.hands[i],joint=a.elbows[i],start=f.arms[i]
 const j=2*i-1,p=f.style,same=f.side===j
 const face=p.face,phase=same?0:.092
 const delay=phase+(a.zone==='head'?0:.04)
 let reach=ease(u,.071+delay,.93+delay)
 let slack=ease(u,.02+delay,.51+delay)
 let arc=Math.sin(Math.PI*reach),elbow=ease(u,.15,.87)
 let idx=same?0:2,x=p.arms[idx],y=p.arms[idx+1],z=.09
 let catchHand=p.name==='brace'||p.name==='fold'||p.name==='trip'
 if(face===0){
 // The lower forearm sweeps forward along the ground. The free hand
 // crosses the vest while the upper shoulder turns into the landing.
 x=same?-.135:-.354;y=same?y:y-.052;z=same?.392:.413
 if(p.name==='shoulder'){x=same?-.139:-.084;z=same?.521:.33;y+=.149}
 if(p.name==='curl'){x=same?-.104:-.313;z=same?.278:.291;y+=.091}
 }else z=face<0?-.05:.167
 let swing=(catchHand?.19:.095)+(f.blast?.19:0)
 let palm=handWorld.set((x+swing*arc)*j,y-.186*arc,z+arc*(catchHand?.283:.067))
 palm.add(arm.position)
 palm.lerpVectors(start.pos,palm,reach)
 // Prevent a hand going through the ground when the chest rolls over it.
 palm.applyQuaternion(bodyTurn).add(f.chestPoint)
 let targetHeight=.078+(same?.014:0)+
     ((face<0&&!same&&p.name==='sink')?.348:face===0&&!same?.089:0)
 if(catchHand)targetHeight+=.023*(1-landing)
 palm.y+=Math.max(0,targetHeight-palm.y)*slack
 let supporting=face!==0||same
 if(supporting)palm.y=T.MathUtils.lerp(palm.y,targetHeight+start.adjust,landing)
 else palm.y+=start.adjust*landing

 if(contact>0)palm.y+=.061*Math.sin(Math.PI*clamp(contact/.173,0,1))
 if(landing>.43)slideAround(f,palm,.071,palm.y)
 palm.sub(f.chestPoint).applyQuaternion(bodyInv)
 spanAxis.subVectors(palm,arm.position)
 let uLen=joint.upperLength,lLen=joint.lowerLength
 let dist=clamp(spanAxis.length(),Math.abs(uLen-lLen)+.014,uLen+lLen-.006)
 spanAxis.normalize()
 if(start.tracked){
 // Move through a smooth arc. The elbow leads the glove, then the wrist
 // goes slack. The loaded arm reaches out in a forward fall.
 let swing=sweepTime((u-.033-phase*.32)/(.998+phase*.15))
 spanAxis.copy(start.dir).applyQuaternion(turnBase.identity().slerp(start.sweep,swing))
 spanAxis.x+=arc*j*(catchHand?.154:.138)
 spanAxis.y-=arc*(f.blast?-.084:.177)
 spanAxis.z+=arc*(catchHand?.281:.087)
 spanAxis.normalize()
 dist=clamp(T.MathUtils.lerp(start.length,start.dist,swing)+arc*(catchHand?.041:-.012),Math.abs(uLen-lLen)+.017,uLen+lLen-.006)
 }else start.dist=dist
 let along=clamp((dist*dist+uLen*uLen-lLen*lLen)/(2*dist),-.97*uLen,.997*uLen)
 let pole=armPlane.set(j*(.81+.39*arc),-1,-.49)
 let goal=poleAxis.set(j*.952,-.45,face<0?-.13:.135)
 if(!face)goal.set(same?-.43*j:.63*j,-.63,.35)
 pole.lerp(goal,elbow)
 pole.addScaledVector(spanAxis,-spanAxis.dot(pole)).normalize()
 let off=Math.sqrt(uLen*uLen-along*along)
 // Project the elbow around the shoulder-wrist axis. During impact a
 // planted elbow must support its own forearm, without lifting both feet.
 if(start.tracked){
 // Carry the elbow plane through the turn. Re-picking a hemisphere from
 // vertical on every tick would flip it as the wrist crosses the chest.
 sweepBend(start,spanAxis,pole,ease(u,.068,1.036))
 }else if(elbow>.12&&off>.001){
 let sky=localSky.copy(upAxis).applyQuaternion(bodyInv)
 let sy=f.chestPoint.y+arm.position.dot(sky)
 let sin=sky.dot(spanAxis)
 let up=elbowUp.copy(sky).addScaledVector(spanAxis,-sin)
 let rise=up.length()
 if(rise>.001){
 up.divideScalar(rise)
 let mid=sy+along*sin,dot=clamp(pole.dot(up),-1,1)
 let required=clamp((.123+start.pad*landing-mid)/(rise*off),-.986,.986)
 let limit=Math.max(dot,required)
 if(supporting)limit=T.MathUtils.lerp(limit,required,.79*landing)
 let side=elbowSide.crossVectors(spanAxis,up)
 let sign=side.dot(pole)>0?1:-1
 pole.copy(up).multiplyScalar(limit).addScaledVector(side,sign*Math.sqrt(Math.max(0,1-limit*limit)))
 }
 }
 if(!start.tracked){start.finish.copy(pole);start.endAxis.copy(spanAxis)}
 pole.multiplyScalar(off).addScaledVector(spanAxis,along)
 foreAxis.copy(spanAxis).multiplyScalar(dist).sub(pole).normalize()
 pole.normalize()
 let upper=turnBase,lower=foreTurn
 if(start.tracked){
 transportFrame(start.path,joint.upperAxis,pole,upper,f.sample,u)
 transportFrame(start.lower,joint.lowerAxis,foreAxis,lower,f.sample,u)
 if(f.sample)return
 }else{
 upper.setFromUnitVectors(joint.upperAxis,pole)
 lower.setFromUnitVectors(joint.lowerAxis,foreAxis)
 start.shoulderEnd.copy(upper)
 start.foreEnd.copy(lower)
 }
 let align=ease(u,.013,.214)
 arm.quaternion.copy(start.arm).slerp(upper,align)
 joint.quaternion.copy(start.elbow).slerp(upper.invert().multiply(lower),align)
 hand.position.copy(arm.position).addScaledVector(spanAxis,dist).lerp(start.pos,1-slack)
 if(!start.tracked)start.palm.copy(lower).multiply(localInv.setFromAxisAngle(fallAxis.set(0,0,1),j*.273))
 hand.quaternion.copy(start.q).slerp(start.palm,reach)
 a.fingers[i].rotation.x=start.finger*(1-reach)+.112*reach
}
// Share the boot vertices between all contact solves. Sleeves and most
// uniform vertices cannot touch the ground through a shoe.
const solePoints=[[],[]]
{
 const p=bodyGeo.attributes.position
 for(let i=0;i<p.count;i++){
 if(p.getY(i)>.172)continue
 for(let j of [-1,1])if(p.getX(i)*j>=0)
 solePoints[(j+1)/2].push(new V(p.getX(i)-j*.105,p.getY(i)-.128,p.getZ(i)-.01))
 }
}
// Death is registered once. The torso stays responsive to a burst while
// the actor is losing his footing, then releases into the ground solver.
const reactions={
 kneel:{span:1.031,knee:.646,hold:.832,reach:[.419,-.114,.136,.548,.317,.132]},
 wheel:{span:.557,knee:0,hold:.197,reach:[.278,.124,.311,.44,-.402,.279]},
 recoil:{span:.536,knee:0,hold:.262,reach:[.231,-.231,.302,.427,.149,.275]},
 buckle:{span:.574,knee:.454,hold:.215,reach:[-.073,-.284,.295,.311,-.438,.302]},
 lunge:{span:.497,knee:0,hold:.188,reach:[.255,-.213,.291,.413,-.117,.479]}
}
function bulletResponse(a,choice){
 if(!a.directHit||choice>=10||a.zone==='head'||a.duck>.349||a.groundShock)return null
 let running=Math.hypot(a.velocity,a.advance)>1.72
 let flank=Math.abs(a.impulse.x)>.753
 let shoulder=a.zone==='arm'||a.zone==='shoulder'
 let low=a.zone==='abdomen'||a.zone==='leg'
 let options=low?(running?['lunge','buckle','kneel']:['buckle','kneel','recoil']):
 shoulder&&!a.chain?['wheel','recoil']:flank?['wheel','buckle','lunge']:
 running?['kneel','lunge','recoil']:['kneel','recoil','wheel']
 // A centre-mass burst can wrench the rifle hand high as both knees fail.
 // Alternate the next comparable response, retaining the direction of fire.
 let primary=options[0]
 if(lastBeat===primary)primary=options[1+Math.floor(rand()*(options.length-1))]
 lastBeat=primary
 return primary
}
function poseData(obj){
 return {p:obj.position.clone(),q:obj.quaternion.clone()}
}
function rememberStance(a,f,beat,speed){
 let settings=reactions[beat]
 const acting=expedition?.dawn&&a.station&&a.performance
 // A longer, individually timed settling beat for the cinematic game rig.
 // The defeated actor is already removed; this affects only visible motion.
 const tempo=acting?1.12+.28*(a.performance.style/3)+.07*(a.manner?.tempo||1):1
 let start=f.intro={...settings,span:settings.span*tempo,knee:settings.knee*tempo,hold:settings.hold*tempo,beat,root:poseData(a.root),scale:a.root.scale.y,
 chest:poseData(a.chest),head:poseData(a.head),speed:speed.clone().clampLength(0,3.33),legs:[],arms:[],
 kneel:beat==='kneel',wheel:beat==='wheel',back:beat==='recoil',low:beat==='buckle',trip:beat==='lunge'}
 for(let i=0;i<2;i++){
 let leg=a.legs[i],hand=a.hands[i],arm=a.arms[i],elbow=a.elbows[i]
 let dir=hand.position.clone().sub(arm.position).normalize()
 let plane=elbow.position.clone().applyQuaternion(arm.quaternion)
 plane.addScaledVector(dir,-plane.dot(dir)).normalize()
 start.arms.push({hand:poseData(hand),arm:arm.quaternion.clone(),wrist:arm.quaternion.clone().multiply(elbow.quaternion),
 finger:a.fingers[i].rotation.x,dir,plane})
 start.legs.push({hip:leg.hip.quaternion.clone(),knee:leg.knee.quaternion.clone(),boot:leg.boot.quaternion.clone()})
 }
 for(let i=0;i<2;i++){
 let b=start.arms[i],j=i*2-1,load=j===f.side?1:0
 let out=start.reach
 let arcPoint=new V(j*(out[3*i]+(start.kneel?.041:0)),
    out[3*i+1]-.057*load+(start.kneel&&!i?.101:0),out[3*i+2])
 if(start.wheel){arcPoint.y+=.128*load;arcPoint.z-=.224*(1-load)}
 let loose=new V(j*(start.low?-.051:.24),i?-.48:-.369,.165+.102*i)
 b.range=arcPoint.length()
 b.loose=loose.length()
 b.span=a.arms[i].position.distanceTo(b.hand.p)
 b.open=new T.Quaternion().setFromUnitVectors(b.dir,arcPoint.normalize())
 b.slack=new T.Quaternion().setFromUnitVectors(arcPoint,loose.normalize())
 b.upper=[b.arm];b.fore=[b.wrist];b.axis=[new T.Quaternion()]
 b.grip=b.wrist.clone().invert().multiply(b.hand.q)
 for(let n=1;n<=sweepSteps;n++)staggerArm(a,f,i,start.span*n/sweepSteps,n/sweepSteps,n)
 }
 a.fallName=beat
 return start
}
// Transport the original elbow frame away from the two-handed firing
// position to the open arm. The sling side leaves the grip a beat earlier.
const reachTurn=new T.Quaternion()
function staggerArm(a,f,i,t,w,n=0){
 let r=f.intro,b=r.arms[i],j=i*2-1,arm=a.arms[i],elbow=a.elbows[i],hand=a.hands[i]
 let initial=i?.127:.132
 let spread=sweepTime((w-initial)/(r.kneel?.455+.09*i:.749+.073*i))
 let limp=sweepTime((w-(r.kneel?.646+.029*i:.658))/.451)
 let gust=Math.sin(Math.PI*spread)
 let axis=spanAxis.copy(b.dir).applyQuaternion(reachTurn.identity().slerp(b.open,spread))
 axis.applyQuaternion(reachTurn.identity().slerp(b.slack,limp))
 axis.z+=gust*.127+limp*(1-limp)*.276
 axis.x+=gust*.065*j
 axis.normalize()
 let u=elbow.upperLength,l=elbow.lowerLength
 let dist=T.MathUtils.lerp(b.span,Math.min(u+l-.015,b.range),spread)
 dist=T.MathUtils.lerp(dist,Math.min(u+l-.019,b.loose),limp)
 dist-=gust*.033
 let along=clamp((dist*dist+u*u-l*l)/(2*dist),-.93*u,.985*u)
 transportFrame(b.axis,b.dir,axis,reachTurn,n,w*sweepEnd)
 let pole=poleAxis.copy(b.plane).applyQuaternion(reachTurn)
 pole.applyAxisAngle(axis,j*(.237*spread-.264*limp))
 pole.multiplyScalar(Math.sqrt(Math.max(0,u*u-along*along))).addScaledVector(axis,along)
 foreAxis.copy(axis).multiplyScalar(dist).sub(pole).normalize()
 let first=turnBase,second=foreTurn
 transportFrame(b.upper,elbow.upperAxis,pole.normalize(),first,n,w*sweepEnd)
 transportFrame(b.fore,elbow.lowerAxis,foreAxis,second,n,w*sweepEnd)
 if(n)return
 arm.quaternion.copy(first)
 elbow.quaternion.copy(first.invert().multiply(second))
 hand.position.copy(arm.position).addScaledVector(axis,dist)
 hand.quaternion.copy(b.hand.q)
 if(!i&&r.kneel)hand.quaternion.slerp(reachTurn.setFromEuler(fallEuler.set(-1.326,-.43,-.241)),spread*(1-.38*limp))
 else hand.quaternion.copy(second).multiply(b.grip)
 hand.rotateZ(j*(.31*limp-.12*gust))
 a.fingers[i].rotation.x=b.finger+((i?.23:.032)*spread+.172*limp)
}
// In a kneeling collapse the knees reach the floor separately. The
// shins fold back, the heels turn over and only then does the head bow.
function staggerLeg(a,f,i,t,w){
 let r=f.intro,b=r.legs[i],leg=a.legs[i],{hip,knee,boot,j}=leg
 let off=f.side===j?0:1
 let path=ease(w,.021,.346),step=Math.sin(Math.PI*ease(w,.033+off*.157,.566+off*.163))
 let pitch=-.251,flex=.489,sole=0,splay=.126
 if(r.kneel||r.low){
 let plant=ease(t,r.knee*.343+off*.064,r.knee+off*.048)
 let give=Math.sin(Math.PI*plant)
 let one=r.low&&off
 pitch+=(-.39*step-.517*give)*(1-.41*plant)+plant*(one?-.862:.223)
 flex+=.67*step+.827*give+plant*(one?1.427:1.183)
 sole=.132*step+(one?.111:2.716)*ease(plant,.126,1)
 splay+=.061*step+(off?.027:.111)*plant
 if(!one)pitch+=.115*ease(t,r.knee+.072,r.span+.009)
 }else{
 let retreat=r.back?.399:r.trip?-.294:.223
 let cross=Math.sin(Math.PI*ease(w,.224,.921))
 pitch+=retreat*(off?1:-1)*(.537+.53*cross)-.48*step
 flex+=.877*step+.327*ease(w,.69,1.084)
 sole=.482*step
 splay+=.089*step+.041*off
 if(r.trip&&!off){pitch+=.371*w;sole+=.493*w}
 if(r.wheel)splay+=.076*cross
 }
 let set=(bone,q,x,y,z)=>bone.quaternion.copy(q).slerp(localInv.setFromEuler(fallEuler.set(x,y,z)),path)
 set(hip,b.hip,pitch,.031*j,splay*j)
 set(knee,b.knee,flex,0,0)
 set(boot,b.boot,sole-pitch-flex,.163*j,-splay*j)
}
function staggerPose(a,f,t){
 const r=f.intro,j=f.side,w=clamp(t/r.span,0,1)
 const reach=ease(t,0,.107),lift=ease(w,.063,.524),arc=Math.sin(Math.PI*lift)
 let hit=reach*(1-ease(t,.109,.351))
 let recoil=Math.sin(Math.PI*ease(w,.205,.913))
 let weight=ease(w,.167,.92)
 let tilt=ease(t,r.knee*.48,r.knee||r.span)
 let bow=ease(t,r.knee+.034,r.span+.052)
 let ring=(r.kneel||r.low)&&t>r.knee?returnSpring(t-r.knee,28,11):0
 let drift=ease(w,0,.893)
 let force=(r.back?.319:r.low?.083:.146)*drift
 let p=a.root.position.copy(r.root.p).addScaledVector(a.impulse,force)
 p.addScaledVector(r.speed,(r.trip?.183:r.kneel?.116:.061)*(1-Math.exp(-5.4*t)))
 p.x+=j*(.049*arc+.043*hit+(r.wheel?.18:.012)*weight)
 p.z+=r.kneel?.29*tilt-.043*bow:r.trip?.095*weight:r.back?-.127*weight:.077*tilt
 let turn=j*(.137*hit+(r.wheel?.685:.119)*weight)
 let roll=j*(.056*recoil+(r.wheel?.149:r.low?.104:.012)*weight)
 a.root.quaternion.copy(r.root.q).slerp(turnBase.setFromEuler(fallEuler.set(.029*arc,turn,roll)),ease(w,0,.38))
 a.root.scale.y=T.MathUtils.lerp(r.scale,1,lift)
 let rib=-.284*hit+.111*arc-.193*recoil
 if(r.kneel)rib+=.076*tilt+.279*bow+.176*ring
 if(r.low)rib=.49*hit+.264*lift+.134*recoil
 if(r.wheel)rib+=.149*weight
 if(r.trip)rib+=.31*weight
 let twist=j*(.235*hit+(r.wheel?.413:.179)*recoil-.081*weight)
 let lean=-j*(.146*hit+.091*recoil+(r.low?.071:0)*weight)
 a.chest.quaternion.copy(r.chest.q).slerp(turnBase.setFromEuler(fallEuler.set(rib,twist,lean)),ease(t,0,.194))
 let snap=ease(t,.018,.118)*(1-ease(t,.132,.287))
 let head=-.361*snap-.282*recoil+.146*lift+.218*ring
 if(r.low||r.trip)head+=.247*weight
 if(r.kneel)head+=.421*ease(t,.637,.842)-.097*bow
 a.head.quaternion.copy(r.head.q).slerp(turnBase.setFromEuler(fallEuler.set(head,-j*(.248*snap+.179*recoil),j*(.114*hit+.231*weight))),ease(t,0,.113))
 a.head.position.copy(r.head.p)
 for(let i=0;i<2;i++){
 staggerArm(a,f,i,t,w)
 staggerLeg(a,f,i,t,w)
 }
 slideAround(f,p,.267,p.y)
 let low=Math.min(...floorSkin(a))
 p.y+=(.005-low)*ease(w,.002,.138)
}
function staggerSound(a,f,t){
 let r=f.intro
 if(!f.cloth&&t>.097){
 f.cloth=true
 located('fabric',a.chest.getWorldPosition(new V()),.426,.982)
 }
 if(!r.step&&t>r.span*.298){
 r.step=true
 let p=a.position.clone().setY(.061)
 located(groundCover(p)?'leaf4':'boot0',p,.364,.866)
 }
 if(r.knee&&t>=r.knee&&!r.landed){
 r.landed=true
 let p=a.legs[f.side===1?1:0].knee.getWorldPosition(new V()),soft=groundCover(p)
 located(soft?'fallSoil':'fallStone',p,.428,1.26)
 located(soft?'leaf1':'boot2',p,.354,.903,.059)
 puff(p,new V(.083,.279,-.082),soft?.306:.219,.354)
 }
}
function startFall(a,choice=reactionFor(a)){
 const beat=bulletResponse(a,choice)
 if(beat)choice=({kneel:4,wheel:6,recoil:2,buckle:3,lunge:7})[beat]
 const style=fallPatterns[choice],axis=style.face,side=a.struckSide
 a.down=clock;a.landed=false;a.fallName=style.name
 if(a.characterRig){a.characterRig.previous=a.characterRig.state;a.characterRig.state='fall';a.characterRig.changed=a.characterRig.time;a.characterRig.shield=0}
 a.flash.visible=a.halo.visible=false
 a.footShade.forEach(p=>p.visible=false)
 let leap=a.jump?.airborne&&!a.jump.grounded?a.jump:null
 a.jump=null
 const base=expedition?.dawn?expedition.floor(a.position):0
 let height=a.position.y-base,airway=!!leap||height>.81,blast=style.name==='blast'
 if(airway){
 // Rebase at the actual local terrain/storey, not world sea level. On a
 // hill the foot contact is already on the ground, not an airborne fall.
 a.position.y=base;a.root.position.y+=height
 a.shadow.visible=false
 }
 a.updateMatrixWorld(true)
 let speed=new V(a.velocity,0,a.advance).applyAxisAngle(upAxis,-a.rotation.y)
 let yaw=Math.sin(a.home*3.71+clock)*.189
 let j=Math.abs(a.impulse.x)>.46?Math.sign(a.impulse.x):side
 const axis0=new V(axis?0:j,0,axis)
 if(leap){
 speed.set(leap.vx,0,leap.vz).applyAxisAngle(upAxis,-a.rotation.y)
 yaw=Math.atan2(speed.x,speed.z)
 }else if(airway)yaw=-a.rotation.y
 else{
 let push=fallTemp.copy(a.impulse).addScaledVector(speed,.33)
 let offset=Math.atan2(push.x,push.z)-Math.atan2(axis0.x,axis0.z)
 yaw+=clamp(Math.atan2(Math.sin(offset),Math.cos(offset)),-.52,.52)*.618
 if(blast)yaw=clamp(Math.atan2(-a.impulse.x,-a.impulse.z),-.91,.91)
 }
 if(beat==='kneel'||beat==='buckle')yaw=.154*side
 if(beat==='wheel')yaw=side*.612
 let yawQ=new T.Quaternion().setFromAxisAngle(upAxis,yaw)
 let dir=axis0.clone().applyQuaternion(yawQ)
 let out=new V(axis?1:0,0,axis?0:1).applyQuaternion(yawQ)
 let tilt=new V().crossVectors(upAxis,axis0)
 let rest=axis<0?.204:axis>0?.189:.234
 let depart=airway&&!leap?style.hip:0,dropY=a.root.position.y
 let gravity=9.81,vy=leap?leap.vy:airway?-.78:0
 let touchdown=airway?depart+(vy+Math.sqrt(vy*vy+2*gravity*(dropY-.089-rest)))/gravity:
     (style.hip+rand()*.023)*(1-.097*a.duck)
 if(leap){
 leap.airTime=(vy+Math.sqrt(vy*vy+2*gravity*height))/gravity
 leap.momentum=speed.clone().multiplyScalar(.928).addScaledVector(a.impulse,.243)
 // A late hit loads the knees on landing. A high hit can tip directly
 // onto a shoulder before the boots would have reached the ground.
 leap.weight=1-ease(leap.airTime,.105,.481)
 touchdown=Math.max(.447,leap.airTime+.106+.157*leap.weight)
 }
 let f=a.motion={style,height,airway,leap,blast,rest,side:axis?side:j,depart,touchdown,vy,gravity,
 cs:Math.cos(a.rotation.y),sn:Math.sin(a.rotation.y),yawQ,dir,out,tilt,blocks:nearbyBlocks(a),
 start:a.root.position.clone(),rot:a.root.quaternion.clone(),scale:a.root.scale.y,
 chest:a.chest.quaternion.clone(),head:a.head.quaternion.clone(),chestPoint:new V(),
 lean:0,sag:0,spineLift:0,neck:a.head.position.clone(),drift:new V(),legs:[],arms:[],bump:0}
 f.drift.copy(dir).multiplyScalar(style.slip)
 f.drift.addScaledVector(speed,style.name==='trip'?.229:.125)
 if(!airway)f.drift.addScaledVector(a.impulse,blast?.19:style.face===1?.073:.106)
 if(airway)f.drift.copy(dir).multiplyScalar(.52+1.58*(touchdown-depart))
 if(leap)f.drift.copy(leap.momentum).multiplyScalar(touchdown)
 if(beat){
 let entry=rememberStance(a,f,beat,speed)
 releaseGun(a)
 staggerPose(a,f,entry.span)
 f.start.copy(a.root.position);f.rot.copy(a.root.quaternion);f.scale=a.root.scale.y
 f.chest.copy(a.chest.quaternion);f.head.copy(a.head.quaternion);f.neck.copy(a.head.position)
 f.drift.copy(f.dir).multiplyScalar(entry.kneel?.341:entry.low?.265:.451)
 if(entry.trip)f.drift.addScaledVector(speed,.068)
 }
 a.fallDuration=touchdown+(airway?.31:.231)
 for(let i=0;i<2;i++){
 let {hip,knee,boot,j}=a.legs[i],hand=a.hands[i]
 let toe=new T.Quaternion().setFromAxisAngle(tilt,axis===1?2.55:axis===0?1.5:1.417)
 let end=yawQ.clone().multiply(toe).multiply(turnBase.setFromAxisAngle(upAxis,j*(axis===1?.69:axis===0?.017:.814)))
 let soleBottom=Infinity
 for(let p of (a.human?expedition.human.landing.boots(a):solePoints)[i])soleBottom=Math.min(soleBottom,fallTemp.copy(p).applyQuaternion(end).y)
 let offset=new V(j*.105,0,0).applyQuaternion(turnBase.setFromAxisAngle(tilt,1.54)).applyQuaternion(yawQ)
 let world=a.quaternion.clone().invert().multiply(boot.getWorldQuaternion(new T.Quaternion()))
 let point=inActor(a,boot),H=inActor(a,hip)
 let shin=point.clone().sub(H).normalize(),bent=inActor(a,knee).sub(H)
 bent.addScaledVector(shin,-shin.dot(bent)).normalize()
 if(bent.lengthSq()<.01)bent.set(0,0,1)
 f.legs.push({axis:shin,pole:bent,endAxis:new V(),finish:new V(),hip:hip.quaternion.clone(),knee:knee.quaternion.clone(),point,world,end,offset,height:.009-soleBottom,adjust:0})
 let wristAxis=hand.position.clone().sub(a.arms[i].position).normalize()
 let pole=a.elbows[i].position.clone().applyQuaternion(a.arms[i].quaternion)
 pole.addScaledVector(wristAxis,-wristAxis.dot(pole)).normalize()
 f.arms.push({axis:wristAxis,pole,endAxis:new V(),pos:hand.position.clone(),q:hand.quaternion.clone(),finger:a.fingers[i].rotation.x,
 fore:a.arms[i].quaternion.clone().multiply(a.elbows[i].quaternion),palm:new T.Quaternion(),
 shoulderEnd:new T.Quaternion(),foreEnd:new T.Quaternion(),arm:a.arms[i].quaternion.clone(),elbow:a.elbows[i].quaternion.clone(),adjust:0,pad:0,finish:new V()})
 }
 if(!beat)releaseGun(a)
 fitLanding(a,f)
 f.span=f.intro?.span||0
 f.landsAt=f.touchdown+f.span
 if(beat){
 a.fallDuration+=f.span
 staggerPose(a,f,0)
 }
}
function collapseSpine(a,f,t,u,contact,landing){
 const p=f.style,j=f.side,face=p.face,head=a.zone==='head'
 const slack=ease(u,0,.26),air=f.airway
 const snap=(f.intro?0:1)*ease(t,0,.068)*(1-ease(t,.088,head?.194:.27))
 const tilt=ease(u,.066,air?1.073:1.158)
 let give=ease(u,0,.435)*(1-ease(u,.435,1.036))
 let fold=p.fold*give*(1-.38*a.duck)
 let delay=ease(u,.134,1.095)
 let bound=clamp(contact/(air?.267:.185),0,1),bounce=Math.sin(Math.PI*bound)*(1-bound)
 let angle=tilt*(1.527+(face===0?.026:0))+(air?.241:0)*Math.sin(Math.PI*tilt)+.068*bounce
 // Collapse the pelvis before the rib cage on a low strike. A head hit
 // releases the neck first. The shoulders continue after the hips stop.
 if(!air)angle+=(a.zone==='leg'?-.22:head?.127:0)*give
 let twist=j*(p.twist*delay+p.curve*give)
 const target=turnBase.identity().slerp(f.yawQ,delay)
 target.multiply(localInv.setFromAxisAngle(f.tilt,angle))
 target.multiply(localInv.setFromAxisAngle(upAxis,twist))
 a.root.quaternion.copy(f.rot).slerp(target,slack)
 a.root.scale.y=T.MathUtils.lerp(f.scale,1,ease(u,0,.77))
 let stroke=ease(u,.045,1.14)
 let base=a.root.position.copy(f.start)
 if(f.leap){
 let {airTime,momentum}=f.leap,dt=Math.min(t,airTime)
 let brake=Math.max(0,t-airTime),carry=dt+(1-Math.exp(-6*brake))*.147
 base.addScaledVector(momentum,carry)
 base.y+=f.vy*dt-.5*f.gravity*dt*dt
 let collapse=clamp(brake/(f.touchdown-airTime),0,1)
 base.y=T.MathUtils.lerp(base.y,f.rest,collapse*(1.36-.36*collapse))
 }else if(air){
 let release=clamp(t/f.depart,0,1)
 let dt=Math.max(0,t-f.depart)
 base.addScaledVector(f.dir,.52*release*release+1.58*Math.min(dt,f.touchdown-f.depart))
 base.y-=.089*release**2+.5*f.gravity*dt*dt-f.vy*dt
 }else{
 base.addScaledVector(f.drift,stroke)
 base.addScaledVector(f.out,j*.069*give)
 let drop=.32*u+.68*u*u
 if(f.blast)drop=1.68*u*u-.68*u
 else if(p.name==='dropKnee'||p.name==='fold')drop+=.17*give
 base.y=T.MathUtils.lerp(f.start.y,f.rest,Math.min(1,drop))
 }
 if(contact>=0){
 let spin=1-Math.exp(-20*contact)
 base.addScaledVector(f.dir,(air?.189:f.blast?.156:.042)*spin)
 base.y=f.rest+(air?.122:f.blast?.086:.045)*bounce
 }
 slideAround(f,base,.277,base.y)
 let ribKick=(a.zone==='abdomen'?.371:head?-.073:-.179)*snap
 let chestX=.175*fold+ribKick+.084*give+(face<0?-.021+f.lean:face>0?.129-f.lean:0)*landing
 let chestY=j*(.221*give+.106*snap+(p.twist*.441+(face===0?(p.name==="shoulder"?-.522:.449):0))*landing)
 let chestZ=j*((a.zone==='shoulder'?.26:.089)*snap+.087*fold+.054*landing)
 if(face===0)chestZ=j*(-.047+f.lean)*landing-j*.168*give
 if(air)chestX+=.194*give
 const e=fallEuler
 a.chest.quaternion.copy(f.chest).slerp(turnBase.setFromEuler(e.set(chestX,chestY,chestZ)),ease(u,0,.255))
 a.chest.position.set(0,.06,0).addScaledVector(fallTemp.copy(upAxis).applyQuaternion(localInv.copy(a.root.quaternion).invert()),f.spineLift*landing)
 bodyTurn.copy(a.root.quaternion).multiply(a.chest.quaternion)
 bodyInv.copy(bodyTurn).invert()
 f.chestPoint.copy(a.chest.position).applyQuaternion(a.root.quaternion).add(base)
 // The collar and neck relax into the gap between the pack and helmet.
 let relax=f.sag*ease(u,.692,1.198)
 a.head.position.copy(f.neck).addScaledVector(localSky.copy(upAxis).applyQuaternion(bodyInv),-relax)
 a.head.position.y+=Math.abs(relax)*.219
 const lag=ease(u,0,head?.105:.349),neck=(head?-.42:.158)*snap+.381*fold
 let chin=neck+(face>0?-.087:.086)*landing-(air?.21:.17)*bounce
 let look=j*((head?.347:.116)*snap+(face>0?.96:.481)*landing-.102*give)
 a.head.quaternion.copy(f.head).slerp(turnBase.setFromEuler(e.set(chin-.94*relax,look,-.131*give*j+(.059*landing-(face===0?.99:0)*relax)*j)),lag)
}
const fallEuler=new T.Euler()
// Solve the support plane at rest once. Project each limb separately,
// then feed the offsets back into its arc, so contact never snaps at the end.
function fallPose(a,f,t,u,contact,landing){
 collapseSpine(a,f,t,u,contact,landing)
 for(let i=0;i<2;i++){
 fallLeg(a,f,i,u,contact,landing)
 fallArm(a,f,i,u,contact,landing)
 }
}
// The helmet, face wrap and visor extend past the base head mesh. Test
// the actual shell against the floor when settling the neck.
const helmetProfiles=[]
function helmetGap(a){
 if(a.human)return (a.human.gaps??expedition.human.landing.probe(a))[1]
 const profile=a.period?.profile?`${a.period.profile}:${a.period.faceIndex}`:a.voice
 let shell=helmetProfiles[profile]
 if(!shell){
 let all=[],dir=new V(),unique=new Set()
 for(let piece of a.head.children){
 if(!piece.geometry)continue
 let p=piece.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 dir.fromBufferAttribute(p,i)
 if(piece!==a.wrap)dir.applyMatrix4(piece.matrix)
 let key=Math.round(dir.x*850)+','+Math.round(dir.y*850)+','+Math.round(dir.z*850)
 if(!unique.has(key)){unique.add(key);all.push(dir.x,dir.y,dir.z)}
 }
 }
 shell=helmetProfiles[profile]=new Float32Array(all)
 }
 let low=Infinity,m=a.head.matrixWorld.elements
 let x=m[1],y=m[5],z=m[9]
 for(let i=0;i<shell.length;i+=3){
 let h=x*shell[i]+y*shell[i+1]+z*shell[i+2]
 if(h<low)low=h
 }
 const base=expedition?.dawn?a.position.y:0
 const ground=expedition?.dawn&&a.characterRig?base+clamp(expedition.floor({x:m[12],y:base,z:m[14]})-base,-.65,.65):base
 return low+m[13]-ground
}
function fitLanding(a,f){
 let duration=a.fallDuration
 for(let j=0;j<6;j++){
 fallPose(a,f,duration,duration/f.touchdown,duration-f.touchdown,1)
 let lows=floorSkin(a,j>1)
 let delta=.009-Math.min(lows[0],lows[2],lows[4],f.style.face===0?lows[f.side>0?7:6]:Infinity)
 // Share support across the hip and shoulder on a side fall.
 let lift=clamp(f.spineLift+f.rest+delta-(f.style.face===0?.239:.216),-.01,.086)
 f.rest=clamp(f.rest+delta+f.spineLift-lift,.158,.32)
 f.spineLift=lift
 let headGap=helmetGap(a)
 f.sag=clamp(f.sag+(headGap-.018)*.829,-.076,.123)
 f.lean=clamp(f.lean+(.016-headGap-delta)*.673,-.078,.092)
 for(let i=0;i<2;i++){
 let leg=f.legs[i],arm=f.arms[i]
 leg.adjust+=clamp(.011-lows[3+i*2],-.066,.058)
 let miss=.016-lows[6+i];if(f.style.name==='sink'&&2*i-1!==f.side)miss=Math.max(0,miss)
 if(f.style.face===0&&2*i-1===f.side)miss=clamp(miss,-.035,.035)
 arm.adjust+=clamp(miss,-.073,.078)
 arm.pad+=clamp(miss*.92,-.052,.062)
 }
 }
 if(f.airway&&!f.leap){
 f.touchdown=f.depart+(f.vy+Math.sqrt(f.vy*f.vy+2*f.gravity*(f.start.y-.089-f.rest)))/f.gravity
 a.fallDuration=f.touchdown+.31
 }
 for(let i=0;i<2;i++){
 let arm=f.arms[i]
 arm.path=[arm.arm];arm.lower=[arm.fore]
 arm.dir=arm.axis.clone()
 arm.sweep=new T.Quaternion().setFromUnitVectors(arm.dir,arm.endAxis)
 arm.length=arm.pos.distanceTo(a.arms[i].position)
 prepareSwing(arm,arm.dir.clone().applyQuaternion(turnBase.identity().slerp(arm.sweep,.5)))
 prepareSwing(f.legs[i],new V(0,-1,0))
 }
 for(f.sample=1;f.sample<=sweepSteps;f.sample++){
 let u=f.sample*sweepEnd/sweepSteps
 for(let i=0;i<2;i++)fallArm(a,f,i,u,(u-1)*f.touchdown,ease(u,.52,1.094))
 }
 f.sample=0
 for(let arm of f.arms){
 finishSweep(arm.path,arm.shoulderEnd)
 finishSweep(arm.lower,arm.foreEnd)
 }
 fallPose(a,f,0,0,-f.touchdown,0)
}
function fall(a){
 if(a.landed)return
 const f=a.motion,age=Math.max(0,clock-a.down)
 if(a.characterRig&&clock>=(f.blockChecked??0)){
  f.blockChecked=clock+.12
  f.blocks=f.blocks.filter(b=>solid.includes(b.object)||dynamic.includes(b.object))
 }
 if(f.intro){
 if(age<f.span){
 staggerPose(a,f,age)
 residualHits(a,f,age)
 if(f.shocks)a.root.position.y+=Math.max(0,.002-Math.min(...floorSkin(a)))
 }
 staggerSound(a,f,age)
 if(age<f.span){
 a.shadow.position.x=a.root.position.x;a.shadow.position.z=a.root.position.z
 return
 }
 }
 let t=age-f.span,u=t/f.touchdown
 let contact=t-f.touchdown,landing=ease(u,.52,1.094),done=age>=a.fallDuration
 fallPose(a,f,t,u,contact,landing)
 residualHits(a,f,age)
 if(u>(f.leap?.021:f.airway?.82:.002)){
 let lows=floorSkin(a,done||contact>-.072),low=Math.min(...lows)
 let bias=.003-low+.011*(1-ease(u,.81,1.12))*ease(u,.045,.163)
 // Maintain a contact through the unweighting step, but let the body
 // rebound freely once the hip hits. Explosions have a flight phase.
 let planted=!f.airway&&!f.blast?ease(u,.015,.246)*(1-ease(u,.887,1.108)):0
 a.root.position.y+=done||bias>0?bias:bias*planted
 }
 let shade=a.shadow
 shade.visible=!f.airway||u>.55
 shade.rotation.z=Math.atan2(f.dir.x,f.dir.z)*landing
 shade.position.z=a.root.position.z
 shade.position.x=a.root.position.x
 shade.scale.set(1.52-.28*landing,1.06+1.54*landing,1)
 if(!f.cloth&&u>.14){
 f.cloth=true
 if(samples)located('fabric',a.chest.getWorldPosition(new V()),f.airway?.47:.292,f.style.face===1?1.14:.94)
 }
 if(contact>=0&&!f.bump){
 f.bump=1
 landingSound(a,f)
 }
 if(!done)return
 a.landed=true;a.high=false;a.motion=null
 if(a.characterRig){a.characterRig.previous='fall';a.characterRig.state='dead'}
}
function landingSound(a,f){
 let point=a.root.getWorldPosition(new V()),soft=groundCover(point)
 let weight=f.airway?1.02:f.blast?.834:.652
 let pitch=(f.airway?.788:.954)+.094*fieldNoise()
 located(soft?'fallSoil':'fallStone',point,weight,pitch)
 if(f.airway||f.blast)located('fabric',point,.349,.86,.212)
 puff(point.clone().setY(.106),new V(.14,.321,-.083),f.airway?.958:.412,.63)
 if(f.airway||f.blast)puff(point.clone().setY(.157),new V(-.38,.412,.138),.726,.498)
}
function strikeEffect(h){
 if(h.object?.bot)impactFilm.spray(h,ray.ray.direction)
 let kick=ray.ray.direction.clone().multiplyScalar(-.41)
 let helmet=h.zone==='head',leg=h.zone==='leg'
 let arm=h.zone==='arm'||h.zone==='shoulder'
 let force=sidearm?.78:1,reach=helmet?.127:leg?.114:.186
 // A vest throws dust and a few threads. Keep the impact small enough to
 // see the joint reaction and reuse the bounded scenery particle batches.
 for(let k=0;k<(arm?2:4);k++){
 let v=new V(fieldNoise()-.5,fieldNoise()-.194,fieldNoise()-.5).multiplyScalar(1.57*force)
 v.addScaledVector(kick,.693+k*.341)
 if(splinters.length>=chipLimit)splinters.shift()
 splinters.push({p:h.point.clone(),v,w:(.011+.021*fieldNoise())*force,timber:false,
 life:.23+.259*fieldNoise(),color:new T.Color(helmet?0x776d60:0x99937c).multiplyScalar(.681+fieldNoise()*.554)})
 }
 kick.y+=.21
 puff(h.point,kick,reach*force,.247)
 located(helmet?'helm':'vest',h.point,leg?.271:helmet?.544:.393,(leg?.819:.96)+fieldNoise()*.151)
}
// Separate the air knocked out on a first hit from the longer voice on
// collapse. A second bullet can arrive while the first gasp is audible.
const shortTakes=['gasp0','gasp1','strain']
const longTakes={
 kneel:['cry1','cry0','cry2'], ledge:['cry2','cry1','cry4'],
 recoil:['cry3','cry2','cry4'],wheel:['barkHit','cry4','airOut'],
 buckle:['cry4','pain3','cry3'], lunge:['airOut','barkHit','pain4'],
 head:['gasp1','gasp0','strain'],quick:['pain3','pain4','airOut']
}
let previousCry='',previousGasp=''
function hurtVoice(a,lethal){
 if(!samples||!run)return
 let origin=a.head.getWorldPosition(new V())
 let {distance,pan,atten,cutoff}=perspective(origin)
 if(distance>33)return
 let profile=lethal?(a.zone==='head'?'head':a.fallName):null
 let group=lethal?longTakes[profile]||longTakes.quick:shortTakes
 if(!lethal&&clock<Math.max(painUntil,a.breathUntil||0))return
 let pick=Math.floor(fieldNoise()*group.length)
 if(group[pick]===(lethal?previousCry:previousGasp))pick=(pick+1)%group.length
 let key=group[pick],tone=[.981,1.064,.939][a.voice]+.065*(fieldNoise()-.5)
 if(!lethal&&a.speaking>clock)cutVoice(a)
 a.hurtCall=lethal?0:clock+clips[key][1]/tone+.412
 let lag=lethal?Math.max(.044,(a.breathUntil||0)-clock-.029):.018
 let level=(lethal&&profile!=='head'?.863:.623)*atten
 let delay=distance/343+lag
 if(lethal&&clock<painUntil&&!a.chain)level*=.71
 clip(key,level,pan,tone,delay,Math.min(cutoff,11100))
 if(lethal&&profile!=='head'){
 let wall=inside(origin.z,origin.x)?.046:groundCover(origin)?.154:.076
 clip(key,level*(wall>.1?.139:.201),-.58*pan,tone,delay+wall,Math.min(cutoff,2460))
 }
 a.voiceTake=key
 if(lethal)previousCry=key
 else previousGasp=key
 a.breathUntil=clock+lag+clips[key][1]/tone
 // Let the shout die away before a nearby witness reports the fall.
 if(lethal&&a.witness){
 let b=a.witness
 b.replyAt=Math.max(b.replyAt,a.breathUntil+.019)
 b.reportAfter=b.replyAt
 a.witness=null
 }
 painUntil=clock+(lethal?.203:.169)
 if(!lethal)a.restVoice=Math.max(a.restVoice,a.breathUntil)
}
function wound(a,n,source=c.position,point=null,zone='',side=0){
 if(a.hp<=0||a.surrendered)return
 if(expedition&&a.guardId)a.morale=Math.max(0,a.morale-.069)
 const y=point?point.y-a.position.y+.64*a.duck:1.31
 a.zone=zone||(y>1.509?'head':y<.794?'leg':y<1.141?'abdomen':'chest')
 let local=new V().subVectors(a.position,source).setY(0).applyAxisAngle(upAxis,-a.rotation.y)
 let offset=point?new V().subVectors(point,a.position).applyAxisAngle(upAxis,-a.rotation.y).x:0
 if(local.lengthSq()<.001)local.z=-1
 a.impulse=local.normalize()
 a.impulse.x+=clamp(offset*1.55,-.56,.56)
 a.impulse.normalize()
 a.force=a.zone==='blast'?.73:a.zone==='head'?.21:point?.33:.29
 if(a.hp<=n)seeBuddyFall(a)
 soldierStress(a,.56)
 a.under=clock+.91;a.actionAt=clock
 if(woods){
 // A fallen guard can't tell a squad behind a wall who fired. Visible
 // witnesses and nearby bullet passes can still alert the patrol.
 if(n>=a.hp&&quietShot&&point){if(a.witness)alertSquad(a.witness,true,a.position)}
 else alertSquad(a,true,expedition?.dawn?(point||a.position):undefined)
 }
 if(a.jump)a.jump.hurt=true
 a.directHit=!!point
 a.groundShock=!!a.jump?.grounded
 a.chain=clock-a.struckAt<.521
 a.struckAt=clock;a.lowStrike=a.zone==='leg'
 a.struckSide=side||(Math.abs(offset)>.025?Math.sign(offset):a.flank)
 a.salvo=0;a.hp=Math.max(0,a.hp-n);a.flinch=1
 a.side=Math.abs(a.impulse.x)>.03?Math.sign(a.impulse.x):a.flank
 a.wait=Math.max(.32,a.wait);hit=.16;a.hideUntil=clock+.84
 if(a.hp<=0){
 if(a.elite)radio('clearHeavy',3,3.1)
 cutVoice(a)
 for(let src of a.handling||[])if(playing.has(src))src.stop()
 a.flash.visible=false
 if(echoLayer())echoLayer().killed(a)
 startFall(a)
 fallen.push(a);bots.splice(bots.indexOf(a),1)
 }
 hurtVoice(a,a.hp<=0)
}
let burstCount=0,flashSize=1
function fireStep(dt){
 rangeSystems?.touchInput?.step()
 if(!kitFree()||!(held||queued||expedition?.controls?.trigger)||clock+1e-9<next)return
 // Keep fractional overshoot for continuous fire only. No debt after idle or reload.
 let due=queued?clock:Math.max(next,clock-dt)
 queued=false
 shoot(due)
}
function shoot(due=clock){
 if(!kitFree())return
 if(!rounds){if(clock>=next){next=clock+.39;clip('dry',.32,0,sidearm?1.13:.931);reload()}return}
 stopCheck()
 burstCount=due-firedAt<.18?Math.min(8,burstCount+1):0
 quietShot=muted();firedAt=due;next=due+equipped().period
 kick=1.25*(1+.018*burstCount)
 flashSize=(sidearm?.238:.51)*(.85+rand()*.36);fireAngle=rand()*6.28
 roll=(rand()-.5)*.077*(zoom?.44:1);rounds--
 let force=(sidearm?1.28:1.06)*(1+.026*burstCount)*(zoom?.56:1)*(1-stance*.24)
 driveUp+=force;driveX+=(rand()-.5+.192*Math.sin(burstCount*1.19+3))*force*.58
 eject()
 reportGun(null,c.position,due)
 echoLayer()?.fired?.(due)
 ray.setFromCamera({x:0,y:0},c)
 let h=ray.intersectObjects([...solid,...dynamic,...bots.filter(a=>!a.surrendered).map(a=>a.body),...fallen.filter(reactive).map(a=>a.body),woods?woodFloor:city?cityFloor:floor],false)[0]
 const layer=echoLayer()
 if(layer?.training?.on?layer.training.strike(ray,h):layer?.horizon?.hitVehicle(ray,h)){if(!rounds)reload();return}
 suppressNearMiss(h)
 if(h){
 let a=h.object;if(expedition?.dawn&&!a.bot)expedition.impactNoise(h.point)
 if(a.fragile){if(a.fragile!=='glass')impact(h);smash(a,h.point,1);if(!rounds)reload();return}impact(h)
 if(a.barrier)crack(a,2)
 else if(a.bot){
 let damage=shotLoss(a.bot,h.zone)
 if(a.bot.hp>0){wound(a.bot,damage,c.position,h.point,h.zone,h.side);echoLayer()?.scored?.(a.bot,h)}
 else followThrough(h)
 strikeEffect(h)
 }
 else if(dynamic.includes(a)&&--a.hp<=0){
 if(!a.boom)located('woodBreak',h.point,.76,.96+rand()*.14)
 s.remove(a);dynamic.splice(dynamic.indexOf(a),1);burst(a.position,26,a.boom)
 if(a.boom){
 detonate(a.position)
 }}
 }
 if(!rounds)reload()
}
function syncReloadAudio(){
 if(!run||!loading||!samples||reloadAudio.length)return
 reloadAudio=stereoTake(sidearm?(emptyLoad?'p19Load':'p19Top'):'akReload',sidearm?.693:.59,1,0,reloadAge())
}
function reload(){
 if(!kitFree())return
 const round=equipped(),tag=sidearm?'p19Check':'akCheck'
 if(rounds===round.capacity){
 if(clock-checkAt<clips[tag][1]||zoom||held||queued||clock<next)return
 stopCheck();checkAt=clock
 checkAudio=stereoTake(tag,.51)
 return
 }
 if(!reserve()){
 if(!rounds)kitNote(kit.rifle&&(stored||kit[sidearm?'ak':'pistol'])?'نفد العتاد · بدّل السلاح':'نفد العتاد · اقترب من سلاح جندي سقط')
 return
 }
 stopCheck();reloadSeated=removeDone=false
 emptyLoad=!rounds;loading=clock+round.duration
 // Duck a routine transmission that was already in flight.
 if(net.active?.priority<=6)for(let source of net.active.sources){
  if(source?.fader?.setTargetAtTime)source.fader.setTargetAtTime(.377,ctx.currentTime,.073)
 }
 syncReloadAudio()
}
function blocksFire(origin,dist){
 let h=ray.intersectObjects([...solid,...dynamic],false)[0]
 if(!h||h.distance>=dist)return false
 // Glass is transparent. Crouching behind a low wall draws fire onto the lip.
 return h.object.fragile!=='glass'&&!(h.object.barrier&&h.distance>1.4&&dist-h.distance<3)
}
function updateBots(dt){
 if(rangeSystems?.state.field.peace)return
 chatter()
 for(let a of bots){
 if(woods){
 steerPatrol(a,dt);a.vector=patrolVelocity(a)
 }
 if(!woods)a.face=null
 if(city&&!woods&&cityStep===0&&(quietShot||clock-firedAt>1.5)&&!(clock-a.struckAt<1.1)){watchPost(a);a.flash.visible=false;continue}
 if(a.pushAt&&clock>=a.pushAt){
 if(a.flinch||clock-a.pushAt>.651||callout(a,'rush'))a.pushAt=0
 }
 if(a.hurtCall&&clock>=a.hurtCall){
 if(clock-a.hurtCall>.69||callout(a,'hit'))a.hurtCall=0
 }
 if(a.replyAt&&clock>a.replyAt){
 if(clock-a.replyAt>1.65||callout(a,'down'))a.replyAt=0
 }
 if(a.high&&a.perch)chooseJump(a)
 if(a.jump)descent(a)
 if(a.pressTo>clock){a.takeKnee=false;a.cover=null}
 a.flash.visible=!a.jump&&clock<a.flashUntil
 trackTarget(a,dt)
 walk(a,dt)
 if(expedition)expedition.afterGuard(a,dt)
 if(a.jump||a.surrendered)continue
 if(a.magTime>clock||woods&&(!a.alert||clock<a.reactAt||!a.visibleTarget)){a.salvo=0;continue}
 if(Math.abs(a.turnError-a.torsoLead)>.21){a.salvo=0;continue}
 if(a.duck>.16||clock-a.struckAt<(a.lowStrike?.61:.404)||Math.abs(a.advance)>1.95&&a.position.distanceTo(c.position)>7)continue
 let origin=a.position.clone().setY(a.position.y+1.36),dir=c.position.clone().sub(origin),dist=dir.length()
 if(dist>(expedition?51:20)){a.salvo=0;a.flash.visible=false;continue}
 ray.set(origin,dir.normalize())
 if(expedition?.dawn&&!expedition.clearShot(a,origin)||blocksFire(origin,dist)){a.salvo=0;continue}
 if(!woods&&!a.seen&&dist<18&&samples){
 if(callout(a,stage===0&&wave===2?'gate':['contact','eyes','push'][a.voice]))a.seen=true
 }
 a.wait-=dt
 if(a.wait<=0&&a.ready>.72){
 // The chest sightline guards against firing through a thin wall. For visible
 // tracers use the actual muzzle after the shoulder and wrist transforms.
 a.flash.getWorldPosition(origin)
 dir.subVectors(c.position,origin);dist=dir.length()
 ray.set(origin,dir.normalize())
 if(expedition?.dawn&&!expedition.clearShot(a,origin)||blocksFire(origin,dist)){a.salvo=0;continue}
 let residual=a.salvo?clamp(-a.wait,0,dt):0
 enemyRound(a,origin,dist,residual)
 reportGun(a,origin)
 if(a.cover&&rand()<.4)callout(a,'cover')
 if(echoLayer()){echoLayer().lastEnemyShot=clock;echoLayer().direction?.(a.position,'shot')}
 roundsIncoming(a,origin,dir,dist)
 if(a.salvo)a.wait-=residual
 if(!a.salvo){
 a.bursts++
 if(a.bursts%4===0)refillGuard(a)
 else if(!heardFire&&clock-firedAt<1.48&&a.bursts>=2&&samples)heardFire=callout(a,'intercept')
 else if(woods&&a.watch===2&&a.bursts===2&&!a.high)callout(a,'rush')
 }
 }}
}
function move(dt){
 if(expedition&&!expedition.dawn)return expedition.move(dt)
 if(rangeSystems?.horizon.drive(dt))return
 stance+=((crouched?1:0)-stance)*(1-Math.exp(-dt*12))
 let f=jy+(expedition?.controls?.y||0)+(keys.KeyW?1:0)-(keys.KeyS?1:0),l=jx+(expedition?.controls?.x||0)+(keys.KeyD?1:0)-(keys.KeyA?1:0),speed=(zoom?2.3:5)*(1-.53*stance)*(rangeSystems?.mobility??1)*dt/Math.max(1,Math.hypot(l,f))
 let p=c.position,co=Math.cos(yaw),si=Math.sin(yaw)
 function clear(){return bots.every(a=>{
 if(!a.high)return keepingSpace(p.x,p.z,a.position,x,z)
 let j=a.jump
 return !j||clock<j.arrival-.38||keepingSpace(p.x,p.z,j,x,z)
 })&&![...solid,...dynamic].some(a=>inWay(a,p.x,p.z,.36))}
 let x=p.x,z=p.z
 if(expedition?.dawn){
  speed*=expedition.locomotion(dt,f,l)
  expedition.translate((co*l-si*f)*speed,-(si*l+co*f)*speed)
 }else{
 p.x=clamp(x+(co*l-si*f)*speed,woods?forestBounds[0]:-7.7,woods?forestBounds[1]:7.7);if(!clear())p.x=x
 p.z=clamp(z-(si*l+co*f)*speed,woods?108.5:city?21:-85.75,woods?190.6:city?109.4:6);if(!clear())p.z=z
 }
 let old=step,travel=Math.hypot(x-p.x,z-p.z)
 if(rangeSystems&&travel>.0001){rangeSystems.state.walked+=travel;rangeSystems.input()}
 if(dt>.0001){
 let k=1-Math.exp(-dt*16)
 playerMotion.x+=((p.x-x)/dt-playerMotion.x)*k
 playerMotion.z+=((p.z-z)/dt-playerMotion.z)*k
 }
 let effort=clamp(travel/Math.max(.001,dt*5),0,1)
 settle+=((pace-effort)*.06-settle)*(1-Math.exp(-14*dt))
 pace+=(effort-pace)*(1-Math.exp(-9*dt))
 // Reference cadence is about 390 ms at full pace. Shorten the stride
 // when crouched or moving slowly, with no contacts against a blocked wall.
 step+=travel*Math.PI/(.85+1.09*effort)
 if(Math.floor(step/Math.PI)>Math.floor(old/Math.PI)){
 let indoor=inside(p.z)
 if(city&&paneDebris.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<1.8))clip('crunch',.32,0,.9+rand()*.2)
 stepSound(indoor,Math.floor(step/Math.PI)%2?1:-1,effort)
 if(expedition?.dawn)expedition.hearStep(effort)
 }
 p.y=(expedition?.dawn?expedition.feet:0)+1.62-.67*stance+pace*(Math.sin(step)*.022+.012*Math.sin(2*step-.7))+(woods?0:.16)*T.MathUtils.smoothstep(Math.abs(p.x),6.84,7.15)
}
function finish(state){
 if(echoLayer()?.beforeFinish(state))return
 clearTimeout(audioPauseTimer);audioPauseTimer=null
 stopFront();showUse(null)
 cutNet()
 for(let src of playing)src.stop()
 playing.clear();outdoorMix=stormMix=null;squadReply=null;voiceUntil=clock;reloadAudio=[];checkAudio=[];checkAt=-2;bedAt=clock
 run=held=queued=zoom=false;resize();keys={};jx=jy=0;last=padId=null;$('stick').style.transform='';document.exitPointerLock?.()
 mode=state;$('hud').style.display='none';$('menu').style.display='flex'
 $('retry').hidden=state!=='pause'
 $('campaign').hidden=state==='pause'||city&&state==='lost'
 $('district').hidden=$('campaign').hidden
 $('titleText').textContent=state==='lost'?'سقطت':state==='won'?'انتصار':'توقّف'
 $('start').textContent=state==='pause'?'تابع المهمة':state==='lost'&&(checkpoint||citySave||woods&&groveSave)?'من آخر نقطة حفظ':'إعادة المهمة'
 $('goal').textContent=state==='lost'?'استعمل الحواجز وتجنّب الطلقات':state==='won'?'اكتمل الإخلاء · تم تأمين المرفأ':woods?'خطّ الصمت · غابة الصنوبر':city?'خطّ الصمت · حي المحطّة':'المرفأ · بوابة ٧'
 echoLayer()?.afterFinish(state)
}
function silenceDemo(){
 demo=false;demoAt=null;$('menu').classList?.remove('preview');demoNumber++;clearTimeout(demoTimer)
 for(let src of playing)src.stop()
 playing.clear();demoPistol=false
 $('listen').disabled=$('listenP').disabled=false
 $('listen').textContent='اسمع الكلاشنكوف';$('listenP').textContent='اسمع المسدس'
}
// Brief overlaps between a blast, a report and a close call can exceed
// full scale even after the compressor. Retain the quiet detail and
// gently round only the loudest peaks before reaching the device.
function connectOutput(){
 master=ctx.createDynamicsCompressor()
 if(typeof ColdAudio!=='undefined'||expedition?.dawn){portMix=ctx.createGain();portMix.gain.value=echoLayer()?.prefs.volume??1;portMix.connect(ctx.destination)}
 master.threshold.value=-7;master.knee.value=9;master.attack.value=.002
 master.release.value=.108;master.ratio.value=5
 if(!ctx.createWaveShaper){master.connect(portMix||ctx.destination);return}
 let trim=ctx.createGain(),guard=ctx.createWaveShaper(),curve=new Float32Array(8193)
 trim.gain.value=.49
 for(let i=0;i<curve.length;i++){
 let x=(i/4096-1)*2,level=Math.abs(x)
 curve[i]=level<=.765?x:Math.sign(x)*(.765+.197*Math.tanh((level-.765)/.197))
 }
 guard.curve=curve
 master.connect(trim).connect(guard).connect(portMix||ctx.destination)
}
$('listen').onclick=()=>listenTo(false)
$('listenP').onclick=()=>listenTo(true)
function listenTo(second){
 if(demo){silenceDemo();return}
 return whenReady(()=>previewGun(second))
}
function previewGun(second){
 demo=true;demoPistol=second
 const button=$(second?'listenP':'listen')
 $(second?'listen':'listenP').disabled=true
 let number=++demoNumber
 if(!samples||ctx.state==='suspended'||ctx.state==='interrupted'){silenceDemo();button.textContent='أعد المحاولة';return}
 // Hear the actual firing cadence and full reload without mission dialogue.
 let start=demoAt=ctx.currentTime;$('menu').classList?.add('preview')
 if(second){
 for(let [i,beat] of pistolBeats.entries()){
 stereoTake('p19_'+(i%3),.84,1,beat+.014)
 pressureWave(1,beat+.014,.072)
 }
 stereoTake('p19Load',.61,1,loadBeat())
 }else{
 for(let t of demoBeats){
 let index=takeIndex++%3
 stereoTake('ak'+index,t<.97?.81:.711,1,t+.014)
 pressureWave(1,t+.014,.1)
 }
 takeIndex%=3
 stereoTake('akReload',.59,1,1.996)
 }
 function label(){
 if(number!==demoNumber||!demo)return
 let elapsed=ctx.currentTime-start
 if(elapsed>(second?3.24:5.02)){silenceDemo();return}
 button.textContent=elapsed<loadBeat()?'■  الرمي':'■  التلقيم'
 demoTimer=setTimeout(label,140)
 }
 label()
}
function startMission(id){
 if(demo)silenceDemo()
 if(rangeSystems)return rangeSystems.launch(id)
 return whenReady(()=>{
  if(id==='campaign')enterWoods()
  else if(id==='district')enterDistrict()
  else if(mode!=='pause'||id==='retry'){
   const retry=id==='retry'||mode==='lost'
   if(woods&&retry)enterWoods(true)
   else if(city&&retry)enterDistrict(true)
   else{if(city)switchDistrict(false);setup(retry?checkpoint:0,retry)}
  }
  focusGun(false)
  $('retry').hidden=true
  run=true;mode='play'
  $('menu').style.display='none';$('hud').style.display='block'
  // Wake the atmosphere and the first radio click on the very same turn.
  audioFrame()
  clip('receiver',.27)
  lockView()
 })
}
function lockView(){
 if(touch||document.pointerLockElement===r.domElement)return
 try{r.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
for(const id of ['start','district','campaign','retry'])$(id).onclick=()=>{
 if(id==='retry'&&mode!=='pause')return
 return startMission(id)
}

$('crouch').onclick=()=>{if(run){crouched=!crouched;$('crouch').textContent=crouched?'انهض':'انحنِ'}}
$('swap').onclick=()=>changeWeapon()
$('use').onclick=useNearby
$('mute').onclick=toggleCan
$('grenade').onclick=throwGrenade
$('pause').onclick=()=>finish('pause');$('reload').onclick=reload
function focusGun(value){if(value&&inAction())return;if(value)stopCheck();zoom=value;resize();$('zoom').textContent=zoom?'بعّد':'قرّب'}
$('zoom').onclick=()=>focusGun(!zoom)
onkeydown=e=>{if(echoLayer()?.key(e))return;if(demo&&e.code==='Escape')silenceDemo();if(!run)return;keys[e.code]=true;if(!e.repeat){
 if(e.code==='KeyQ')changeWeapon()
 if(e.code==='KeyE')useNearby()
 if(e.code==='KeyF')toggleCan()
 if(e.code==='KeyG')throwGrenade()
 if(e.code==='Digit1'||e.code==='Digit2')changeWeapon(e.code==='Digit2')
 }if(e.code==='KeyC'&&!e.repeat)$('crouch').onclick();if(e.code==='KeyR'&&!e.repeat)reload();if(e.code==='KeyP'||e.code==='Escape')finish('pause')}
onkeyup=e=>{if(echoLayer()){echoLayer().keyup(e);return}keys[e.code]=false}
onblur=()=>{
 cancelEntry();if(demo)silenceDemo()
 // On mobile, visible WebView blur is not evidence of backgrounding.
 // Visibilitychange/pagehide and genuine audio/graphics loss remain protected.
 if(run&&!(touch&&expedition?.dawn&&!document.hidden))finish('pause')
}
oncontextmenu=e=>e.preventDefault()
let last=null,padId=null
function look(dx,dy){if(echoLayer()?.prefs){dx*=echoLayer().prefs.look;dy*=echoLayer().prefs.look}lag=clamp(lag+dy*.00049,-.045,.045);sway=clamp(sway+dx*.00043,-.046,.046);yaw-=dx*(zoom?.00135:.0029);pitch=clamp(pitch-dy*(zoom?.0012:.0026),-.95,.85)}
function stick(e){let a=$('pad').getBoundingClientRect(),x=e.clientX-a.left-a.width/2,y=e.clientY-a.top-a.height/2,n=Math.max(35,Math.hypot(x,y));jx=x/n;jy=-y/n;$('stick').style.transform='translate('+jx*34+'px,'+(-jy*34)+'px)'}
$('pad').onpointerdown=e=>{padId=e.pointerId;$('pad').setPointerCapture(padId);stick(e)}
$('fire').onpointerdown=e=>{held=queued=true;$('fire').setPointerCapture(e.pointerId);if(!last)last={x:e.clientX,y:e.clientY,id:e.pointerId}}
r.domElement.onpointerdown=e=>{if(!run||echoLayer()?.busy())return;if(e.pointerType==='mouse'){lockView();if(e.button===2)focusGun(true);else held=queued=true}
else last={x:e.clientX,y:e.clientY,id:e.pointerId}}
onpointermove=e=>{if(!run||echoLayer()?.busy())return;if(e.pointerId===padId)stick(e)
else if(last?.id===e.pointerId){look(e.clientX-last.x,e.clientY-last.y);last.x=e.clientX;last.y=e.clientY}
else if(e.pointerType==='mouse')look(e.movementX,e.movementY)}
onpointerup=onpointercancel=e=>{if(e.pointerId===padId){padId=null;jx=jy=0;$('stick').style.transform='';return}
if(e.pointerType==='mouse'&&e.button===2)focusGun(false)
if(last?.id===e.pointerId)last=null
if(e.target===$('fire')||e.pointerType==='mouse'){held=false;if(loading)queued=false}}
let prev=0,graphicsLost=false
r.domElement.addEventListener?.('webglcontextlost',e=>{
 e.preventDefault();graphicsLost=true;cancelEntry()
 if(run)finish('pause')
 $('start').disabled=true
 $('start').textContent='جاري استرجاع الصورة…'
})
r.domElement.addEventListener?.('webglcontextrestored',()=>{
 graphicsLost=false
 entryState(false)
 $('start').textContent=mode==='pause'?'تابع المهمة':'ابدأ المهمة'
})
function simulate(dt){
 if(echoLayer()?.beforeStep(dt))return
 clock+=dt;kick*=Math.exp(-18*dt);hurt=Math.max(0,hurt-dt);hit=Math.max(0,hit-dt);flare.intensity*=Math.exp(-7*dt)
 lag*=Math.exp(-10*dt);sway*=Math.exp(-11*dt);roll*=Math.exp(-14*dt);shockAge+=dt;shock*=Math.exp(-5.7*dt)
 move(dt)
 impulseStep(dt)
 const vibration=echoLayer()?.motion??1
 c.rotation.set(pitch+climb+vibration*shock*(.036*Math.sin(shockAge*52)+.009*Math.sin(shockAge*89)),yaw+driftX+roll*.24*vibration+vibration*shockSide*shock*.018*Math.sin(shockAge*29),vibration*(shock*.019*Math.cos(shockAge*43)+roll*.31),'YXZ')

 stepHandling();stepFrags()
 if(!run)return
 for(let a of fallen){fall(a);droppedGun(a,dt)}
 gatherSupplies()
 pressure*=Math.exp(-4.8*dt);ordnance(dt);if(run)updateBots(dt);s.updateMatrixWorld()
 fireStep(dt)
 for(let b of bits){
 if(b.settled){
  if(b.spent&&b.removeAt&&clock>=b.removeAt)s.remove(b)
  continue
 }
 b.position.addScaledVector(b.v,dt)
 if(b.allied){if(clock>=b.allied)s.remove(b);continue}
 const bed=expedition?expedition.floor(b.position):0
 if(b.shot){
 advanceShot(b,dt);if(!run)break
 }else if(b.spent){
 b.rotation.x+=dt*b.spin;b.rotation.y+=dt*b.spin*.58;b.v.y-=12*dt
 if(b.position.y<bed+.018){
 b.position.y=bed+.018
 if(expedition?.enhanced){
  const surface=expedition.world.surface(b.position)
  const soft=['mud','soil','snow','sand','ash','water'].includes(surface)
  if(b.bounces<2){
   const level=(b.enemy?.075:soft?.19:.30)*(b.bounces?.40:1)
   metalDrop(b.position,soft,level)
  }
  if(++b.bounces>=3||Math.abs(b.v.y)<.36){
   b.settled=true;b.removeAt=clock+22;b.v.set(0,0,0);b.rotation.x=Math.PI/2
   b.position.y=bed+.014
   // Cap retained ground decoration independently of active particles.
   const settled=bits.filter(q=>q.spent&&q.settled&&q.parent)
   if(settled.length>40)s.remove(settled[0])
  }
 }else{
  if(!b.bounces){
   const indoors=inside(b.position.z,b.position.x)
   metalDrop(b.position,!indoors,b.enemy?.055:indoors?.25:.16)
  }
  if(++b.bounces>=3)s.remove(b)
 }
 if(!b.settled){b.v.y*=-.36;b.v.x*=.61;b.v.z*=.53;b.spin*=.57}
 }
 }else if(b.shard&&b.position.y<bed+.029){
 b.settled=true;b.position.y=bed+.024;b.rotation.set(-Math.PI/2,0,rand()*6.28)
 }else if(b.rubble&&b.position.y<bed+.075){
 b.settled=true;b.position.y=bed+.075;b.v.set(0,0,0)
 }else{b.rotation.x+=dt*9;b.v.y-=15*dt;if(b.position.y<bed+0)s.remove(b)}
 }
 bits=bits.filter(b=>b.parent);effects(dt)
 if(run&&!rangeSystems?.endless&&!city&&!stage&&!bots.length&&wave===1){wave++;notice="الموجة الثانية · أمّن الطريق للبوابة";noticeUntil=clock+1.65;spawn(2,-25);spawn(-2,-33);spawn(.8,-30,false,true)}
 if(run){
  if(expedition)expedition.step(dt)
  else{
   if(!rangeSystems?.skipObjectives()){
    if(woods)groveMission(dt)
    else if(city)cityMission(dt)
    else mission(dt)
   }
   if(run)rangeSystems?.step(dt)
  }
  if(run&&!echoLayer()?.busy()&&!echoLayer()?.training?.on){raidStep();stressStep(dt);dispatchTick();audioFrame()}
 }
}
function frame(t){
 const callbackAt=performance.now()
 requestAnimationFrame(frame)
 if(graphicsLost||fieldOnly&&!expedition)return
 let elapsed=Math.max(0,(t-prev)/1000);prev=t
 let dt=elapsed>.25?.033:elapsed
 if(expedition?.dawn)expedition.frameElapsed=elapsed
 const bench=expedition?.bench?.session,measure=!!bench&&run&&!expedition.busy()&&!expedition.menuOpen&&!document.hidden
 bench?.frame(t,r.info,measure)
 if(echoLayer()?.frame(t,dt))return
 if(run){
 if(!expedition?.dawn&&touch&&(!rangeSystems||rangeSystems.prefs.quality==='auto')){
 const frameCost=Math.min(elapsed,.15)
 slowTime=frameCost>.037?slowTime+frameCost:Math.max(0,slowTime-frameCost*.35)
 fastTime=frameCost<.024?fastTime+frameCost:0
 if(slowTime>1.4&&resolution>.81){resolution=Math.max(.8,resolution-.17);slowTime=0;resize()}
 if(fastTime>6&&resolution<1.15){resolution=Math.min(1.15,resolution+.1);fastTime=0;resize()}
 }
 // Bound each simulation step below the fastest firing interval.
 let steps=Math.max(1,Math.ceil(dt/.05))
 for(let i=0;i<steps&&run;i++)simulate(dt/steps)
 $('ammo').textContent=rounds+' / '+reserve()
 $('ammo').setAttribute?.('data-low',String(!loading&&rounds<=Math.ceil(equipped().capacity*.19)))
 if(!expedition?.field){
 $('weapon').textContent=loading?'تلقيم…':(sidearm?'P19':'AK-47')+(muted()?'  ·  كاتم':'')
 $('swap').textContent=!kit.rifle?'تبديل':sidearm?'AK-47':'مسدس'
 $('pickup').textContent=clock<pickupUntil?pickupText:clock<4.6&&!expedition&&!kit.rifle&&run?touch?'اقترب من السلاح واضغط على اسمه':'اقترب واضغط ⁦E⁩ لالتقاط السلاح':''
 $('muteLabel').textContent=muted()?'فكّ':'كاتم'
 }
 $('fragCount').textContent=String(kit.grenades)
 $('grenade').setAttribute?.('aria-disabled',String(!kit.grenades))
 $('mute').setAttribute?.('aria-pressed',String(muted()))
 $('swap').setAttribute?.('aria-disabled',String(!kit.rifle))
 $('aim').textContent=hit?'×':ads>.7?'':'·';$('aim').style.color=hit?'#ffc04d':'white'

}else if(!expedition&&mode==='intro'){c.rotation.set(-.055,.046,0);c.position.x=.27;if(woods)groveMission(0);else cityMission(0)}
 $('shade').style.boxShadow=hurt?'inset 0 0 16vw rgba(211,30,5,'+hurt+')':pressure>.035?'inset '+(-pressureSide*pressure*11)+'vw 0 16vw rgba(245,191,111,'+pressure*.55+'),inset 0 0 19vw #121619aa':'inset 0 0 18vw #12161988'
 if(echoLayer()?.present(dt))return
 pose(dt);renderCases();if(!expedition)drift();halo.position.set(13,10,c.position.z-56);updateFires(dt);animateActors();dome.position.copy(c.position);sunset.position.set(13,10,c.position.z-57)
 echoLayer()?.draw(dt)
 if(measure&&bench.active)bench.beginRender()
 try{renderEcho()}finally{if(measure&&bench.active)bench.endRender(performance.now()-callbackAt,performance.memory?.usedJSHeapSize)}
 if(expedition?.dawn)expedition.restoreLook();else rangeSystems?.restoreLook?.()}
requestAnimationFrame(frame)

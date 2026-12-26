// Detailed forest geometry is only requested on the forest trial. Positions
// and UVs use fixed-point quantisation. Normals use signed unit bytes.
const EchoGrove=(()=>{
 const path='dawn/grove/'
 const requested=typeof location!=='undefined'&&new URLSearchParams(location.search).get('forest')==='1'
 const mobile=touch||/Android|iPhone|iPad/.test(globalThis.navigator?.userAgent||'')
 const library={}
 async function prepare(){
  const file=path+(mobile?'forest-mobile.bin':'forest.bin')+'?v=64'
  const [response]=await Promise.all([fetch(file),requested&&typeof EchoPeople!=='undefined'?EchoPeople.load():null])
  if(!response.ok)throw Error('Forest geometry '+response.status)
  const bytes=await response.arrayBuffer(),size=new DataView(bytes).getUint32(0,true)
  const table=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)))
  for(const [id,{min,max,count,length,offset}] of Object.entries(table)){
   const start=4+size+(size%2)+offset
   const g=new T.BufferGeometry()
   const position=new Uint16Array(bytes,start,count*3)
   const xyz=Float32Array.from(position,(v,i)=>min[i%3]+v*(max[i%3]-min[i%3])/65535)
   g.setAttribute('position',new T.BufferAttribute(xyz,3))
   g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bytes,start+6*count,count*2),2,true))
   g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,start+10*count,count*3),3,true))
   g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,start+13*count+count%2,length),1))
   g.name=id
   g.computeBoundingSphere()
   library[id]=g
  }
 }
 return {requested,prepare,library,mobile,path}
})()

function dawnGrove(G){
 const geo=EchoGrove.library,mobile=EchoGrove.mobile,low=G.prefs.textures<2
 const near=[10,13,17,21,25][G.prefs.vegetation]
 const mats={},maps={},source=EchoGrove.path
 const texture=(id,normal=false)=>{
  if(maps[id])return maps[id]
  const asset=loader.load(source+((low||mobile)&&!normal?'low/':'')+id+'.webp')
  if(!normal)asset.colorSpace=T.SRGBColorSpace
  asset.anisotropy=Math.min(mobile?2:8,r.capabilities.getMaxAnisotropy())
  asset.wrapS=asset.wrapT=T.RepeatWrapping
  return maps[id]=asset
 }
 // Diffuse transmission and roughness are linked to the actual normal,
 // incident light, local wind field and accumulated surface water.
 function material(key,tint,flex=0,normal=true){
  const m=new T.MeshStandardMaterial({map:texture(key),color:tint,
   normalMap:normal&&!low&&!mobile?texture(key+'-n',true):null,
   roughness:.92,metalness:.012,side:flex?T.DoubleSide:T.FrontSide,alphaTest:flex?.38:0})
  m.customProgramCacheKey=()=>'woods'+flex
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{moment:G.sky.time,gust:G.sky.wind,waterFilm:G.sky.wet,snowSet:G.sky.snow,dustSet:G.sky.dust,
    sunFacing:G.sky.sun,glow:G.sky.light})
   shader.vertexShader='uniform float moment,gust;varying float treeLight;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    treeLight=clamp(.44+position.y*2.,.32,1.);
    ${flex?`
    float bend=${flex.toFixed(5)}*gust*clamp(position.y,0.,1.9);
    float wx=sin(moment*1.24+base.x*.66+base.z*.58);
    transformed.x+=bend*(wx+.24*sin(position.x*9.+moment*4.));
    transformed.z+=bend*(.39*wx+.16*sin(position.z*12.-moment*3.7));
    vec2 offset=base.xz-cameraPosition.xz;
    transformed.xz+=normalize(offset+vec2(.002))*.22*treeLight*(1.-smoothstep(.04,.86,length(offset)));`:''}
    `)
   shader.fragmentShader='uniform float waterFilm,glow,snowSet,dustSet;uniform vec3 sunFacing;varying float treeLight;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor-=waterFilm*(.26+.09*diffuseColor.g);
     diffuseColor.rgb*=1.-.27*waterFilm;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.75,.81),snowSet*treeLight*.46);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.33,.21),dustSet*treeLight*.32);
     ${flex?'diffuseColor.rgb*=treeLight;':''}`)
    .replace('#include <opaque_fragment>',`
     vec3 direct=normalize(mat3(viewMatrix)*sunFacing);
     float sheen=max(0.,dot(reflect(-normalize(vViewPosition),normal),direct));
     outgoingLight+=vec3(.46,.58,.74)*(.16+glow*.76)*waterFilm*pow(sheen,42.)*.12;
     ${flex?`float back=pow(max(0.,dot(-direct,normalize(vViewPosition))),3.);
     outgoingLight+=diffuseColor.rgb*vec3(.71,1.,.37)*back*glow*.78;`:''}
     #include <opaque_fragment>`)
  }
  return m
 }
 const rock=material('rock',0xc5cfca),trunk=material('spruce',0xc4bab0)
 const fern=material('leaves',0xbac793,.068,false)
 Object.assign(mats,{trunk,twine:trunk,slate:rock,gneiss:rock,stump:material('stump',0xb6aca1),
  snag:material('snag',0xb8b29f),roots:material('root',0xbdbaae),scrap:material('scrap',0xbca78c,0,true),
  bracken:fern,frond:fern,heath:material('bush',0xaebc99,.044,false),tuft:material('grass',0xcaca91,.32,false)})
 for(const key in geo){
  const range={trunk:near,twine:near,slate:near*2.7,stump:near*2.3,snag:near*2.4,roots:near*.72,
    gneiss:near*2.7,bracken:near*.63,frond:near*.62,heath:near*1.14,tuft:near*.55,scrap:near*.48}
  geo[key].userData.range=range[key]
 }
 const sacking=new T.MeshStandardMaterial({map:G.texture('cotton_jersey'),roughness:.87,metalness:0,color:0x948572,side:T.DoubleSide})
 sacking.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{moist:G.sky.wet,frost:G.sky.snow,weathering:{value:G.densityField}})
  shader.vertexShader='varying vec3 clothPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   clothPos=(instanceMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader='varying vec3 clothPos; uniform sampler2D weathering;uniform float moist,frost;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
   vec2 clothUV=clothPos.xz+vec2(.44*clothPos.y,clothPos.y);
   float mottled=texture2D(weathering,clothUV*.42).r;
   vec3 thread=texture2D(map,clothUV*2.1).rgb;
   vec3 hemp=mix(vec3(.74,.68,.48),vec3(.39,.43,.31),mottled);
   diffuseColor.rgb*=hemp*(.54+thread)*(.43+.57*smoothstep(.0,.25,clothPos.y))*(1.-.28*moist);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.76,.8),frost*.58);`)
 }
 mats.sack=mats.bagFar=sacking
 for(const key of ['supply','stove','medic','case']){
  const finish=material(key,0xd9d6c9)
  if(!low&&!mobile){finish.roughnessMap=finish.metalnessMap=texture(key+'-r',true);finish.metalness=.93}
  else if(key!=='supply'){finish.metalness=.24;finish.roughness=.75}
  mats[key]=finish
  geo[key].userData.range=key==='stove'?66:near
 }
 mats.dock=material('dock',0xabb673,.061,false)
 mats.nettle=material('nettle',0xbbc59c,.062,false)
 geo.dock.userData.range=near*.78;geo.nettle.userData.range=near*.68
 const links={sack:'bagFar',supply:'supplyFar',slate:'granite',gneiss:'schist',stump:'post',snag:'timber'}
 for(const [key,coarse] of Object.entries(links)){
  const edge={sack:.91,supply:1.14,slate:1.12,gneiss:1.12,stump:.76,snag:.9}[key]*near
  const g=geo[key];g.userData.range=edge
  geo[coarse].userData.beyond=edge;geo[coarse].userData.range=94
  mats[coarse]=mats[key]
 }
 const conifers=dawnCanopy(G,geo,mats,texture,near)
 function close(draw,key,x,y,z,w,h,d,a,tilt=0,roll=0,shade=1){
  draw(geo[key],mats[key],x,y,z,w,h,d,a,tilt,roll,shade)
  if(links[key])draw(geo[links[key]],mats[key],x,y,z,w,h,d,a,tilt,roll,shade)
 }
 // The trial is a crop of the existing forest. Add fallen timber, fresh
 // growth and deadwood with one deterministic seed per tree. No asset
 // affects the gameplay seed used to place trunks and patrols.
 function tree(kit,x,z,w,h,angle,id){
  const {draw,obstacle}=kit,sx=w*1.3,sy=h/18.71
  close(draw,'trunk',x,-.11,z,sx,sy,sx,angle)
  close(draw,'twine',x,-.11,z,sx,sy,sx,angle)
  if(id%2===0)close(draw,'roots',x-.13,-.019,z,1.22,.91,1.28,angle)
  if(id%7===1){
   const u=x+1.43*Math.sin(angle),v=z+1.43*Math.cos(angle)
   close(draw,'stump',u,-.051,v,.86,1.25,.86,-angle)
   obstacle(u,.17,v,.53,.43,.55,wood,'wood')
  }
  if(id%11===3){
   const u=x+1.7,v=z-.77,turn=id%2?0:Math.PI/2
   close(draw,'snag',u,.085,v,.97,.94,.98,turn)
   obstacle(u,.22,v,turn?.5:3.7,.48,turn?3.7:.5,wood,'wood',true)
  }
  if(id%3===1)close(draw,'heath',x-.79,-.045,z-.6,1.2,1.11,1.21,angle)
  const f=.85+.65*EchoGround.hash(id,z,449)
  close(draw,id%3?'bracken':'frond',x+.86,-.036,z+1.4,f,f,f,angle)
  close(draw,'scrap',x+.66,.007,z-.23,1.13,1.11,1.24,-angle)
 }
 function roadside(draw,x,z,a,w,n){
  if(n%4===0)close(draw,'nettle',x-.44,-.017,z-.6,w*2.13,w*1.98,w*2.18,-a)
  if(n%3===1)close(draw,'dock',x-.27,-.01,z+.17,w*2.42,w*2.1,w*2.54,a)
  if(n%4===1)close(draw,'frond',x+.31,-.018,z,w*1.35,w*1.48,w*1.3,a)
  if(n%2===0)close(draw,'tuft',x,-.012,z,w*2.3,w*2.2,w*2.3,a)
  if(n%19===0)close(draw,'gneiss',x+.73,-.036,z-.39,.16*w,.14,.17*w,a)
 }
 function wall(draw,x,z,w,h){
  // Staggered courses with independent wrinkles. A common footprint
  // keeps the barricade aligned with the existing cover node.
  for(let n=0;n<4;n++){
   const count=Math.max(3,Math.round(w/.81))+(n%2)
   const span=w/count
   for(let j=0;j<count;j++){
    const noise=EchoGround.hash(71+n*7+j,z,311)
    const turn=(noise-.5)*.18+(n%2?Math.PI:0)
    close(draw,'sack',x+(j+.5-count/2)*span,h*n/4-.018,z+.067*(noise-.5),
     1.97-n*.052,h*1.59,span*1.53,Math.PI*.5+turn,0,.044*(noise-.5),.84+.34*noise)
   }
  }
 }
 function camp(draw,x,z){
  close(draw,'stove',x,0,z,1.13,.937,1.13,.89)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   close(draw,'supply',x+3,.603*i,z-2+(j-.5)*.778,1.638,1.327,1.51,(.5-i)*.026+j*.016)
  close(draw,'medic',x+2.7,1.204,z-1.75,1.32,1.34,1.32,.24)
  close(draw,'case',x+3.58,1.205,z-2.04,1.54,1.48,1.56,1.39)
 }
 return {geo,mats,near,tree,wall,camp,roadside,close,...conifers}
}

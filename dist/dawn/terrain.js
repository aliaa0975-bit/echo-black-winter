// One height field drives rendering, projectile rays, feet and navigation.
// Each square is split along the same diagonal as the indexed mesh. Bilinear
// interpolation would cause the boots to float on the diagonal of a ridge.
const EchoGround=(()=>{
 const step=2,stride=1024,edge=1024
 const sat=t=>Math.max(0,Math.min(1,t))
 function fade(a,b,t){t=sat((t-a)/(b-a));return t*t*(3-2*t)}
 function hash(i,j,seed){
  let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(seed,21133)
  n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296
 }
 function noise(x,z,seed){
  const i=Math.floor(x),j=Math.floor(z),u=fade(0,1,x-i),v=fade(0,1,z-j)
  return (1-v)*((1-u)*hash(i,j,seed)+u*hash(i+1,j,seed))+v*((1-u)*hash(i,j+1,seed)+u*hash(i+1,j+1,seed))
 }
 function slopes(x,z){
  const n=noise(x/93,z/93,13),e=noise(x/47,z/47,31)
  return n*n*10.4+3.9*e+1.1*noise(x/15,z/15,4)-1.68
 }
 function island(x,z){
  const a=Math.abs(x)
  const coast=fade(627,691,a+noise(x*.011,z*.018,3)*11)
  const urban=1-fade(428,481,a)
  const far=fade(82,174,Math.abs(z))*(z<0?1-urban:1)
  const ridge=slopes(x,z)*fade(5,42,a)*far
  return ridge*(1-coast)-coast*1.67
 }
 function make(fn,plots,adjust=(x,z,h)=>h){
  const heights=new Float32Array(stride*stride)
  heights.fill(NaN)
  // Index only the foundations close enough to affect a given sample.
  const index=new Map()
  for(const {x,z,r=24,feather=36,level=0} of plots){
   let size=r+feather
   for(let i=Math.floor((x-size)/64);i<=Math.floor((x+size)/64);i++)
    for(let j=Math.floor((z-size)/64);j<=Math.floor((z+size)/64);j++){
     const k=i*1000+j
     if(!index.has(k))index.set(k,[])
     index.get(k).push({x,z,r,size,level})
    }
  }
  function node(x,z){
   const i=(x+edge)/step+(z+edge)/step*stride
   if(Number.isFinite(heights[i]))return heights[i]
   let n=fn(x,z),strength=0,level=0
   const near=index.get(Math.floor(x/64)*1000+Math.floor(z/64))
   if(near)for(let b of near){
    const w=1-fade(b.r,b.size,Math.hypot(b.x-x,b.z-z))
    if(w>strength){strength=w;level=b.level}
   }
   const val=Math.fround(adjust(x,z,n+(level-n)*strength))
   if(i>=0&&i<heights.length)heights[i]=val
   return val
  }
  function height(x,z){
   const a=Math.floor(x/step)*step,b=Math.floor(z/step)*step
   const u=(x-a)/step,v=(z-b)/step
   const p=node(a+step,b),q=node(a,b+step)
   if(u+v<1)return (1-u-v)*node(a,b)+u*p+v*q
   return (u+v-1)*node(a+step,b+step)+(1-v)*p+(1-u)*q
  }
  return {node,height}
 }
 return {make,island,noise,hash,fade,slopes,step}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoGround

function dawnMaterials(G){
 const settings=G.prefs
 const library=new Map(),effects=new Map(),size=settings.textures
 G.texture=(name,color=true)=>{
  if(library.has(name))return library.get(name)
  const base='dawn/materials/'
  const path=base+(size<2?'low/':size>2&&!G.device.mobile&&['muddy_tracks','brown_mud_leaves_01','forest_leaves_04'].includes(name)?'large/':'')+name+'.webp'
  const map=loader.load(path)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=Math.min(r.capabilities.getMaxAnisotropy(),[1,2,4,8,16][size])
  if(color)map.colorSpace=T.SRGBColorSpace
  library.set(name,map);return map
 }
 G.finish=(name,color=0xffffff,rough=.72,metal=.025,repeat=1)=>{
  const id=[name,color,rough,metal,repeat].join(':')
  if(effects.has(id))return effects.get(id)
  const source=G.texture(name)
  const map=repeat===1?source:source.clone()
  if(repeat!==1){map.repeat.set(repeat,repeat);map.needsUpdate=true}
  const m=new T.MeshStandardMaterial({map,color,metalness:metal,roughness:rough,
   bumpMap:size>1?map:null,bumpScale:.018})
  effects.set(id,m);return m
 }
 G.materialStats=()=>({maps:library.size,finishes:effects.size})
}

function dawnGround(G,root,soil,road,pathMap,detail,config){
 const h=EchoGround.make(config.height,config.plots,config.adjust)
 const p=c.position,w=G.sky,hi=G.prefs.textures>=2
 function commonMaterial(){
 const mud=G.texture(config.path),nor=G.texture(config.normal,false)
 const arm=config.arm?G.texture(config.arm,false):null
 const secondary=G.texture(config.second),beach=G.texture(config.shore)
 const earth=new T.MeshStandardMaterial({map:soil,normalMap:nor,roughness:.91,metalness:.025})
 earth.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{mud:{value:mud},paths:{value:pathMap},tar:{value:road},gravel:{value:secondary},
   shore:{value:beach},grainTex:{value:detail},surfaceORM:{value:arm||detail},hazeTone:hazeTint,wet:w.wet,
   deposits:w.snow,warmDust:w.dust,lightDir:w.sun,dayTime:w.light,moment:w.time})
  shader.vertexShader='varying vec3 terrainPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainPos=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader=`varying vec3 terrainPos;
    uniform sampler2D mud,paths,tar,gravel,shore,grainTex,surfaceORM;
    uniform vec3 hazeTone,lightDir;
    uniform float wet,deposits,warmDust,dayTime,moment;
    `+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 site=terrainPos.xz;
    vec3 base=texture2D(map,site*.159).rgb;
    vec3 tracks=texture2D(mud,site*.23).rgb;
    vec3 grit=texture2D(grainTex,site*.037).rgb;
    vec3 small=texture2D(grainTex,site*.48).rgb;
    vec2 chart=site/vec2(1600.,2000.)+.5+(grit.rg-.38)*.0026;
    float path=smoothstep(.06,.89,texture2D(paths,chart).r);
    float road=${config.road};
    float bank=${config.coast};
    float cover=${config.cover};
    vec3 tarred=texture2D(tar,site*.122).rgb;
    vec3 orm=texture2D(surfaceORM,site*.23).rgb;
    vec3 ground=mix(base,texture2D(gravel,site*.147).rgb,cover);
    vec3 asphalt=tarred*(.82+.22*grit.b+.4*small.r);
    vec3 trail=tracks*(.86+.29*grit.g+.27*small.r);
    float ruts=1.-smoothstep(.18,.55,abs(abs(site.x)-1.3+sin(site.y*.16)*.14));
    ground=mix(ground,trail,path);
    ground=mix(ground,asphalt,road);
    ground=mix(ground,texture2D(shore,site*.117).rgb,bank);
    float pool=grit.g*.43+grit.r*.49+small.b*.105+.033*ruts;
    float mirror=wet*smoothstep(.56-.095*wet,.615-.095*wet,pool)*(.38+.47*path+.1*road);
    float snow=clamp(deposits*(.35+grit.g+.46*small.r),0.,.97);
    float damp=wet*(.92-.34*bank);
    ground*=.78+.4*grit.g+.31*small.r;
    ground*=(1.-.21*damp-.14*mirror)*${arm?'mix(1.,.45+.55*orm.r,path)':'1.'};
    diffuseColor.rgb*=mix(ground,vec3(.76,.83,.87),snow);
    `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,${arm?'mix(.86,orm.g,path)':'.81'},.66);
    roughnessFactor=clamp(roughnessFactor-.21*damp-.49*mirror+.18*snow,.078,.98);
    `).replace('#include <normal_fragment_maps>',`
    vec3 micro=texture2D(normalMap,site*.23).xyz*2.-1.;
    vec2 scatter=micro.xy*${hi?'.62':'.49'}*(1.-.87*mirror);
    scatter+=mirror*.027*sin(site.yx*117.+moment*4.);
    normal=normalize(normal+mat3(viewMatrix)*vec3(scatter.x,0.,scatter.y));
    `).replace('#include <opaque_fragment>',`
    vec3 worldN=inverseTransformDirection(normal,viewMatrix);
    vec3 eyeRay=normalize(terrainPos-cameraPosition);
    vec3 env=reflect(eyeRay,worldN);
    float fresnel=pow(1.-abs(dot(worldN,eyeRay)),3.);
    // Sky and a distant tree line reflected in shallow water. Near geometry
    // still contributes normal shadowing and specular reflection.
    float rim=texture2D(grainTex,env.xz*2.+site*.007).r*.38;
    float openSky=smoothstep(rim-.042,rim+.023,env.y);
    vec3 reflection=mix(.24*hazeTone,hazeTone*(1.26+env.y*.5),openSky);
    reflection+=vec3(1.,.82,.52)*pow(max(0.,dot(env,lightDir)),72.)*dayTime;
    outgoingLight=mix(outgoingLight,reflection,min(.83,mirror*(.42+.72*fresnel)));
    #include <opaque_fragment>
    `)
 }
 earth.customProgramCacheKey=()=>JSON.stringify([G.index,hi,'ground'])
 return earth
 }
 const earth=(G.trial||G.seasonMode&&G.map.biome==='forest')?dawnDuff(G,pathMap):commonMaterial()
 const sections=new Map(),index=[],step=2,count=32
 for(let i=0;i<count;i++)for(let j=0;j<count;j++){
  const a=i*33+j
  index.push(a,a+33,a+1,a+1,a+33,a+34)
 }
 function patch(x,z){
  const vertices=[],idx=[]
  for(let i=0;i<=count;i++)for(let j=0;j<=count;j++){
   const X=x+j*step,Z=z+i*step
   vertices.push(X,h.node(X,Z),Z)
   if(i===count||j===count)continue
   const k=(i*count+j)*6
   if(config.hole?.(X+1,Z+1))continue
   for(let n=k;n<k+6;n++)idx.push(index[n])
  }
  if(!idx.length)return null
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  const tile=new T.Mesh(geo,earth)
  tile.earth=true;tile.receiveShadow=G.prefs.shadows>0;tile.name='terrain'
  tile.matrixAutoUpdate=false;tile.updateMatrixWorld()
  root.add(tile)
  return tile
 }
 function load(){
  const i=Math.floor(p.x/64),j=Math.floor(p.z/64)
  for(const [key,entry] of sections){
   if(Math.abs(entry.x-i)>2||Math.abs(entry.z-j)>2){
    if(entry.m){root.remove(entry.m);entry.m.geometry.dispose()}
    sections.delete(key)
   }
  }
  for(let x=i-2;x<=i+2;x++)for(let z=j-2;z<=j+2;z++){
   const id=x*1000+z
   if(!sections.has(id))sections.set(id,{x,z,m:patch(x*64,z*64)})
   const {m}=sections.get(id)
   if(m){
    const distance=Math.hypot(x*64+32-p.x,z*64+32-p.z)
    m.visible=distance<184
    if(distance<134)solid.push(m)
   }
  }
 }
 return {load,height:h.height,earth,get count(){return sections.size}}
}

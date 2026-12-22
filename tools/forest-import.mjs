// Offline art pipeline. Run this file from a staging directory containing
// meshoptimizer and verified, unpacked Poly Haven glTFs. No runtime npm.
import fs from 'node:fs'
import path from 'node:path'
import { MeshoptSimplifier as S } from 'meshoptimizer'
await S.ready
const base=process.cwd(),out=process.argv[2],sources={}
const picks=[
 // id, source, local mesh, primitive, triangles close, mobile
 ['slate','rock_moss_set_01',0,0,5480,1150],
 ['gneiss','rock_moss_set_01',1,0,3550,920],
 ['stump','tree_stump_01',0,0,7230,1930],
 ['snag','dead_tree_trunk_02',0,0,8530,2150],
 ['roots','pine_roots',0,0,3170,480],
 ['trunk','fir_tree_01',0,1,5250,732],
 ['twine','fir_tree_01',0,3,850,216],
 ['crown','sprig',0,0,13728,1990],
 ['young','sprig',0,0,4734,924],
 ['spine','fir_tree_01',0,0,21422,21422],
 ['youngSpine','fir_sapling_medium',0,0,8490,8490],
 ['granite','rock_moss_set_01',0,0,132,126],
 ['schist','rock_moss_set_01',1,0,132,126],
 ['post','tree_stump_01',0,0,136,96],
 ['timber','dead_tree_trunk_02',0,0,188,112],
 ['bracken','fern_02',0,0,2384,670],
 ['frond','fern_02',2,0,784,330],
 ['heath','shrub_02',1,0,1760,460],
 ['tuft','grass_medium_02',0,0,436,120],
 ['sack','cement_bag',0,0,844,276],
 ['bagFar','cement_bag',0,0,77,60],
 ['supply','wooden_military_crate',-1,0,5620,1990],
 ['supplyFar','wooden_military_crate',-1,0,420,325],
 ['stove','barrel_03',0,0,1473,588],
 ['medic','medical_box',-1,0,2802,810],
 ['case','ammo_box',-1,0,2104,660],
 ['dock','weed_plant_02',0,0,522,230],
 ['nettle','nettle_plant',0,0,652,189],
 ['scrap','bark_debris_01',0,0,610,112]
]
function source(name){
 if(!sources[name]){
  const key=path.join(base,name,name)
  const file=JSON.parse(fs.readFileSync(key+'.gltf'))
  const fd=fs.openSync(key+'.bin','r')
  function data(index){
   const a=file.accessors[index],b=file.bufferViews[a.bufferView]
   const Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType]
   const stride={SCALAR:1,VEC2:2,VEC3:3}[a.type]
   const arr=new Type(stride*a.count)
   if(fs.readSync(fd,arr,0,arr.byteLength,b.byteOffset+(a.byteOffset||0))!==arr.byteLength)throw Error(name)
   return arr
  }
  sources[name]={file,data}
 }
 return sources[name]
}
function sprigs(name,mobile){
 const bytes=fs.readFileSync(path.join(base,name+(mobile?'-mobile':'')+'.sprigs'))
 const count=bytes.readUInt32LE(0),len=bytes.readUInt32LE(4)
 const read=(offset,n,Type=Float32Array)=>new Type(bytes.buffer,bytes.byteOffset+8+offset*4,n)
 return {xyz:read(0,count*3),n:read(count*3,count*3),uv:read(count*6,count*2),indices:read(count*8,len,Uint32Array)}
}
// Preserve every branch end on both profiles. Generic triangle pruning
// erases slender supporting limbs first. Resample the original closed
// rings along each bough and connect them as tapering triangular stems.
function boughs({xyz,uv,n,indices},mobile){
 const positions=[],normals=[],tex=[],faces=[]
 const count=xyz.length/3,parent=Array.from({length:count},(_,i)=>i)
 function find(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 for(let i=0;i<indices.length;i+=3){
  const p=find(indices[i]);parent[find(indices[i+1])]=p;parent[find(indices[i+2])]=p
 }
 const groups=new Map()
 for(let i=0;i<count;i++){
  const id=find(i)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(i)
 }
 for(const ids of groups.values()){
  const size=ids.length>100?12:ids.length>15?5:3
  const samples=ids.length/size
  if(!Number.isInteger(samples))throw Error('ring size '+ids.length)
  const steps=ids.length>100?12:Math.max(1,Math.ceil((samples-1)/(mobile?4:2)))
  const sides=ids.length>100?7:3
  for(let j=0;j<=steps;j++){
   const a=Math.round(j/steps*(samples-1))*size
   const base=positions.length/3,center=[0,0,0]
   for(let k=0;k<size;k++)for(let l=0;l<3;l++)center[l]+=xyz[ids[a+k]*3+l]/size
   // The first row of some glTF sections has an unwelded texture seam.
   const start=ids[a],radial=[xyz[start*3]-center[0],xyz[start*3+1]-center[1],xyz[start*3+2]-center[2]]
   const radius=Math.hypot(...radial)
   for(let k=0;k<sides;k++){
    const i=ids[a+Math.floor(k*size/sides)]
    const scale=ids.length>100?1.35:Math.min(2.7,1.36+.0048/Math.max(.001,radius))
    for(let l=0;l<3;l++){
     positions.push(center[l]+(xyz[i*3+l]-center[l])*scale)
     normals.push(n[i*3+l])
    }
    tex.push(j/steps,.14+.71*k/sides)
    if(j){
     const p=base+k,q=base+(k+1)%sides
     faces.push(p-sides,q-sides,q,p-sides,q,p)
    }
   }
  }
 }
 return {xyz:new Float32Array(positions),uv:new Float32Array(tex),n:new Float32Array(normals),indices:new Uint32Array(faces)}
}
function composite(asset){
 const {file,data}=source(asset),xyz=[],uv=[],n=[],indices=[]
 for(const node of file.nodes){
  if(node.mesh==null)continue
  if(node.rotation||node.scale)throw Error('unapplied transform '+asset)
  const p=file.meshes[node.mesh].primitives[0],v=data(p.attributes.POSITION),base=xyz.length/3
  for(const i of data(p.indices))indices.push(base+i)
  for(let i=0;i<v.length;i++)xyz.push(v[i]+(node.translation?.[i%3]||0))
  uv.push(...data(p.attributes.TEXCOORD_0));n.push(...data(p.attributes.NORMAL))
 }
 return {xyz:new Float32Array(xyz),uv:new Float32Array(uv),n:new Float32Array(n),indices:new Uint32Array(indices)}
}
function assemble(name,asset,mesh,part,mobile){
 if(mesh===-1)return composite(asset)
 if(asset==='sprig')return sprigs(name,mobile)
 const {file,data}=source(asset),m=file.meshes[mesh].primitives[part]
 return {xyz:data(m.attributes.POSITION),uv:data(m.attributes.TEXCOORD_0),n:data(m.attributes.NORMAL),indices:Uint32Array.from(data(m.indices))}
}
for(const mobile of [false,true]){
 const parts=[],manifest={}
 let offset=0
 function add(array){parts.push(Buffer.from(array.buffer,array.byteOffset,array.byteLength));offset+=array.byteLength}
 for(const [name,asset,mesh,part,fine,lite] of picks){
  const target=mobile?lite:fine
  let {xyz,uv,n,indices}=assemble(name,asset,mesh,part,mobile)
  if(name==='spine'||name==='youngSpine')({xyz,uv,n,indices}=boughs({xyz,uv,n,indices},mobile))
  if(indices.length>target*3){
   const [small]=S.simplifyWithAttributes(indices,xyz,3,n,3,[.035,.035,.035],null,target*3,.44,['Permissive','Prune'])
   indices=small
  }
  const [remap,count]=S.compactMesh(indices)
  if(!count||count>65535)throw Error(name)
  const p=new Float32Array(count*3),normals=new Int8Array(count*3),st=new Float32Array(count*2)
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  for(let i=0;i<remap.length;i++){
   const k=remap[i]
   if(k>=count)continue
   for(let j=0;j<3;j++){
    const x=xyz[i*3+j]
    p[k*3+j]=x
    min[j]=Math.min(x,min[j]);max[j]=Math.max(x,max[j])
    normals[k*3+j]=Math.round(127*n[i*3+j])
   }
   st[k*2]=uv[i*2];st[k*2+1]=1-uv[i*2+1]
  }
  const positions=Uint16Array.from(p,(x,i)=>Math.round((x-min[i%3])/(max[i%3]-min[i%3])*65535))
  const tex=Uint16Array.from(st,x=>Math.round(Math.min(1,Math.max(0,x))*65535))
  manifest[name]={offset,min,max,count,length:indices.length}
  console.log(mobile?'mobile':'full',name,count,indices.length/3,max.map((x,i)=>(x-min[i]).toFixed(2)).join('x'))
  add(positions);add(tex);add(normals)
  if(offset%2)add(Uint8Array.of(0))
  add(Uint16Array.from(indices))
 }
 const header=Buffer.from(JSON.stringify(manifest))
 const size=Buffer.alloc(4);size.writeUInt32LE(header.length)
 fs.writeFileSync(path.join(out,mobile?'forest-mobile.bin':'forest.bin'),Buffer.concat([size,header,Buffer.alloc(header.length%2),...parts]))
}

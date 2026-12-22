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
 ['bracken','fern_02',0,0,2384,670],
 ['frond','fern_02',2,0,784,330],
 ['heath','shrub_02',1,0,1760,460],
 ['tuft','grass_medium_02',0,0,436,120],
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
for(const mobile of [false,true]){
 const parts=[],manifest={}
 let offset=0
 function add(array){parts.push(Buffer.from(array.buffer,array.byteOffset,array.byteLength));offset+=array.byteLength}
 for(const [name,asset,mesh,part,fine,lite] of picks){
  const {file,data}=source(asset)
  const target=mobile?lite:fine
  const m=file.meshes[mesh].primitives[part]
  const xyz=data(m.attributes.POSITION),uv=data(m.attributes.TEXCOORD_0),n=data(m.attributes.NORMAL)
  let indices=Uint32Array.from(data(m.indices))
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

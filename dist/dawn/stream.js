// A material batch owns immutable transforms and a compact GPU prefix.
// A whole building changes detail as a single cluster about its centre.
// It never loses its roof before the rest of its facade. Doors and bullet
// proxies live in the independent physics stream.
function dawnStream(G,root,air,types){
 const p=c.position,vegetation=G.prefs.vegetation,quality=G.prefs.preset
 const pose=new T.Object3D(),tint=new T.Color()
 const {flint,crag,grass,fern,bush,leaves,pine,distantPine,distantFir}=types
 const canopy=[63,73,87,99,114][vegetation],needleRange=[19,25,33,44,57][vegetation]
 const fineRange=[31,37,45,56,67][quality],brush=[18,25,33,42,51][vegetation]
 const statistics={resident:0,submitted:0,detail:0,coarse:0,queries:0,hidden:0}
 G.streamStats=statistics
 function range(geo){
  if(geo.userData.range)return geo.userData.range
  if(geo===leaves)return needleRange
  if(geo===pine||geo===distantPine)return canopy
  if(geo===grass||geo===bush||geo===fern)return brush
  if(geo===flint)return brush*.79
  if(geo===crag)return 137
  if(geo===shadeGeo)return 42
  return 99
 }
 function batches(foundation){
  const group=new T.Group(),entries=new Map(),clusters=[]
  let cluster=null
  function section(x,z,detail){
   cluster=detail==null?null:{x,z,detail}
   if(cluster)clusters.push(cluster)
  }
  function record(geo,m,shade){
   const key=m.id*100000+geo.id
   let b=entries.get(key)
   if(!b)entries.set(key,b={geo,m,items:[],colored:false})
   b.items.push({matrix:pose.matrix.clone(),shade,cluster})
   if(shade!==1)b.colored=true
  }
  function draw(geo,m,x,y,z,w,h,d,turn=0,tilt=0,roll=0,shade=1){
   if(typeof m==='number')m=mats[m]??=new T.MeshLambertMaterial({color:m})
   y+=foundation(x,z)
   pose.position.set(x,y,z);pose.rotation.set(tilt,turn,roll,'YXZ')
   pose.scale.set(w,h,d);pose.updateMatrix()
   record(geo,m,shade)
   if(geo===leaves&&distantPine)record(distantPine,distantFir,shade)
  }
  function finish(){
   const packed=[]
   for(const {geo,m,items,colored} of entries.values()){
    const n=items.length
    const matrix=new Float32Array(n*16),tones=colored?new Float32Array(n):null
    const membership=[],limit=range(geo)
    const batch=new T.InstancedMesh(geo,m,n)
    batch.matrixAutoUpdate=false
    for(let i=0;i<n;i++){
     const item=items[i]
     item.matrix.toArray(matrix,i*16)
     membership.push(item.cluster)
     if(colored)tones[i]=item.shade
    }
    if(colored)batch.setColorAt(0,tint.setScalar(1))
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(air.shadow&&(m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshStandardMaterial)){
     batch.receiveShadow=true
     batch.castShadow=geo!==flint&&geo!==grass&&geo!==fern&&geo!==distantPine&&!geo.userData.skipShadow
     if(m.userData.depth)batch.customDepthMaterial=m.userData.depth
    }
    packed.push({batch,n,matrix,tones,membership,limit2:limit*limit,far:geo===distantPine})
    group.add(batch)
   }
   entries.clear()
   group.matrixAutoUpdate=false
   root.add(group)
   return {group,packed,clusters}
  }
  return {draw,finish,section}
 }
 const bounds=new T.Sphere(),tmp=new T.Matrix4()
 function compact(tiles){
  statistics.resident=statistics.submitted=statistics.detail=statistics.coarse=0
  for(const tile of tiles){
   for(const v of tile.clusters){
    const d=(p.x-v.x)**2+(p.z-v.z)**2
    v.use=v.detail?d<=fineRange*fineRange:d>fineRange*fineRange&&d<111*111
    if(v.use)statistics[v.detail?'detail':'coarse']++
   }
   for(const item of tile.packed){
    const {batch,n,matrix,tones,membership,limit2,far}=item
    let at=0
    statistics.resident+=n
    const arr=batch.instanceMatrix.array
    for(let i=0;i<n;i++){
     const st=i*16,v=membership[i]
     if(v){
      if(!v.use)continue
     }else{
      const d=(p.x-matrix[st+12])**2+(p.z-matrix[st+14])**2
      if(d>limit2||far&&d<=needleRange*needleRange)continue
      if(batch.geometry.userData.beyond&&d<=batch.geometry.userData.beyond**2)continue
     }
     for(let j=0;j<16;j++)arr[16*at+j]=matrix[st+j]
     if(tones)batch.setColorAt(at,tint.setScalar(tones[i]))
     at++
    }
    batch.count=at;batch.visible=at>0
    statistics.submitted+=at
    if(!at)continue
    batch.instanceMatrix.needsUpdate=true
    if(tones)batch.instanceColor.needsUpdate=true
    // Rebuild the sphere for the compacted prefix, even if its size stayed
    // unchanged. Three's frustum test can then safely reject whole batches.
    if(!batch.geometry.boundingSphere)batch.geometry.computeBoundingSphere()
    const s=batch.boundingSphere??=new T.Sphere()
    s.makeEmpty()
    for(let i=0;i<at;i++){
     tmp.fromArray(arr,i*16)
     s.union(bounds.copy(batch.geometry.boundingSphere).applyMatrix4(tmp))
    }
    if(far||batch.geometry===leaves||batch.geometry===grass||batch.geometry.userData.gust)s.radius+=1
   }
  }
 }
 function release(tile){
  for(const batch of tile.group.children)batch.dispose()
  root.remove(tile.group)
 }
 return {batches,compact,release}
}

// A broad phase for movement and line tests. The terrain, moving leaves of
// doors and destructible glass require exact tests outside the static grid.
function dawnGrid(G){
 const grid=new Map(),opaque=[],misc=[],p=c.position
 const ray=new T.Raycaster(),dir=new V(),tip=new V()
 const seen=new Set()
 function clear(){grid.clear();opaque.length=misc.length=0}
 function register(m){
  const {x,z}=m.position,w=m.scale.x/2,d=m.scale.z/2
  if(Math.abs(x-p.x)>97+w||Math.abs(z-p.z)>97+d)return
  solid.push(m)
  for(let i=Math.floor((x-w-.65)/5);i<=Math.floor((x+w+.65)/5);i++)
   for(let j=Math.floor((z-d-.65)/5);j<=Math.floor((z+d+.65)/5);j++){
    const k=i*1000+j
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(m)
   }
  if(m.scale.y>1.93&&Math.max(w,d)>1.18&&Math.hypot(x-p.x,z-p.z)<42+Math.max(w,d))opaque.push(m)
 }
 function fixed(list){misc.push(...list)}
 function sight(from,to){
  dir.subVectors(to,from)
  const span=dir.length()
  if(span<.22)return false
  seen.clear()
  const steps=Math.ceil(Math.max(Math.abs(dir.x),Math.abs(dir.z))/.91)
  for(let n=0;n<=steps;n++){
   const t=n/Math.max(1,steps)
   const k=Math.floor((from.x+t*dir.x)/5)*1000+Math.floor((from.z+t*dir.z)/5)
   if(seen.has(k))continue
   seen.add(k)
   const pieces=grid.get(k)
   if(pieces)for(const m of pieces)if(!m.dead&&DawnTactics.segmentShielded(from,to,m))return true
  }
  ray.set(from,dir.multiplyScalar(1/span));ray.far=span-.081
  for(const q of G.props.nearby.values()){
   if(q.box.fragile!=='glass'&&!q.box.dead&&ray.intersectObject(q.box,false).length)return true
  }
  return ray.intersectObjects(misc,false).length!==0
 }
 // Only hide a body if every corner of its conservative box is behind
 // the SAME opaque solid. A window or gap must never make it disappear.
 function hidden(point){
  if(p.distanceToSquared(point)<49)return false
  G.streamStats.queries++
  for(const m of opaque){
   if(!DawnTactics.segmentShielded(p,point,m))continue
   let blocked=true
   for(let i=0;i<8;i++){
    tip.set(point.x+(i&1?.91:-.91),point.y+(i&2?2.21:-.12),point.z+(i&4?.91:-.91))
    if(!DawnTactics.segmentShielded(p,tip,m)){blocked=false;break}
   }
   if(blocked){G.streamStats.hidden++;return true}
  }
  return false
 }
 G.visibility={sight,hidden}
 return {grid,register,clear,fixed,sight}
}

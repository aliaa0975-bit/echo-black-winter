// The V87 body solver owns fall timing, joint limits, barrage impulses and
// wall constraints. These probes supply its eight contact regions with the
// dressed mesh and its extra sleeve bindings, including face, pack and boots.
function echoLanding(G){
 const cache=new WeakMap(),pads=new Map(),tmp=new T.Matrix4(),pt={x:0,y:0,z:0}
 const {min,max,abs}=Math
 function region(j){
  if(j===2)return 1
  if(j>=5&&j<=10)return j<8?j===7?3:2:j===10?5:4
  if(j>=3)return 6+(j-3)%2
  return 0
 }
 function cloud(g){
  if(cache.has(g))return cache.get(g)
  const {position,skinIndex,skinWeight}=g.attributes
  const p=position.array,n=position.count,ids=skinIndex?.array,w=skinWeight?.array
  const zone=new Uint8Array(n),groups=new Uint16Array(n)
  const selection=new Set(),best=new Int32Array(84),height=new Float64Array(84)
  for(let i=0;i<n&&ids;i++){
   const offset=4*i
   let j=offset
   for(let k=1;k<4;k++)if(w[k+offset]>w[j])j=k+offset
   zone[i]=region(ids[j])
   groups[i]=ids[j]*4+min(3,Math.floor(w[j]*4))
  }
  // For each main joint and each class of flexible weights, retain the
  // outermost vertices in 26 directions. Prepared once per shared LOD.
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
   if(!x&&!y&&!z)continue
   height.fill(-Infinity);best.fill(-1)
   for(let i=0,k=0;i<n;i++,k+=3){
    const dot=x*p[k]+y*p[k+1]+z*p[k+2],s=groups[i]
    if(dot>height[s]){height[s]=dot;best[s]=i}
   }
   for(const index of best)if(index>=0)selection.add(index)
  }
  const row={p,n,ids,w,zone,samples:Uint32Array.from(selection)}
  cache.set(g,row)
  return row
 }
 function boots(a){
  const h=a.human
  if(!pads.has(h.boot))pads.set(h.boot,h.soles.map((foot,i)=>foot.map(
   p=>new V(p[0]-.105*(2*i-1),p[1]-.128,p[2]-.01))))
  return pads.get(h.boot)
 }
 const skin=new Float64Array(21*16)
 function probe(a,all=false){
  const h=a.human
  const lows=h.gaps??=new Float64Array(8)
  lows.fill(Infinity)
  a.root.updateWorldMatrix(true,true)
  const sk=a.skin.skeleton
  for(let i=0;i<sk.bones.length;i++)tmp.multiplyMatrices(sk.bones[i].matrixWorld,sk.boneInverses[i]).toArray(skin,i*16)
  const exact=all&&(a.position.distanceToSquared(c.position)<24*24||clock-a.down>=a.fallDuration)
  const altitude=a.position.y
  const check=(x,y,z,where)=>{
   if(y-altitude-.65>=lows[where])return
   pt.x=x;pt.z=z;pt.y=altitude
   const floor=G.floor(pt)
   const gap=y-altitude-clamp(floor-altitude,-.65,.65)
   lows[where]=min(lows[where],gap)
  }
  const {p,n,ids,w,zone,samples}=cloud(a.skin.geometry)
  for(let k=0,N=exact?n:samples.length;k<N;k++){
   const i=exact?k:samples[k],j=i*3,x=p[j],y=p[j+1],z=p[j+2]
   let X=0,Y=0,Z=0
   for(let l=4*i;l<4*i+4;l++){
    const weight=w[l]
    if(!weight)continue
    const u=ids[l]*16
    X+=weight*(skin[u]*x+skin[u+4]*y+skin[u+8]*z+skin[u+12])
    Y+=weight*(skin[u+1]*x+skin[u+5]*y+skin[u+9]*z+skin[u+13])
    Z+=weight*(skin[u+2]*x+skin[u+6]*y+skin[u+10]*z+skin[u+14])
   }
   check(X,Y,Z,zone[i])
  }
  function rigid(mesh,where){
   const m=mesh.matrixWorld.elements,{p,samples,n}=cloud(mesh.geometry)
   for(let k=0,N=exact?n:samples.length;k<N;k++){
    const i=exact?k:samples[k]
    const j=i*3,x=p[j],y=p[j+1],z=p[j+2]
    check(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],where)
   }
  }
  rigid(h.face.face,1)
  rigid(h.pack,0)
  // The caller adjusts the rig in local space, distances above were world.
  for(let i=0;i<lows.length;i++)lows[i]/=a.scale.y
  return lows
 }
 return {probe,boots}
}

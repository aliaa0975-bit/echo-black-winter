// Two Soldier outfits by doctortex. Adapted under CC BY 4.0, see credits.txt.
// Extra palette entries share animated joints with the existing rig. The
// neutral T poses can therefore keep their own inverse binds for sleeves
// while the wrist, glove, watch and rifle stay in the original grip space.
function echoUniform(bank){
 const {table,read}=bank
 const byModel=table.bodies.map(({offset,count,indices,sleeve,ao})=>{
  function take(Type,n){
   const result=read(Type,offset,n)
   offset+=Type.BYTES_PER_ELEMENT*n
   return result
  }
  const index=take(Uint16Array,indices)
  const point=take(Int16Array,3*count)
  const uv=take(Uint16Array,2*count)
  const joints=take(Uint8Array,4*count)
  const weights=take(Uint8Array,4*count)
  const bind=[]
  for(let i=0;i<2;i++){
   const [base,mid,axis,fore]=sleeve[i].map(v=>new V().fromArray(v))
   const q=new T.Quaternion().setFromUnitVectors(axis.normalize(),elbowBind[i].clone().normalize())
   const v=gripBind[i].clone().add(new V(0,.96,0)).sub(base).sub(elbowBind[i]).normalize()
   const d=new T.Quaternion().setFromUnitVectors(fore.normalize().applyQuaternion(q),v)
   const inverse=(r,p)=>new T.Matrix4().makeRotationFromQuaternion(r)
     .multiply(new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))
   bind[i]=inverse(q,base)
   bind[i+2]=inverse(d.multiply(q),mid)
  }
  return {count,index,point,uv,joints,weights,bind,occlusion:read(Uint8Array,ao,count)}
 })
 function dress(a,h){
  h.model=h.style>=4?1:0
  const sk=a.skin.skeleton
  const bones=sk.bones.slice(0,17).concat(a.arms,a.elbows)
  const inverse=sk.boneInverses.slice(0,17).concat(byModel[h.model].bind)
  a.skin.bind(new T.Skeleton(bones,inverse),new T.Matrix4())
  sk.dispose()
 }
 function sew(h,g){
  const {index,count,point,uv,weights,joints,occlusion}=byModel[h.model]
  const {xyz,color,tags,skin,weights:weight,indices,garmentUV}=g
  // Re-dye the photographic winter fabric for wet woodland, preserving
  // the pattern. Occlusion uses the fitted garment in bind space.
  const dye=[[.228,.281,.195],[.249,.247,.189],[.148,.206,.167],[.196,.211,.204],[.308,.392,.305],[.434,.381,.284]][h.style]
  const offset=xyz.length/3
  for(let i=0;i<count;i++){
   const j=i*3
   xyz.push(point[j]/16000,point[j+1]/16000,point[j+2]/16000)
   const bounce=.39+.61*occlusion[i]/255
   color.push(bounce*dye[0],bounce*dye[1],bounce*dye[2])
   tags.push(20+h.model)
   garmentUV.push(uv[2*i]/65535,uv[2*i+1]/65535)
   for(let k=i*4;k<i*4+4;k++){
    skin.push(joints[k])
    weight.push(weights[k]/255)
   }
  }
  for(let i of index)indices.push(offset+i)
 }
 return {dress,sew}
}

// Fit the owner's two CC BY 4.0 doctortex characters to the existing ECHO skeleton.
// Original bind spaces remain intact at the elbows. See README and credits.
'use strict'
const fs = require('node:fs')
const {join} = require('node:path')
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const {createCanvas, loadImage} = require('@napi-rs/canvas')
const T = require('../../dist/three.js')
const {smoothstep:smooth, clamp, lerp} = T.MathUtils
const [folder, field, sand, dest] = process.argv.slice(2)
assert(dest, 'Use Doctortex/ field-uniform.json soldier.glb dest')
const source = [
  [field, null, [0,1]],
  [sand, 'bd5ae63be9cc316452b6c6af0b784fc54f7fd5957dae71c66d4d0bd6134f1c01', [8, 7]]
]
// The other outfit is the owner's 68-joint FBX of the creator's alternate
// Soldier. Blender exports rest pivots and UV-indexed garment data only.
function readField(file) {
  const {points,names,parts,source}=JSON.parse(fs.readFileSync(file,'utf8'))
  assert.equal(source,'9aabd72b9a36da355c32ef81ec03bfddc44be26b4c8e6867e59a3454774ac50e')
  assert.equal(names.length,68)
  const maps=[
    ['Topmat_Image_6.png','0540878751dd9bf5a6ba34b47821d0bf7056bb48e549ed069212a0707b7123fb'],
    ['Topmat_Image_7.png','e3d8db3643f1fe53b75a9ddc4e1c3d55efebad24aa0a037fb46b001b64d7f95d'],
    ['Bottommat_Image_8.png','8a665d31e1ca903a7420e24d0502afb61f2ffa34f4ecaaf2d2669855af5fec3a'],
    ['Bottommat_Image_9.png','4df6851fdf53698e938f593aadae5b727cf559954c7a50c32195c0b13d2c2d70']
  ]
  const meshes=parts.map((p,i)=>({primitives:[{material:i,attributes:p,indices:p.indices}]}))
  const materials=parts.map((_,i)=>({pbrMetallicRoughness:{baseColorTexture:i*2},normalTexture:i*2+1}))
  return {names,point:name=>new T.Vector3().fromArray(points[name]).multiplyScalar(.01),
    image:i=>checked([join(folder,maps[i][0]),maps[i][1]]),values:rows=>i=>rows[i],
    doc:{meshes,materials,asset:{extras:{title:'Soldier (field)'}},accessors:null}}
}
function checked([path, digest]) {
  const b = fs.readFileSync(path)
  assert.equal(createHash('sha256').update(b).digest('hex'), digest)
  return b
}
function readGLB(item) {
  const data = checked(item)
  const bytes = data.readUInt32LE(12)
  const doc = JSON.parse(data.subarray(20, 20+bytes))
  const block = i => {
    const view = doc.bufferViews[i]
    const p = 28+bytes+(view.byteOffset||0)
    return data.subarray(p, p+view.byteLength)
  }
  const image = t => block(doc.images[doc.textures[t.index].source].bufferView)
  const values = i => {
    const {componentType, type, bufferView, count, byteOffset=0} = doc.accessors[i]
    const size = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4, MAT4:16}[type]
    const C = {5121:Uint8Array, 5123:Uint16Array, 5125:Uint32Array, 5126:Float32Array}[componentType]
    const buf = block(bufferView)
    const stride = doc.bufferViews[bufferView].byteStride || size*C.BYTES_PER_ELEMENT
    assert.equal(stride, size*C.BYTES_PER_ELEMENT)
    assert(byteOffset+count*stride <= buf.byteLength)
    const a = new C(buf.buffer, buf.byteOffset+byteOffset, count*size)
    return i => a.subarray(size*i,size*(i+1))
  }
  const s = doc.skins[0], inverse = values(s.inverseBindMatrices)
  const names = s.joints.map(n=>doc.nodes[n].name.split(':').pop().replace(/_0\d*$/,''))
  const point = name => {
    const i = names.indexOf(name)
    assert(i > 0, name)
    const matrix = new T.Matrix4().fromArray(inverse(i)).invert()
    return new T.Vector3().setFromMatrixPosition(matrix).multiplyScalar(.01)
  }
  return {doc,values,names,point,image}
}

const payload = [], index = {schema:1, bodies:[]}
let at = 0
function emit(arr) {
  const b = Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)
  payload.push(b)
  at += b.length
}
const edge = 640, pad = 5
const atlas = [createCanvas(2*edge,2*edge), createCanvas(2*edge,2*edge)]
async function tile(img, slot, normal) {
  const x = slot%2*edge, y = (slot>>1)*edge
  const ctx = atlas[+normal].getContext('2d')
  ctx.fillStyle = normal?'#8080ff':'#515449'
  ctx.fillRect(x,y,edge,edge)
  if(!img) return
  const map = await loadImage(img)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const a = x+pad, b = y+pad, d = edge-2*pad
  ctx.drawImage(map,a,b,d,d)
  for(const side of [0,1]){
    ctx.drawImage(map,side*(map.width-1),0,1,map.height,x+side*(edge-pad),b,pad,d)
    ctx.drawImage(map,0,side*(map.height-1),map.width,1,a,y+side*(edge-pad),d,pad)
  }
}
function scaleAlong(p,axis,scale) {
  return p.addScaledVector(axis,p.dot(axis)*(scale-1))
}
function byHeight(y, points) {
  for(let i=1;i<points.length;i++){
    const [x,v]=points[i-1], [u,w]=points[i]
    if(y<u||i===points.length-1)return lerp(v,w,(y-x)/(u-x))
  }
}
function fit(model, kind) {
  const sleeve = [],leg = [],spine = model.point('Hips')
  const byName = name => {
    if(/UpLeg|Leg|Foot|Toe/.test(name)){
      const base = name.startsWith('Right')?5:8
      return base+(/UpLeg/.test(name)?0:/Foot|Toe/.test(name)?2:1)
    }
    if(/Arm|Hand/.test(name)){
      return 17+(name.startsWith('Left')?1:0)+(/ForeArm|Hand/.test(name)?2:0)
    }
    return name==='Hips'?0:1
  }
  for(let i=0;i<2;i++){
    const j = 2*i-1, point = name => model.point((i?'Left':'Right')+name)
    const top = point('Arm'), elbow = point('ForeArm'), wrist = point('Hand')
    const upper = elbow.clone().sub(top), lower = wrist.clone().sub(elbow)
    const shoulder = new T.Vector3(.21*j,1.48,-.05)
    const toElbow = i ? new T.Vector3(-.097,-.227,.183) : new T.Vector3(-.033,-.227,.132)
    const toPalm = (i ? new T.Vector3(-.096,1.4,.489) : new T.Vector3(-.111,1.38,.282))
      .sub(shoulder).sub(toElbow)
    const len = toElbow.length(), fore = toPalm.length()*.862
    const reach = upper.length(), span = lower.length()
    upper.normalize()
    lower.normalize()
    const socket = shoulder.clone().addScaledVector(upper,len)
    sleeve.push({top,elbow,wrist,upper,lower,shoulder,socket,len,reach,fore,span})
    leg.push([point('Foot'),point('Leg'),point('UpLeg')])
  }
  // Smoothly warp the source A or T pose into ECHO limb lengths, without
  // bending already skinned vertices a second time at the elbow.
  function transform(p, coat, rig) {
    const {x,y,z}=p,side=x>0?1:0, s=2*side-1
    const [ankle,knee,hip]=leg[side]
    const {top,elbow,upper,lower,shoulder,socket,len,reach,fore,span}=sleeve[side]
    const neck = kind?1.559:1.546
    const height=byHeight(y,[[ankle.y,.128],[knee.y,.535],[hip.y,.90],[spine.y,.965],[top.y,1.48],[neck,1.535]])
    if(!coat){
      const tuck=1-smooth(height,.16,.267)
      const shank=1-smooth(height,.735,.926)
      const sample=k=>byHeight(y,[ankle,knee,hip].map(p=>[p.y,p[k]]))
      const dx=(x-sample('x'))*(.962-.45*tuck)
      const dz=(z-sample('z'))*(.939-.47*tuck)
      p.set(lerp(x*1.011,.105*s+dx,shank), Math.max(.15,height),
        lerp((z-spine.z*.64)*.97,dz+.01*(1-smooth(height,.131,.536)),shank))
      return
    }
    const beam=p.clone().sub(top)
    const a=beam.dot(upper),b=p.clone().sub(elbow).dot(lower)
    const sleeveWeight=smooth(a,-.069,.093)*smooth(Math.abs(x),.108,.202)*
       (1-smooth(beam.clone().addScaledVector(upper,-a).length(),.173,.285))
    const shirt=p.clone()
    const stripe=kind?.995:1.016
    const hem=1-smooth(height,.896,1.018)
    const topShift=(kind?-.008:-.003)*smooth(height,.978,1.4)
    const vest=smooth(height,.877,1.069)*(1-smooth(height,1.369,1.486))*(kind?1:.82)
    const shoulderFall=.021*smooth(Math.abs(x),.103,.19)*smooth(height,1.413,1.528)
    shirt.set(x*(stripe+.035*hem-.113*vest),Math.min(height,1.555)-shoulderFall,
      z*(1-.258*vest)+(kind?-.01:-.011)+topShift)
    const high=scaleAlong(beam.clone(),upper,len/reach).add(shoulder)
    const low=scaleAlong(p.clone().sub(elbow),lower,fore/span).add(socket)
    const elbowT=smooth(b,-.055,.055)
    p.copy(shirt).lerp(high.lerp(low,elbowT),sleeveWeight)
    // Keep the armpit with the chest and share the cloth over the elbow.
    const sleevePin=sleeveWeight*smooth(a,-.008,.082)
    const elbowLoad=smooth(b,-.058,.062)
    const amount=[...rig.entries()].reduce((x,[k,w])=>x+(k>=17?w:0),0)
    const coverage=clamp(.48*amount+.52*sleevePin,0,1)
    if(coverage>.001){
      const hi=17+side,lo=19+side
      const adjust=(rig.get(lo)||0)/Math.max(.0001,amount)
      const mix=lerp(elbowLoad,adjust,.38*smooth(amount,.1,.92))
      rig.clear()
      rig.set(1,1-coverage)
      rig.set(hi,coverage*(1-mix))
      rig.set(lo,coverage*mix)
    }
  }
  return {sleeve,transform,byName}
}

async function addBody(item, kind) {
  const m=kind?readGLB(item):readField(item[0]), rig=fit(m,kind)
  const points=[],uv=[],indices=[],joint=[],weights=[]
  const sleeve=rig.sleeve.map(({shoulder,socket,upper,lower}) =>
    [shoulder,socket,upper,lower].map(v=>v.toArray().map(x=>+x.toFixed(7))))
  for(const [garment,num] of item[2].entries()){
    const coat=garment===0
    const slot=kind*2+garment
    const p=m.doc.meshes[num].primitives[0],mat=m.doc.materials[p.material]
    await tile(m.image(mat.pbrMetallicRoughness.baseColorTexture),slot,false)
    await tile(mat.normalTexture!=null?m.image(mat.normalTexture):null,slot,true)
    const attr=key=>m.values(p.attributes[key]), pos=attr('POSITION'), tex=attr('TEXCOORD_0')
    const j=attr('JOINTS_0'),w=attr('WEIGHTS_0')
    const tri=m.values(p.indices),n=kind?m.doc.accessors[p.indices].count:p.indices.length,used=new Map()
    const put=v=>{
      if(used.has(v))return used.get(v)
      const dst=points.length/3
      const point=new T.Vector3().fromArray(pos(v)).multiplyScalar(.01)
      const blend=new Map()
      for(let i=0;i<4;i++){
        if(w(v)[i]<.0001)continue
        let id=rig.byName(m.names[j(v)[i]])
        // Tuck the pants into the field boots above the ankle seam.
        if(id===7||id===10) id--
        blend.set(id,(blend.get(id)||0)+w(v)[i])
      }
      rig.transform(point,coat,blend)
      points.push(...point.toArray().map(x=>{
        assert(Number.isFinite(x)&&Math.abs(x)<2)
        return Math.round(x*16000)
      }))
      const pairs=[...blend].sort((a,b)=>b[1]-a[1]).slice(0,4)
      let remain=255,total=pairs.reduce((n,v)=>n+v[1],0)
      assert(total>.95)
      for(let i=0;i<4;i++){
        const [b,v]=pairs[i]||[0,0],value=i===pairs.length-1?remain:Math.min(remain, Math.round(v*255/total))
        joint.push(b)
        weights.push(value)
        remain-=value
      }
      assert.equal(remain,0)
      const [u,t]=tex(v),cell=k=>Math.round(65535*(pad/edge+(1-2*pad/edge)*clamp(k,0,1))/2)
      uv.push((slot%2)*32767+cell(u),(slot>>1)*32767+cell(t))
      used.set(v,dst)
      return dst
    }
    for(let k=0;k<n;k+=3){
      const range=[0,1,2].map(i=>tri(k+i)[0])
      const y=range.reduce((a,v)=>a+pos(v)[1],0)/3
      // Exclude hidden geometry from the original boots and neck/head.
      if(coat?y>(kind?157:155.6):y<17.7)continue
      indices.push(...range.map(put))
    }
  }
  const count=points.length/3
  assert.equal(uv.length,2*count)
  assert.equal(weights.length,4*count)
  index.bodies.push({offset:at,count,indices:indices.length,sleeve})
  emit(new Uint16Array(indices))
  emit(new Int16Array(points))
  emit(new Uint16Array(uv))
  emit(new Uint8Array(joint))
  emit(new Uint8Array(weights))
  console.log(m.doc.asset.extras.title,count,'vertices',indices.length/3,'triangles')
}
async function main() {
  fs.mkdirSync(dest,{recursive:true})
  await addBody(source[0],0)
  await addBody(source[1],1)
  const head=JSON.stringify(index)
  const len=(head.length+3)&~3
  const b=Buffer.alloc(4+len,32)
  b.writeUInt32LE(len)
  b.write(head,4)
  fs.writeFileSync(join(dest,'body.bin'),Buffer.concat([b,...payload]))
  fs.writeFileSync(join(dest,'uniform.jpg'),atlas[0].toBuffer('image/jpeg',94))
  fs.writeFileSync(join(dest,'seams.jpg'),atlas[1].toBuffer('image/jpeg',94))
}
main().catch(e=>{console.error(e);process.exitCode=1})

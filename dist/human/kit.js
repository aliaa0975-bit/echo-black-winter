// Britdawgmasterfunk's Military Character Kit 1.1 (CC0). See credits.txt.
// One skinned draw per outfit. Rigid metal has one bone, padded joints two
// and the inherited Mixamo cloth and rifle grips keep their source weights.
function echoFieldKit(G,bank){
 const {table,read}=bank
 const kits=new Map(),packs=new Map(),parts=new Map()
 const loaded=G.texture('denim_fabric_03'),hideMap=G.texture('brown_leather')
 const {build,scale}=havenSculpt()
 const smooth=T.MathUtils.smoothstep
 const palette=[0x525742,0x676d55,0x66674e,0x7b7458,0x3b3e2e,0x504b39,0x8a7d58,0x454937,0x948965,
  0x242625,0x211f1e,0x513a2a,0x797568,0x2b2e2d,0x7c6746,0x565e52,0x8c815e,0x27332d,0x4c574f,0x434235]
 const dyes=[0x849082,0x8d8468,0x666e69,0x696d5a,0x444b47,0x515b57]
 function unpack(name,lod){
  const key=name+lod
  if(parts.has(key))return parts.get(key)
  const {count:n,indices,offset}=table.sets[name][lod]
  const index=read(Uint16Array,offset,indices)
  const p=read(Int16Array,offset+indices*2,n*3)
  const mat=read(Uint8Array,offset+indices*2+n*6,n)
  const ao=read(Uint8Array,offset+indices*2+n*7,n)
  const shape={name,n,p,mat,ao,index}
  parts.set(key,shape)
  return shape
 }
 const samples={}
 for(const id of ['boot','fieldboot']){
  samples[id]=[-1,1].map(j=>table[id].map(([x,y,z])=>[j*(.105+x*.00001),.128+y*.00001,.01+z*.00001,0]))
 }
 // Baked once per scene. Periodic dye islands use a different scale
 // from the weave so that kit panels keep a recognisable cloth grain.
 function dyeMap(){
  const n=256,p=new Uint8Array(n*n*4)
  const fade=t=>t*t*(3-2*t)
  function wave(x,y,s,seed){
   x*=s;y*=s
   const u=x|0,v=y|0,i=fade(x-u),j=fade(y-v)
   const cell=(u,v)=>EchoGround.hash(u%s,v%s,seed)
   return (1-j)*((1-i)*cell(u,v)+i*cell(u+1,v))+j*((1-i)*cell(u,v+1)+i*cell(u+1,v+1))
  }
  for(let i=0;i<n*n;i++){
   const x=(i%n)/n,y=(i/n|0)/n
   for(let j=0;j<2;j++){
    const s=1901+234*j,u=wave(x,y,5,s)*.56+wave(x,y,11,s)*.227+wave(x,y,21,s)*.139+wave(x,y,46,s)*.074
    p[i*4+j]=255*clamp((u-.50)*1.93+.5,0,1)
   }
   p[i*4+2]=Math.floor(255*EchoGround.hash(i%256,i>>8,62));p[i*4+3]=255
  }
  const tex=new T.DataTexture(p,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true;tex.needsUpdate=true
  return tex
 }
 const dyeTile=dyeMap()
 const leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
 leather.customProgramCacheKey=()=>'echo-wear-66'
 leather.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{cotton:{value:loaded},hideSurface:{value:hideMap},dyeTile:{value:dyeTile},patina:{value:surfaceMap},
   wetKit:G.sky.wet,coldKit:G.sky.snow,dustKit:G.sky.dust})
  shader.vertexShader=`
   attribute float finish;
   varying float typeId;
   varying vec3 clothOrigin;
   `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    clothOrigin=position;
    typeId=finish;
   `)
  shader.fragmentShader=`
   uniform sampler2D cotton,hideSurface,patina,dyeTile;
   uniform float wetKit,coldKit,dustKit;
   varying float typeId;
   varying vec3 clothOrigin;
   float part(float n){return 1.-step(.46,abs(typeId-n));}
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=clothOrigin;
    vec2 q=p.xy+vec2(.56,.81)*p.z;
    vec3 weave=texture2D(cotton,q*3.4).rgb;
    vec3 grain=texture2D(patina,q*4.6).rgb;
    vec2 sector=vec2(.40,.75)+q*1.13;
    vec3 dyed=texture2D(dyeTile,sector*1.86).rgb;
    float A=dyed.r;
    float B=dyed.g;
    float C=texture2D(cotton,sector*.57).g;
    float blot=smoothstep(.49,.526,A*.75+B*.25);
    float cover=clamp(part(1.)+part(2.)+part(15.)+.68*part(18.),0.,1.);
    float fabric=clamp(part(3.)+part(4.)+part(5.)+part(8.)+part(14.)+part(16.)+part(18.)+part(19.)+cover,0.,1.);
    float hide=part(11.)+part(9.);
    float metal=part(12.)+.26*part(6.)+.32*part(13.)+.49*part(17.);
    vec3 camo=mix(vec3(1.14,1.11,.92),vec3(.44,.38,.32),blot);
    camo=mix(camo,vec3(.6,.71,.51),smoothstep(.51,.56,B+A*.15));
    camo=mix(camo,vec3(1.56,1.36,1.21),smoothstep(.69,.78,A+.54*C));
    vec3 pattern=mix(vec3(1.),camo,cover);
    float fibre=1.05+1.31*weave.g+.37*grain.g+.19*grain.r;
    float cord=sin(2110.*q.y+sin(q.x*55.)*1.1);
    vec3 skin=texture2D(hideSurface,q*6.1).rgb;
    diffuseColor.rgb*=pattern*mix(1.02+.37*grain.g,fibre,fabric);
    diffuseColor.rgb*=1.+.042*cord*(part(3.)+part(5.)+part(19.));
    diffuseColor.rgb*=mix(vec3(1.),vec3( .94)+2.14*skin,hide);
    // Stitch holes and edge highlights follow the garment's bind surface.
    float lip=part(8.)+part(16.);
    diffuseColor.rgb*=1.+lip*(.13+.35*sin(1360.*q.y+405.*q.x));
    float crust=clamp((.218-p.y+A*.053)*5.33,0.,1.)*smoothstep(.12,.67,B+.2*grain.g);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.098,.068,.039),.83*crust+.12*dustKit*A);
    diffuseColor.rgb*=1.-.16*wetKit;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.66,.68),coldKit*smoothstep(.7,1.,A+.16*weave.r)*.54);
    totalEmissiveRadiance+=.125*diffuseColor.rgb;
   `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=clamp(.69+.19*fabric-.37*metal-.095*hide+.16*(B-.45)-.15*wetKit,.25,.94);
   `).replace('#include <metalnessmap_fragment>',`
    float metalnessFactor=metal*.71;
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=normalize(normal+vec3(grain.r-.48,grain.g-.5,.0)*(.101+.132*fabric+.073*hide));
   `)
 }
 function lining(lod){
  // A continuous underlayer closes the old cut-off shoulder triangles.
  // Each raised welt is part of the same draw as the shirt and belt.
  return build('fleece'+lod,({bands,strip})=>{
   const base=0x414b45
   const cross=[[-132,191,148,-7],[-119,199,147,-8],[-83,194,141,-8],[-54,193,139,-10],[0,181,139,-10],
    [58,175,137,-13],[121,177,129,-14],[191,179,134,-16],[278,186,137,-20],
    [352,199,142,-20],[401,208,139,-22],[437,217,140,-20],[481,213,125,-20],[511,176,113,-22],
    [528,147,98,-18],[544,105,94,-8],[553,71,70,0],[539,43,52,3]]
   const rings=cross.map(([y,w,r,z])=>[y,w,r,z,base])
   bands(rings,lod?18:34,(a,y,x,z,c,j)=>{
    const wave=3.4*Math.sin(7*a+.007*y)+2.9*Math.sin(13*a-.02*y)+1.3*Math.cos(21*a+.071*y)
    return [x+Math.sin(a)*wave,y+Math.sin(a*6+.011*y)*2,z+Math.cos(a)*wave,
     scale(c,.92+.053*wave-.26*(j===0||j===16))]
   })
   const edge=0x6c6550
   bands([[474,101,111,-10,0x2e312d],[484,115,124,-10,0x424136],[504,118,116,-8,0x66644c],
    [508,114,119,-11,0x3b392f],[525,119,128,-14,edge],[539,114,122,-12,0x494535],
    [545,117,123,-9,0x706a53],[554,117,121,-10,edge],[561,111,118,-12,0x55513f],
    [567,95,98,-10,0x332d27],[541,53,68,-6,0x322c24]],lod?18:39,
    (a,y,x,z,c,i)=>{
     const wrinkle=Math.cos(a*3-.037*y)*4.3+Math.sin(a*7+.04*y)*3.1
     const fold=Math.sin(a*2-.21*i)*8.6-10*Math.cos(a)+Math.sin(a*4)*4.
     return [x+Math.sin(a)*wrinkle,y+fold,z+Math.cos(a)*wrinkle,scale(c,.88+.041*wrinkle)]
    })
   if(lod<2)for(const sign of [-1,1]){
    strip([[sign*75,535,-10,8],[sign*112,501,48,8],[sign*132,473,57,6]],0x41453e,5)
    strip([[0,-116,142,2],[sign*79,-116,125,2],[sign*158,-116,79,2],[sign*199,-116,-7,2],[sign*158,-116,-90,2]],0x776753,4)
   }
  }).geometry
 }
 const bind=[[0,900,0],[0,960,0],[0,1620,15],[-210,1480,-50],[210,1480,-50],
  [-105,900,0],[-105,535,0],[-105,128,10],[105,900,0],[105,535,0],[105,128,10],[-243,1253,82],[113,1253,133]]
 function sew(a,h,lod,loose=false){
  const style=h.style,key=style*3+lod,cache=loose?packs:kits
  if(cache.has(key))return cache.get(key)
  const armoured=style>=4,comms=style===1||style>=3,night=style===2
  const col=new T.Color(dyes[style])
  const mats=palette.map(v=>new T.Color(v))
  const xyz=[],indices=[],skin=[],weights=[],color=[],tags=[]
  const vert=(x,y,z,f,brightness,joint=1,secondary=1,w=0,tone=mats[f])=>{
   xyz.push(x*.001,y*.001,z*.001)
   const k=f===1||f===2||f===15||f===18?.66:0
   color.push(brightness*tone.r*(1-k+k*col.r*3.71),brightness*tone.g*(1-k+k*col.g*3.58),brightness*tone.b*(1-k+k*col.b*3.58))
   tags.push(f)
   skin.push(joint,secondary,0,0);weights.push(1-w,w,0,0)
  }
  function add(name,bone,move,flip=false){
   const part=unpack(name,lod),base=xyz.length/3,offset=loose?[0,0,0]:bind[bone]
   for(let i=0;i<part.n;i++){
    const k=3*i
    let x=part.p[k]*.02,y=part.p[k+1]*.02,z=part.p[k+2]*.02
    if(move)[x,y,z]=move(x,y,z)
    if(flip)x=-x
    const m=part.mat[i]
    const joint=bone===6||bone===9
    const w=joint?.64*smooth(y,-13,78):0
    vert(x+offset[0],y+offset[1],z+offset[2],m,.36+.72*part.ao[i]/255,bone,joint?bone-1:bone,w)
   }
   const ix=part.index
   for(let k=0;k<ix.length;k+=3)indices.push(base+ix[k],base+ix[k+(flip?2:1)],base+ix[k+(flip?1:2)])
  }
  if(loose){
   // The weight hangs from a real chest-space pivot so it can lag/swing.
   add('flask',1,(x,y,z)=>[x-1,y-178,z+38])
   if(comms&&lod<2)add('radio',1,(x,y,z)=>[x-139,y-108,z+7])
   if(lod===0)add(style%2?'supply':'medic',1,(x,y,z)=>[x+148,y-191,z+7])
  }else{
   // Preserve the original hand and sleeve deformation plus the continuous
   // trouser skin. Remove concealed old armour, soles and shoulder shards.
   const old=h.under,attr=old.attributes,p=attr.position,tri=old.index.array
   const retained=new Int32Array(p.count).fill(-1)
   function original(v){
    if(retained[v]!==-1)return retained[v]
    let x=p.getX(v),y=p.getY(v),z=p.getZ(v)
    const type=attr.clothPart.getX(v)
    if(type===0){
     const tuck=1-smooth(y,.17,.278),j=x<0?-1:1
     x+=tuck*(.104*j-x)*.43
     z+=tuck*(-.008-z)*.48
     y=Math.max(.151,y)
    }else if(type===1){
     const bone=attr.skinIndex.getX(v)
     const taper=bone<5?.86:.925
     const sx=bind[bone][0]*.001,sy=bind[bone][1]*.001,sz=bind[bone][2]*.001
     x=sx+(x-sx)*taper;y=sy+(y-sy)*taper;z=sz+(z-sz)*taper
    }
    const f=type===3?9:type===2?5:18
    const c=attr.color
    const out=xyz.length/3
    const strength=type===3?.4+.57*c.getY(v):.83+.23*c.getY(v)
    const axis=type>1?.02:.081
    vert(x*1000,y*1000,z*1000,f,strength+axis*Math.cos(105*x+83*z+135*y))
    for(let j=0;j<4;j++){
     skin[out*4+j]=attr.skinIndex.array[v*4+j]
     weights[out*4+j]=attr.skinWeight.array[v*4+j]
    }
    return retained[v]=out
   }
   for(let i=0;i<tri.length;i+=3){
    const u=tri[i],v=tri[i+1],w=tri[i+2]
    if(attr.clothPart.getX(u)===0){
     const y=(p.getY(u)+p.getY(v)+p.getY(w))/3
     if(y<.156||y>.941)continue
    }
    indices.push(original(u),original(v),original(w))
   }
   const inner=lining(lod)
   const innerPos=inner.attributes.position,dye=inner.attributes.color
   const c=new T.Color(),weld=new Map(),ref=[]
   for(let i=0;i<innerPos.count;i++){
    const x=innerPos.getX(i)*1000,y=innerPos.getY(i)*1000,z=innerPos.getZ(i)*1000
    const point=[Math.round(x*100),Math.round(y*100),Math.round(z*100)].join()
    if(weld.has(point)){ref.push(weld.get(point));continue}
    weld.set(point,xyz.length/3);ref.push(xyz.length/3)
    c.fromBufferAttribute(dye,i)
    const rig=1-smooth(y,-36,119)
    vert(x,y+960,z,y>483?19:18,.98,1,0,rig,c)
   }
   for(const i of inner.index.array)indices.push(ref[i])
   add(comms?'comms':'shell',2)
   if(lod!==2)add('strap',2,(x,y,z)=>{
    const jaw=smooth(-y,22,75)*smooth(z,-7,32)
    return [x*(1.013+.118*jaw),y-jaw*24,z+2*jaw]
   })
   if(night&&lod<2)add('bridge',2,(x,y,z)=>[x,y+5,z-4])
   add(armoured||style===1||lod===2?'carrier':'light',1)
   if(lod<2){
    add('webbing',1)
    for(const j of [-1,0,1]){
     const pack=j===-1||armoured?'double':'pouch'
     add(pack,1,(x,y,z)=>[x+85*j,y+196,z+(armoured?177:169)-j*j*8])
    }
   }
   for(let i=0;i<2;i++){
    const flip=i===0,j=i*2-1
    add(h.boot,7+i*3,null,flip)
    if(lod<2){
     add('thigh',5+i*3,(x,y,z)=>[x-77,y,z],flip)
     if(style!==0)add('pad',6+i*3,(x,y,z)=>[x*.92,y,z-2],flip)
    }
    if(lod===0){
     // Align the upper pocket with the axis of each original sleeve.
     const bound=bind[3+i],stop=bind[11+i]
     const armAxis=new V().fromArray(stop).sub(new V().fromArray(bound)).normalize()
     const q=new T.Quaternion().setFromUnitVectors(new V(0,-1,0),armAxis)
     const tmp=new V()
     add('arm',3+i,(x,y,z)=>{
      tmp.set((x*.59+.29*y+86)*j,y-108,z*.91).applyQuaternion(q)
      return [j*tmp.x,tmp.y,tmp.z]
     },flip)
     if(i&&style%2){
      const axis=new V().copy(gripBind[1]).add(new V(0,.96,0)).multiplyScalar(1000).sub(new V().fromArray(stop))
      const size=axis.length()
      q.setFromUnitVectors(new V(0,-1,0),axis.normalize())
      add('watch',12,(x,y,z)=>tmp.set(x*1.3,y-.817*size,z*1.21).applyQuaternion(q).toArray())
     }
    }
   }
  }
  const g=new T.BufferGeometry()
  g.name=(loose?'Pack':'Uniform')+'-'+style+'-'+lod
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('finish',new T.Uint8BufferAttribute(tags,1))
  if(!loose){
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  }
  g.setIndex(indices)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  cache.set(key,g)
  return g
 }
 function dress(a,h){
  h.style=a.elite?4+h.identity%2:h.identity%4
  h.boot=h.style>=3?'fieldboot':'boot'
  h.soles=samples[h.boot]
  h.under=a.skin.geometry
  const q=a.period
  q.tunic.visible=q.lid.visible=false
  a.skin.material=leather
  const pack=h.pack=new T.Mesh(sew(a,h,2,true),leather)
  pack.position.set(0,.444,-.182)
  pack.rotation.y=Math.PI
  pack.receiveShadow=a.skin.receiveShadow
  a.chest.add(pack)
  h.outfit=2
  a.skin.geometry=sew(a,h,2)
 }
 function animate(a,h,d2){
  a.period.lid.visible=a.period.tunic.visible=false
  const level=G.prefs.preset,near=[3.1,4.2,5.2,6.6,8.6][level]||5.2
  const mid=[9.5,12.3,15.6,20,24][level]||15.6
  const next=d2<near*near*(h.outfit===0?1.31:1)?0:d2<mid*mid*(h.outfit!==2?1.29:1)?1:2
  if(next!==h.outfit){
   h.outfit=next
   a.skin.geometry=sew(a,h,next)
   h.pack.geometry=sew(a,h,next,true)
  }
  h.pack.visible=d2<36*36
  h.pack.rotation.set(h.packPitch||0,Math.PI,h.packRoll||0,'ZXY')
 }
 return {dress,animate}
}

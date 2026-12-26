// 1942 Aldora / Valken. The old rig, contact surfaces and Foley remain
// compatible with the range. Only this campaign wears the field tunics.
function havenPeriod(G){
 const {build,head,scale,blend}=havenSculpt(),bodyMats=new Map()
 const {cos,sin,PI,abs}=Math
 let uniformGeo,ready=false,hammer,coat=0,warm=null,gunwear=0
 function tailor(){
  if(uniformGeo)return
  uniformGeo=bodyGeo.clone()
  const p=uniformGeo.attributes.position,idx=uniformGeo.index.array,ind=[]
  const clip=i=>p.getY(i)>1.455&&p.getZ(i)>-.262&&p.getZ(i)<.223&&abs(p.getX(i))<.204&&uniformGeo.attributes.clothPart.getX(i)<.5
  for(let i=0;i<idx.length;i+=3)if(!clip(idx[i])&&!clip(idx[i+1])&&!clip(idx[i+2]))
   ind.push(idx[i],idx[i+1],idx[i+2])
  uniformGeo.setIndex(ind)
  // Tuck the sleeves under the shoulder seams. Preserve the original
  // insertion points for both inverse-kinematic arms and the trigger hand.
  const stretch=new V()
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(uniformGeo.attributes.clothPart.getX(i)!==1||y<1.232||z>.175)continue
   const w=ease(y,1.232,1.433)*.187
   const j=x<0?-1:1
   p.setXYZ(i,x-(x-.202*j)*w,y-(y-1.407)*w,z-(z+.039)*w)
  }
 }
 // Enhanced enemies have a purpose-built textile body, independent of the
 // older range's rigid helmet and plate shell. All surfaces keep the same
 // bind skeleton, joint positions, hand geometry and gameplay hit volumes.
 const fieldLooks=[
  {name:'scout',shirt:0x485745,pants:0x566249,vest:0x323c2d,hat:'hair',camouflage:1},
  {name:'patrol',shirt:0x817258,pants:0x635b49,vest:0x4a4437,hat:'cap',camouflage:.8},
  {name:'assault',shirt:0x333b40,pants:0x303a3a,vest:0x252a2d,hat:'helmet',camouflage:.35},
  {name:'officer',shirt:0x45474e,pants:0x565c5e,vest:0x303538,hat:'hair',camouflage:.08},
  {name:'woodland',shirt:0x746f48,pants:0x646442,vest:0x584d36,hat:'knit',camouflage:1.32}
 ]
 const fieldSkins=[0xaa6c4c,0xe0a47f,0xb67a5b,0x925738,0xd7a078,0xb7846a]
 let fieldBodyGeo
 function fieldBody(){
  if(fieldBodyGeo)return fieldBodyGeo
  const pos=[],normal=[],uv=[],color=[],index=[],parts=[],bones=[],weights=[]
  function vertex(x,y,z,nx,ny,nz,tone,kind,b0,b1=b0,b=0){
   let j=parts.length;pos.push(x,y,z);normal.push(nx,ny,nz);uv.push(x+z*.67,y+z*.23)
   color.push(tone,tone,tone);parts.push(kind);bones.push(b0,b1,0,0);weights.push(1-b,b,0,0);return j
  }
  // Profile rings: dimensions are metre-scale. A tiny wrinkle field on
  // fabric (not boots/skin) gives actual folded silhouettes with no armour.
  function rings(list,kind,jointAt,N=20,wrinkle=.035){
   const start=parts.length
   for(let k=0;k<list.length;k++){
    const [y,rx,rz,cx=0,cz=0,tone=1]=list[k],before=list[Math.max(0,k-1)],after=list[Math.min(list.length-1,k+1)]
    const slope=((after[1]-before[1])+(after[2]-before[2]))/(2*Math.max(.005,after[0]-before[0]))
    const [b0,b1,b]=jointAt(y)
    for(let i=0;i<N;i++){
     const a=i/N*2*PI,sa=sin(a),ca=cos(a),f=wrinkle*(.65*sin(a*3+k*1.69)+.35*cos(a*6-k*1.18))
     const n=new V(sa,-slope,ca).normalize()
     vertex(cx+rx*sa*(1+f),y+wrinkle*.035*sin(a*4+k*.91),cz+rz*ca*(1+f),n.x,n.y,n.z,tone*(.98+.58*f),kind,b0,b1,b)
     if(k){let p=start+k*N+i,q=start+k*N+(i+1)%N;index.push(p-N,q-N,p,p,q-N,q)}
    }
   }
  }
  // Trousers waistband and natural jacket. Root and chest blending keeps
  // cloth attached when the soldier bends, crouches or falls.
  rings([[.819,.016,.039,0,-.007,.96],[.844,.150,.088,0,-.016,.98],[.868,.169,.117,0,-.012,.97],
    [.931,.174,.125,0,-.012,.86],[.996,.147,.106,0,-.014,.98],[1.024,.01,.015,0,-.013,.92]],0,()=>[0,0,0],24)
  rings([[.932,.148,.111,0,-.009,.88],[.955,.174,.125,0,-.009,.86],[1.003,.170,.125,0,-.014,.97],
   [1.12,.159,.115,0,-.009,1],[1.23,.174,.124,0,-.012,.96],[1.34,.191,.140,0,-.018,1],
   [1.411,.197,.137,0,-.02,.93],[1.470,.186,.109,0,-.018,1],[1.505,.145,.095,0,-.015,.98],
   [1.539,.075,.066,0,-.001,.85],[1.541,.012,.012,0,-.001,.8]],0,y=>[0,1,ease(y,.94,1.17)],28)
  rings([[1.518,.048,.052,0,0,.83],[1.548,.057,.055,0,0,.92],[1.580,.052,.055,0,.005,1],
   [1.612,.041,.049,0,.007,.96],[1.63,.003,.003,0,.007,.87]],4,y=>[1,2,ease(y,1.535,1.615)],16,0)
  for(let i=0;i<2;i++){
   const j=2*i-1,h=5+3*i,k=h+1,f=k+1,x=.105*j
   const legWeight=y=>y>.72?[0,h,1-ease(y,.84,.95)]:y>.44?[k,h,ease(y,.49,.60)]:[f,k,ease(y,.14,.24)]
   rings([[.182,.048,.052,x,-.004,.79],[.21,.057,.059,x,-.005,.98],[.26,.064,.068,x,-.008,.87],
    [.317,.066,.076,x,-.012,.97],[.373,.071,.071,x,-.006,.91],[.427,.062,.064,x,.002,.98],
    [.492,.069,.066,x,.014,.93],[.532,.068,.068,x,.016,.99],[.576,.073,.077,x,.018,.87],
    [.637,.084,.088,x,.006,.97],[.701,.088,.093,x,-.009,1],[.767,.096,.102,x,-.016,.95],
    [.837,.090,.108,x*.98,-.01,1],[.895,.081,.099,x*.92,-.004,.9],[.931,.016,.02,x*.85,0,.88]],0,legWeight,20,.063)
   // A stitched cargo pocket follows the thigh. Its shallow fabric
   // volume lies on the outer seam, never across the knee joint.
   const panel=parts.length
   for(let iy=0;iy<=6;iy++)for(let iz=0;iz<=8;iz++){
    const u=iz/8,v=iy/6,py=.677+v*.122,pz=-.043+(u-.5)*.137
    const round=sin(u*PI)*sin(v*PI),baseX=x+j*(.081+.009*round)
    const px=baseX+j*.013*round
    const shade=(iy===5?.79:iy===6?.92:.98)*(1-.08*(1-round))
    vertex(px,py,pz,j,0,0,shade,0,h)
    if(iy&&iz){
     const a=panel+iy*9+iz,b=a-1,c=a-9,d=c-1
     if(j>0)index.push(a,c,d,a,d,b);else index.push(a,d,c,a,b,d)
    }
   }
   // Worn lace-up boots with a broad, low toe and a flat sole.
   rings([[.013,.054,.108,x,.039,.69],[.024,.063,.122,x,.042,.82],[.048,.061,.119,x,.041,1],
    [.071,.061,.105,x,.039,.92],[.097,.056,.079,x,.018,1],[.128,.052,.06,x,-.004,.93],
    [.163,.052,.054,x,-.005,.95],[.194,.061,.062,x,-.006,.87],[.22,.053,.057,x,-.004,.79],
    [.224,.004,.004,x,-.004,.79]],2,y=>[f,k,ease(y,.14,.235)],20,0)
   for(let k0=0;k0<4;k0++){
    // Thin canvas seams across the boot instep; painted cord lines have
    // the same foot weights and remain stationary as ankles articulate.
    const y=.091+k0*.014,z=.097-k0*.012,wide=.042-k0*.002
    let a0=vertex(x-wide,y-.003,z,0,.42,.91,.48,2,f),a1=vertex(x+wide,y-.003,z,0,.42,.91,.48,2,f)
    let a2=vertex(x+wide,y+.003,z,0,.42,.91,.8,2,f),a3=vertex(x-wide,y+.003,z,0,.42,.91,.8,2,f)
    index.push(a0,a1,a2,a0,a2,a3)
   }
  }
  // Keep the exact fitted articulating sleeves and gloves from the game,
  // without the range's vest shell, shoulder scraps and bulky leg armour.
  // Taper the sleeve around its actual bind-bone axis.
  const src=bodyGeo.attributes,p=src.position,k=src.clothPart,b=src.skinIndex,w=src.skinWeight
  if(k&&b&&w){
   const source=bodyGeo.index.array,remap=new Map()
   function copy(n){
    if(remap.has(n))return remap.get(n)
    const kind=k.getX(n),p0=new V().fromBufferAttribute(p,n)
    if(kind===1){
     let side=b.getX(n)%2===0?1:0,sign=side*2-1
     const shoulder=new V(.21*sign,1.48,-.05),elbow=shoulder.clone().add(new V(...(side?[-.097,-.227,.183]:[-.033,-.227,.132])))
     const hand=new V(...(side?[-.096,1.4,.489]:[-.111,1.38,.282]))
     const upper=b.getX(n)<11,from=upper?shoulder:elbow,to=upper?elbow:hand
     const d=to.sub(from),t=clamp(p0.clone().sub(from).dot(d)/d.lengthSq(),-.35,1.2)
     const axis=from.clone().addScaledVector(d,t)
     // Compress the reverse sleeve cap toward its shoulder socket so
     // rounded ends don't protrude as triangular peaks when arms raise.
     const fit=upper&&t<-.08?-.08+(t+.08)*.22:t
     p0.sub(axis).multiplyScalar(upper?.635:.72).add(from.clone().addScaledVector(d,fit))
    }else if(kind===3){
     // Preserve the longitudinal grip and trigger/contact positions;
     // remove excess bulk across the glove near the hand pivot.
     const side=b.getX(n)%2===0?1:0
     const anchor=new V(...(side?[-.096,1.4,.489]:[-.111,1.38,.282]))
     p0.x=anchor.x+(p0.x-anchor.x)*.83
     p0.y=anchor.y+(p0.y-anchor.y)*.87
    }
    const norm=new V().fromBufferAttribute(src.normal,n).normalize(),col=src.color
    const r=vertex(p0.x,p0.y,p0.z,norm.x,norm.y,norm.z,col?.getY(n)??.95,kind,b.getX(n),b.getY(n),w.getY(n))
    for(let j=0;j<4;j++){bones[4*r+j]=b.array[n*4+j];weights[4*r+j]=w.array[n*4+j]}
    remap.set(n,r);return r
   }
   for(let i=0;i<source.length;i+=3){
    const a=source[i],b=source[i+1],c=source[i+2]
    if(k.getX(a)>.5&&k.getX(b)>.5&&k.getX(c)>.5)index.push(copy(a),copy(b),copy(c))
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('clothPart',new T.Float32BufferAttribute(parts,1));g.setAttribute('skinIndex',new T.Uint8BufferAttribute(bones,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  g.setIndex(index);g.computeBoundingSphere();fieldBodyGeo=g;return g
 }
 function fieldMaterial(look,face){
  const key='field:'+look.name+':'+face
  if(bodyMats.has(key))return bodyMats.get(key)
  const m=new T.MeshPhongMaterial({color:look.shirt,vertexColors:true,specular:0x0b0c0b,shininess:5,side:T.DoubleSide})
  m.onBeforeCompile=shader=>{
   shader.uniforms.weave={value:surfaceMap};shader.uniforms.coatDepth=wet
   shader.uniforms.fieldTop={value:new T.Color(look.shirt)}
   shader.uniforms.fieldPants={value:new T.Color(look.pants)}
   shader.uniforms.fieldSkin={value:new T.Color(fieldSkins[face-3]??0xb7846a)}
   shader.uniforms.fieldCamo={value:look.camouflage}
   shader.vertexShader='attribute float clothPart; varying float section; varying vec3 fitPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fitPosition=position;section=clothPart;')
   shader.fragmentShader='uniform sampler2D weave;uniform float coatDepth,fieldCamo;uniform vec3 fieldTop,fieldPants,fieldSkin;varying float section;varying vec3 fitPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 p=fitPosition;vec2 st=vec2(p.x+.38*p.z,p.y+.71*p.z);
    float thread=texture2D(weave,st*6.2).b;
    float mottled=texture2D(weave,st*1.31+.12*texture2D(weave,st*.71).rg).r;
    float islands=sin(p.x*37.+p.y*17.+p.z*22.+sin(p.z*33.+p.y*18.)*1.7)
      +.69*cos(p.y*42.-p.z*31.+sin(p.x*41.)*1.45)+.43*sin(p.z*56.+p.x*24.);
    float pattern=smoothstep(-.38,-.10,islands)*.27-smoothstep(.39,.68,islands)*.48;
    pattern+=.10*(mottled-.5);
    vec3 dye=mix(fieldPants,fieldTop,smoothstep(.92,1.05,p.y));
    if(section>.5)dye=fieldTop;
    vec3 wool=dye*(1.+fieldCamo*pattern)*(.73+.54*thread)*(1.-.18*coatDepth)*vColor.rgb;
    if(section>1.5)wool=vec3(.022,.027,.023)*(.78+.46*thread)*vColor.rgb;
    if(section>3.5)wool=fieldSkin*(.9+.12*thread)*vColor.rgb;
    diffuseColor.rgb=wool;
   `)
  }
  bodyMats.set(key,m);return m
 }
 function material(tone){
  if(bodyMats.has(tone))return bodyMats.get(tone)
  let m=armor.clone()
  m.color.setHex(tone);m.specular.setHex(0x0f0f0e);m.shininess=8
  m.onBeforeCompile=shader=>{
   shader.uniforms.weave={value:surfaceMap}
   shader.uniforms.coatDepth=wet
   shader.vertexShader='attribute float clothPart; varying float section; varying vec3 fitPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
    '#include <begin_vertex>','fitPosition=position;section=clothPart;'].join('\n'))
   shader.fragmentShader='uniform sampler2D weave; uniform float coatDepth; varying float section; varying vec3 fitPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
    '#include <map_fragment>',
    'vec3 p=fitPosition; vec2 st=vec2(p.x+.38*p.z,p.y+.71*p.z);',
    'float thread=texture2D(weave,st*5.2).b; float fleece=texture2D(weave,st*1.62).r;',
    'float seams=dot(diffuseColor.rgb, vec3(.35,.55,.1));',
    'float base=(.55+thread*.38+.41*fleece);',
    'vec3 wool=diffuse*(.65+min(.87,2.65*seams))*base*(1.-.32*coatDepth);',
    'if(section>.5)wool=diffuse*(.91+.21*thread)*base;',
    'if(section>1.5||p.y<.22)wool=vec3(.054,.034,.023)*base;',
    'if(section>2.5)wool*=.78;',
    'if(section<.5)wool*=.735+.438*smoothstep(.4,1.21,p.y);',
    'diffuseColor.rgb=wool;'
   ].join('\n'))
  }
  bodyMats.set(tone,m)
  return m
 }
 const wet={value:0},skins=[0xd29b7c,0xba8061,0xe9af84,0xb0714c,0xda9b71,0xaf714f]
 const grey=0x434f55,navy=0x354859,strap=0x563720,belt=0x3b271a,edge=0x98815b,brass=0xac9166
 function headgear(tone,kind,id){
  return build('hat'+kind+'-'+tone,({bands,gem,strip})=>{
   let trim=scale(tone,1.31),dark=scale(tone,.6)
   if(kind<2){
    const wide=kind===1
    const rim=wide?142:124,visor=wide?154:148
    bands([[65,rim-13,visor-15,-8,dark],[65,rim,visor,-9,dark],[68,rim,visor,-9,trim],
     [72,rim-11,visor-10,-9,tone],[77,109,129,-11,dark],[85,108,128,-11,tone],
     [115,103,121,-12,tone],[142,91,108,-13,tone],[163,70,84,-15,trim],[178,41,54,-15,trim],[183,1,1,-15,tone]],28,
     (a,y,x,z,c,j)=>{
      const t=cos(a),ext=wide?-.196:0
      let dip=-(wide?23:32)*(1-ease(t,.025,.91))*(1-ease(y,75,141)),back=Math.min(0,t)*13
      return [x,y+dip+back*(1-ease(y,81,133)),z,c]
     })
    for(let j of [-1,1]){
     gem(107*j,73,-5,3.8,4,5,0,dark)
     strip([[101*j,77,-6,7,3],[92*j,38,16,6,3],[84*j,1,20,6,3],[65*j,-49,32,6,3],[25*j,-79,52,6,3],[0,-83,54,6,2]],belt,6)
     gem(81*j,1,25,6,7,4,.18,edge)
    }
    if(kind===0){
     strip([[-18,103,113,2,2],[0,94,117,3,2],[18,103,113,2,2]],0xc4b68f,6)
     strip([[-12,106,113,1,2],[0,100,116,2,2],[12,106,113,1,2]],0xb7ac86,6)
    }
   }else{
    const navy=kind===3,cap=kind===2
    bands([[54,93,111,-11,dark,18],[61,101,115,-13,trim,18],[83,101,119,-13,tone,11],[90,100,119,-14,dark,6],
      [108,cap?104:95,116,-14,trim,2],[133,94,111,-13,tone],[155,66,80,-14,trim],[168,1,1,-16,tone]],26)
    if(navy||cap){
     gem(0,69,101,78,6.2,56,0,navy?belt:dark,20,6,(x,y,z,c)=>[x,y-.13*(z-82)-x*x*.002,z,c])
     gem(0,97,106,11,12,6,0,brass)
    }
   }
  })
 }
 // Low-profile headwear and visible hair. The brim rests well above the
 // eyes (their sculpt is at y=32 mm); there are no opaque face/neck masks.
 function fieldHeadwear(look){
  const type=look.hat,tone=look.vest
  if(type==='hair')return null
  return build('field-hat-'+look.name,({bands,gem,strip,surface})=>{
   const dark=scale(tone,.57),trim=scale(tone,1.24)
   if(type==='knit'){
    const wool=0x8a7d50,rib=0x665c3b
    // Soft folded wool cap: rolled edge and stitched, crimped crown; never
    // blocks the face. Unlike the helmet it has no rigid outer shell.
    bands([[70,89,102,-7,rib],[75,94,108,-8,wool],[91,96,109,-9,wool],
     [96,93,106,-9,rib],[126,91,104,-10,wool],[146,73,88,-10,wool],[161,45,59,-10,wool],[170,18,22,-10,rib],[175,1,1,-10,wool]],40,
     (a,y,x,z,c)=>{const fold=1+.018*cos(a*24+y*.06);return [x*fold,y+1.7*cos(a*4),z*fold,scale(c,.86+.16*cos(a*24)+.05*sin(y*.43))]})
    for(let a=0;a<12;a++){let t=a*PI/6;strip([[92*sin(t),78,108*cos(t)-9,1.2],[93*sin(t),92,108*cos(t)-9,1.2]],scale(wool,.86),4)}
   }else if(type==='cap'){
    bands([[67,88,101,-6,dark],[72,94,107,-7,tone],[80,96,108,-8,trim],
     [119,91,107,-9,tone],[143,69,85,-10,tone],[157,35,46,-9,trim],[161,1,1,-9,tone]],28,
     (a,y,x,z,c)=>[x,y+1.2*cos(a*6),z,scale(c,.92+.10*cos(a*6+y*.12))])
    surface(24,5,(u,v)=>{
     const a=(u-.5)*2.11,r=89+52*v,x=sin(a)*r*.91,z=cos(a)*r+5
     const y=70-8*v-14*abs(sin(a))*v
     return [x,y,z,scale(tone,.77+.19*sin(PI*v))]
    })
    for(let j of [-1,1])strip([[j*81,81,41,2.2,1.3],[j*72,119,55,2,1],[j*31,150,29,1.5,1],[0,160,-8,1,1]],trim,5)
    gem(0,161,-9,7,3,7,0,trim,10,4)
   }else{
    const tilt=(a,y)=>-28*(1-ease(cos(a),-.32,.8))*(1-ease(y,78,134))
    bands([[72,92,108,-8,dark],[75,101,118,-9,dark],[79,102,119,-9,trim],
     [84,98,115,-9,tone],[115,99,115,-10,tone],[143,83,100,-10,trim],
     [161,65,86,-10,tone],[178,24,33,-10,trim],[181,1,1,-10,tone]],32,
     (a,y,x,z,c)=>[x,y+tilt(a,y),z,scale(c,.95+.09*cos(a*5+y*.11))])
    // Fabric straps and stitched raised goggles sit on the helmet crown.
    // The actual eyes, nose, chin and mouth remain clear.
    for(let j of [-1,1]){
     strip([[j*99,97,-12,7,3],[j*96,104,42,7,3],[j*76,111,82,7,3],[j*43,109,104,7,3]],dark,7)
     gem(j*40,110,99,37,18,13,-j*.085,dark,14,7)
     gem(j*39,111,108,31,12,7,-j*.085,0x3f4a49,14,7)
     gem(j*94,48,-25,9,11,7,0,trim,10,6)
     strip([[j*90,58,-16,4,3],[j*87,6,5,3.8,3],[j*78,-45,36,4,2.5],[j*37,-78,46,3.7,2.5]],dark,7)
    }
    strip([[-11,104,113,5,2],[0,101,116,6,2],[11,104,113,5,2]],dark,6)
    strip([[0,175,-32,2.4,1],[0,175,17,2.4,1],[0,157,65,2.4,1]],trim,5)
   }
  })
 }
 function fieldHair(face,look){
  if(look.hat==='helmet'||look.hat==='knit')return null
  const t=[0x221916,0x493c36,0x2b2321,0x211815,0x534338,0x27201d][face-3]??0x30241d
  return build('field-hair-'+face+'-'+look.name,({surface})=>{
   const full=look.hat==='hair'
   const height=full?(look.name==='officer'?[5,3,5,4,6,4][face-3]:[13,10,9,14,8,11][face-3]):1
   // A continuous sculpted cropped-hair volume, a distinct hairline and
   // irregular combed ridges. No billboards floating around the head.
   surface(56,22,(u,v,i,j)=>{
    const a=2*PI*u,cs=cos(a),sn=sin(a)
    const start=1.00+.77*(1-ease(cs,-.32,.8))+.072*sin(a*3+face)
    const p=start*(1-v),ridge=full?(.48*sin(a*16+v*13+face*.8)+.32*cos(a*22-v*12))*sin(p):0
    const x=(83+height*.32+ridge*height*.29)*sin(p)*sn
    const z=(100+height*.25+ridge*height*.3)*sin(p)*cs-8
    let y=59+(95+height+height*.37*ridge)*cos(p)
    // The upper forehead hairline remains at 104–120 mm, far from eyes.
    y-=13*(1-ease(cs,-.25,.82))*(1-v)
    return [x,y,z,scale(t,.72+.32*(.5+.5*cos(a*25+v*19+sin(v*8+face)))+.13*v)]
   })
  })
 }
 function fieldVest(look,face){
  const tone=look.shirt,cloth=look.vest
  return build('field-vest-'+look.name,({bands,gem,strip,surface})=>{
   const seam=scale(cloth,1.24),edge=scale(cloth,.56),web=scale(cloth,.81),buck=0x5e5c4e
   const scout=look.name==='scout',patrol=look.name==='patrol',assault=look.name==='assault',officer=look.name==='officer'
   // Compact canvas carrier with actual edge seam, open throat and
   // thin fabric shoulder braces. No spherical armour or bulky plates.
   if(look.name!=='woodland')bands([[48,157,128,-11,edge],[60,169,143,-9,cloth],[83,175,145,-9,seam],
    [147,171,143,-10,cloth],[255,181,158,-15,cloth],[351,188,164,-18,cloth],
    [395,180,150,-19,seam],[419,145,135,-18,edge]],28,
    (a,y,x,z,c)=>[x,y+(y>390?-33*ease(cos(a),.5,1):0),z,scale(c,.94+.055*cos(a*9+y*.064))])
   for(let j of [-1,1]){
    // Stitched fabric shoulder straps follow rather than widen the shoulder.
    strip([[j*118,397,114,22,7],[j*132,451,63,24,8],[j*130,482,-5,26,7],[j*113,471,-71,25,7],[j*107,411,-122,23,8]],web,8)
    strip([[j*100,404,121,1.8],[j*109,444,81,1.8],[j*106,475,15,1.8],[j*111,465,-50,1.8]],seam,5)
    strip([[j*158,99,40,12,6],[j*174,135,-7,12,6],[j*167,152,-60,12,6]],edge,7)
    // Rounded shoulder patch; fabric, not a metal plate.
    gem(j*153,418,103,19,22,4,0,seam,10,5)
    gem(j*129,349,144,18,13,6,0,buck,8,4)
   }
   if(look.name!=='woodland')for(let y of [152,190,228,266,304]){
    strip([[-133,y,132,4,2],[-75,y,148,4,2],[0,y,155,4,2],[75,y,148,4,2],[133,y,132,4,2]],web,6)
    for(let x=-120;x<=120;x+=30)gem(x,y,155-17*abs(x)/120,1.8,4,1.7,0,seam,5,3)
   }
   // Officer's slim chest bag, scouts' asymmetrical utility fabric pockets
   // and assault/patrol belts all deliberately different silhouettes.
   function pocket(x,y,z,w,h,d,c){
    strip([[x,y-h/2,z,w*.82,d*.81],[x,y-h*.39,z,w,d],[x,y+h*.36,z,w*.99,d],[x,y+h*.48,z,w*.86,d*.79]],c,10)
    strip([[x,y+h*.25,z+d*.71,w*.94,d*.36],[x,y+h*.47,z+d*.53,w*.94,d*.30]],scale(c,1.18),8)
    strip([[x-w*.81,y-h*.38,z+d*.56,1.6],[x-w*.82,y+h*.36,z+d*.56,1.6],[x+w*.82,y+h*.36,z+d*.56,1.6]],scale(c,1.42),5)
    gem(x,y+h*.25,z+d*.98,5,8,4,0,edge,7,4)
   }
   const pouch=scale(cloth,patrol?1.15:1.03)
   if(look.name==='woodland'){
    // Soft jacket with a diagonal harness and sewn cloth pouches instead
    // of the solid torso carrier worn by the other character types.
    pocket(-85,208,132,47,83,18,pouch);pocket(82,214,133,43,79,16,pouch)
    strip([[-115,414,103,12,5],[-58,320,152,12,5],[5,232,151,12,5],[97,119,128,12,5]],edge,8)
   }else if(assault){
    for(let x of [-104,-34,36,106])pocket(x,142,154-abs(x)*.10,29,90,27,pouch)
    pocket(83,315,147,47,67,18,web)
   }else if(scout){
    pocket(-85,153,150,52,100,27,pouch);pocket(70,172,152,41,67,22,scale(cloth,1.14))
    pocket(97,276,141,25,79,17,web)
   }else if(patrol){
    pocket(-95,140,150,41,73,29,pouch);pocket(90,143,150,42,81,28,scale(cloth,.82))
    pocket(-79,296,151,38,54,18,pouch)
   }else{
    strip([[123,396,124,13,7],[76,318,156,13,7],[19,242,160,15,7],[-72,119,150,16,8]],edge,8)
    pocket(-87,166,150,54,96,27,pouch);pocket(82,166,149,35,70,18,web)
   }
   // Flat waist belt, understated buckle, and one compact sewn rear bag.
   bands([[53,172,140,-9,edge],[59,180,145,-9,web],[92,181,145,-9,web],[99,172,142,-9,edge]],26)
   gem(0,76,140,28,15,8,0,buck,11,5)
   if(patrol||scout){
    const pack=scale(cloth,.8)
    strip([[0,119,-137,83,26],[0,144,-157,95,45],[0,311,-170,92,43],[0,365,-157,71,29]],pack,12)
    strip([[-70,139,-182,3],[0,139,-203,3],[70,139,-182,3]],seam,6)
    for(let j of [-1,1])strip([[j*52,149,-199,10,3],[j*52,321,-205,11,3],[j*46,361,-187,10,3]],web,6)
   }else{
    for(let j of [-1,1])strip([[j*77,113,-136,12,4],[j*70,255,-163,13,4],[j*104,399,-131,15,4]],web,6)
   }
  })
 }
 function tunic(tone,role,face,med,openFace=false){
  return build('tunic-'+tone+'-'+face+role+med+openFace,({bands,gem,strip})=>{
   const skin=skins[face],stripe=scale(tone,.56),warm=scale(tone,1.14),trim=scale(tone,1.41)
   bands([[496,79,81,13,stripe],[542,74,73,5,scale(skin,.59)],[640,56,64,0,skin],[678,48,48,0,skin]])
   // Quilted greatcoat with a double row of buttons and a raised scarf.
   bands([[-65,171,144,-9,stripe],[-39,183,149,-10,warm],[-23,181,143,-10,tone],
    [103,177,134,-12,tone],[177,178,140,-9,warm],[267,198,157,-17,tone],[385,218,171,-16,warm],
    [427,225,166,-19,tone],[467,211,145,-22,warm],[501,173,121,-22,warm],[524,93,99,-11,stripe],[530,43,60,0,stripe]],20,
    (a,y,x,z,col,k)=>[x,y+(k===10?-9*abs(sin(a)):0),z+3*sin(y*.017+4*a),scale(col,.92+.093*cos(10*a+.29*k))])
   const scarf=role==='civil'?[0x7e4235,0x3a4f4d,0x83694a][face%3]:blend(tone,0x4b4331,.61)
   bands([[441,109,137,-2,stripe],[486,123,139,-2,scarf,5],[507,119,136,0,scale(scarf,1.28),12],
    [519,116,133,0,scarf,11],[536,122,126,0,scarf,13],[571,109,116,1,scale(scarf,1.14),-9],[574,97,101,0,scarf,-7],[555,73,73,2,stripe,-8]].map(b=>openFace?[b[0]-43,...b.slice(1)]:b),20)
   strip([[0,-16,138,3],[0,80,124,3],[0,160,135,3],[0,277,145,3],[0,398,159,3],[0,478,134,3]],stripe)
   for(let y of [74,156,245,335,422])for(let x of [-28,28])
    gem(x,y,y<100?127:y<200?134:y<299?143:154,8,8,4,0,brass,7,4)
   for(let j of [-1,1]){
    strip([[j*185,473,65,24,7],[j*121,457,125,32,9],[j*57,384,146,21,6],[j*29,355,158,1,1]],trim)
    if(role==='civil')continue
    // Broad leather braces across back and shoulder.
    strip([[118*j,54,-122,18,6],[57*j,271,-176,18,5],[127*j,466,-136,19,6],[139*j,514,-39,20,7],[127*j,501,39,21,7],[136*j,456,100,20,7],[127*j,348,137,17,6],[89*j,167,132,17,7],[82*j,99,120,16,7]],strap,8)
    strip([[105*j,342,144,4],[145*j,342,125,4]],edge,6)
    gem(j*163,507,-16,38,8,34,0,tone,7,3)
    gem(j*162,515,1,7,3,7,0,brass,6,3)
    // Canvas pouches rather than polymer chest plates.
    strip([[90*j,21,122,47,12],[90*j,30,129,53,35],[90*j,116,121,51,36],[90*j,126,117,48,24]],0x62432a,9)
    gem(j*90,98,152,52,28,9,0,0x755233,8,4)
    gem(j*90,82,162,6,7,2,0,edge,6,4)
   }
   if(role==='civil')return
   bands([[79,182,142,-10,belt],[84,186,146,-9,strap],[129,187,146,-9,strap],[135,183,141,-8,belt]],20)
   gem(0,105,139,31,22,6,0,edge)
   if(med)for(let j of [-1,1])gem(0,306,161,29,8,7,j*PI*.25,0xdac994)
   if(face===1&&role==='raven'){
    strip([[0,93,-161,73,22],[0,121,-181,109,50],[0,391,-188,109,58],[0,429,-179,98,28]],0x464636,9)
    strip([[-54,408,-202,4],[-51,541,-216,3],[-43,735,-233,2]],belt,5)
   }
  })
 }

 function band(medic){
  return build('band'+medic,({bands,gem,strip})=>{
   const flag=medic?0xebddc5:0x356973,thread=medic?0xb94833:0xf0ddae
   bands([[-43,116,113,0,flag],[-39,117,114,0,flag],[41,116,114,0,flag],[46,115,112,0,flag]],19)
   // A diamond for relief, a pair of aircrew chevrons for Raven.
   for(let j of [-1,1]){
    if(medic){
     for(const k of [-1,1])strip([[j*117,0,28*k,5],[j*118,29,0,5],[j*117,0,-28*k,5],[j*118,-29,0,5],[j*117,0,28*k,5]],thread,5)
     gem(j*119,0,0,3,8,8,0,thread,6,4)
    }else for(let i of [-16,1])strip([[j*115,i+17,-35,3],[j*119,i,0,4],[j*115,i+17,35,3]],thread,5)
   }
  })
 }
 function soldier(a,role='valken',id=null){
  tailor()
  const own=role==='raven',foe=role==='valken',civil=role==='civil',sailor=role==='sailor'
  const member=own?(a.idTag==='mate'?3:id||0):(id??a.voice)
  const modern=!!G.enhanced&&foe
  // Stable outfit selection from station slot, not a random choice every frame.
  const stationStyle=Math.floor(abs((a.station?.x??0)*.17+(a.station?.z??0)*.11))
  const style=modern?fieldLooks[((a.watch??member)+stationStyle)%fieldLooks.length]:null
  const faceSeed=Math.floor(abs(a.station?.x??0)+abs(a.station?.z??0))
  const face=own?member:modern?3+(((a.watch??member)+faceSeed)%fieldSkins.length):3+(member+Math.floor(abs(a.home)))%3
  const medic=a.idTag==='reed',shirt=own?[0x767655,0x59634c,0x877054,0x6e7055][member]:civil?[0x9f7655,0x605d5c,0x866955][member%3]:sailor?navy:a.elite?0x424749:grey
  const hat=civil?4:sailor?3:foe?1:2
  a.skin.geometry=modern?fieldBody():uniformGeo
  a.skin.material=modern?fieldMaterial(style,face):material(shirt)
  for(let piece of a.head.children.slice())piece.removeFromParent()
  a.parts=a.parts.filter(v=>v.gun)
  const openFace=!!G.enhanced&&foe;
  let rig=a.period={openFace,profile:style?.name??null,faceIndex:face,headStyle:style?.hat??null,lid:headgear(own||foe?foe?0x525a59:0x626447:shirt,own?0:hat,face),
   soft:own?headgear(0x626447,2,face):null,portrait:head(face),tunic:modern?fieldVest(style,face):tunic(shirt,role,face,medic,openFace),fieldHat:modern?fieldHeadwear(style):null,fieldHair:modern?fieldHair(face,style):null,band:own?band(medic):null,
   seed:(face*1.99+abs(a.home))%4.33}
  a.head.add(rig.portrait,rig.lid)
  if(rig.fieldHat)a.head.add(rig.fieldHat)
  if(rig.fieldHair)a.head.add(rig.fieldHair)
  rig.lid.visible=!openFace;rig.portrait.visible=true
  if(rig.soft){rig.soft.visible=false;a.head.add(rig.soft)}
  if(rig.band){
   a.arms[1].add(rig.band)
   const d=a.elbows[1].position.clone().normalize()
   rig.band.position.copy(d).multiplyScalar(.112)
   rig.band.quaternion.setFromUnitVectors(new V(0,-1,0),d)
  }
  a.chest.add(rig.tunic)
  a.head.scale.setScalar(own?1.061:modern?1.:1.029)
  for(let child of a.head.children)child.position.y-=.029
  a.updateMatrixWorld(true)
 }
 G.suppressModel=a=>{
  if(G.film?.intro&&!a.castRole)return true
  let q=a.period
  if(!q)return false
  let dist=a.position.distanceToSquared(c.position)
  if(dist>65*65)return true
  q.tunic.visible=dist<(q.profile?65*65:40*40)
  const detail=dist<(G.low?11*11:16*16)
  q.lid.visible=!q.openFace&&!(a.castRole&&q.soft)
  if(q.fieldHat)q.fieldHat.visible=true
  if(q.fieldHair)q.fieldHair.visible=!q.fieldHat||q.headStyle==='cap'
  if(q.soft)q.soft.visible=!q.lid.visible
  const t=clock+.46*q.seed
  let alive=a.hp>0,blink=(t+q.seed)%(3.72+.266*q.seed)
  const jaw=clamp(a.talking??0,0,1)
  const weights=q.portrait.morphTargetInfluences
  weights[0]=alive?clamp(1-abs(blink-.087)*12,0,1):1
  weights[1]=detail&&alive?jaw*(.47+.31*cos(t*23+q.seed)+.15*cos(t*38)):0
  if(q.band)q.band.visible=dist<32*32
  return false
 }
 function newIssue(){
  // Decorative changes on the two V37 view-model skeletons. Reload timing
  // and the archived stereo rifle recording are unchanged.
  const blue=(id,gain=1,w=.025)=>{
   const a=new T.MeshBasicMaterial()
   a.userData.trim=[id,w,gain]
   return a
  }
  const browned=blue(0,.91),edge=blue(2,.931,.132),blued=blue(1,.94),wood=blue(3,1.11),oiled=blue(4,1),brass=blue(6,.811),dark=blue(5)
  const dress=joint(pistol.frame,0,0,0),crown=joint(pistol.slide,0,0,0)
  hammer=joint(pistol.frame,0,-.0096,.041)
  pistol.rig.name='Raven P-39';pistol.slide.name='P-39';g.name='Raven R-42'
  const size=q=>q.children[0].geometry
  let geom=size(pistol.frame),attr=geom.attributes.finish,v=geom.attributes.position
  for(let i=0;i<v.count;i++){
   const z=v.getZ(i),y=v.getY(i)
   if(y<-.042&&z>-.015)attr.setXYZ(i,4,.111,.79)
   else if(attr.getX(i)>8.5)attr.setXYZ(i,0,.081,.874)
  }
  // Wide polished crown, stepped rear sight and external spur.
  attr=size(pistol.slide).attributes.finish
  for(let i=0;i<attr.count;i++)if(attr.getX(i)>7.6&&attr.getX(i)<9.8)attr.setXYZ(i,0,.076,1.01)
  contour(crown,browned,[[-.143,.006,.0082,.011],[-.14,.006,.0117,.0118],[-.0527,.006,.0118,.0117],[-.05,.006,.011,.011]])
  contour(crown,browned,[[-.012,.006,.011,.011],[-.009,.006,.0118,.0118],[.036,.006,.0117,.0117],[.043,.006,.01,.0105]])
  silhouette(hammer,blued,.0097,[[0,-.006],[.004,-.004],[.011,.003],[.018,.006],[.018,.0103],[.014,.013],[.006,.012],[.002,.011],[-.001,.005]],[],0,.00049)
  for(let k=0;k<6;k++)box(0,.0125-k*.00032,.009+.00139*k,.0106,.00066,.00058,k%2?browned:edge,hammer).rotation.x=.2
  const plate=[[-.0031,-.047],[.0121,-.041],[.024,-.044],[.043,-.103],[.039,-.109],[.015,-.108],[.012,-.104]]
  for(let j of [-1,1]){
   const a=.0167*j
   silhouette(dress,wood,.00228,plate,[],a,.00089)
   for(let n of [0,1]){
    let y=-.049-n*.051,z=.011+n*.0151
    cyl(.01891*j,y,z,.0054,.001,.0054,brass,dress).rotation.z=Math.PI*.5
    box(.01957*j,y,z,.0003,.00086,.00351,dark,dress).rotation.x=.497
   }
   for(let k=0;k<14;k++)for(let side of [-1,1]){
    let y=-.057-.00264*k,z=.0147+.000775*k
    box(.01836*j,y,z,.00056,.00055,.0182,oiled,dress).rotation.x=side*.672
   }
   box(.0121*j,.01236,-.096,.0019,.0021,.083,edge,crown).rotation.z=.679*j
   box(.0121*j,.01236,.012,.0019,.0021,.044,edge,crown).rotation.z=.679*j
   silhouette(crown,blued,.00091,[[-.131,-.008],[-.06,-.008],[-.052,.005],[-.056,.009],[-.131,.009],[-.138,-.002]],[],.0129*j,.00058)
   for(let m of [-1,1])box(.01362*j,.002+m*.0046,-.094,.00024,.00027,.058,brass,crown)
   for(let k=0;k<3;k++)box(.0139*j,.002,-.0703-k*.0048,.0003,.0034,.00252,k===1?brass:edge,crown).rotation.x=.713
  }
  const rifle=joint(ak.body,0,0,0)
  for(let j of [-1,1]){
   silhouette(rifle,wood,.0078,[[-.204,-.006],[-.093,-.007],[-.084,-.013],[-.092,-.044],[-.207,-.044]],[],.041*j,.0013)
   for(let z of [-.187,-.109])cyl(.0454*j,-.026,z,.0096,.0024,.0096,brass,rifle).rotation.z=PI*.5
   // Field identification badge inset in the walnut stock.
   silhouette(rifle,oiled,.0073,[[.107,-.012],[.182,-.015],[.192,-.046],[.134,-.066],[.113,-.055]],[],j*.042,.0015)
   for(let k=0;k<3;k++)box(.0463*j,-.034-.005*k,.151,.0014,.00224,.025,brass,rifle).rotation.x=.333
   box(.0394*j,.012,.143,.0057,.004,.071,edge,rifle)
  }
  for(let m of [hammer,dress,crown,rifle])bakeRifle(m)
  const u=rifleFinish.uniforms
  u.dirt38={value:0};u.hot38={value:0}
  rifleFinish.fragmentShader='uniform float dirt38,hot38;\n'+rifleFinish.fragmentShader.replace('col*=exposure*spec.z;',[
   'float mud=smoothstep(.43,.68,texel.r+.14*texel.g+.09*sin(local.x*97.))*dirt38;',
   'col=mix(col,vec3(.147,.105,.082)*(.41+.51*sun),.56*mud);',
   'col+=vec3(.062,.026,.011)*hot38*smoothstep(.09,.436,-local.z);',
   'col*=exposure*spec.z;'
  ].join('\n'))
  rifleFinish.needsUpdate=true
 }
 function setup(){
  if(ready)return
  ready=true;tailor();newIssue()
 }
 function pose(dt){
  const w=G.state.body
  wet.value=w.wet
  if(!hammer)return
  let cycle=clamp(pistol.slide.position.z/.0355,0,1),t=clock-firedAt
  hammer.rotation.x=.086+.616*cycle-.247*(t>0?1-ease(t,0,.153):0)
  rifleFinish.uniforms.dirt38.value=w.dirt
  rifleFinish.uniforms.hot38.value=w.heat
 }
 G.period={setup,soldier,pose}
}


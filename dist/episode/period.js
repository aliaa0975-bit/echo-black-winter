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
 function tunic(tone,role,face,med){
  return build('tunic-'+tone+'-'+face+role+med,({bands,gem,strip})=>{
   const skin=skins[face],stripe=scale(tone,.56),warm=scale(tone,1.14),trim=scale(tone,1.41)
   bands([[496,79,81,13,stripe],[542,74,73,5,scale(skin,.59)],[640,56,64,0,skin],[678,48,48,0,skin]])
   // Quilted greatcoat with a double row of buttons and a raised scarf.
   bands([[-65,171,144,-9,stripe],[-39,183,149,-10,warm],[-23,181,143,-10,tone],
    [103,177,134,-12,tone],[177,178,140,-9,warm],[267,198,157,-17,tone],[385,218,171,-16,warm],
    [427,225,166,-19,tone],[467,211,145,-22,warm],[501,173,121,-22,warm],[524,93,99,-11,stripe],[530,43,60,0,stripe]],20,
    (a,y,x,z,col,k)=>[x,y+(k===10?-9*abs(sin(a)):0),z+3*sin(y*.017+4*a),scale(col,.92+.093*cos(10*a+.29*k))])
   const scarf=role==='civil'?[0x7e4235,0x3a4f4d,0x83694a][face%3]:blend(tone,0x4b4331,.61)
   bands([[441,109,137,-2,stripe],[486,123,139,-2,scarf,5],[507,119,136,0,scale(scarf,1.28),12],
    [519,116,133,0,scarf,11],[536,122,126,0,scarf,13],[571,109,116,1,scale(scarf,1.14),-9],[574,97,101,0,scarf,-7],[555,73,73,2,stripe,-8]],20)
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
  const face=own?member:3+(member+Math.floor(abs(a.home)))%3
  const medic=a.idTag==='reed',shirt=own?[0x767655,0x59634c,0x877054,0x6e7055][member]:civil?[0x9f7655,0x605d5c,0x866955][member%3]:sailor?navy:a.elite?0x424749:grey
  const hat=civil?4:sailor?3:foe?1:2
  a.skin.geometry=uniformGeo
  a.skin.material=material(shirt)
  for(let piece of a.head.children.slice())piece.removeFromParent()
  a.parts=a.parts.filter(v=>v.gun)
  let rig=a.period={lid:headgear(own||foe?foe?0x525a59:0x626447:shirt,own?0:hat,face),
   soft:own?headgear(0x626447,2,face):null,portrait:head(face),tunic:tunic(shirt,role,face,medic),band:own?band(medic):null,
   seed:(face*1.99+abs(a.home))%4.33}
  a.head.add(rig.portrait,rig.lid)
  if(rig.soft){rig.soft.visible=false;a.head.add(rig.soft)}
  if(rig.band){
   a.arms[1].add(rig.band)
   const d=a.elbows[1].position.clone().normalize()
   rig.band.position.copy(d).multiplyScalar(.112)
   rig.band.quaternion.setFromUnitVectors(new V(0,-1,0),d)
  }
  a.chest.add(rig.tunic)
  a.head.scale.setScalar(own?1.061:1.029)
  for(let child of a.head.children)child.position.y-=.029
  a.updateMatrixWorld(true)
 }
 G.suppressModel=a=>{
  if(G.capture?.suppress(a))return true
  if(G.film?.intro&&!a.castRole)return true
  let q=a.period
  if(!q)return false
  let dist=a.position.distanceToSquared(c.position)
  if(dist>65*65)return true
  q.tunic.visible=dist<40*40
  const detail=dist<(G.low?11*11:16*16)
  q.lid.visible=!(a.castRole&&q.soft)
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


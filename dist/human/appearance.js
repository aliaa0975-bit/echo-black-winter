// HM08 landmarks + MPFB shapes and a licensed UV scan, fitted to ECHO.
// Identity is baked per geometry on first use. Expressions remain GPU morphs.
function echoAppearance(G,head,spec){
 const {read,table}=head,variants=new Map(),skinStyles=new Map()
 const {pigment,relief}=G.skinMaps
 spec??=new T.Texture()
 const ao=new T.DataTexture(read(Uint8Array,table.ao,65536),256,256,T.RedFormat)
 ao.needsUpdate=true;ao.magFilter=ao.minFilter=T.LinearFilter
 const field=G.sky
 const random=(id,key)=>EchoGround.hash(id,key,3107)
 function mesh(id,lod){
  const key=id*3+lod
  if(variants.has(key))return variants.get(key)
  const g=new T.BufferGeometry()
  const {count:n,indices,offset}=table.levels[lod]
  g.name='ECHO/HM08/face-'+id+'-'+lod
  let cursor=offset
  function take(type,count){
   const data=read(type,cursor,count)
   cursor+=count*type.BYTES_PER_ELEMENT
   return data
  }
  g.setIndex(new T.BufferAttribute(take(Uint16Array,indices),1))
  const p=Float32Array.from(take(Int16Array,n*3),v=>v*.00001)
  g.setAttribute('uv',new T.BufferAttribute(take(Uint16Array,n*2),2,true))
  const visibility=take(Uint8Array,n)
  for(let i=0;i<table.identity.length;i++){
   const delta=take(Int8Array,n*3),factor=(random(id,2+i)*1.85-.86)*.0001
   for(let k=0;k<p.length;k++)p[k]+=delta[k]*factor
  }
  const w=.964+.084*random(id,11),h=.95+.098*random(id,12)
  const color=new Uint8Array(n*3)
  for(let i=0;i<n;i++){
   const j=i*3
   p[j]*=w;p[j+1]=(p[j+1]-.032)*h+.032
   const value=.61+.39*visibility[i]/255
   color[j]=Math.round(value*255)
   color[j+1]=color[j+2]=Math.round(value*value*255)
  }
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('color',new T.BufferAttribute(color,3,true))
  g.morphTargetsRelative=true
  g.morphAttributes.position=table.expression.map(name=>{
   const d=take(Int8Array,n*3)
   const attr=new T.BufferAttribute(Float32Array.from(d,t=>t*.0001),3)
   attr.name=name
   return attr
  })
  // Light the lids at their normal aperture, including the top crease.
  const shut=g.morphAttributes.position[0].array
  const coords=new Float32Array(p)
  for(let k=0;k<p.length;k++)p[k]+=.39*shut[k]
  g.computeVertexNormals()
  p.set(coords)
  g.computeBoundingSphere()
  variants.set(key,g)
  return g
 }
 function complexion(id){
  if(skinStyles.has(id))return skinStyles.get(id)
  const warmth=random(id,17),dark=random(id,22),stubble=random(id,23)
  // Colour photos in the legacy skin uniforms are read as data. Convert
  // here only so that the earlier episode's shader remains unchanged.
  const m=new T.MeshStandardMaterial({map:pigment,normalMap:relief,normalScale:new T.Vector2(.42,.42),
   color:new T.Color(.898-.356*dark,.927-.446*dark,.906-.412*dark-.074*warmth),
   vertexColors:true,roughness:.76,roughnessMap:spec,aoMap:ao,aoMapIntensity:.77})
  m.customProgramCacheKey=()=>'echo-person-88'
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{sunward:field.sun,wetSkin:field.wet,
    bristles:{value:.1+.86*stubble},scuff:{value:random(id,7)}})
   s.vertexShader='varying vec3 headPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    headPosition=position;
   `)
   s.fragmentShader=`
    varying vec3 headPosition;
    uniform vec3 sunward;
    uniform float wetSkin,bristles,scuff;
    float pore(vec2 v){
     vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
     p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
    }
    `+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 raw=texture2D(map,vMapUv).rgb;
     vec3 skinTone=pow(max(raw,vec3(.0001)),vec3(2.18));
     vec3 b=headPosition*1000.;
     float ax=abs(b.x),plane=smoothstep(32.,70.,b.z);
     float grain=pore(floor(vMapUv*1296.));
     float pores=pore(floor(vMapUv*1932.));
     float jaw=(1.-smoothstep(-33.,-4.+.38*ax,b.y))*smoothstep(14.,50.,b.z);
     float lip=smoothstep(-27.,-21.,b.y)*(1.-smoothstep(-18.,-7.,b.y+.19*ax))*(1.-smoothstep(19.,31.,ax));
     float mouth=(1.-smoothstep(21.,30.,ax))*(1.-smoothstep(3.,11.,abs(b.y+26.)))*plane;
     float below=clamp(max(jaw,lip)-mouth,0.,1.);
     float dapple=bristles*below;
     float beard=dapple*(.42+.54*smoothstep(.46,.92,grain)+.32*pores);
     skinTone=mix(skinTone,vec3(.027,.016,.011),clamp(beard,0.,.88));
     float crease=(1.-smoothstep(4.,12.,abs(b.y-30.)))*(1.-smoothstep(10.,21.,abs(ax-29.)))*plane;
     float temple=smoothstep(59.,70.,ax)*(1.-smoothstep(25.,56.,b.z))*smoothstep(19.,57.,b.y);
     float lining=1.-smoothstep(.0009,.0045,abs((1.-vMapUv.y)-.2879));
     float lash=plane*(1.-smoothstep(10.,15.8,abs(ax-29.)))*lining;
     skinTone*=(1.-.63*temple-.39*crease)*(1.-.81*lash);
     float scalp=1.-smoothstep(-12.,26.,b.z);
     float hairline=mix(-62.,-44.,scuff)+.011*ax*ax+max(b.z+33.,0.)*.46;
     float nape=smoothstep(hairline-3.,hairline+6.,b.y+grain*2.)*scalp;
     float templeHair=temple*smoothstep(29.,42.,b.y+9.*grain);
     skinTone=mix(skinTone,vec3(.023,.015,.013)+.014*pores,(.63+.27*grain)*max(nape,templeHair));
     float browAxis=48.+.14*min(ax-20.,18.)-.32*max(0.,ax-37.);
     float brow=plane*smoothstep(6.,16.,ax)*(1.-smoothstep(46.,55.,ax))*(1.-smoothstep(1.,5.4,abs(b.y-browAxis)));
     skinTone*=1.-brow*(.39+.53*pores);
     float dirt=texture2D(roughnessMap,vMapUv*.61+vec2(.13,.02)*scuff).g;
     skinTone=mix(skinTone,vec3(.095,.065,.044),(.03+.22*scuff)*smoothstep(.26,.66,dirt+.12*pores));
     // Soft brow shadow cast by the steel rim, with a cool sky fill.
     float shaded=1.-.29*smoothstep(25.,61.,b.y);
     diffuseColor.rgb*=skinTone*shaded*(.952+.085*grain)*(1.-.049*wetSkin);
     float thin=smoothstep(65.,83.,ax)+.29*smoothstep(86.,106.,b.z);
     float backlight=max(0.,-dot(normalize(mat3(viewMatrix)*sunward),normalize(vNormal)));
     totalEmissiveRadiance+=skinTone*vec3(.054,.041,.042)
       +vec3(.137,.031,.019)*thin*backlight*backlight;
    `).replace('#include <roughnessmap_fragment>',`
     float specTex=texture2D(roughnessMap,vRoughnessMapUv).g;
     float roughnessFactor=clamp(.82-.46*specTex-.103*wetSkin+.087*dapple,.4,.89);
    `)
  }
  skinStyles.set(id,m)
  return m
 }
 const cornea=new T.BufferGeometry(),eyeMat=[],gaze=new V()
 {
  const {count,offset,indices}=table.eye
  cornea.setIndex(new T.BufferAttribute(read(Uint16Array,offset,indices),1))
  const p=read(Int16Array,offset+2*indices,3*count)
  cornea.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,v=>v/32767),3))
  cornea.computeVertexNormals()
  for(const tint of [0x62472d,0x415259,0x514737,0x786448,0x4d3524]){
   const m=new T.MeshPhysicalMaterial({roughness:.517,clearcoat:.096,clearcoatRoughness:.4,specularIntensity:.41})
   m.customProgramCacheKey=()=>'cornea-88'
   m.onBeforeCompile=s=>{
    s.uniforms.tone={value:new T.Color(tint)}
    s.vertexShader='varying vec3 corneaPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     corneaPoint=position;
    `)
    s.fragmentShader='varying vec3 corneaPoint;uniform vec3 tone;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     vec2 v=corneaPoint.xy;
     float radius=length(v),angle=atan(v.y,v.x);
     float fibres=sin(angle*39.+sin(angle*88.)+radius*9.)*.16+.25*cos(angle*64.);
     vec3 iris=tone*(.83+.25*sin(radius*16.)+fibres);
     iris*=1.-.70*smoothstep(.369,.455,radius);
     iris=mix(vec3(.003,.002,.001),iris,smoothstep(.139,.185,radius));
     vec3 sclera=mix(vec3(.127,.105,.084),vec3(.056,.033,.022),smoothstep(.48,.91,radius));
     vec3 eye=mix(iris,sclera,smoothstep(.444,.471,radius));
     float sparkle=1.-smoothstep(.021,.081,distance(v,vec2(-.104,.158)));
     diffuseColor.rgb=eye*(1.-.41*smoothstep(.064,.37,v.y));
     totalEmissiveRadiance+=eye*.037+vec3(.261,.252,.239)*sparkle;
    `)
   }
   eyeMat.push(m)
  }
 }
 function dress(a,h){
  const q=a.period,id=h.identity,w=.964+.084*random(id,11)
  // Detach only the retired V87 render parts. Keep its data for voice, save and role callbacks.
  for(const part of [q.portrait,q.hair,q.fieldHat,q.fieldHair,q.lid,q.tunic]){
   if(part){part.visible=false;part.removeFromParent()}
  }
  const group=new T.Group()
  group.position.y=-.027
  group.scale.set(1.036,1.028,1.032)
  a.head.add(group)
  q.lid.scale.set(.86,.947,.949)
  const face=new T.Mesh(mesh(id,2),complexion(id))
  face.castShadow=G.prefs.shadows>=2
  face.receiveShadow=G.prefs.shadows>0
  group.add(face)
  const eyes=[-1,1].map(side=>{
   const eye=new T.Mesh(cornea,eyeMat[id%eyeMat.length])
   eye.visible=false
   eye.scale.set(.01386*w,.01297,.01243)
   eye.position.set(.0289*w*side,.03156,.05903)
   group.add(eye)
   return eye
  })
  h.face={face,group,eyes,lod:2,stamp:clock,blink:clock+1.42+3.6*h.seed,blinks:0,
   glance:clock-.12,lookX:0,lookY:0,x:0,y:0}
 }
 const approach=(a,b,k)=>a+(b-a)*k
 function animate(a,h,d2){
  const f=h.face,id=h.identity,l=G.prefs.preset
  a.period.hair.visible=false
  const hi=[2.5,3.1,4.1,5,6][l]||3
  const mid=[7,9,12,15,19][l]||9
  const level=d2<hi*hi*(f.lod===0?1.26:1)?0:d2<mid*mid*(f.lod<2?1.26:1)?1:2
  if(f.lod!==level){
   f.lod=level
   f.face.geometry=mesh(id,level)
   for(const eye of f.eyes)eye.visible=level!==2
  }
  const dt=clamp(clock-f.stamp,0,.1)
  f.stamp=clock
  const alive=a.hp>0,w=f.face.morphTargetInfluences
  const tired=h.fatigue||0,notice=clock-Math.max(a.startle??-9,a.lastStartle??-9)
  const start=alive&&notice>=0?Math.max(0,1-notice/.61):0
  const stress=alive?Math.min(1,.07+.42*h.mind.stress+(a.under>clock?.7:0)+(a.alert?.38:0)+(a.fear||0)*.46):0
  if(clock>f.blink+.27){
   f.blinks++
   f.blink=clock+(random(id,f.blinks+131)*3.56+1.6)*(1.05-.22*stress-.26*tired)
  }
  const t=clock-f.blink
  const shut=t<0?0:t<.068?T.MathUtils.smoothstep(t,0,.068):1-T.MathUtils.smoothstep(t,.082,.222)
  const flinch=clock-a.struckAt
  const blink=alive?clamp(shut+Math.max(0,1-flinch*7.2),0,1):.94
  // Resting aperture varies with the brow and follows the gaze.
  const lid=clamp(.408+.08*random(id,215)+f.lookY*.28+.047*stress,.33,.59)
  w[0]=lid+(1-lid)*blink
  w[1]=approach(w[1],alive?.022+.055*tired+clamp(a.talking||0,0,1)*(.51+.27*Math.cos(clock*27)+.14*Math.sin(clock*41)):.13,1-Math.exp(-24*dt))
  w[2]=approach(w[2],stress,1-Math.exp(-9*dt))
  w[3]=approach(w[3],Math.max(start,alive?h.mind.alarm*.81:0),1-Math.exp(-22*dt))
  w[4]=approach(w[4],tired,1-Math.exp(-3*dt))
  if(level===2)return
  if(clock>=f.glance){
   const k=Math.floor(clock*5+id*3)
   f.glance=clock+.22+random(id,k)*1.26
   const focus=a.canEngage?.021:.096
   f.x=(2*random(id,k+170)-1)*focus
   f.y=(2*random(id,k+370)-1)*focus*.57
  }
  const k=1-Math.exp(-dt*32)
  const env=h.environment
  let target=a.visibleTarget&&a.alert?a.memory:env.reach>.14?env.hold:null
  const peer=a.social?.peer
  if(!target&&peer?.position&&peer.hp>0&&clock<peer.speaking){
   target=gaze.copy(peer.position);target.y+=1.51-.61*(peer.duck||0)
  }
  let yaw=(a.lookLead||0)*.4+h.mind.head*.22,pitch=.045*tired
  if(target){
   // Personal sight memory, the latch or a speaking neighbour. Eye
   // direction cannot reveal an occluded player to perception or aim.
   f.group.worldToLocal(gaze.copy(target))
   gaze.y-=.032;gaze.z-=.059
   if(gaze.z>.12){
    yaw=Math.atan2(gaze.x,gaze.z)
    pitch=-Math.atan2(gaze.y,Math.hypot(gaze.x,gaze.z))
   }
  }
  f.lookX=approach(f.lookX,clamp(f.x+yaw,-.314,.314),k)
  f.lookY=approach(f.lookY,clamp(f.y+pitch,-.173,.216),k)
  for(let i=0;i<2;i++){
   const eye=f.eyes[i]
   eye.visible=blink<.97
   eye.rotation.set(f.lookY,f.lookX+(i?-.01:.01),0,'YXZ')
  }
 }
 return {dress,animate}
}

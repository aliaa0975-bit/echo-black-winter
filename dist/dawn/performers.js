// Reuse the project's sculpted heads, weighted soldier rig and motion curves.
// Extra expression channels are local deformations of the sculpt, independent
// of blink and dialogue. Only the wind and wetness uniforms change per frame.
function dawnPerformers(G){
 const high=G.prefs.textures>1
 const pigment=loader.load('dawn/materials/skin-color.jpg'),relief=loader.load('dawn/materials/skin-relief.jpg')
 if(G.trial)G.skinMaps={pigment,relief}
 const uniforms={keyDirection:G.sky.sun,skinDetail:{value:pigment},skinNormal:{value:relief},fabricWeave:{value:G.texture('denim_fabric_03')},surfaceNoise:{value:surfaceMap},
  raincoat:G.sky.wet,drivenDust:G.sky.dust,iceCloth:G.sky.snow,moment:G.sky.time,breeze:G.sky.wind}
 const face=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:0,side:T.DoubleSide})
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide})
 const brim=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,metalness:.26,side:T.DoubleSide})
 const chest=new WeakSet(),faces=new WeakSet()
 function setup(m,type){
  const motion=type==='coat',skin=type==='skin'
  m.customProgramCacheKey=()=>type+'-echo-weather'
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader=`uniform float moment,breeze;
   varying vec3 bodyPos,bodyN;
   `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    bodyPos=position;bodyN=normal;
    ${motion?`float flutter=(1.-smoothstep(.0,.19,position.y))*smoothstep(.08,.18,length(position.xz));
    float cloth=sin(position.x*37.+position.z*41.+moment*3.35);
    transformed.xz+=vec2(.007,.012)*breeze*flutter*cloth;
    transformed.z+=.0027*cloth*sin(moment*1.91)*smoothstep(.27,.42,position.y);`:''}`)
   shader.fragmentShader=`uniform sampler2D surfaceNoise,fabricWeave,skinDetail,skinNormal;
    varying vec3 bodyPos,bodyN;
    uniform float raincoat,drivenDust,iceCloth,moment;
    uniform vec3 keyDirection;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 b=bodyPos;
     vec2 uvFit=vec2(b.x+b.z*.57,b.y+.61*b.z);
     vec3 pear=texture2D(surfaceNoise,uvFit*3.54).rgb;
     float macro=texture2D(surfaceNoise,uvFit*.91).r;
     float speck=texture2D(surfaceNoise,uvFit*17.938).g;
     float settled=smoothstep(.12,.86,bodyN.y+pear.g*.4);
     float grime=smoothstep(.35,.63,pear.r+.19*macro);
     ${skin?`
     // Local masks are kept in head space so rain follows the expression.
     vec2 a=vec2(abs(b.x),b.y);
     float side=smoothstep(.015,.07,b.z);
     float bag=1.-smoothstep(.28,1.,length((a-vec2(.034,.021))*vec2(43.,118.)));
     float nose=1.-smoothstep(.005,.018,abs(a.x-.011));
     float brow=smoothstep(.023,.067,a.y)*side;
     float temples=1.-smoothstep(.009,.027,length(a-vec2(.056,.033)));
     float crease=1.-smoothstep(.00015,.0011,abs(.013+b.y*.12+.23*abs(.024+b.y)-a.x));
     crease*=smoothstep(-.039,-.024,a.y)*(1.-smoothstep(-.015,.0,a.y))*side;
     float beard=(1.-smoothstep(-.043,.022,b.y-.017*smoothstep(.01,.057,a.x)));
     float wrinkle=smoothstep(.52,.96,sin(812.*a.y+4.5*sin(37.*a.x)+pear.g));
     float structure=1.-.13*bag-.17*crease-.21*brow-.07*wrinkle*(brow+temples);
     vec3 pigment=mix(vec3(.743,.654,.56),vec3(.91,.921,.94),pear.r);
     vec2 dermatome=vec2(.5+b.x*(2.11+.76*smoothstep(.03,.079,abs(b.x))),.612+2.39*b.y+.048*abs(b.x));
     vec3 tissue=texture2D(skinDetail,dermatome).rgb;
     ${high&&!G.device.mobile?`
     // Separable chromatic diffusion radii in the local skin projection.
     // Red light travels further in tissue than blue. Thin rims transmit
     // directional light from behind the cheek and pinna.
     vec2 dx=vec2(.0047,0.),dy=dx.yx;
     vec3 spread=.25*(texture2D(skinDetail,dermatome+dx).rgb+texture2D(skinDetail,dermatome-dx).rgb+
      texture2D(skinDetail,dermatome+dy).rgb+texture2D(skinDetail,dermatome-dy).rgb);
     tissue=mix(tissue,spread,vec3(.55,.29,.135));
     float transmit=pow(max(0.,-dot(normalize(mat3(viewMatrix)*keyDirection),normalize(vNormal))),2.);
     float thin=smoothstep(.057,.087,abs(b.x))+.24*nose;
     totalEmissiveRadiance+=vec3(.165,.033,.022)*transmit*thin;
     `:''}
     vec3 relief=texture2D(skinNormal,dermatome).rgb*2.-1.;
     float orbital=1.-smoothstep(.3,1.,length((a-vec2(.033,.033))*vec2(51.,132.)));
     float detail=side*(1.-orbital)*smoothstep(-.082,-.053,b.y)*(1.-smoothstep(.055,.094,b.y));
     vec3 grain=texture2D(skinDetail,vec2(.341,.62)+uvFit*.92).rgb;
     float pores=.87+.23*pear.r+.19*speck+.052*macro;
     pigment*=mix(vec3(1.),clamp(tissue*vec3(1.3,1.66,1.91),.40,1.41),detail);
     pigment*=.76+grain.r*.37;
     ${G.enhanced?'pigment=mix(pigment,vec3(1.),.28);':''}
     diffuseColor.rgb*=structure*pores*pigment*(1.-.19*beard*speck);
     diffuseColor.rgb*=1.-.071*raincoat;
     diffuseColor.r+=.014*side*(1.-nose)*max(.0,1.-abs(.02-b.y)*19.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.126,.089,.062),.27*drivenDust*grime);
     `:`
     vec3 cotton=texture2D(fabricWeave,uvFit*4.7).rgb;
     float weave=dot(cotton,vec3(.23,.61,.16));
     float thread=.63+.43*pear.r+.52*weave+.19*speck;
     float ribs=sin(b.x*163.+b.z*91.+sin(53.*b.y)*4.8)*.041;
     float press=sin(50.*b.y+5.*cos(12.*b.z)+b.x*21.);
     float fold=1.-.146*max(.0,press)*grime;
     diffuseColor.rgb*=(thread+ribs)*fold*(.97-.26*raincoat);
     diffuseColor.rgb*=.91+.15*macro;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.188,.123),drivenDust*grime*.56);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.71,.78),iceCloth*settled*smoothstep(.17,.68,pear.r+speck*.29));
     `}
     `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=clamp(roughnessFactor-.238*raincoat*grime+.35*iceCloth,.22,1.);`)
    .replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     normal=normalize(normal+vec3(pear.g-.5,speck-.38,.0)*${skin?'.086':'.19'});
     ${skin?'normal=normalize(normal+vec3(relief.xy*.59,0.)*detail);':''}`)
  }
 }
 setup(face,'skin');setup(fabric,'coat');setup(brim,'cap')
 function faceChannels(m){
  if(!faces.has(m.geometry)){
   const geo=m.geometry,source=geo.attributes.position
   const channels=[0,1,2].map(()=>new T.BufferAttribute(new Float32Array(source.count*3),3))
   for(let i=0;i<source.count;i++){
    const x=source.getX(i),z=source.getZ(i),y=source.getY(i),u=Math.abs(x)
    const gaze=(1-ease(Math.abs(u-.032),.005,.014))*(1-ease(Math.abs(y-.033),.005,.009))*ease(z,.056,.069)
    const brow=(1-ease(Math.abs(y-.049),.005,.017))*(1-ease(Math.abs(u-.034),.015,.027))*ease(z,.03,.07)
    channels[0].setXYZ(i,.0031*gaze,.0002*gaze,0)
    channels[1].setXYZ(i,0,.0016*gaze,0)
    channels[2].setXYZ(i,-Math.sign(x)*.0018*brow,-.0032*brow,.0009*brow)
   }
   geo.morphAttributes.position.push(...channels);faces.add(geo)
  }
  m.updateMorphTargets()
 }
 // Tapered side hair cards follow gravity and a lateral wind impulse. A single
 // shared mesh supplies fine silhouette detail around the ears and cap.
 const hairs=[],roots=[],hairIndex=[]
 for(let side of [-1,1])for(let i=0;i<96;i++){
  const v=i/95,noise=EchoGround.hash(i,side,84),theta=.89+v*1.48
  const x=.08*side*Math.sin(theta),z=.09*Math.cos(theta)-.006
  const y=.061+.012*noise,drop=.014+.035*noise+.031*v
  let k=hairs.length/3
  for(let j=0;j<3;j++){
   const f=j/2,r=.00169*(1.2-f)
   for(let sign of [-1,1]){
    hairs.push(x*(1.014+f*.033),y-drop*f,z+sign*r-f*.004)
    roots.push(.043+noise*.054,.023+noise*.026,.016+noise*.015)
   }
   if(j){hairIndex.push(k,k+1,k+2,k+1,k+3,k+2);k+=2}
  }
 }
 const hair=new T.BufferGeometry()
 hair.setAttribute('position',new T.Float32BufferAttribute(hairs,3))
 hair.setAttribute('color',new T.Float32BufferAttribute(roots,3))
 hair.setIndex(hairIndex);hair.computeVertexNormals()
 const fibers=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 fibers.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms)
  s.vertexShader='uniform float moment,breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float freedom=1.-smoothstep(.0,.066,position.y);
   transformed.x+=.0021*freedom*breeze*sin(moment*6.+position.z*158.);
   transformed.z+=.0027*freedom*breeze*cos(3.5*moment+position.x*99.);`)
 }
 const dress=G.period.soldier,visible=G.suppressModel
 G.period.soldier=(a,role,index)=>{
  dress(a,role,index)
  const q=a.period
  faceChannels(q.portrait)
  q.portrait.material=face;q.tunic.material=fabric;q.lid.material=brim
  if(q.openFace){q.lid.visible=false;q.portrait.visible=true}
  if(q.fieldHat)q.fieldHat.material=fabric
  if(q.soft)q.soft.material=fabric
  q.hair=new T.Mesh(hair,fibers);q.hair.position.y=-.029
  if(!q.profile)a.head.add(q.hair);else q.hair.visible=false
  q.manner=EchoGround.hash(Math.round(a.home*51),a.voice,751)
  const height=.966+.078*q.manner,width=.948+.116*EchoGround.hash(a.voice,a.home,581)
  if(!a.castRole&&role!=='raven')a.scale.set(width,height,width)
  q.tunic.scale.x=.97+.08*q.manner
  for(const m of [a.skin,q.lid,q.portrait,q.tunic,q.fieldHat,q.fieldHair].filter(Boolean)){
   m.castShadow=G.prefs.shadows>=2;m.receiveShadow=G.prefs.shadows>0
  }
  if(!chest.has(a.skin.material)){
   const m=a.skin.material,old=m.onBeforeCompile
   const key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-weathered-body'
   m.onBeforeCompile=shader=>{
    old(shader);Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader='uniform float drivenDust,iceCloth; uniform sampler2D fabricWeave;\n'+shader.fragmentShader.replace('diffuseColor.rgb=wool;',`
     float wr=texture2D(fabricWeave,st*4.).r;
     wool*=.77+.71*wr+.2*thread;
     wool=mix(wool,vec3(.17,.109,.05),drivenDust*thread*.51);
     wool=mix(wool,vec3(.61,.69,.72),iceCloth*smoothstep(.34,.78,thread+wr*.34)*.56);
     diffuseColor.rgb=wool;`)
   }
   chest.add(m)
  }
 }
 G.suppressModel=a=>{
  if(visible(a)||a.visible&&G.visibility.hidden(a.position))return true
  const q=a.period
  if(!q||a.human)return false
  const distance=a.position.distanceToSquared(c.position)
  q.hair.visible=!q.profile&&distance<(high?99:19)
  const f=q.portrait.morphTargetInfluences
  const t=clock+q.manner*6
  const conscious=a.hp>0&&distance<289?1:0
  if(!conscious){f[2]=f[3]=f[4]=0;return false}
  // The far-body rig still updates contacts every tick; detailed eyes
  // and brow only update on the character controller's visual LOD beat.
  if(a.characterRig&&!a.characterRig.detailFresh&&distance>144)return false
  // Fixate briefly before moving the eyes. Delays vary between individuals.
  const k=Math.floor(t/(.78+.61*q.manner))
  const aim=a.visibleTarget&&a.alert
  const s=EchoGround.hash(k,a.voice,11)*1.85-.87
  const expression=a.performance?.expression
  if(expression&&conscious){
   f[0]=Math.max(f[0],expression.blink)
   f[1]=distance<256?expression.jaw:0
  }
  const stress=a.under>clock||a.fear>.36||a.activityName==='notice'
  f[2]=conscious*(expression?expression.gazeX:aim?.13*Math.sin(t*3):s)
  f[3]=conscious*(a.castRole&&clock<11?-.92:expression?expression.gazeY:.71*Math.cos(k*.87))
  f[4]=conscious*Math.min(1,(expression?expression.brow:stress?.86:aim?.58:.11+.196*Math.sin(t*1.53))+.22*(q.performanceStress||0))
  return false
 }
}

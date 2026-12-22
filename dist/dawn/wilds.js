// A branch is painted once from a deterministic branching pattern. Each
// spruce bends those sprays into fans around a tapered trunk. Seedlings,
// groundcover and mature trees share the atlas, wind and depth response.
function dawnWilds(G){
 let state=971
 const roll=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const cone=tex((q,n)=>{
  const line=(x,y,u,v,w,color)=>{
   q.strokeStyle=color;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(u,v);q.stroke()
  }
  const colors=['#2a4037','#365241','#414f35','#415938','#4d6949','#546941','#658051','#819368']
  function tuft(x,y,angle,len,light){
   let sn=Math.sin(angle),cs=Math.cos(angle)
   const u=x+len*sn,v=y-len*cs
   line(x,y,u,v,2.95,colors[light])
   for(let j=0;j<25;j++){
    const scale=.28+.75*(1-j/29)
    const dir=angle+(j%2?1:-1)*(.46+roll()*.69)
    const z=(j+roll())/25,w=(10+13*roll())*scale
    const X=x+(u-x)*z,Y=y+(v-y)*z
    line(X,Y,X+w*Math.sin(dir),Y-w*Math.cos(dir),1.1+roll()*1.74,colors[light+Math.floor(roll()*3)])
   }
  }
  q.lineCap='round'
  line(n*.5,n,n*.5,120,10,'#433729')
  for(let layer=0;layer<2;layer++){
   for(let i=0;i<15;i++){
    const v=i/14,Y=462-398*v,bend=10*Math.sin(8*v)
    const width=(118+79*Math.sin(v*3.87+.08))*(1-.61*v)
    for(let side of [-1,1]){
     let x=255+bend,y=Y+16*roll()
     let a=side*(1.09-v*.39+roll()*.31),w=width*(.64+.46*roll())
     let u=x+Math.sin(a)*w,o=y-Math.cos(a)*w
     line(x,y,u,o,6-3.6*v,layer?'#43462f':'#3a3b2a')
     for(let j=0;j<11;j++){
      const f=j/11,dir=a+(j%2?1:-1)*(.25+.65*roll())
      const l=(19+57*roll())*(1.15-.34*f)
      tuft(x+(u-x)*f,y+(o-y)*f,dir,l,Math.min(5,Math.floor(1.7*layer+1.9*f+1.6*roll()+v)))
     }
    }
    tuft(254+bend,Y,(roll()-.5)*.87,67+roll()*48,layer+1)
   }
  }
 },512)
 cone.anisotropy=2
 // Small grasses have individual curved seed heads. At a distance they
 // reduce to three crossed planes with darker roots and a silver rim.
 const tuftMap=tex((q,n)=>{
  q.lineCap='round'
  for(let j=0;j<224;j++){
   const t=roll(),x=n*(.22+.56*t),u=x+(.2+.8*roll())*(t-.5)*n*.59
   const y=20+roll()*n*.62+Math.abs(t-.5)*77
   const grade=roll(),color=grade<.28?'#455431':grade<.76?'#74754b':'#abab68'
   q.fillStyle=color;q.beginPath();q.moveTo(x-2,n)
   q.quadraticCurveTo((x+u)*.5+4,y*.62+.38*n,u,y)
   q.quadraticCurveTo((x+u)*.5-1,y*.63+.37*n,x+1,n);q.fill()
   if(j%8===1){
    q.strokeStyle='#c1b480';q.lineWidth=1.73;q.beginPath()
    q.moveTo(u,y);q.lineTo(u+3*(t-.5),y-9);q.stroke()
   }
  }
 },256)
 function sprays(reed){
  const vertices=[],uv=[],colors=[],indices=[]
  const count=reed?3:(G.bio?[102,138,188,227,286]:[37,47,64,84,106])[G.prefs.vegetation]
  for(let i=0;i<count;i++){
   const v=i/count,a=reed?i*1.047:2.399963*i+roll()*.21
   const cs=Math.sin(a),sn=Math.cos(a)
   const reach=reed?.19:(.164+.159*roll())*(1-v*.88)
   const half=reed?.55:reach*(.37+.16*roll())
   const y=reed?-.035:.139+.829*v+roll()*.022
   const dy=reed?.47+roll()*.19:reach*(v*.51-.26+roll()*.33)+.017
   const slices=reed?1:G.prefs.vegetation<3?2:3
   const orientation=reed?0:i%3===1?.52+.72*roll():roll()*1.08-.49
   const tint=reed?.96:.72+.31*roll()+.26*v
   let base=vertices.length/3
   for(let m=0;m<=slices;m++){
    const f=m/slices,rad=reach*f,off=reed?0:Math.sin(f*Math.PI)*reach*(.096+.18*roll())
    for(let j of [-1,1]){
     const d=half*j
     vertices.push(cs*rad+sn*d,y+dy*f-off+orientation*d,sn*rad-cs*d)
     if(!reed&&G.bio){
      const tile=i%3
      const rect=tile===0?[.164,.669,.421,.98]:tile===1?[.336,.19,.62,.554]:[.65,.174,.977,.56]
      uv.push(j===1?rect[2]:rect[0],rect[1]+(rect[3]-rect[1])*f)
     }else uv.push(j===1?1:0,f)
     let b=tint*(reed?.29+.94*f:.55+.6*f)
     colors.push(b,b,b)
    }
    const k=base+2*m
    if(m)indices.push(k-2,k-1,k,k-1,k+1,k)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return geo
 }
 // View-independent crossed canopy impostor. The same individual sprays
 // used by the near tree are layered with variable droop onto the atlas.
 const crown=tex((q,n)=>{
  q.globalAlpha=.97
  for(let j=0;j<95;j++){
   const f=j/95,y=n*(.856-.817*f)
   const side=j%2?1:-1,r=n*(.26+.23*roll())*(1-f*.87)
   q.save();q.translate(.5*n,y)
   q.rotate(side*(1.83-.59*f-.31*roll()))
   q.drawImage(cone.image,-r*.27,-r,r*.54,r);q.restore()
  }
  q.drawImage(cone.image,n*.425,0,n*.15,n*.17)
 },512)
 const distantPine=(()=>{
  const xyz=[],st=[],light=[],idx=[]
  for(let i=0;i<3;i++){
   const a=i*Math.PI/3,k=i*4
   for(let y of [0,1])for(let sign of [-1,1]){
    xyz.push(Math.cos(a)*sign*.348,y,Math.sin(a)*sign*.348)
    st.push(sign>0?1:0,y)
    const b=.55+.65*y;light.push(b,b,b)
   }
   idx.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  g.setAttribute('color',new T.Float32BufferAttribute(light,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
 })()
 const sunlit={value:new V(.55,.58,.64)},heat={value:new V(0,-100,0)}
 function needles(map,wind,cut){
  const m=new T.ShaderMaterial({
   uniforms:{time:undergrowthTime,haze:hazeTint,fog:hazeFall,leaf:{value:map},
    gust:G.sky.wind,deposit:G.sky.snow,sand:G.sky.dust,wind:{value:wind},clipLevel:{value:cut},sunlit,heat},
   side:T.DoubleSide,vertexColors:true,
   vertexShader:`
    uniform float time,wind,fog,gust;
    uniform vec3 sunlit,heat;
    varying vec3 light;
    varying vec2 at;
    varying float air,rangeToEye;
    void main(){
     vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
     vec3 base=instanceMatrix[3].xyz;
     float phase=base.x*.41+base.z*.32+time*1.61+position.y*3.2;
     w.xz+=gust*wind*position.y*position.y*vec2(1.,.51)*(sin(phase)+.42*sin(2.31*phase+time*.76));
     vec3 view=cameraPosition-w;
     float d=length(view);rangeToEye=d;
     float flex=1.-smoothstep(.12,.97,length(view.xz));
     w.xz-=normalize(view.xz+vec2(.002,.001))*flex*min(.5,position.y*.69);
     w.y-=flex*.32*position.y;
     float depth=-(viewMatrix*vec4(w,1.)).z;
     air=1.-exp(-depth*depth*fog*fog);
     float lightward=dot((w-base).xz,vec2(.54,-.81));
     float edge=clamp(dot(view/max(.01,d),vec3(-.43,-.32,.82)),0.,1.);
     light=color*sunlit*(.76+.24*clamp(lightward+.4,0.,1.)+.41*edge*edge);
     #ifdef USE_INSTANCING_COLOR
      light*=instanceColor;
     #endif
     light+=vec3(1.39,.55,.11)*(1.-smoothstep(1.,5.3,distance(w,heat)));
     at=uv;
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
   fragmentShader:`
    uniform sampler2D leaf;
    uniform float clipLevel,deposit,sand;
    uniform vec3 haze;
    varying vec3 light;
    varying vec2 at;
    varying float air,rangeToEye;
    void main(){
     vec4 sampleLeaf=texture2D(leaf,at);
     if(sampleLeaf.a<clipLevel||rangeToEye<.47)discard;
     vec3 wet=sampleLeaf.rgb*light;
     float top=smoothstep(.16,.76,at.y+.29*sampleLeaf.g);
     wet=mix(wet,light*vec3(.75,.83,.88),deposit*top*.92);
     wet=mix(wet,light*vec3(.41,.28,.16),.34*sand);
     wet=mix(wet,vec3(dot(wet,vec3(.26,.62,.12))),.24);
     gl_FragColor=vec4(mix(wet,haze,air),1.);
     #include <colorspace_fragment>
    }`
  })
  return m
 }
 const pine=G.bio?null:sprays(false),grass=G.bio?.blades.g||sprays(true),bush=leafGeometry('shrub')
 const fir=needles(cone,.165,.235),reed=G.bio?.blades.m||needles(tuftMap,.17,.21),leaves=needles(woodsMap('shrub'),.056,.3)
 const fern=leafGeometry('bracken'),bracken=needles(woodsMap('bracken'),.046,.263)
 function light(day){
  sunlit.value.set(.263+day*.37,.326+day*.4,.37+day*.26)
  if(G.bio)sunlit.value.multiplyScalar(1.46)
  heat.value.copy(fireLight.position)
  if(fireLight.intensity<.5)heat.value.y=-100
 }
 return {pine,grass,bush,fir,reed,leaves,fern,bracken,light,distantPine,distantFir:needles(crown,.165,.31),needles}
}

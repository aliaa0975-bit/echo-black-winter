// Render the world and the weapon separately. History contains linear scene
// data only. The crosshair, weapon and touch controls never enter the filter.
function dawnLens(G){
 const Q=G.prefs.lighting,gl=r.getContext()
 const depthOK=r.capabilities.isWebGL2||!!gl.getExtension('WEBGL_depth_texture')
 const hdr=!!(Q>=2&&r.capabilities.isWebGL2&&gl.getExtension('EXT_color_buffer_float'))
 const temporal=!!(Q>=2&&depthOK&&!(G.enhanced&&G.device.mobile))
 const stats=G.lens={hdr,temporal,ao:!!(depthOK&&Q),frames:0,rejections:0,resolution:[0,0]}
 if(!Q||!depthOK){
  G.gradeCanvas=()=>{r.domElement.style.filter=G.prefs.grade?'contrast(1.055) saturate(.93)':'none'}
  G.gradeCanvas()
  return
 }
 const type=hdr?T.HalfFloatType:T.UnsignedByteType
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,type,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const history=temporal?[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})):[]
 const previous=new T.Matrix4(),matrix=new T.Matrix4(),inverse=new T.Matrix4()
 const rotation=new T.Quaternion(),pos=new V(),sun2=new V(),viewport=new T.Vector2()
 const uniforms={
  src:{value:target.texture},distMap:{value:target.depthTexture},history:{value:null},
  previous:{value:previous},invVP:{value:inverse},feedback:{value:0},
  planes:{value:new T.Vector2(c.near,c.far)},inverseSize:{value:new T.Vector2()},
  grade:{value:1},blur:{value:0},sunUV:{value:new V()},beam:{value:0},heat:G.sky.heat,time:G.sky.time,
  wet:G.sky.wet,lum:G.sky.light,front:G.sky.storm,light:G.sky.sun,
  aperture:{value:new T.Vector2()},upward:{value:new V()}
 }
 const geometry=new T.PlaneGeometry(2,2)
 const quad=fragmentShader=>{
  const m=new T.Mesh(geometry,new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 st;
    uniform sampler2D src,distMap,history;
    uniform vec2 inverseSize,planes,aperture;
    uniform vec3 sunUV,upward;
    uniform float feedback,grade,blur,beam,heat,time,wet,front,lum;
    uniform mat4 previous,invVP;
    float distanceAt(vec2 uv){
     float z=texture2D(distMap,uv).x;
     return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
    }
    vec3 getColor(vec2 uv){return texture2D(src,uv).rgb;}
    `+fragmentShader
  }))
  m.frustumCulled=false;return m
 }
 const volume=dawnScatter(G,uniforms,quad,type)
 const stabilize=temporal?quad(`
   void main(){
    vec3 f=getColor(st);
    float z=texture2D(distMap,st).x;
    vec4 world=invVP*vec4(st*2.-1.,z*2.-1.,1.);
    vec4 last=previous*world;
    vec2 uv=last.xy/max(.00001,last.w)*.5+.5;
    vec3 l=getColor(st-vec2(inverseSize.x,0.));
    vec3 r=getColor(st+vec2(inverseSize.x,0.));
    vec3 u=getColor(st+vec2(0.,inverseSize.y));
    vec3 b=getColor(st-vec2(0.,inverseSize.y));
    vec3 large=max(f,max(max(l,r),max(u,b)));
    vec3 small=min(f,min(min(l,r),min(u,b)));
    vec3 old=texture2D(history,uv).rgb;
    vec3 clipped=clamp(old,small,large);
    float rejection=clamp(length(old-clipped)*6.3+length(f-clipped)*.44,0.,1.);
    float valid=step(.0,last.w)*step(max(abs(uv.x-.5),abs(uv.y-.5)),.495);
    gl_FragColor=vec4(mix(f,clipped,valid*feedback*(1.-rejection)),1.);
   }`):null
 const samples=[0,2,4,6,8][Q]
 const output=quad(`
   ${volume?.combine||""}
   float aoPair(vec2 xy, float depth, float scale){
    float a=depth-distanceAt(st+xy);
    float b=depth-distanceAt(st-xy);
    float weight=.024+.061*depth;
    float edge=abs(a+b);
    float occl=smoothstep(.009,weight,edge)*sign(a+b);
    float valid=(1.-smoothstep(.65,2.2,min(abs(a),abs(b))));
    return valid*max(0.,occl)*scale;
   }
   vec3 gradeFilm(vec3 x){
    // Gentle shoulder on highlights, cool shadow toe and warm mid-tones.
    x=max(vec3(.0),x);
    float l=dot(x,vec3(.213,.715,.072));
    vec3 muted=mix(vec3(l),x,.93);
    vec3 shadow=mix(vec3(.91,.983,1.06),vec3(1.04,.997,.946),smoothstep(.019,.28,l));
    x=muted*shadow;
    ${G.enhanced?`
    // Hue-preserving filmic shoulder in linear light. Reserve headroom
    // for sun glints and fire without flattening the bark in shade.
    float gamma=mix(1.061,1.185,lum);
    x=pow(x+vec3(.0023,.0031,.0042),vec3(gamma));
    x*=mix(1.46,1.745,lum);
    vec3 curve=x*(1.93*x+.58)/(x*(1.91*x+.91)+.52);
    vec3 gradeToe=vec3(.0019,.0034,.0042);
    return curve+gradeToe;`:'x=pow(x+vec3(.0018,.0021,.0024),vec3(1.063))*1.19;'}
    return x*(1.26+.15*x)/(1.16+.55*x+.07*x*x);
   }
   void main(){
    float depth=distanceAt(st);
    vec2 uv=st;
    float mist=heat*${G.enhanced?'.28':'1.'}*smoothstep(9.,41.,depth)*(1.-smoothstep(.52,.89,st.y));
    uv+=mist*.0019*vec2(sin(time*5.+st.y*131.),cos(st.y*180.+st.x*47.+time*6.1));
    vec3 col=getColor(uv);
    vec3 avg=vec3(0.);
    vec3 bloom=vec3(0.);
    float ao=0.;
    float screenRadius=clamp(72./depth,2.2,19.);
    for(int n=0;n<${samples};n++){
     float theta=2.399963*float(n);
     float radius=(.26+.74*(float(n)+.5)/${samples}.);
     vec2 delta=vec2(cos(theta),sin(theta))*inverseSize;
     ao+=aoPair(delta*radius*screenRadius,depth,1./${samples}.);
     vec3 neighbor=getColor(uv+delta*radius*(4.2+12.*blur));
     avg+=neighbor/${samples}.;
     bloom+=max(neighbor-.79,vec3(0.))/${samples}.;
    }
    col*=1.-.36*ao*(1.-smoothstep(22.,56.,depth));
    col=mix(col,avg,blur*.63);
    col+=min(bloom,vec3(1.7))*.062;
    ${Q>=3&&!(G.enhanced&&G.device.mobile)?`// Screen-space reflection ray. Only upward-facing wet surfaces
    // participate. A miss retains the material's sky reflection.
    if(wet>.22&&depth<36.&&st.y<.64){
     vec3 viewPos=vec3((uv*2.-1.)*aperture,-1.)*depth;
     vec3 N=normalize(cross(dFdx(viewPos),dFdy(viewPos)));
     float up=smoothstep(.82,.989,dot(N,upward));
     vec3 ray=reflect(normalize(viewPos),N);
     float grazing=pow(1.-abs(dot(N,normalize(viewPos))),2.);
     if(up>.01&&grazing>.024){
      float ahead=.13;
      for(int j=0;j<${Q===4?18:10};j++){
       ahead+=.135+ahead*.34;
       vec3 sampleP=viewPos+ray*ahead;
       if(sampleP.z>-.15)break;
       vec2 hit=sampleP.xy/(-sampleP.z*aperture)*.5+.5;
       if(max(abs(hit.x-.5),abs(hit.y-.5))>.494)break;
       float diff=-sampleP.z-distanceAt(hit);
       if(diff>0.&&diff<.54+.023*ahead){
        vec3 glint=getColor(hit+vec2(sin(time+st.x*782.),cos(st.y*911.))*.002);
        float fade=(1.-smoothstep(.31,.49,max(abs(hit.x-.5),abs(hit.y-.5))));
        col=mix(col,glint,.28*grazing*wet*up*fade);break;
       }
      }
     }
    }`:''}
    ${volume?'col+=shafts(depth);':Q>1?`if(beam>.01){
     vec2 gap=sunUV.xy-st;
     float radial=max(0.,1.-dot(gap,gap)*2.);
     float spread=0.;
     for(int m=0;m<${samples};m++){
      vec2 p=st+gap*(float(m)+.5)*.68/${samples}.;
      spread+=smoothstep(28.,108.,distanceAt(p))/${samples}.;
     }
     col+=spread*radial*radial*beam*vec3(.145,.104,.064);
    }`:''}
    if(grade>.5)col=gradeFilm(col);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`)
 const jitter=[[0,-.167],[-.25,.167],[.25,-.389],[-.375,-.056],[.125,.278],[-.125,-.278],[.375,.056],[-.438,.389]]
 let warm=false,lastFrame=-1
 G.renderWorld=()=>{
  r.getDrawingBufferSize(viewport)
  const width=viewport.x,height=viewport.y
  if(!width||!height)return false
  if(target.width!==width||target.height!==height){
   target.setSize(width,height)
   for(let t of history)t.setSize(width,height)
   uniforms.inverseSize.value.set(1/width,1/height)
   stats.resolution=[width,height];warm=false
  }
  stats.frames++
  const index=stats.frames%2
  const e=c.projectionMatrix.elements,savedX=e[8],savedY=e[9]
  if(temporal){
   const j=jitter[stats.frames%8]
   e[8]+=j[0]*2/width;e[9]+=j[1]*2/height
   c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }
  c.updateMatrixWorld(true)
  matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  inverse.copy(matrix).invert()
  uniforms.planes.value.set(c.near,c.far)
  uniforms.aperture.value.set(1/e[0],1/e[5])
  uniforms.upward.value.set(0,1,0).transformDirection(c.matrixWorldInverse)
  r.setRenderTarget(target)
  r.render(s,c)
  uniforms.src.value=target.texture
  volume?.render(width,height)
  if(temporal){
   const delta=Math.abs(rotation.dot(c.quaternion))
   const accept=warm&&delta>.997&&pos.distanceToSquared(c.position)<.89&&clock-lastFrame<.24&&clock>=lastFrame
   uniforms.feedback.value=accept?(G.enhanced?(.38-.20*pace):(.72-.17*pace)):0
   if(!accept)stats.rejections++
   uniforms.history.value=history[1-index].texture
   r.setRenderTarget(history[index]);r.render(stabilize,c)
   uniforms.src.value=history[index].texture
   previous.copy(matrix);pos.copy(c.position);rotation.copy(c.quaternion);lastFrame=clock;warm=true
   e[8]=savedX;e[9]=savedY
   c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }
  sun2.copy(G.sky.sun.value).multiplyScalar(84).add(c.position).project(c)
  uniforms.sunUV.value.set(.5+.5*sun2.x,.5+.5*sun2.y,sun2.z)
  uniforms.beam.value=sun2.z>0&&sun2.z<1&&!G.shelter(c.position)?G.weather.day*(1-G.weather.storm)*.69:0
  uniforms.grade.value=+G.prefs.grade
  const age=reloadAge()
  uniforms.blur.value=G.enhanced?0:Math.max(G.motionRig.blur,G.hideHands||oSoft()?0:(ease(age,.15,.47)-ease(age,1.37,1.78))*.62)
  r.setRenderTarget(null);r.render(output,c)
  if(!G.hideHands){
   r.autoClear=false;r.clearDepth();r.render(weaponScene,weaponLens);r.autoClear=true
  }
  return true
 }
 function oSoft(){return G.prefs.reduced}
 r.domElement.addEventListener('webglcontextrestored',()=>{warm=false})
}

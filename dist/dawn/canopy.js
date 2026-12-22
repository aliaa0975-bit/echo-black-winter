// Sprig clusters follow their measured rotations in the source fir.
// In the distance a per-species set of views replaces the crown and
// branches together. The trunk remains solid and streams independently.
function dawnCanopy(G,geo,mats,texture,near){
 const vegetation=G.prefs.vegetation,phone=G.device.mobile
 const cap=[76,87,102,112,126][vegetation]
 const full=[6,8,11.5,15.5,20][vegetation],sap=[6,9,13,17,22][vegetation]
 const data={skyTime:G.sky.time,windSpeed:G.sky.wind,water:G.sky.wet,stormFront:G.sky.storm,
  ice:G.sky.snow,angleLight:G.sky.sun,solar:G.sky.light,walker:{value:c.position}}
 const atlas=texture('sprigs'),crown=texture('canopy')
 function setLevel(name,min,max,cast=true){
  const model=geo[name]
  model.userData.range=max;model.userData.beyond=min;model.userData.skipShadow=!cast
  model.userData.gust=true
 }
 function imposter(row,h,w){
  const pts=[],st=[],normal=[],idx=[]
  for(let i=0;i<3;i++){
   const angle=i*Math.PI/3,sn=Math.sin(angle),cs=Math.cos(angle)
   // Curve around the centre. The visible profile always retains the
   // scanned silhouette, regardless of the player's heading.
   for(let j=0;j<=4;j++){
    const u=j/4,x=(u-.5)*w,y=.084*w*(1.-4*(u-.5)**2)
    const n=pts.length/3
    for(const v of [0,1]){
     pts.push(cs*x-sn*y,v*h,sn*x+cs*y)
     st.push((i+.002+.996*u)/3,(1-row+.002+.996*v)/2)
     normal.push(cs*(u-.5)*1.1-sn*.26,.37+v*.55,sn*(u-.5)*1.1+cs*.26)
    }
    if(j)idx.push(n-2,n,n-1,n-1,n,n+1)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  g.setIndex(idx)
  return g
 }
 function trees(map,height,distant=false){
  const y=height.toFixed(3)
  const m=new T.MeshLambertMaterial({map,color:0xb4c2b1,side:T.DoubleSide,alphaTest:distant?.32:.23})
  const depth=new T.MeshDepthMaterial({map,alphaTest:distant?.37:.29,depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  m.userData.depth=depth
  const head='uniform float skyTime,windSpeed;uniform vec3 walker;\n'
  const movement=`
    #include <begin_vertex>
    vec3 root=instanceMatrix[3].xyz;
    float high=clamp(position.y/${y},0.,1.);
    float clockWind=skyTime*1.51+root.x*.61+root.z*.38+high*2.2;
    float drift=.081*windSpeed*high*(sin(clockWind)+.53*sin(clockWind*2.04+skyTime*.72));
    vec3 flex=vec3(1.,.11,.46)*drift*high;
    ${distant?'':`
    float radial=length(position.xz);
    flex+=vec3(.018,.025,.024)*windSpeed*min(radial*.54,1.)*sin(dot(position,vec3(1.9,2.1,1.6))+clockWind*3.21);
    vec3 ws=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 push=ws.xz-walker.xz;
    float pressure=(1.-smoothstep(.04,.96,length(push)))*(1.-smoothstep(.34,1.2,abs(ws.y-walker.y)));
    vec3 away=vec3(push.x,-.22,push.y)/(length(push)+.137);
    flex+=away*mat3(instanceMatrix)*pressure*.47/max(.09,dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz));`}
    transformed+=flex;
   `
  depth.customProgramCacheKey=()=>'fir-depth'+y+distant
  depth.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,data)
   shader.vertexShader=head+shader.vertexShader.replace('#include <begin_vertex>',movement)
  }
  m.customProgramCacheKey=()=>'fir-sprig'+y+distant
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,data)
   shader.vertexShader=head+'varying vec2 firLayer;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     float seedAO=length(normal);
     firLayer=vec2(seedAO,position.y/${y});
     objectNormal=normalize(objectNormal+vec3(0.,.46,0.));`)
    .replace('#include <begin_vertex>',movement)
   shader.fragmentShader='uniform float water,ice,solar,stormFront;uniform vec3 angleLight;varying vec2 firLayer;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`
     #include <map_fragment>
     float ambientWeight=clamp(.18+.98*firLayer.x,.39,1.07);
     diffuseColor.rgb*=ambientWeight*(1.-.19*water);
     float catchment=smoothstep(.19,.89,firLayer.y+diffuseColor.g);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.71,.79),ice*catchment*.93);`)
    .replace('#include <opaque_fragment>',`
     vec3 incoming=normalize(mat3(viewMatrix)*angleLight);
     vec3 eye=normalize(vViewPosition);
     float sheen=pow(max(.0,dot(reflect(-eye,normal),incoming)),29.);
     float through=pow(max(0.,dot(incoming,-eye)),2.8);
     float sunlit=solar*(1.-stormFront*.68);
     outgoingLight+=diffuseColor.rgb*vec3(.87,1.16,.58)*through*sunlit*.61;
     outgoingLight+=vec3(.61,.76,.89)*(.026+.038*water)*sheen*sunlit;
     outgoingLight+=diffuseColor.rgb*vec3(.09,.132,.165)*(.27+.73*solar)*ambientWeight;
     #include <opaque_fragment>`)
  }
  return m
 }
 geo.farTop=imposter(0,19.12,7.52);geo.farYoung=imposter(1,9,5.87)
 mats.farTop=trees(crown,19.12,true);mats.farYoung=trees(crown,9,true)
 mats.crown=trees(atlas,19.12);mats.young=trees(atlas,9)
 mats.spine=mats.youngSpine=mats.trunk
 setLevel('crown',0,full);setLevel('young',0,sap)
 setLevel('spine',0,full,false);setLevel('youngSpine',0,sap,false)
 setLevel('farTop',full,cap);setLevel('farYoung',sap,cap*.79)
 function large(draw,x,z,h,span,a,tone,id){
  const height=h/18.71,width=(.72+.42*span/h)*h/15.9
  // One in five is a younger, lower stock. It has its own branch lattice.
  if(id%5===3){small(draw,x,z,h*.89,a,tone*.89,.72);return}
  for(let key of ['spine','crown','farTop'])
   draw(geo[key],mats[key],x,-.065,z,width,height,width,a,0,0,tone)
 }
 function small(draw,x,z,h,a,tone,ratio=1.1){
  const width=h*ratio/8.84,height=h/8.85
  for(let key of ['youngSpine','young','farYoung'])
   draw(geo[key],mats[key],x,-.075,z,width,height,width,a,0,0,tone)
 }

 // Each blade has a tapered tip, root shadow, a leaning spine and a
 // different wind phase. Density is controlled by distance and profile.
 function meadow(){
  const xyz=[],normals=[],colors=[],st=[],indices=[]
  let seed=691
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const count=[32,55,98,132,181][vegetation],sections=phone||vegetation<2?1:2
  for(let j=0;j<count;j++){
   const a=rnd()*6.2832,rad=.81*Math.sqrt(rnd()),t=.73+.47*rnd()
   const x=rad*Math.sin(a),z=rad*Math.cos(a),yaw=a+rnd()*3.3-1.65,turn=yaw+rnd()*2.1-1.05
   const dx=Math.sin(turn),dz=Math.cos(turn),sn=Math.sin(yaw),cs=Math.cos(yaw)
   const h=(.21+rnd()**2*.37)*(1.-.54*rad),lean=(.51+1.26*rnd())*h
   const half=.009+rnd()*.011,wilt=rnd(),pale=wilt>.86
   for(let k=0;k<=sections;k++){
    const u=k/sections,reach=u*u*lean*.625,base=xyz.length/3
    const y=u*h*(1-.36*u*wilt+.11*rad)
    const light=(.16+u*.92)*t
    for(let side of [-1,1]){
     const offset=half*(1-u*.96)*side
     xyz.push(x+sn*reach+dz*offset,y,z+cs*reach-dx*offset)
     st.push(wilt,u)
     colors.push(light*(pale?.34:.146),light*(pale?.269:.211),light*(pale?.122:.075))
     normals.push(-sn*.66,.62+u*.22,-cs*.66)
    }
    if(k)indices.push(base-2,base-1,base,base,base-1,base+1)
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,values,stride] of [['position',xyz,3],['normal',normals,3],['color',colors,3],['uv',st,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(values,stride))
  g.setIndex(indices)
  g.userData.range=[10,13,17,21,24][vegetation];g.userData.skipShadow=true;g.userData.gust=true
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,data)
   shader.vertexShader='uniform float skyTime,windSpeed;uniform vec3 walker;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 base=instanceMatrix[3].xyz;
    vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 passage=base.xz-walker.xz;
    float weight=1.-smoothstep(.08,1.07,length(passage));
    float wave=sin(w.x*1.51+w.z*1.19+skyTime*2.6)+.29*sin(skyTime*6.6+w.z*4.6+uv.x*3.);
    vec3 tilt=vec3(.85,0.,.49)*(.093*windSpeed*wave*uv.y*uv.y);
    tilt+=weight*uv.y*vec3(passage.x,-.123,passage.y)*.69;
    transformed+=tilt*mat3(instanceMatrix)/max(.077,dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz));
    `)
   shader.fragmentShader='uniform float water,ice,solar;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*.19*(.26+solar);
    outgoingLight*=1.-.26*water;
    outgoingLight=mix(outgoingLight,vec3(.51,.61,.66)*(.16+solar*.77),ice*.72);
    #include <opaque_fragment>`)
  }
  return {g,m}
 }
 const blades=meadow()
 return {large,small,blades,cap}
}

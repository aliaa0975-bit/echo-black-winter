// A wrap-safe 3-channel density field. One texel covers 6 cm at the
// ground's principal scale. The higher octaves continue across tile seams.
function dawnField(){
 const size=256,pixels=new Uint8Array(size*size*4)
 const curves=[.46,.24,.155,.086,.044,.015]
 const hash=EchoGround.hash
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const index=(j*size+i)*4
  for(let n=0;n<3;n++){
   let value=0
   for(let k=0;k<curves.length;k++){
    const L=4<<k,x=i*L/size,y=j*L/size
    const a=x|0,b=y|0,d=(a+1)&(L-1),e=(b+1)&(L-1)
    let u=x-a,v=y-b
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    const salt=179+81*n+k*157
    const r0=hash(a,b,salt)*(1-u)+hash(d,b,salt)*u
    const r1=hash(a,e,salt)*(1-u)+hash(d,e,salt)*u
    value+=curves[k]*(r0+(r1-r0)*v)
   }
   pixels[index+n]=Math.round(255*clamp((value-.489)*1.42+.5,0,1))
  }
  pixels[index+3]=255
 }
 const field=new T.DataTexture(pixels,size,size,T.RGBAFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.generateMipmaps=true;field.minFilter=T.LinearMipmapLinearFilter
 field.magFilter=T.LinearFilter;field.needsUpdate=true
 return field
}

// Three separate scan sets for the upper layer of pine litter, moss and
// compacted wheel paths. Height comparison exposes peaks through each
// transition. Water only collects on flat, depressed parts of the soil.
function dawnDuff(G,paths){
 const w=G.sky,quality=G.prefs.textures,phone=G.device.mobile
 const color=key=>G.texture(key),data=key=>G.texture(key,false)
 const detailed=quality>0,relief=quality>=2&&!phone
 const material=new T.MeshStandardMaterial({map:color('forest_leaves_04'),
  normalMap:data('forest_leaves_04-normal'),roughness:.9,metalness:0})
 const uniforms={
  densityAtlas:{value:G.densityField},tracksChart:{value:paths},pineDetail:{value:data('forest_leaves_04-rgb')},
  mossColor:{value:color('brown_mud_leaves_01')},trackColor:{value:color('muddy_tracks')},
  mossNormal:{value:detailed?data('brown_mud_leaves_01-normal'):null},trackNormal:{value:data('muddy_tracks-normal')},
  mossDetail:{value:detailed?data('brown_mud_leaves_01-rgb'):null},trackDetail:{value:data('muddy_tracks-rgb')},
  rainFlow:w.rain,film:w.wet,timeTick:w.time,deposit:w.snow,dustCoat:w.dust,daylight:w.light,incident:w.sun,airTint:hazeTint
 }
 const waterShader=G.prefs.weather>0?`
  // Two unrelated cells overlap to make expanding capillary ripples.
  vec2 drops(vec2 p,float k){
   vec2 cell=floor(p);
   float seed=fract(sin(mod(dot(mod(cell,91.),vec2(37.1,61.6)),6.283185))*3759.4);
   float age=fract(timeTick*(.67+.36*seed)+seed*15.8+k);
   vec2 dir=fract(p)-.5-.27*vec2(cos(seed*28.6),sin(seed*81.3));
   float radius=length(dir);
   float edge=radius-.38*age;
   float width=1.-smoothstep(.013,.068,abs(edge));
   return dir/max(.001,radius)*width*cos(103.*edge)*(1.-age);
  }`:''
 material.customProgramCacheKey=()=>'forest:duff:'+quality+':'+relief+':'+!!waterShader
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.vertexShader='varying vec3 groundSite;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   groundSite=(modelMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader=`varying vec3 groundSite;
   uniform sampler2D densityAtlas,tracksChart,pineDetail,mossColor,mossNormal,mossDetail,trackColor,trackNormal,trackDetail;
   uniform float rainFlow,film,timeTick,deposit,dustCoat,daylight;
   uniform vec3 airTint,incident;
   ${waterShader}
   ${relief?`
    // Cone-limited parallax. Evaluate offsets in the UV of each surface.
    // Grazing angles fade before the projected samples can cross the path.
    vec2 offsetAt(sampler2D channel,vec2 st,vec2 slope,float gain){
     vec2 delta=slope*gain;
     float h0=texture2D(channel,st).b;
     vec2 at=st+delta*(h0-.43);
     float h1=texture2D(channel,at).b;
     ${quality>=3?`
      vec2 shift=st+delta*((h0+h1)*.5-.43);
      float h2=texture2D(channel,shift).b;
      return st+delta*((h2+h1)*.5-.43);`:
      'return st+delta*((h1+h0)*.5-.43);'}
    }`:''}
   `+shader.fragmentShader
   .replace('#include <map_fragment>',`
    vec2 site=groundSite.xz;
    vec3 toEye=cameraPosition-groundSite;
    float nearFade=1.-smoothstep(4.2,15.,length(toEye));
    vec3 macro=texture2D(densityAtlas,site*.028).rgb;
    vec3 meso=texture2D(densityAtlas,site*.127).rgb;
    vec3 patchField=texture2D(densityAtlas,site*.424).rgb;
    vec2 chart=site/vec2(1600.,2000.)+.5+(macro.rb-.5)*.0021+(meso.rb-.5)*.00083;
    float tread=texture2D(tracksChart,chart).r;
    vec2 turn=vec2(.879,.477);
    mat2 rot=mat2(turn.x,turn.y,-turn.y,turn.x);
    vec2 pine=site*.239+.042*(macro.rg-.5);
    vec2 moss=rot*(site*.306-.085*(macro.br-.5));
    vec2 road=site*.206+.033*(macro.gb-.5);
    ${relief?`
     vec2 slope=toEye.xz/max(1.16,abs(toEye.y))*nearFade;
     slope*=min(1.,1.9/max(length(slope),.01));
     pine=offsetAt(pineDetail,pine,slope,.014);
     moss=offsetAt(mossDetail,moss,rot*slope,.014);
     road=offsetAt(trackDetail,road,slope,.018);`:''}
    vec3 a=texture2D(pineDetail,pine).rgb;
    vec3 b=${detailed?'texture2D(mossDetail,moss).rgb':'vec3(.74,.94,.27)'};
    vec3 t=texture2D(trackDetail,road).rgb;
    float green=smoothstep(.388,.654,macro.r*.67+meso.g*.29+patchField.r*.21+.54*(b.b-a.b+.111));
    float roadMix=smoothstep(.29,.713,tread+.29*(meso.r-.5)+.96*(t.b-mix(a.b-.165,b.b,green))+.24*(patchField.g-.38));
    vec3 properties=mix(mix(a,b,green),t,roadMix);
    vec3 floorPine=texture2D(map,pine).rgb*vec3(.66,.84,1.02);
    vec3 floorMoss=texture2D(mossColor,moss).rgb*vec3(.65,.98,.94);
    vec3 floorTrack=texture2D(trackColor,road).rgb*vec3(.89,1.25,1.62);
    vec3 substrate=mix(mix(floorPine,floorMoss,green),floorTrack,roadMix);
    float exposure=.66+.53*macro.b+.29*meso.b;
    substrate*=exposure*(.41+.62*properties.r);
    float field=macro.g*.38+meso.b*.38+patchField.r*.16+.113*roadMix;
    float bowl=field-(properties.b-.2)*.34;
    float flatness=1.-smoothstep(.044,.19,1.-abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y));
    float water=film*flatness*smoothstep(.814-film*.166,.881-film*.166,bowl);
    float soak=clamp(film*(.55+.52*meso.g+.15*roadMix)+rainFlow*.074,0.,1.);
    float snow=clamp(deposit*(.47+.52*patchField.r+.64*macro.g),0.,1.);
    substrate*=1.-.29*soak-.32*water;
    substrate=mix(substrate,vec3(.51,.36,.20)*(.73+.38*macro.b),clamp(dustCoat*.48,0.,.55));
    diffuseColor.rgb*=mix(substrate,vec3(.73,.78,.87),snow);`)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(mix(properties.g,.34,soak*.58)-water*.64+.28*snow,.052,.96);`)
   .replace('#include <normal_fragment_maps>',`
    vec2 na=texture2D(normalMap,pine).xy*2.-1.;
    vec2 nb=${detailed?'(texture2D(mossNormal,moss).xy*2.-1.)*rot':'na'};
    vec2 nt=texture2D(trackNormal,road).xy*2.-1.;
    vec2 perturb=mix(mix(na*.79,nb*.69,green),nt*.86,roadMix)*(1.-.69*snow)*(1.-.94*water);
    ${waterShader?`
     vec2 ripple=drops(site*1.7,0.)+drops(site*1.91+.42,.34);
     perturb+=ripple*water*rainFlow*nearFade*.16;`:''}
    normal=normalize(normal+mat3(viewMatrix)*vec3(perturb.x,0.,perturb.y));`)
   .replace('#include <opaque_fragment>',`
    vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
    vec3 eyeDir=normalize(toEye);
    float edge=pow(clamp(1.-dot(eyeDir,worldNormal),0.,1.),4.);
    vec3 mirrored=reflect(-eyeDir,worldNormal);
    float limit=.24+.36*texture2D(densityAtlas,mirrored.xz*.73+site*.022).r;
    float sky=smoothstep(limit-.15,limit+.11,mirrored.y);
    vec3 reflected=mix(airTint*vec3(.075,.103,.092),airTint*(1.04+.66*mirrored.y),sky);
    reflected+=vec3(1.41,.88,.49)*pow(max(0.,dot(mirrored,incident)),138.)*daylight;
    outgoingLight=mix(outgoingLight,reflected,min(.82,water*(.21+.72*edge)));
    #include <opaque_fragment>`)
 }
 return material
}

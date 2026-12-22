// The same overcast sky lights the valley, the river and the gun. Distance
// layers are generated around the valley, with no wall at the stream edge.
function dawnAtmosphere(G,root){
 const p=c.position,soft=G.low,w=G.sky,weather=G.weather,cloudSteps=[0,2,4,6,9][G.prefs.weather]
 const opacity={value:1},outdoor={value:1},layerY={value:0}
 const clouds={value:surfaceMap},ready={value:0},ridge={value:0}
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{haze:hazeTint,day:duskShift,grain:{value:surfaceMap},clouds,ready,ridge,time:undergrowthTime,sunDir:w.sun,twilight:w.warm,front:w.storm,weatherDust:w.dust,wind:w.wind,flash:{value:0},aurora:{value:G.map.aurora?1:0}},
  vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec3 ray;
   uniform vec3 haze,sunDir;
   uniform float front,wind,weatherDust,twilight,flash,aurora;
   uniform sampler2D clouds,grain;
   uniform float ready,day,ridge,time;
   void main(){
    vec3 d=normalize(ray);
    float a=atan(d.x,-d.z),h=max(.0,d.y);
    vec2 st=vec2(.598+a*.159155,.505+.29*asin(h));
    vec3 photo=texture2D(clouds,st+vec2(time*.00013,0.)).rgb;
    vec2 sky=d.xz/(.175+h);
    float cloud=texture2D(grain,sky*.051+vec2(time*.0014,.0)).r;
    float veil=texture2D(grain,sky*.154+vec2(time*.002,.14)).r;
    float light=dot(photo,vec3(.28,.64,.08))*ready;
    float glow=max(0.,dot(d,sunDir));
    float warm=pow(glow,8.)*(.18+.91*twilight);
    float rim=smoothstep(.07,.43,h);
    vec3 high=mix(vec3(.029,.045,.073),vec3(.126,.187,.234),day);
    vec3 air=mix(haze,high,rim);
    vec3 diff=mix(vec3(.125,.167,.231),vec3(.59,.62,.68),day);
    vec3 silver=diff*(.83*light+.53*cloud+.19*veil);
    vec3 col=mix(air,silver,.63*smoothstep(.003,.15,h));
    col+=warm*vec3(.168,.086,.017)*(.35+light);
    col+=pow(glow,96.)*vec3(.31,.205,.111)*(.46+light)*(.22+.56*day);
    float moon=max(.0,dot(d,-sunDir));
    float disc=smoothstep(.99956,.99994,glow);
    float moonDisc=smoothstep(.99964,.99983,moon);
    col+=vec3(1.75,1.23,.82)*disc*(1.-front*.67);
    col+=vec3(.63,.81,.99)*(moonDisc+.27*pow(moon,135.))*(1.-day);
    col+=twilight*vec3(.29,.084,.005)*exp(-6.*h)*(.14+glow);
    float curtain=.18+.096*sin(4.*a+time*.13)+.051*cos(7.*a-time*.18);
    float band=exp(-15.*abs(curtain-h))*smoothstep(.04,.23,h);
    col+=aurora*(1.-day*.8)*vec3(.032,.81,.54)*band*(.57+.43*sin(123.*a+27.*h+time*.63));
    // March a wind-advected density field through a finite cloud layer.
    // Integrate transmittance front to back rather than adding a flat veil.
    ${cloudSteps?`float trans=1.;
    vec3 scatter=vec3(.0);
    vec3 viewDir=vec3(d.x,max(.072,d.y),d.z);
    for(int j=0;j<${cloudSteps};j++){
     float depth=(float(j)+.42)/${cloudSteps}.;
     vec3 pos=viewDir*((1.+depth*.57)/viewDir.y);
     vec2 uv=.078*pos.xz+vec2(.0029,.0013)*time*wind;
     float cloudMass=texture2D(grain,uv+depth*.019).g*.66+texture2D(grain,uv*2.93-pos.y*.081).r*.34;
     float extinction=smoothstep(.21,.64,cloudMass+.16*front)*sin(3.14*depth);
     float op=1.-exp(-extinction*3.1/${cloudSteps}.);
     vec3 sunbeam=mix(haze*(.51+.41*depth),vec3(.84,.75,.68),.38*glow*day);
     scatter+=trans*op*sunbeam;
     trans*=1.-op;
    }
    col=mix(col,col*trans+scatter,smoothstep(.02,.26,d.y)*.69);`:''}
    col+=vec3(.36,.51,.76)*flash;
    col=mix(col,haze,weatherDust*.38);
    // Two receding tree lines. Near ridges sink below the observer as the
    // lookout rises. Large forms remain legible through the low cloud.
    float breaks=.021*texture2D(grain,d.xz*1.41).r+.009*texture2D(grain,d.xz*4.27).r;
    float mountain=.102+.043*sin(5.*a+.63)+.024*cos(11.*a)+.014*sin(25.*a+1.)+breaks;
    mountain-=.083*ridge;
    float hills=.042+.023*sin(9.*a+1.61)+.014*cos(19.*a)+breaks*.81;
    hills+=.006*(sin(1344.*a)+.59*sin(809.*a))-.049*ridge;
    vec3 edge=haze+vec3(.085,.047,.026)*warm;
    col=mix(col,edge*.81,1.-smoothstep(mountain-.003,mountain+.003,d.y));
    col=mix(col,edge*.56,1.-smoothstep(hills-.002,hills+.002,d.y));
    col=mix(col,haze,1.-smoothstep(-.012,.073,d.y+.052*ridge));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 const sky=mesh(new T.SphereGeometry(155,36,22),0,0,0,1,1,1,material,root)
 sky.renderOrder=-10
 // View-facing vapour rises through a world-space lattice. The lattice
 // wraps outside the fog limit and is independent of the camera heading.
 const vapourGeo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
 const count=[12,21,35,43,65][G.prefs.weather],patches=[]
 for(let i=0;i<count;i++){
  const a=i*2.4,r=11+Math.sqrt(i/count)*44
  patches.push(Math.cos(a)*r,Math.sin(a)*r,i*.618%1,.32+(.147*i)%1)
 }
 vapourGeo.setAttribute('wisp',new T.InstancedBufferAttribute(new Float32Array(patches),4))
 vapourGeo.instanceCount=count
 const vapour=new T.Mesh(vapourGeo,new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  uniforms:{haze:hazeTint,cloud:{value:smokeTex},time:undergrowthTime,day:duskShift,wind:w.wind,opacity,layerY,outdoor},
  vertexShader:`
   uniform float time,wind,opacity,layerY,outdoor;
   attribute vec4 wisp;
   varying float strength;
   varying vec2 st;
   void main(){
    vec2 v=wisp.xy+vec2(time*(.31+wisp.z*.31),.29*time)*wind;
    vec2 pos=mod(v-cameraPosition.xz+58.,116.)-58.;
    vec2 world=cameraPosition.xz+pos;
    float river=${G.index===1?'1.-smoothstep(36.,48.,abs(world.y))':'0.'};
    float alt=layerY+.48+wisp.z*2.18+.19*sin(.7*time+wisp.x)-4.67*river;
    vec4 view=viewMatrix*vec4(world.x,alt,world.y,1.);
    view.xy+=position.xy*vec2(17.+wisp.w*15.,1.5+wisp.w*3.7);
    strength=smoothstep(7.,19.,-view.z)*(1.-smoothstep(38.,56.,length(pos)));
    strength*=(.163+.12*wisp.w+.115*river)*opacity*outdoor;
    st=uv;
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   varying float strength;
   varying vec2 st;
   uniform vec3 haze;
   uniform float day;
   uniform sampler2D cloud;
   void main(){
    float alpha=texture2D(cloud,st).a*strength;
    gl_FragColor=vec4(haze*(1.52-.21*day),alpha);
    #include <colorspace_fragment>
   }`
 }))
 vapour.frustumCulled=false;vapour.renderOrder=-1;root.add(vapour)
 const shadow=G.prefs.shadows>0
 const dust=new T.Color(0xc59967),ash=new T.Color(0x7d6961)
 let sx=Infinity,sz=Infinity,at=0,brightness=0
 function init(){
  sun.castShadow=shadow
  if(!shadow)return
  const side=[0,512,1024,1536,2048][G.prefs.shadows]
  sun.shadow.mapSize.set(side,side)
  Object.assign(sun.shadow.camera,{left:-25,right:25,top:24,bottom:-24,near:.25,far:82})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.031;sun.shadow.bias=-.00041
  sun.shadow.autoUpdate=false
 }
 function update(day,t,indoor){
  if(dome.material.map&&clouds.value!==dome.material.map){clouds.value=dome.material.map;ready.value=1}
  sky.position.copy(p)
  const height=G.atLookout()?ease(p.y,3,9):0
  ridge.value=height
  const density=.0142+.016*weather.fog+.013*weather.dust+.011*weather.snow
  material.uniforms.flash.value=weather.flash
  layerY.value=G.floor(p)
  opacity.value=.36+weather.fog*1.17
  outdoor.value=indoor?.08:1
  sky.visible=vapour.visible=!G.map.sealed
  s.fog.density=hazeFall.value=T.MathUtils.lerp(density,.0111,height)
  const morning=weather.edge
  s.fog.color.setRGB(.082+.235*day+.049*morning,.13+.251*day+.014*morning,.176+.229*day)
  s.fog.color.multiplyScalar(1-.31*weather.storm+.66*weather.flash)
  if(weather.dust)s.fog.color.lerp(dust,weather.dust*.78)
  if(weather.ash)s.fog.color.lerp(ash,weather.ash*.81)
  if(G.map.sealed)s.fog.color.setHex(0x1b292c)
  hazeTint.value.copy(s.fog.color);s.background.copy(s.fog.color)
  if(Math.hypot(sx-p.x,sz-p.z)>5.4||Math.abs((update.angle??-5)-weather.angle)>.042){
   update.angle=weather.angle
   sx=Math.round(p.x/3)*3;sz=Math.round(p.z/3)*3
   const y=G.floor(p)
   sun.target.position.set(sx,y+1,sz)
   const side=weather.sun>0?1:-1
   sun.position.set(sx+side*27*w.sun.value.x,y+14+20*Math.abs(w.sun.value.y),sz+side*27*w.sun.value.z)
   sun.shadow.needsUpdate=true
  }
  if(shadow&&clock>at&&(bots.length||G.actors?.some(a=>a.position.distanceTo(p)<16))){
   sun.shadow.needsUpdate=true;at=clock+[1,.47,.222,.13,.054][G.prefs.shadows]
  }
  const relax=1-Math.exp(-8*Math.min(.15,Math.max(0,t-(update.then||0))))
  update.then=t
  brightness+=(Number(indoor)-brightness)*relax
  sun.color.setRGB(.5+.5*day,.697+.18*day-.14*morning,1.-.18*day-.265*morning)
  // When entering a room the eye takes a moment to adapt. Retain a bright
  // aperture instead of blacking out the mountains through the doorway.
  sun.intensity=(.88+day*1.83)*(1-.56*brightness)*(1-weather.storm*.34)+weather.flash*5.8
  skylight.color.setRGB(.59,.75,.97);skylight.groundColor.setHex(0x776f64)
  skylight.intensity=(1.19+.72*day)*(1-.19*brightness)
  skylight.intensity+=weather.flash*2.1
  if(G.map.sealed){sun.intensity=.16;skylight.intensity=.67}
  rangeClimate.value.set(weather.rain,weather.snow,weather.fog,weather.wind)
 }
 return {init,update,shadow}
}

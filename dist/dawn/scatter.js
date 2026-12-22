// Integrate single scattering along camera rays up to the first solid
// surface. A sunlight sample is accepted only if it passes the exact same
// canopy / building shadow test as the scene. Render at an independent
// reduced resolution and reconstruct with scene depth as the edge guide.
function dawnScatter(G,uniforms,quad,type){
 const q=G.prefs.lighting,mobile=G.device.mobile
 if(!G.trial||!G.prefs.shadows||!q)return null
 const widthRule=mobile?[0,.21,.28,.326,.36]:[0,.28,.43,.52,.67]
 const steps=(mobile?[0,5,7,9,11]:[0,7,12,17,25])[q]
 const rt=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 Object.assign(uniforms,{
  nearFog:{value:rt.texture},directionDepth:{value:null},mistField:{value:G.densityField},
  mistMatrix:{value:sun.shadow.matrix},fogSize:{value:new T.Vector2()},
  eyePoint:{value:c.position},lampPoint:{value:fireLight.position},lampStrength:{value:0},
  mistSun:{value:new V()},mistPower:{value:new V()},fogFloor:{value:0},
  hazeAmount:{value:0},lightEnabled:{value:0}
 })
 const integrate=quad(`
  #include <packing>
  uniform sampler2D directionDepth,mistField;
  uniform mat4 mistMatrix;
  uniform vec3 eyePoint,mistSun,mistPower,lampPoint;
  uniform float lampStrength,hazeAmount,fogFloor,lightEnabled;
  float seen(vec3 test){
   float z=unpackRGBAToDepth(texture2D(directionDepth,test.xy));
   float edge=max(abs(.5-test.x),abs(.5-test.y));
   return step(test.z-.00052,z)*(1.-smoothstep(.42,.49,edge))*lightEnabled;
  }
  void main(){
   float z=texture2D(distMap,st).x;
   vec4 p=invVP*vec4(st*2.-1.,z*2.-1.,1.);
   vec3 line=p.xyz/p.w-eyePoint;
   vec3 dir=normalize(line);
   float span=min(length(line),35.);
   float ds=span/${steps}.;
   vec3 stride=dir*ds;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   vec3 at=eyePoint+stride*jitter;
   vec3 shadow=(mistMatrix*vec4(at,1.)).xyz;
   vec3 advance=(mistMatrix*vec4(stride,0.)).xyz;
   float toward=dot(mistSun,dir);
   float phase=.805/pow(1.48-1.29*toward,1.35);
   float through=1.;
   float air=0.;
   float heatGlow=0.;
   for(int j=0;j<${steps};j++){
    float cloud=texture2D(mistField,at.xz*.018+vec2(time*.0038,.001*time)+at.y*.009).g;
    float layer=.25+exp(-.19*max(0.,at.y-fogFloor-.31));
    float density=hazeAmount*ds*layer*(.18+cloud*1.29);
    float lit=seen(shadow);
    air+=density*lit*through;
    vec3 gap=lampPoint-at;
    heatGlow+=density*through/(.28+dot(gap,gap));
    through*=max(0.,1.-density);
    at+=stride;shadow+=advance;
   }
   float d=distanceAt(st);
   vec3 sunFog=mistPower*air*(.11+.55*phase);
   vec3 local=vec3(1.,.356,.069)*heatGlow*lampStrength;
   gl_FragColor=vec4(sunFog+local,d/(d+6.));
  }`)
 const combine=`
  uniform sampler2D nearFog;
  uniform vec2 fogSize;
  vec3 shafts(float d){
   float e=d/(d+6.);
   vec2 point=st*fogSize-.5;
   vec2 cell=floor(point)+.5;
   vec2 f=fract(point);
   vec4 result=vec4(0.);
   for(int j=0;j<4;j++){
    vec2 offset=vec2(mod(float(j),2.),floor(float(j)*.5));
    vec4 sampleBeam=texture2D(nearFog,(cell+offset)/fogSize);
    float weight=1.-smoothstep(.017,.125,abs(e-sampleBeam.a));
    vec2 linear=mix(1.-f,f,offset);
    weight=weight*linear.x*linear.y;
    result+=vec4(sampleBeam.rgb*weight,weight);
   }
   return result.rgb/max(.24,result.w);
  }`
 const stats=G.lens.scattering={steps,w:0,h:0,shadows:false}
 function render(width,height){
  const a=Math.max(1,Math.ceil(width*widthRule[q])),b=Math.max(1,Math.ceil(height*widthRule[q]))
  if(a!==rt.width||b!==rt.height){rt.setSize(a,b);uniforms.fogSize.value.set(a,b);stats.w=a;stats.h=b}
  const depth=sun.shadow.map?.texture
  stats.shadows=!!depth
  uniforms.directionDepth.value=depth||null
  uniforms.lightEnabled.value=+stats.shadows
  const w=G.weather,under=G.shelter(c.position)
  uniforms.mistSun.value.subVectors(sun.position,sun.target.position).normalize()
  uniforms.mistPower.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(Math.min(1.17,sun.intensity*.162)*(1-w.storm*.64))
  uniforms.lampStrength.value=fireLight.intensity>.21?Math.min(6.,fireLight.intensity*.22):0
  uniforms.fogFloor.value=G.floor(c.position)
  uniforms.hazeAmount.value=(.0023+.0048*w.fog+.0019*w.rain)*(under?.29:1.)
  r.setRenderTarget(rt)
  r.render(integrate,c)
 }
 return {combine,render}
}

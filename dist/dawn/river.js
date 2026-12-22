// Both banks continue below the terrain and behind the loose boulders.
// The long section stays visible even when distant detail is streamed out.
function dawnRiver(root,normals,rock){
 const slope=new T.MeshPhongMaterial({map:rock,bumpMap:rock,bumpScale:.14,color:0x87847b,
   vertexColors:true,side:T.DoubleSide,specular:0x242526,shininess:11})
 const points=[],uv=[],tone=[],ids=[]
 for(const side of [-1,1]){
  const first=points.length/3
  for(let i=0;i<=576;i++){
   const x=(i-288)*2.33
   const offset=Math.sin(x*.18+side)*.87+Math.sin(x*.66)*.31+.32*Math.sin(x*3.72)
   const height=1.1*Math.sin(x*.273+side*2.4)+.52*Math.cos(x*1.33)
   for(const [j,[y,z,b]] of [[.13,40.27,.58],[-.52,39.39,.83],[-3.7,38.36,1],[-5.4,36.1,.43],[-6.9,34.86,.29]].entries()){
    const k=Math.abs(x)<8?.068:1
    points.push(x,y+height*k*(j===0?.068:j===2?.73:.38),side*(40.1+(z-40.1)*k+offset*k*j*.41))
    uv.push(x*.159,-y*.169)
    const t=b*(.85+.134*Math.cos(x*j))
    tone.push(t*.92,t,t*.94)
    if(i&&j){let n=first+i*5+j;ids.push(n,n-1,n-5,n-5,n-1,n-6)}
   }
  }
 }
 const coast=new T.BufferGeometry()
 coast.setAttribute('position',new T.Float32BufferAttribute(points,3))
 coast.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 coast.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 coast.setIndex(ids);coast.computeVertexNormals()
 const cliff=new T.Mesh(coast,slope)
 root.add(cliff)
 const water=new T.ShaderMaterial({
  uniforms:{normalField:{value:normals},time:undergrowthTime,haze:hazeTint,fall:hazeFall,day:duskShift},
  vertexShader:`varying vec3 site;
   uniform float time;
   void main(){
    site=(modelMatrix*vec4(position,1.)).xyz;
    if(site.y>-2.)site.y+=.079*sin(.78*site.x+time*1.8)+.042*cos(.57*site.z+time*.88);
    gl_Position=projectionMatrix*viewMatrix*vec4(site,1.);
   }`,
  fragmentShader:`
   varying vec3 site;
   uniform sampler2D normalField;
   uniform float time,day,fall;
   uniform vec3 haze;
   void main(){
    vec2 q=site.xz;
    vec2 large=texture2D(normalField,q*vec2(.053,.104)-vec2(time*.019,time*.027)).xy-.5;
    vec2 primary=texture2D(normalField,q*vec2(.087,.21)+large*.43-vec2(time*.049,time*.017)).xy-.5;
    vec2 wake=texture2D(normalField,q.yx*vec2(.223,.27)-vec2(time*.024,time*.135)).yx-.5;
    vec2 ripples=texture2D(normalField,q*.63+vec2(-time*.29,time*.11)).xy-.5;
    float longWave=sin(.481*q.x+.34*q.y-1.16*time)+.41*cos(1.28*q.y-.85*time);
    vec2 wave=large*.151+primary*.61+wake*.384+ripples*.289+vec2(longWave*.021,.006*sin(q.y+time+q.x*.31));
    vec3 n=normalize(vec3(wave.x,1.,wave.y));
    vec3 eye=cameraPosition-site;
    float dist=length(eye);
    vec3 reflected=reflect(-normalize(eye),n);
    float fres=pow(1.-clamp(dot(n,normalize(eye)),0.,1.),3.);
    float glint=max(dot(reflected,normalize(vec3(.46,.46,-1.))),0.);
    vec3 color=mix(vec3(.014,.032,.039)+day*vec3(.018,.034,.035),haze*(.61+1.08*wave.y),.25+.57*fres);
    float pier=abs(q.x+1.+2.2*wave.x);
    vec2 onDeck=q+reflected.xz*(5.69/max(.05,reflected.y));
    float span=1.-smoothstep(6.1,7.5,abs(onDeck.x+1.));
    span*=1.-smoothstep(38.,40.,abs(onDeck.y));
    float beneath=1.-smoothstep(5.,9.6,pier);
    color+=vec3(1.,.76,.48)*(pow(glint,98.)*.74+pow(glint,13.)*.122)*(.34+.66*day);
    color*=1.-.53*max(span,beneath*.84);
    float foam=(.28+.42*smoothstep(.008,.182,ripples.y))*smoothstep(33.3,37.8,abs(q.y)+longWave*.29);
    if(site.y>-2.){
     float breakLine=abs(q.x)-674.+sin(q.y*.072)*3.3+longWave*.6;
     float surf=1.-smoothstep(-1.,5.,breakLine+sin(.97*time+.22*breakLine)*3.);
     foam=surf*(.04+.61*smoothstep(-.11,.25,primary.x+large.y+ripples.y));
     color*=vec3(.81,.95,1.);
     color+=.035*pow(.5+.5*sin(.82*breakLine+1.55*time+large.x*3.),4.);
    }
    color=mix(color,vec3(.41,.49,.48),foam);
    float d=-(viewMatrix*vec4(site,1.)).z;
    color=mix(color,haze,1.-exp(-d*d*fall*fall));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 return water
}

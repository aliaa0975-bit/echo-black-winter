// Extra finishes are applied only to the current episode's view models.
// The original action curves, cadence and dry stereo masters stay untouched.
function dawnKit(G){
 const rain={value:0},snow={value:0},dust={value:0},elapsed={value:0},glow={value:0}
 const exposureLight={value:new V(1,1,1)},sunAim={value:new V(.61,.47,.76)}
 const fireTint={value:new V()},warm=new V()
 const common={exposureLight,sunAim,fireTint,coatWet:rain,coatSnow:snow,coatDust:dust,coatClock:elapsed,coatHeat:glow,
  clothMap:{value:G.texture('denim_fabric_03')},hideMap:{value:G.texture('brown_leather')}}
 const start=`uniform vec3 exposureLight,sunAim,fireTint;
 uniform float coatWet,coatSnow,coatDust,coatClock,coatHeat;
 uniform sampler2D clothMap,hideMap;
 float pearl(vec2 xy) {
  vec2 p=floor(xy);
  float id=fract(sin(dot(p,vec2(63.83,95.56)))*12671.42);
  vec2 d=fract(xy)-vec2(.25+.51*id,.5+.11*cos(id*321.+coatClock*.64));
  float r=length(d*vec2(1.,.72));
  return (1.-smoothstep(.033,.12,r))*max(.0,.64+d.y*6.)*step(.36,id);
 }
 `
 Object.assign(rifleFinish.uniforms,common)
 rifleFinish.fragmentShader=start+rifleFinish.fragmentShader.replace('col*=exposure*spec.z;',`
    float drops=pearl(st*119.)*coatWet;
    float grime=clamp(smoothstep(.31,.61,texel.r*.89+texel.g*.29),.0,1.);
    float upper=smoothstep(.08,.83,n.y);
    col*=1.-.084*coatWet;
    col+=vec3(.28,.31,.37)*(upper+.27)*(.73*drops+.49*highlight*coatWet);
    col=mix(col,vec3(.38,.275,.182)*(.63+sun*.21),coatDust*grime*.43);
    col=mix(col,vec3(.68,.73,.759),upper*coatSnow*grime*.77);
    col+=vec3(.061,.036,.012)*coatHeat*(1.-smoothstep(-.68,-.25,local.z));
    col*=exposure*spec.z;
    col*=exposureLight;
    col+=fireTint*(.14+.62*rim+.19*sun);
    col+=pow(max(.0,dot(r,sunAim)),67.)*exposureLight*vec3(.73,.485,.287)*(.13+.26*rim)*coating;
 `)
 rifleFinish.needsUpdate=true
 for(let m of [gloveFinish,fieldCloth]){
  Object.assign(m.uniforms,common)
  m.fragmentShader=start+m.fragmentShader.replace('gl_FragColor=vec4(col*exposure',`
   vec3 hide=texture2D(hideMap,q*.84).rgb;
   vec3 weave=texture2D(clothMap,q*.97).rgb;
   col*=fabric>.5?(.86+.47*weave):(.79+.82*hide);
   col*=1.-.21*coatWet;
   col+=.096*coatWet*fres*vec3(.7,.81,1.);
   col=mix(col,vec3(.43,.34,.25),coatDust*.48*smoothstep(.42,.66,t.r));
   col=mix(col,vec3(.53,.64,.73),coatSnow*.55*smoothstep(.3,.59,t.r)*max(0.,n.y));
   col=col*exposureLight+fireTint*(.21+.66*fres);
   gl_FragColor=vec4(col*exposure`)
  m.needsUpdate=true
 }
 // A small mechanical field watch, parented to the wrist rather than the
 // camera. Its hands read the saved in-world hour, including after a reload.
 const dial=tex((a,n)=>{
  a.translate(n/2,n/2)
  a.fillStyle='#182628';a.fillRect(-n/2,-n/2,n,n)
  a.strokeStyle='#b2ac86';a.lineWidth=3;a.beginPath();a.arc(0,0,119,0,2*Math.PI);a.stroke()
  a.textAlign='center';a.font='bold 26px serif';a.textBaseline='middle'
  for(let j=0;j<60;j++){
   const t=j*Math.PI/30
   a.save();a.rotate(t)
   a.fillStyle=j%5?'#acaf85':'#f4df99'
   a.fillRect(-1.52,-111,3.1,j%5?5:11)
   a.restore()
   if(j%5===0)a.fillText(j?j/5:12,78*Math.sin(t),-78*Math.cos(t))
  }
  a.font='bold 13px monospace';a.fillText('E C H O',0,32)
 },256)
 const casing=new T.MeshBasicMaterial({color:0x867967}),dark=new T.MeshBasicMaterial({color:0x372a21})
 const dialMat=new T.MeshBasicMaterial({map:dial})
 const luminous=new T.MeshBasicMaterial({color:0xd6d7a4}),sweep=new T.MeshBasicMaterial({color:0xed6432})
 const watches=[]
 function watch(arm,size){
  const base=joint(arm,0,0,.004)
  base.name='Field watch';base.scale.setScalar(size);base.rotation.z=-.307
  const strap=mesh(new T.CylinderGeometry(.0532,.0529,.024,26),0,0,0,1,.91,.89,dark,base)
  strap.rotation.x=Math.PI*.5
  const bezel=joint(base,.004,.0478,0)
  mesh(new T.CylinderGeometry(.025,.026,.009,32),0,0,0,1,1,1,casing,bezel)
  mesh(new T.CylinderGeometry(.023,.021,.003,32),0,.005,0,1,1,1,dark,bezel)
  mesh(new T.CircleGeometry(.0216,40),0,.0067,0,1,1,1,dialMat,bezel).rotation.x=-Math.PI*.5
  const hands=[]
  for(let j=0;j<3;j++){
   const n=joint(bezel,0,.0071+j*.00052,0),length=[.011,.015,.018][j]
   box(0,0,-length*.5,j===2?.00049:.00142,.0004,length,j===2?sweep:luminous,n)
   hands.push(n)
  }
  cyl(0,.0086,0,.0021,.001,.0021,casing,bezel)
  cyl(.025,0,0,.005,.0043,.005,casing,bezel).rotation.z=1.57
  watches.push(hands)
 }
 watch(ak.arm,1);watch(pistol.sleeve,.705)
 G.kitStep=()=>{
  const w=G.weather,indoors=G.shelter(c.position)
  const f=clock<elapsed.value?1:1-Math.exp(-Math.min(.2,clock-elapsed.value)*.69)
  elapsed.value=clock
  rain.value+=((indoors?0:w.rain)-rain.value)*f
  snow.value+=((indoors?0:w.settled)-snow.value)*f
  dust.value+=(w.dust+w.ash-dust.value)*f
  glow.value=G.state.body.heat
  if(G.enhanced){
   const d=w.day,shade=(indoors?.72:1.)*(1-.19*w.storm)
   exposureLight.value.set(.386+.516*d+.086*w.edge,.475+.422*d,.58+.307*d-.063*w.edge)
    .multiplyScalar(shade+w.flash*.66)
   warm.subVectors(sun.position,sun.target.position).normalize()
   sunAim.value.copy(warm).transformDirection(c.matrixWorldInverse)
   fireTint.value.set(1,.425,.123).multiplyScalar(Math.min(.37,fireLight.intensity*.114/(.3+fireLight.position.distanceToSquared(c.position))))
  }
  for(const hands of watches){
   hands[0].rotation.y=-w.hour*Math.PI/6
   hands[1].rotation.y=-w.hour*Math.PI*2
   hands[2].rotation.y=-w.hour*Math.PI*120
  }
 }
}

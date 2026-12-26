// Shallow runoff in the forest trial, next to the existing creek QA camera.
// Shared terrain adjustment, water boundary and footstep classification.
const EchoCreek=(()=>{
 const z0=736,z1=764,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
 function smooth(a,b,v){const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
 function shape(z){
  const t=clamp((z-z0)/(z1-z0),0,1),ends=smooth(0,.12,t)*(1-smooth(.88,1,t))
  return {center:-10.5+1.7*Math.sin(t*Math.PI*2+.44),bank:3.7,half:1.35*ends,ends}
 }
 function carve(x,z,base){
  if(z<=z0||z>=z1)return base
  const q=shape(z),d=Math.abs(x-q.center)
  return base-.43*q.ends*(1-smooth(.55,q.bank,d))
 }
 function contains(x,z){
  if(z<z0||z>z1)return false
  const q=shape(z)
  return q.half>.08&&Math.abs(x-q.center)<q.half
 }
 function geometry(T,height){
  const vertices=[],uv=[],indices=[],rows=56
  for(let i=0;i<=rows;i++){
   const z=z0+(z1-z0)*i/rows,q=shape(z),water=height(q.center,z)+.17*q.ends
   for(const side of [-1,1]){
    vertices.push(q.center+side*Math.max(.02,q.half),water,z);uv.push((side+1)/2,i/rows)
   }
   const a=i*2;if(i)indices.push(a-2,a,a-1,a-1,a,a+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return geo
 }
 function create(T,root,height,sky,haze,density){
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:sky.time,day:sky.light,rain:sky.rain,snow:sky.snow,haze,fall:density},
   vertexShader:`varying vec2 coord;varying vec3 site;
    void main(){coord=uv;site=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(site,1.);}`,
   fragmentShader:`varying vec2 coord;varying vec3 site;
    uniform float time,day,rain,snow,fall;uniform vec3 haze;
    void main(){
     vec2 q=site.xz;float flow=q.y*11.-time*(2.2+rain)*(1.-.93*snow);
     float a=sin(flow+sin(q.x*6.+time*.8)*2.3),b=sin(flow*1.64-q.x*17.);
     vec3 n=normalize(vec3((a+.42*b)*.09,1.,(b+.25*a)*.08));
     vec3 view=normalize(cameraPosition-site);float fres=pow(1.-clamp(dot(n,view),0.,1.),3.);
     float sparkle=pow(max(0.,dot(reflect(-view,n),normalize(vec3(.46,.46,-1.)))),55.);
     vec3 bed=mix(vec3(.09,.105,.063),vec3(.07,.13,.12),rain);
     vec3 col=mix(bed,haze*(.66+.22*a),.21+.54*fres);
     col+=vec3(.22,.24,.23)*sparkle*day;
     float foam=(1.-smoothstep(.02,.16,abs(coord.x-.5)-.38))*.035;
     col+=vec3(foam);
     col=mix(col,vec3(.42,.56,.65)*(.64+.36*day),snow*.74);
     float d=-(viewMatrix*vec4(site,1.)).z;col=mix(col,haze,1.-exp(-d*d*fall*fall));
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`})
  const mesh=new T.Mesh(geometry(T,height),mat);mesh.name='forest shallow creek';mesh.receiveShadow=false;root.add(mesh);return mesh
 }
 return {shape,carve,contains,geometry,create,z0,z1}
})()
if(typeof module!=='undefined')module.exports=EchoCreek

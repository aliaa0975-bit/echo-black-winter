// Build real rooms from a small kit of mouldings, openings, timbers and
// weathered surfaces. A proxy belongs to a physical wall, never to a whole
// building. Door leaves, window panes and stairs have their own state.
function dawnBuildings(G){
 const tiles=G.finish('grey_roof_tiles',0xa69b90,.84,.02,3)
 const sheet=G.finish('corrugated_iron_03',0x77685b,.63,.29,2)
 const linen=G.finish('denim_fabric_03',0xc8c5b9,.9,0,2)
 const leather=G.finish('brown_leather',0xc6a477,.68,0)
 const ash=paint(0x423934),putty=paint(0xb8b5a7),chalk=paint(0xddd7ae)
 const windowSill=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.51,-.51),new T.Vector2(.51,-.51),
  new T.Vector2(.51,.26),new T.Vector2(.42,.51),new T.Vector2(-.48,.51)]),{depth:1,steps:1,bevelEnabled:false})
 windowSill.translate(0,0,-.5)
 const gable=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]),
  {depth:1,bevelEnabled:false})
 gable.translate(0,0,-.5)
 const grimeTex=tex((a,n)=>{
  const random=i=>EchoGround.hash(i,84,674)
  for(let i=0;i<520;i++){
   const x=random(i)*n,y=random(i+1000)*n
   a.fillStyle='rgba(33,25,21,'+(.15+random(i+20)*.43)+')'
   const h=20+random(i+80)*113
   a.fillRect(x,y,1+random(i+19)*3,h)
  }
  a.globalCompositeOperation='destination-in'
  const g=a.createLinearGradient(0,0,0,n)
  for(const [u,f] of [[0,.98],[.36,.62],[1,0]])g.addColorStop(u,'rgba(0,0,0,'+f+')')
  a.fillStyle=g;a.fillRect(0,0,n,n)
 },128)
 const drip=new T.MeshBasicMaterial({map:grimeTex,transparent:true,opacity:.53,depthWrite:false})
 const sill=new T.MeshLambertMaterial({map:wood.map,color:0xafab9a})
 const board=new T.MeshStandardMaterial({map:wood.map,color:0x958579,roughness:.76})
 const lit=new T.MeshBasicMaterial({color:0xffda8e}),cloth=linen
 const mortar=wall,rail=iron
 function home(a,x,z,kind,loft=false,design={}){
  const {draw,put,blockAt:block,obstacle:collide,roofs,props,lights,shadow,label,flint,stone,steel,red,slate,blue}=a
  const broken=kind==='ruin',clinic=kind==='clinic',station=kind==='station'
  const t=EchoGround.hash(x,z,71),warm=clinic||station||t<.44
  const w=design.width|| (station?8:5),d=5,stories=loft?2:1,H=3.44,top=stories*H
  const skin=design.wall||(clinic?blue:broken?slate:t<.34?blue:t<.65?plaster:brick)
  const roof=design.roof||(t<.36?sheet:tiles),flat=design.flat??(loft&&z<0&&t<.56)
  const trim=design.trim|| (t<.33?steel:t<.66?wood:ash)
  const line=design.sill||sill
  const beams=design.timber||wood
  const lightsOn=warm||design.lit
  const labelText=design.name||(station?'محطة الشمال':broken?'البريد':'المخفر')
  if(a.section){
   // Long distance substitute shares foundation, pitch and window positions.
   a.section(x,z,false)
   put(x,top*.5,z,w*2+.34,top,d*2+.38,skin)
   if(flat)put(x,top+.34,z,w*2+.58,.81,d*2+.58,skin)
   else{
    const rise=w*(design.pitch||.347)
    draw(gable,skin,x,top,z,w*2,rise,d*2+.23)
    for(const k of [-1,1])put(x+k*w*.5,top+rise*.5,z,Math.hypot(w,rise)+.86,.19,2*d+1.27,roof,0,0,-k*Math.atan(rise/w))
    put(x-2.19,top+rise*.98,z+1.87,.81,2.32,.91,brick)
   }
   for(const side of [-1,1])for(let i=0;i<stories;i++)for(const j of [-1,1])
    put(x+j*(w*.5+.31),i*H+1.7,z+side*(d+.2),2.19,1.54,.089,0x233038)
   put(x,1.21,z+d+.24,2.16,2.42,.10,0x282725)
   a.section(x,z,true)
  }
  shadow(x,z,w*3+4,17);shadow(x+1,z+3,2*w+3,16)
  put(x,.025,z,2*w,.053,2*d,beams)
  put(x,.072,z+d+.29,2.42,.144,.85,mortar)
  for(let j of [-1,1]){
   const side=x+j*w
   block(side,top*.5,z,.37,top,d*2,skin)
   put(side+j*.13,top*.5,z+d-.55,.127,top,.127,steel)
   put(side+j*.14,.47,z+d-.55,.17,.83,.18,steel)
   for(let i=0;i<stories;i++){
    put(side+j*.16,i*H+1.83,z+d-.55,.204,.076,.24,iron)
    for(let k of [-1,1]){
     put(side,i*H+1.69,z+d*k,.61,3.42,.59,trim)
     put(side-j*.4,i*H+.23,z+d*k,1.03,.46,.52,mortar)
    }
   }
   for(let b of [-1,1])put(x+b*(w*.5+.67),.175,z+j*d,w-1.18,.35,.55,mortar)
  }
  function opening(cx,Y,Z,section,direction,upper){
   const gap=Math.min(2.44,section*.481),edge=(section-gap)*.5
   const front=Z+direction*.217
   block(cx,Y+.485,Z,section,.97,.39,skin)
   block(cx,Y+2.94,Z,section,1,.39,skin)
   for(let side of [-1,1]){
    block(cx+side*(gap+edge)*.5,Y+1.705,Z,edge,1.47,.39,skin)
    put(cx+side*gap*.5,Y+1.683,front,.094,1.53,.122,trim)
    put(cx+side*(gap*.5-.027),Y+1.71,Z,.067,1.46,.24,line)
    if(!broken&&!station&&t<.61){
     const u=cx+side*(.5*gap+.324)
     put(u,Y+1.71,front+.093*direction,.472,1.47,.067,trim)
     for(let j of [-1,1])put(u,Y+1.71+j*.491,front+.133*direction,.483,.105,.033,iron)
    }
   }
   draw(windowSill,line,cx,Y+.981,Z,gap+.42,.12,.77)
   put(cx,Y+2.47,front,gap+.32,.128,.19,line)
   draw(shadeGeo,drip,cx,Y+.514,Z+.205*direction,gap+.94,.79,1,direction===1?0:Math.PI)
   const damaged=broken&&EchoGround.hash(cx,Z,upper?14:13)>.34
   if(damaged){
    for(let k of [-1,1]){
     put(cx+k*.32,Y+1.14,Z,.68,.083,.14,trim,0,0,k*.29)
     put(cx+k*.58,Y+2.17,Z,.061,.54,.11,trim,0,0,k*.28)
    }
    put(cx,Y+1.59,front,gap+.68,.181,.072,beams,0,0,.27)
   }else{
    props.push({type:'glass',x:cx,z:Z,y:Y+1.71,w:gap-.059,h:1.36,thick:.026})
   }
   if(upper||station){
    const inn=Z-.271*direction
    for(let j of [-1,1])put(cx+j*(gap*.43),Y+1.76,inn,.28,1.79,.059,cloth,0,0,j*.053)
    put(cx,Y+2.69,inn,gap+.38,.051,.046,trim)
   }
  }
  for(let level=0;level<stories;level++){
   const base=H*level
   for(let direction of [-1,1]){
    const door=level===0&&direction===1,Z=z+d*direction
    const space=door?1.136:.087
    for(let side of [-1,1])opening(x+side*(w+space)*.5,base,Z,w-space,direction,level===1)
    if(door){
     block(x,2.945,Z,2.32,.99,.4,skin)
     for(let j of [-1,1])put(x+1.114*j,1.24,Z,.146,2.48,.51,trim)
     put(x,2.499,Z,2.48,.182,.583,trim)
     props.push({type:'door',x,y:1.218,z:Z+.006,w:2.077,h:2.368,thick:.123,open:!loft||broken||design.open===true})
     if(!loft){
      if(clinic){
       put(x,2.984,Z+.248,1.3,.78,.08,chalk)
       put(x,2.99,Z+.3,.214,.635,.062,red);put(x,2.99,Z+.31,.638,.219,.071,red)
      }else if(!design.hideLabel)put(x,2.95,Z+.268,3.24,.67,.086,label(labelText))
     }else{
      put(x,2.73,Z+.75,2.82,.14,1.83,roof,0,.13)
      for(let side of [-1,1])put(x+side*1.17,2.43,Z+.51,.12,.13,.971,trim,0,-.36)
     }
    }else block(x,base+1.72,Z,.216,3.44,.38,skin)
    put(x,base+3.34,Z,2*w+.83,.171,.77,line)
   }
   for(let side of [-1,1])put(x+side*w,base+3.34,z,.61,.152,2*d+.52,line)
   if(!broken||level===0){
    put(x-.79,base+2.95,z-.59,.052,.71,.051,iron)
    draw(round,trim,x-.79,base+2.62,z-.59,.39,.134,.39)
    draw(round,lightsOn?lit:chalk,x-.79,base+2.56,z-.59,.25,.112,.25)
    if(lightsOn)lights.push({x:x-.79,y:base+2.416,z:z-.59,w,d})
   }
   // Interior furnishings are physical even in unmarked dwellings.
   const bedX=x-w+1.48,bedZ=z-2.82,b=level*H
   if(!clinic){
    block(bedX,b+.272,bedZ,1.62,.54,2.58,beams,'wood')
    put(bedX,b+.603,bedZ,1.574,.206,2.404,linen)
    put(bedX,b+.701,bedZ+.477,1.614,.134,1.422,cloth)
    put(bedX,b+.773,bedZ-.77,1.12,.19,.54,chalk,0,.12)
    put(bedX,b+.514,bedZ-1.263,1.69,.97,.112,beams)
    shadow(bedX,bedZ,2.73,3.94)
   }
   block(x-w+.538,b+1.071,z+.64,.693,2.15,1.59,beams,'wood')
   for(let k of [-1,1]){
    put(x-w+.91,b+1.08,z+.635+k*.383,.084,1.98,.726,board)
    put(x-w+.993,b+1.17,z+.635+k*.089,.08,.173,.052,iron)
   }
   if(!loft||level===1){
    const u=x+(station?3.7:1.75),v=z-1.91
    put(u,b+.78,v,2.13,.134,1.047,beams)
    collide(u,b+.4,v,2.12,.8,1,beams,'wood')
    for(let k of [-1,1])for(let j of [-1,1])put(u+k*.89,b+.4,v+j*.395,.117,.779,.109,beams)
    put(u,b+.863,v,.551,.032,.43,chalk,.076)
    put(u-.57,b+.916,v,.382,.139,.244,leather,.27)
    draw(round,iron,u+.74,b+.95,v,.199,.211,.199)
    put(u+.64,b+.535,v-.85,.641,.088,.61,beams)
    put(u+.64,b+.787,v-1.14,.58,.551,.081,beams)
    for(let a of [-1,1])put(u+.64+a*.247,b+.29,v-.85,.078,.56,.41,trim)
    collide(u+.64,b+.468,v-.85,.623,.944,.626,beams,'wood')
   }else{
    put(x-1.1,b+.702,z-4.194,2.422,.13,.751,beams)
    for(let j of [-1,1])put(x-1.1+j,b+.347,z-4.194,.156,.692,.714,beams)
    collide(x-1.1,b+.366,z-4.194,2.322,.749,.76,beams,'wood')
   }
   if(broken)for(let n=0;n<13;n++){
    const u=x-w+.6+EchoGround.hash(x,z,n)*1.63
    draw(flint,stone,u,base+.104,z+3.1+EchoGround.hash(z,x,n+91)*3.22,.43,.227,.36,n*1.7)
   }
  }
  if(loft){
   // The upper storey has a cut-out, a return landing and eighteen risers.
   const left=w-2.29,width=1.97,topZ=-2.83,bottomZ=2.94,count=18
   props.push({type:'stairs',x,z,y:0,w,d,left,width,top:topZ,bottom:bottomZ,count,rise:H})
   block(x+(left-w)*.5,H-.091,z,w+left,.182,2*d,beams,'wood')
   for(let side of [-1,1]){
    const gap=side>0?bottomZ:-topZ
    const u=x+w-1.14,v=z+side*(gap+d)*.5
    put(u,H-.091,v,2.33,.182,d-gap,beams)
    // The capsule touches this landing one step before its centre crosses
    // the edge. Allow that last riser, keeping the ceiling solid below it.
    collide(u,H-.091,v,2.33,.182,d-gap,beams,'wood').landing=true
   }
   for(let n=0;n<count;n++){
    const len=(bottomZ-topZ)/count,from=z+bottomZ-len*(n+.5)
    put(x+left+width*.5,H*(n+.5)/count,from,width,.204,len+.04,beams)
    if(n%2===0)put(x+left,H*(n+1)/count+.468,from,.071,.95,.071,rail)
   }
   const stairAngle=Math.atan(H/(bottomZ-topZ))
   put(x+left,H*.5+.97,z+.063,.098,.09,Math.hypot(bottomZ-topZ,H),rail,0,stairAngle)
   put(x+left-.064,H+1.075,z,.094,.087,5.7,iron,0,0,0,.59)
   // Physical edge stops anyone stepping into the stair void sideways.
   collide(x+left-.057,2.23,z,.106,4.43,5.64,iron,'steel')
   for(let n=0;n<9;n++)put(x+left-.068,H+.55,z-2.55+n*.64,.057,1.09,.054,iron)
  }
  if(!broken||loft){
   block(x,top+.041,z,2*w,.155,2*d,beams,'wood')
   roofs.push({x,z,y:top+.16,w:2*w,d:2*d})
  }
  if(flat){
   put(x,top+.142,z,2*w+.57,.216,2*d+.57,mortar)
   for(let s of [-1,1]){
    put(x+s*w,top+.44,z,.27,.66,2*d+.25,skin)
    put(x,top+.44,z+s*d,2*w+.25,.66,.28,skin)
   }
   if(t<.31){
    draw(round,steel,x-1.86,top+1.27,z-1.43,2.36,2.18,2.36)
    for(let i of [.35,1.36,2.39])draw(round,iron,x-1.86,top+i,z-1.43,2.43,.081,2.43)
   }
  }else{
   const rise=w*(design.pitch||.347),pitch=Math.atan(rise/w)
   for(let s of [-1,1]){
    draw(gable,skin,x,top,z+s*d,w*2,rise,.278)
    put(x,top+rise*.31,z+s*(d+.163),.74,.498,.065,trim)
    for(let k=-1;k<2;k++)put(x,top+rise*.31+.115*k,z+s*(d+.199),.79,.039,.051,iron)
    if(broken&&s===1){
     for(let n=0;n<8;n++)put(x+s*w*.5,top+rise*.49,z-4.83+n*1.38,w*1.05,.167,.153,beams,0,0,-s*pitch)
     for(let k of [-1,1])put(x+s*w*.5,top+rise*.51,z+4.207*k,Math.hypot(w,rise)+.61,.258,2.286,roof,0,0,-s*pitch)
    }else put(x+s*w*.5,top+rise*.5,z,Math.hypot(w,rise)+.86,.184,2*d+1.27,roof,0,0,-s*pitch)
    put(x+s*(w+.28),top-.082,z,.157,.182,2*d+1.158,steel)
    for(let j of [-1,1])put(x+s*w*.5,top+rise*.5,z+j*(d+.61),Math.hypot(w,rise)+.918,.24,.131,trim,0,0,-s*pitch)
   }
   draw(round,trim,x,top+rise+.107,z,.211,2*d+1.34,.233,0,Math.PI*.5)
   put(x-2.19,top+rise*.98,z+1.87,.81,2.32,.91,brick)
   put(x-2.19,top+rise*.98+1.128,z+1.87,.976,.207,1.071,mortar)
  }
  if(loft&&t>.31){
   put(x+1.77,top+2.54,z-1.68,.061,5.013,.061,iron)
   for(let i=0;i<4;i++)put(x+1.77,top+4.842-i*.235,z-1.68,.98+i*.312,.033,.033,iron)
  }
  if(broken){
   for(let k of [-1,1])for(let n=0;n<17;n++){
    const u=x+k*(1.53+n%5*.52)
    put(u,.123+Math.floor(n/5)*.211,z+5.245,.48,.192,.168,brick)
   }
   for(let i=0;i<8;i++)put(x-w+.31+i*.104,top+.27+Math.sin(i*.8)*.18,z+4.981,.045,.674,.049,iron,0,0,i*.12)
  }
  a.section?.(x,z,null)
 }
 return {home,linen,leather,sheet,tiles,trim:putty}
}

// Soft scenic volumes from visible lamps, based on weather and time of day.
// A small fixed pool avoids a post-processing pass or thousands of meshes.
function dawnLamps(G,root){
 const lamps=[],amount=[1,1,2,3,4][G.prefs.lighting],beams=[]
 for(let i=0;i<amount;i++){
  const m=new T.PointLight(0xffc481,0,8.1,1.92)
  lamps.push(m);root.add(m)
 }
 const geo=new T.CylinderGeometry(.045,1,1,16,1,true)
 const vertex=`varying vec3 localPoint; varying vec3 N; varying vec3 viewPoint;
  void main(){localPoint=position;N=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);viewPoint=mv.xyz;gl_Position=projectionMatrix*mv;}`
 const fragment=`uniform vec3 tint;uniform float strength; varying vec3 localPoint; varying vec3 N; varying vec3 viewPoint;
  void main(){float along=clamp(.5-localPoint.y,0.,1.);
   float soft=smoothstep(.012,.14,along)*(1.-smoothstep(.61,1.,along));
   float inside=pow(abs(dot(normalize(N),normalize(-viewPoint))),.7);
   float reach=1.-smoothstep(16.,46.,length(viewPoint));
   gl_FragColor=vec4(tint,strength*soft*inside*reach);}`
 const maxBeams=G.device?.mobile?2:4
 for(let i=0;i<maxBeams;i++){
  const material=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color()},strength:{value:0}},vertexShader:vertex,fragmentShader:fragment,
   transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.AdditiveBlending})
  const m=new T.Mesh(geo,material);m.visible=false;m.frustumCulled=false;m.renderOrder=2;root.add(m);beams.push(m)
 }
 let entries=[],last=-1,fixtures=[]
 const origin=new V(),end=new V(),axis=new V(),up=new V(0,1,0)
 function load(a){entries=a.filter(b=>Math.abs(c.position.x-b.x)<34&&Math.abs(c.position.z-b.z)<34);fixtures=entries.filter(b=>b.beam);last=-1}
 function draw(p,t){
  if(t>=last&&t<last+.27)return
  last=t
  const range=b=>Math.hypot(p.x-b.x,p.z-b.z,(p.y-b.y)*1.2)
  entries.sort((a,b)=>range(a)-range(b))
  for(let i=0;i<lamps.length;i++){
   const q=entries[i],m=lamps[i]
   if(!q){m.intensity=0;continue}
   m.position.set(q.x,q.y,q.z);m.color.setHex(q.color||0xffc481)
   m.intensity=(q.power||11.6)*(1-ease(range(q),9,19))*(.96+.04*Math.sin(t*1.3+q.x))
  }
  const day=G.weather.day??1,fog=G.weather.fog??0,night=1-ease(day,.19,.79),budget=Math.min(maxBeams,1+G.prefs.lighting)
  fixtures.sort((a,b)=>range(a)-range(b))
  for(let i=0;i<beams.length;i++){
   const q=fixtures[i],m=beams[i],u=m.material.uniforms
   const strength=q&&i<budget?night*(.055+.12*fog)*(1-ease(range(q),18,33)):0
   m.visible=strength>.004
   if(!m.visible){u.strength.value=0;continue}
   origin.set(q.x,q.y,q.z);end.set(q.beam.x,q.beam.y,q.beam.z);axis.subVectors(origin,end)
   const length=axis.length()
   if(!Number.isFinite(length)||length<.4){m.visible=false;u.strength.value=0;continue}
   m.position.copy(origin).add(end).multiplyScalar(.5);m.quaternion.setFromUnitVectors(up,axis.normalize())
   m.scale.set(q.beam.radius,length,q.beam.radius)
   u.tint.value.setHex(q.color||0xffc481);u.strength.value=strength
  }
 }
 return {load,draw,inspect:()=>({fixtures:fixtures.length,active:beams.filter(m=>m.visible).length,maximum:maxBeams,strength:beams.map(m=>m.material.uniforms.strength.value)})}
}

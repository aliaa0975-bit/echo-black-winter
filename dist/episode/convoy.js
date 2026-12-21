// Period transport and stateful foreground details. Each carriage, vehicle
// or vessel is at most three draw calls, independent of the number of parts.
function havenTraffic(G){
 const R=HavenRules,A=ColdAtlas,B=HavenBrief,p=c.position
 const root=new T.Group(),things=new Map(),models=new Map(),stash=new Map(),blips=[]
 const PI=Math.PI,H=PI/2,mat=new T.MeshPhongMaterial({vertexColors:false,shininess:21,specular:0x454340})
 const metal=0x4a524e,oil=0x2a3031,black=0x1e2324,chrome=0x9a9683,hull=0x807766,olive=0x545644,cloth=0x77725b
 const oxide=0x7d412c,wine=0x753526,tan=0xc5ae7e,brass=0xe3c386,pane=0x40515a,cream=0xe6dcc4,blue=0x345160
 const gleam=new T.MeshBasicMaterial(),axle=new T.CylinderGeometry(.5,.5,1,15),taper=new T.CylinderGeometry(.41,.5,1,12)
 const tmp=new T.Object3D(),wheel=new T.TorusGeometry(.38,.1,6,23),sphere=new T.SphereGeometry(.5,12,6)
 let mobile=null,mark=null,flag=null,hue=2,nextSteam=0,nextShot=0,nextClock=0,nextSite=0,offerBike=null,ride=false,speed=0,impactAt=-1
 let origin=null,chosen=null,nextFlag=0,lastSite=null,dart=false,wire=null
 s.add(root)
 const near=(o,w=p)=>Math.hypot(o.x-w.x,o.z-w.z)
 function build(label,fun){
  const gr=new T.Group(),lists=new Map()
  function part(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const tinted=color===0xffe3a0||color===0xe93316||color===0xd3f6ec
   let key=shape.id+(tinted?'n':'o')
   if(!lists.has(key))lists.set(key,{shape,material:tinted?gleam:mat,parts:[]})
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
   lists.get(key).parts.push([tmp.matrix.clone(),new T.Color(color)])
  }
  const panel=(...a)=>part(cube,...a),barrel=(...a)=>part(axle,...a)
  const rod=(color,x1,y1,z1,x2,y2,z2,w)=>{
   let v=new V(x2-x1,y2-y1,z2-z1),len=v.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(upAxis,v.normalize()),'YXZ')
   barrel(color,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,w,len,w,e.x,e.y,e.z)
  }
  fun(panel,barrel,part,rod)
  for(let g of lists.values()){
   const m=new T.InstancedMesh(g.shape,g.material,g.parts.length)
   g.parts.forEach(([tr,tint],i)=>{m.setMatrixAt(i,tr);m.setColorAt(i,tint)})
   m.computeBoundingSphere();m.castShadow=true;m.receiveShadow=true;gr.add(m)
  }
  gr.name=label
  return gr
 }
 function wheels(b,x,y,z,r,train=false){
  b(train?oil:black,x,y,z,r,.179,r,0,0,H)
  b(train?wine:metal,x,y,z,r*.75,.19,r*.75,0,0,H)
  b(train?chrome:oil,x,y,z,r*.24,.22,r*.24,0,0,H)
 }
 function engine(b,f,a,j){
  b(black,0,.89,0,2.68,.362,13.6)
  b(oxide,0,1.133,0,2.89,.245,13.75)
  f(oil,0,2.36,-1.52,2.316,9.88,2.317,H)
  f(black,0,2.36,-6.473,2.131,.346,2.127,H)
  f(metal,0,2.36,-6.67,1.946,.105,1.946,H)
  f(0xffe3a0,0,2.704,-6.788,.44,.272,.44,H)
  b(wine,0,.943,-6.964,3.05,.42,.284)
  f(black,0,3.97,-5.075,.61,1.048,.612)
  f(metal,0,4.488,-5.075,.78,.192,.78)
  f(black,0,3.852,-1.25,.856,.846,.844)
  f(brass,0,3.759,1.054,.59,.671,.59)
  b(olive,0,2.53,4.834,2.81,2.839,3.09)
  b(black,0,4.052,4.85,3.115,.292,3.512)
  for(let i of [-1,1]){
   for(let k=0;k<6;k++)wheels(f,i*1.137,.777,-4.836+k*1.922,1.39,true)
   j(chrome,i*1.27,.821,-4.95,i*1.27,.821,5.267,.118)
   j(brass,i*1.218,2.276,-6.215,i*1.218,2.276,3.416,.073)
   for(let k=0;k<2;k++)b(pane,i*1.417,3.014,4.24+k*1.283,.028,.951,.99)
   f(oil,i*.956,.858,-7.13,.442,.154,.442,H)
   f(0xffe3a0,i*1.174,1.34,-6.879,.22,.163,.22,H)
   for(let k=0;k<4;k++)b(metal,i*1.503,1.104-k*.24,5.825,.433,.072,.823)
  }
  for(let k=0;k<7;k++)f(metal,0,2.36,-5.784+k*1.377,2.388,.08,2.388,H)
  for(let k=-5;k<=5;k++)j(black,k*.264,.763,-6.816,k*.287,.221,-7.62,.087)
 }
 function coach(b,f,a,j){
  b(oil,0,.805,0,2.66,.293,13.67)
  b(blue,0,1.636,0,2.917,1.375,13.91)
  b(cream,0,2.996,0,2.947,1.58,13.923)
  b(metal,0,3.869,0,3.028,.257,14.17)
  b(black,0,4.051,0,2.131,.143,14.29)
  for(let i of [-1,1]){
   for(let k of [-5.53,-3.94,3.94,5.53])wheels(f,i*1.159,.528,k,.91,true)
   for(let k=-4;k<=4;k++){
    let z=k*1.253
    b(black,i*1.504,2.945,z,.069,1.04,1.086)
    b(k%3?pane:0xffe3a0,i*1.55,2.951,z,.018,.951,.959)
    b(chrome,i*1.571,3.079,z,.019,.044,.974)
   }
   b(olive,i*1.479,2.312,6.24,.102,2.666,1.111)
   b(pane,i*1.555,2.878,6.24,.034,.936,.789)
   b(brass,i*1.603,2.081,6.453,.062,.052,.286)
   b(tan,i*1.459,1.739,0,.063,.095,13.42)
   for(let k=0;k<3;k++)b(metal,i*1.539,.993-k*.225,6.292,.271,.068,1.13)
   b(black,0,2.22,i*7.107,1.69,2.64,.357)
  }
 }
 function train(name,n){
  const group=new T.Group()
  group.add(build(name+'/engine',engine))
  for(let i=0;i<n;i++){
   const car=build(name+'/coach',coach)
   car.position.z=14.52+i*14.41;group.add(car)
  }
  return group
 }
 function truck(type){
  return (b,f,a,j)=>{
   const rescue=type==='ambulance',color=rescue?0xb3ab8b:type==='coach'?blue:olive
   b(black,0,.655,0,1.95,.321,6.577)
   b(color,0,1.258,-2.67,1.654,.91,1.841)
   b(color,0,1.753,-1.183,2.25,1.83,1.458)
   b(black,0,2.694,-1.139,2.442,.157,1.761)
   b(oil,0,1.272,-3.606,1.436,.824,.064)
   for(let i=-5;i<=5;i++)b(metal,i*.104,1.265,-3.645,.061,.753,.032)
   b(oil,0,.742,-3.744,2.379,.254,.252)
   b(color,0,1.764,1.58,2.303,1.67,4.1)
   b(rescue?cream:cloth,0,2.554,1.58,2.339,.32,4.14)
   for(let i of [-1,1]){
    for(let z of [-2.644,1.735,2.91]){
     wheels(f,i*1.074,.578,z,1.137)
     b(color,1.083*i,1.212,z,.45,.093,1.512)
    }
    b(pane,.537*i,2.166,-1.92,.958,.724,.077,.059)
    b(pane,1.135*i,2.181,-1.137,.078,.717,1.047)
    b(chrome,1.141*i,1.69,-.841,.082,.05,.257)
    j(oil,i*1.11,1.83,-1.82,i*1.511,2.089,-1.74,.042)
    b(metal,i*1.513,2.19,-1.732,.103,.36,.202)
    f(metal,1.009*i,1.366,-3.366,.376,.474,.354,H)
    f(0xffe3a0,1.009*i,1.366,-3.606,.282,.043,.284,H)
    b(0xe93316,i*.892,1.24,3.657,.218,.121,.043)
    if(rescue){
     // Aldoran relief insignia is a white four-petal snow flower.
     f(blue,i*1.173,1.921,1.772,1.132,.044,1.132,0,0,H)
     for(let k of [0,1])b(cream,i*1.213,1.924,1.772,.053,.177,.893,k*H+.77)
    }else for(let k=0;k<5;k++)b(type==='coach'?pane:metal,i*1.169,2.065,.14+.756*k,.052,.811,type==='coach'?.633:.043)
   }
  }
 }
 function tracked(b,f,a,j){
  b(olive,0,.982,0,2.69,1.181,5.323)
  b(hull,0,1.55,.071,2.99,.354,5.739)
  b(olive,0,1.026,-2.663,2.874,.681,.802,.59)
  b(olive,0,1.593,-2.248,2.571,.28,.959,-.38)
  f(metal,0,1.815,.117,2.39,.286,2.41)
  a(taper,olive,0,2.246,-.123,2.374,.894,2.531)
  f(olive,.365,2.84,.139,.741,.303,.731)
  f(tan,.365,3,.139,.623,.058,.613)
  b(black,0,2.28,-1.141,1.041,.561,.361)
  f(metal,0,2.42,-2.815,.161,3.486,.161,H+.044)
  f(oil,0,2.498,-4.562,.236,.468,.236,H+.044)
  f(black,0,2.511,-4.795,.178,.023,.178,H)
  for(let i of [-1,1]){
   for(let z=-2.13;z<2.36;z+=.842)wheels(f,1.437*i,.663,z,1.02)
   for(let j of [0,1])b(black,i*1.412,.116+j*1.083,0,.753,.185,4.624)
   for(let k=-8;k<=8;k++)b(metal,1.418*i,.117,k*.276,.761,.231,.086)
   for(let k of [-1,1])b(black,i*1.418,.642,k*2.459,.758,1.397,.267,k*.538)
   f(olive,i*1.191,2.074,.97,.51,1.08,.51,H)
   f(0xffe3a0,i*1.116,1.568,-2.835,.161,.093,.161,H)
   b(cream,i*1.054,2.218,-.123,.076,.154,.432)
  }
  j(metal,-.786,2.634,.733,-.941,4.179,.917,.025)
 }

 function rescue(b,f,a,j){
  b(oxide,0,.456,.5,2.716,.656,7.19)
  b(blue,0,1.14,.317,2.922,1.023,7.54)
  b(cream,0,1.661,.32,3.13,.117,7.741)
  b(cream,0,2.381,.4,1.989,1.452,2.63)
  b(pane,0,2.75,-.952,1.73,.547,.074)
  b(black,0,3.196,.331,2.338,.176,2.932)
  f(olive,0,4.027,1.213,.099,2.117,.099)
  f(0xffe3a0,0,5.094,1.213,.142,.216,.132)
  for(let i of [-1,1]){
   b(blue,i*.772,1.198,-3.929,1.461,.983,1.933,0,.625*i)
   b(pane,i*1.007,2.79,.3,.079,.573,1.913)
   a(wheel,oxide,i*1.49,1.439,1.421,.881,.828,.841,0,H)
   for(let z=-3;z<=4;z++)f(chrome,i*1.443,2.041,z,.046,.739,.045)
   b(metal,i*1.443,2.44,.5,.048,.058,7.225)
   f(0xffe3a0,i*.638,3.322,-.711,.162,.252,.162)
  }
 }
 function cycle(b,f,a,j){
  for(let i of [-1,1]){
   a(wheel,black,0,.359,i*.736,.775,.775,.81,0,H)
   f(chrome,0,.359,i*.736,.276,.134,.277,0,0,H)
   for(let k=0;k<9;k++){
    j(metal,0,.359,i*.736,0,.359+.28*Math.cos(k*.699),i*.736+.28*Math.sin(k*.699),.013)
   }
   j(oil,i*.081,.349,-.736,i*.081,1.144,-.398,.042)
   j(metal,i*.052,.347,.736,i*.061,.653,-.221,.054)
   j(black,i*.049,.353,.736,i*.068,.907,.39,.054)
   j(olive,i*.157,.318,-.239,i*.191,.293,.95,.074)
   b(olive,i*.184,.633,.664,.266,.386,.472,.18)
   f(chrome,i*.279,1.135,-.457,.041,.421,.043,.14,.01,H)
   f(black,i*.386,1.134,-.457,.058,.185,.058,.14,.01,H)
  }
  a(sphere,olive,0,.819,-.147,.44,.332,.579)
  a(sphere,black,0,.913,.378,.388,.152,.659)
  f(metal,0,.499,.045,.36,.365,.371,0,0,H)
  f(black,0,.952,-.609,.219,.218,.219,H)
  f(0xffe3a0,0,.952,-.732,.19,.063,.19,H)
  for(let k=0;k<5;k++)f(oil,0,.491+.048*k,-.22,.222,.023,.24,.12)
 }
 function toolkit(b,f,a,j){
  b(olive,0,.199,0,.88,.389,.555)
  b(tan,0,.388,0,.91,.055,.582)
  for(let s of [-1,1]){
   b(black,.311*s,.224,0,.053,.408,.586)
   b(brass,.311*s,.289,.296,.093,.116,.045)
  }
  b(oil,-.142,.589,0,.371,.354,.28)
  for(let i=0;i<7;i++)b(chrome,-.267+.044*i,.568,.147,.013,.19,.025)
  f(metal,-.231,.964,.019,.023,.58,.022)
  f(0xd3f6ec,-.031,.67,.156,.047,.06,.047,H)
  b(cream,.227,.428,0,.279,.016,.384,0,.25)
 }
 function letter(b,f,a,j){
  b(0x563925,0,.387,0,.718,.779,.566)
  for(let v of [-1,1])b(hull,v*.316,.418,0,.077,.823,.596)
  b(tan,0,.798,0,.62,.041,.57);b(cream,0,.836,0,.43,.031,.345,0,.16)
  b(wine,.131,.862,-.03,.057,.011,.046)
  f(0xffe3a0,-.234,.965,-.117,.099,.198,.099)
  for(let k of [.864,1.05])f(oil,-.234,k,-.117,.137,.05,.137)
 }
 function get(name){
  if(!models.has(name)){
   let m=name==='train'||name==='second'?train(name,name==='train'?3:8):
    build(name,name==='armour'?tracked:name==='boat'?rescue:name==='bike'?cycle:name==='marker'?toolkit:name==='letter'?letter:truck(name))
   root.add(m);models.set(name,m);m.visible=false
  }
  return models.get(name)
 }
 function flagArt(){
  let post=new T.Group()
  let pole=cyl(0,2.97,0,.071,5.94,.071,0x4e504a,post)
  let texFlag=tex((q,n)=>{
   q.fillStyle='#e1d0a5';q.fillRect(0,0,n,n)
   q.fillStyle='#443b31';q.fillRect(0,0,n,n*.085);q.fillRect(0,n*.915,n,n*.085)
   q.beginPath()
   for(let [x,y] of [[.12,.29],[.43,.426],[.49,.296],[.62,.318],[.53,.451],[.91,.256],[.728,.564],[.568,.536],[.52,.814],[.401,.635],[.452,.551],[.223,.536]])q.lineTo(n*x,n*y)
   q.fill()
  })
  let g=new T.PlaneGeometry(2.26,1.172,17,6);g.translate(1.14,5.217,0)
  let m=new T.MeshLambertMaterial({map:texFlag,side:T.DoubleSide})
  flag=new T.Mesh(g,m);post.add(flag);root.add(post)
 }
 function claim(lane,n){
  if(!flag)return
  hue=n
  flag.material.color.set(HavenRules.palette[hue])
  flag.position.y=n===2?-1.26:0
 }
 function spawnMotion(type,q,restored){
  const st=G.state,point=q.focus||q
  let x=point.x,z=point.z,y=0,yaw=0
  if(G.native){
   const road=restored||G.transportRoute(type)
   if(!road)return null
   ;({x,z,y,yaw}=road)
   const data={type,x,z,y,yaw,key:q.id,at:st.played,duration:14,depart:false,health:18,...road}
   things.set(type,data)
   const model=get(type)
   model.position.set(x,y,z);model.rotation.y=yaw;model.visible=true
   return data
  }
  if(type==='train'){x=23.194;z=-1996;y=.279}
  if(type==='second'){x=10.227;z=-2961;y=.277;yaw=PI}
  if(type==='boat'){x=44.23;z=-2411;y=-3.118;yaw=PI}
  if(['truck','relief','ambulance','coach','armour'].includes(type)){
   let v=A.nearest(q.x,q.z,true),e=v.e,along=v.along
   if(type==='armour'){
    let q2=A.lanes[q.lane][q.order+1]
    e=q.ways.find(o=>o.a===q&&o.b===q2)||e
    const a=A.point(e,Math.min(e.length,19))
    x=a.x;z=a.z;yaw=Math.atan2(a.tx,a.tz)
   }else if(type==='truck'){x=point.x+2.4;z=point.z-2.61}
   else{x=q.x;z=q.z}
  }
  let request={type,x,z,y,yaw,key:q.id,at:st.played,duration:type==='armour'?64:24,depart:false,health:18}
  if(restored)Object.assign(request,restored)
  things.set(type,request);const o=get(type)
  o.position.set(request.x,request.y,request.z);o.rotation.y=request.yaw;o.visible=true
  return request
 }
 function send(type,q){
  if(type==='flyover'){
   if(!front.flight)startRaid(rand()>.5?-1:1)
   return
  }
  if(!q||things.has(type))return
  const data=spawnMotion(type,q)
  if(!data)return false
  if(type==='train'||type==='second')clip('ep_train',.518,.58,1,.14)
  if(type==='armour'){
   data.duration=220;data.health=Math.ceil(15*G.level.health)
   if(!G.field)G.speech.later('d02',null,6)
  }
  if(type==='truck')clip('ep_horn',.15,-.38,.96)
  if(type==='ambulance'||type==='coach'||type==='relief')clip('ep_horn',.321,.48)
  return true
 }
 function release(type){
  const o=models.get(type)
  if(o)o.visible=false
  things.delete(type)
 }
 function depart(type){
  let d=things.get(type)
  if(!d)return
  d.depart=G.state.played
  if(type==='train')clip('ep_train',.453,.61,.9,.2)
 }
 function marker(m){
  if(m){
   let o=get('marker')
   o.position.set(m.x,G.floor(m),m.z);o.visible=true
  }else if(models.has('marker'))models.get('marker').visible=false
 }
 function restore(){
  for(let o of models.values())o.visible=false
  things.clear();blips.length=0;G.busPoint=null
  offerBike=mobile=null;ride=false;speed=0;nextSteam=nextClock=nextFlag=nextSite=0;nextShot=clock+4
  const st=G.state
  lastSite=null
  if(!flag)flagArt()
  flag.parent.visible=false
  claim(st.lane,st.fronts[st.lane])
  for(let [id,v] of Object.entries(st.vehicles.active||{})){
   if(['armour','coach','relief','boat','second','train','truck','ambulance'].includes(id))spawnMotion(id,v,v)
  }
  marker(st.direct.event)
  if(st.vehicles.bike){let m=st.vehicles.bike;mobile={x:m.x,z:m.z,angle:m.angle}
   if(st.vehicles.riding&&G.field){ride=true;G.hideHands=true}
  }
 }
 function remember(){
  let st=G.state
  st.vehicles.active=R.copy(Object.fromEntries(things))
  if(mobile)st.vehicles.bike={...mobile}
  if(G.field)st.vehicles.riding=ride
 }
 function strike(car){
  const o=get('armour'),pos=o.position,st=G.state
  if(near(pos)>41||G.busy()||G.state.field?.peace||clock<nextShot)return
  nextShot=clock+6+rand()*5.21
  const side=rand()<.5?-1:1
  let aim=new V(p.x+side*(6.2+rand()*5.38),G.floor(p)+.6,p.z+rand()*8.9-4.2)
  if(!G.line(new V(pos.x,2.52,pos.z),aim,true,.51))return
  burst(aim,9,true);blastReport(aim);G.direction?.(pos,'blast')
  G.lastEnemyShot=clock
 }
 function hitVehicle(ray,hit){
  const d=things.get('armour')
  if(!d||d.health<1)return false
  let o=get('armour')
  if(!o.visible)return false
  const collision=ray.intersectObject(o,true)[0]
  if(!collision||hit&&hit.distance<collision.distance)return false
  G.state.hits++
  d.health=Math.max(0,d.health-(sidearm?2:1))
  located('ep_ric1',collision.point,.45)
  puff(collision.point,new V(.02,.63,.11),.497,.46)
  if(d.health<=0){
   G.state.vehicles['armour/'+d.key]='disabled'
   burst(o.position.clone().setY(1.28),19,true)
   blastReport(o.position)
   G.notice(G.text('توقّفت المدرعة','Armour disabled'))
  }
  return true
 }

 function bike(st){
  if(!mobile&&st.done.work){
   let q=A.byId.work,spot=G.slip({x:q.x+1.7,z:q.z+3.2},3)
   if(spot)mobile={...spot,angle:0}
  }
  if(!mobile)return
  let o=get('bike')
  o.visible=near(mobile)<48
  if(ride){
   let a=mobile.angle
   o.position.set(p.x-.137*Math.sin(a),G.floor(p),p.z-.137*Math.cos(a))
   o.rotation.set(0,a,clamp(speed*.003,-.12,.12),'YXZ')
  }else{
   o.position.set(mobile.x,G.floor(mobile),mobile.z);o.rotation.set(0,mobile.angle,.109,'YXZ')
  }
  offerBike=o.visible&&near(mobile)<2.4
  if(ride)G.busPoint=o.position
 }
 function offer(){
  return (ride||offerBike)?{type:'mount',text:ride?G.text('انزل من الدراجة','Dismount'):G.text('اركب الدراجة','Ride motorcycle')}:null
 }
 function use(){
  if(!mobile)return
  if(!ride){
   if(!offerBike||!kitFree())return
   ride=true;focusGun(false);held=queued=crouched=false
   mobile.angle=yaw;speed=0;clip('ep_fuse',.29)
   G.notice(G.text('قدّم بالعصا ولفّ مع النظر. اضغط على النزول للقتال','Move forward and steer by looking. Dismount to fight.'),5)
  }else{
   ride=false;speed=0;G.busPoint=null
   let q=G.slip({x:p.x+.875*Math.cos(yaw),z:p.z-.875*Math.sin(yaw)},2)||p
   mobile.x=q.x;mobile.z=q.z;mobile.angle=yaw
   clip('ep_chain',.28)
  }
  G.hideHands=ride
 }
 function drive(dt){
  if(!ride)return false
  held=queued=false
  let f=jy+Number(!!keys.KeyW)-Number(!!keys.KeyS),h=jx+Number(!!keys.KeyD)-Number(!!keys.KeyA)
  let effort=f>0?8.387*f:2.86*f
  speed+=clamp(effort-speed,-9.7*dt,6.67*dt)
  yaw-=h*dt*1.46
  let t=yaw-mobile.angle
  mobile.angle+=Math.atan2(Math.sin(t),Math.cos(t))*Math.min(1,dt*3.93)
  let x=p.x-Math.sin(mobile.angle)*speed*dt,z=p.z-Math.cos(mobile.angle)*speed*dt
  if(G.within(x,z,p,.54,true)&&!G.room(x,z)){
   if(Math.abs(speed)>.17){G.input();G.state.walked+=Math.abs(speed*dt)}
   mobile.x=p.x=x;mobile.z=p.z=z
  }else if(Math.abs(speed)>2){clip('stock',.22);speed=0}
  p.y=G.floor(p)+1.614+.009*Math.sin(clock*41.3)
  pace=0;stance=0
  return true
 }
 function update(dt){
  let st=G.state
  if(G.training.on)return
  G.busPoint=null
  for(let [type,m] of things){
   const obj=get(type),v=obj.position,t=st.played-m.at
   if(!obj)continue
   const travel=m.depart?st.played-m.depart:0
   const q=A.byId[m.key]
   if(G.native){
    if(t>m.duration&&type!=='armour'){release(type);continue}
    const u=ease(t,0,type==='armour'?3:m.duration)
    v.z=m.z-Math.cos(m.yaw)*u*m.travel;v.x=m.x-Math.sin(m.yaw)*u*m.travel
    if(type==='boat'){v.y=m.y+.12*Math.sin(clock*1.73);obj.rotation.z=.02*Math.sin(clock*1.5)}
    if(type==='armour'){
     if(m.health>0)strike(m)
     else if(clock>impactAt){puff(v.clone().setY(2),new V(0,1.69,.23),1.91,3.57);impactAt=clock+.28}
    }
   }else if(type==='second'){
    v.z=m.z-84*(1-ease(t,0,13))
    if(p.z< -3320)release(type)
   }else if(type==='train'||type==='boat'){
    v.z=m.z+(type==='train'?1:-1)*((1-ease(t,0,9))*51-travel*travel*.558)
    if(type==='boat'){
     v.y=m.y+.16*Math.sin(clock*1.723)
     obj.rotation.z=.035*Math.sin(clock*1.457)
     v.x=m.x+travel*.75
    }
    if(travel>16){release(type);continue}
   }else if(type==='armour'){
    v.z=m.z-Math.cos(m.yaw)*(1-ease(t,0,7))*14
    v.x=m.x-Math.sin(m.yaw)*(1-ease(t,0,7))*14
    if(m.health>0)strike(m)
    else if(clock>impactAt){
     puff(v.clone().setY(2),new V(0,1.69,.23),1.91,3.57)
     impactAt=clock+.28
    }
   }else if(type!=='truck'){
    if(t>m.duration){release(type);continue}
    let road=m.road
    if(!road){
     const e=A.nearest(m.x,m.z,true).e
     road=m.road={edge:e.id,reverse:e.id%2===0}
    }
    const edge=A.edges.find(e=>e.id===road.edge)
    if(edge){
     const at=ease(t,0,m.duration),direction=road.reverse?-1:1
     let u=A.point(edge,edge.length*(road.reverse?1-at:at),-.566)
     v.set(u.x,G.floor(u),u.z);obj.rotation.y=Math.atan2(-direction*u.tx,-direction*u.tz)
    }
   }
   let dist=near(v)
   obj.visible=dist<(type==='second'?189:82)
   if(['train','second'].includes(type)){
    if(clock>=nextSteam&&dist<61){
     nextSteam=clock+.144
     puff(new V(v.x,4.73,v.z+(type==='second'?5.07:-5.07)),new V(G.weather.wind,1.28,.33),2.23,2.71)
    }
    for(let car of obj.children){
     const d=near({x:v.x,z:v.z+(type==='second'?-1:1)*car.position.z})
     car.visible=d<72
    }
   }
   if(type!=='truck'&&dist<44&&m.health>0&&(!G.busPoint||dist<near(G.busPoint)))G.busPoint=v
  }
  bike(st)
  if(G.native){
   const spot=G.flagSpot
   if(!spot){flag.parent.visible=false;return}
   flag.parent.position.set(spot.x,G.floor(spot),spot.z)
   flag.parent.visible=!G.room(spot.x,spot.z)&&near(spot)<38
   if(hue!==st.fronts[st.lane])claim(st.lane,st.fronts[st.lane])
  }else if(clock>nextSite){
   let item=!G.field&&B.optional.find(e=>!st.optional[e.id]?.done&&near(A.byId[e.site])<37)
   if(item){
    const a=G.story.sidePoint(item),o=get('letter')
    o.position.set(a.x,G.floor(a),a.z);o.visible=true
   }else if(models.has('letter'))models.get('letter').visible=false
   const q=A.places.filter(k=>k.name&&k.lane<=st.lane).reduce((a,b)=>near(a)<near(b)?a:b)
   if(lastSite!==q||G.field&&hue!==st.fronts[q.lane]){
    flag.parent.position.set(q.x+q.side*2.91,G.floor(q),q.z-6.21)
    claim(q.lane,st.fronts[q.lane]);lastSite=q
   }
   flag.parent.visible=near(q)<49&&q.kind!=='base'
   nextSite=clock+.45
  }
  const g=flag.geometry.attributes.position
  for(let j=0;j<g.count;j++){
   let x=g.getX(j),y=g.getY(j)
   g.setZ(j,x*(.089*Math.sin(clock*5.4+x*4.9+y*1.1)+.053*Math.sin(clock*1.72+x*9.61))*G.weather.wind)
  }
  g.needsUpdate=true
 }
 function draw(){
  if(ride)G.hideHands=true
 }
 function park(spot,angle){
  if(ride||!spot)return false
  mobile={x:spot.x,z:spot.z,angle};bike(G.state)
  return true
 }
 G.horizon={park,get,send,release,depart,marker,claim,offer,use,drive,update,draw,reset:restore,remember,hitVehicle,things,
  get riding(){return ride},get kmh(){return Math.round(Math.abs(speed)*3.6)}}
}

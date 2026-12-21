// Port Haven, 1942. Shared kits for the houses along the slope, the working
// waterfront, Raven's quarters and the railway. No fixed screenshots in play.
function portIndustry(L,G,k){
 const {roll,range,one,add,slab,pipe,brace,shadow,solidAt,wallAt,loose,shadeBox,lamp,fire,M}=L
 const {river,plate,pathSign,boards,drumAt,rubble,bags,vehicle,pole,wires,bollard,room,emergency,softPanel,plane,ruin,market}=k
 const A=ColdAtlas,Q=Math.PI/2,pi=Math.PI
 const steelLine=(x,y,z,a,b,c,w=.08,m='rail')=>brace(m,x,y,z,a,b,c,w,cube)
 const slate=paint(0x3c4749),chalk=new T.MeshLambertMaterial({color:0xe3e6d9,map:grain})
 const corrugated=new T.MeshPhongMaterial({color:0x615452,bumpScale:.029,map:rust,bumpMap:rust,specular:0x2e2a24})
 const lampMat=new T.MeshBasicMaterial({color:0xffc36b})
 const warm=new T.MeshLambertMaterial({color:0x9d7153,emissive:0x6c3a16,map:grain})
 const clap=new T.MeshLambertMaterial({color:0x636055,map:wood.map})
 const moss=new T.MeshLambertMaterial({color:0x7f8980,map:plaster.map})
 const cone=new T.CylinderGeometry(.226,.51,1,12)
 const taper=new T.CylinderGeometry(.33,.52,1,10)
 const bell=new T.SphereGeometry(.5,12,8,0,pi*2,0,Q)
 const porthole=new T.TorusGeometry(.54,.099,4,12)
 const glass=new T.MeshPhongMaterial({shininess:62,specular:0x9ca9b1,color:0x26333c})
 const crate=new T.BoxGeometry(1,1,1)
 const tarpaper=new T.MeshLambertMaterial({map:grain,color:0x3c3830})
 function wharf(x,z){return x>31&&(z< -318&&z> -786||z< -2040&&z> -2676)}
 function rail(x,z){return z< -1570&&z> -2030&&x> -10&&x<37}
 function roof(x,y,z,w,d,color=corrugated,pitch=.562,snow=.19){
  let run=w*.5+.63,span=run/Math.cos(pitch),rise=run*Math.tan(pitch)
  for(let s of [-1,1]){
   let u=x+run*.5*s
   slab(color,u,y+rise*.5,z,span+.051,.181,d+.97,0,0,-pitch*s)
   slab(chalk,u,y+rise*.5+.098,z,span+.036,.049,d+.976,0,0,-pitch*s,.48+snow)
   slab('rail',x+run*s,y+.031,z,.144,.179,d+.989)
   for(let f of [-1,1])steelLine(x,y+rise,z+f*(d*.5+.481),x+run*s,y+.01,z+f*(d*.5+.481),.153,'wood')
  }
  for(let s of [-1,1])for(let j=0;j<6;j++)slab(clap,x,y+rise*(j+.5)/6,z+s*d/2,2*run*(1-(j+.52)/6),rise/6+.01,.21)
  slab('rail',x,y+rise+.061,z,.225,.217,d+1.025)
  let cx=x-w*.211,cz=z+d*.261
  slab('brick',cx,y+rise,cz,.73,2.638,.917)
  for(let i of [.968,1.292])slab('cement',cx,y+rise+i,cz,.945,.123,1.112)
  for(let j of [-1,1])pipe('oxide',cx,y+rise+1.548,cz+j*.209,.237,.519,.231)
  return rise
 }
 function pane(x,y,z,side,front,light,condition){
  const r=front?0:Q,w=1.163,h=1.671
  const panel=(m,dx,dy,dz,W,H,D)=>slab(m,x+side*(front?dx:dz),y+dy,z+side*(front?dz:dx),W,H,D,0,r)
  panel('empty',0,0,.011,w+.15,h+.141,.113)
  panel(condition?'empty':light?warm:glass,0,0,.093,w-.032,h-.062,.066)
  panel('cement',0,-h*.5-.056,.097,w+.311,.137,.417)
  panel('wood',0,0,.142,.066,h,.043)
  panel('wood',0,.277,.144,w,.077,.048)
  if(condition){
   panel('plank',0,-.24,.211,w+.192,.158,.091)
   panel('wood',0,.362,.21,w+.21,.109,.086)
  }else if(light){
   panel(clap,-.469,0,.127,.19,h,.016)
   panel(clap,.469,0,.127,.19,h,.016)
  }
 }
 function building(x,z,side,lane){
  const stories=1+(roll()<.813?1:0)+(lane>0&&roll()<.46?1:0)
  const w=range(7.1,9.356),d=range(9.261,12.352),h=3.39*stories
  const mat=one([moss,'brick','stucco','panels','plaster',clap])
  const i=-side
  wallAt(mat,x,h/2,z,w,h,d)
  slab('rough',x,.481,z,w+.14,.981,d+.14)
  for(let n of [-1,1]){
   slab('cement',x+w*.5*i,.09,z,1.266,.185,d+.83)
   slab('cement',x+n*w*.5,h-.16,z,.467,.25,d+.336)
   pipe('rail',x+i*(w*.5+.192),h*.5,z+n*(d*.5-.25),.123,h,.137)
  }
  for(let f=0;f<stories;f++){
   const y=f*3.39+1.939
   for(let m=-1;m<2;m++){
    if(f||m)pane(x+i*w*.5,y,z+m*d*.322,i,false,roll()<.342,roll()<.141)
    for(let n of [-1,1])pane(x+m*w*.322,y,z+d*.5*n,n,true,roll()<.21,roll()<.125)
   }
   if(f)slab('cement',x,y-1.82,z,w+.215,.166,d+.216)
  }
  const f=x+i*w*.5
  slab('rail',f,1.414,z,.246,2.841,1.85)
  slab('wood',f+i*.134,1.301,z,.117,2.617,1.505)
  for(let j of [-1,1])slab('empty',f+i*.214,1.94,z+j*.329,.053,1.037,.52)
  for(let j=0;j<3;j++)slab('cement',f+i*.219*j,.069+(2-j)*.101,z,.93,.153,2.07)
  if(lane>1&&roll()<.71){
   const name=one(['HAVEN|POST','ATLAS|TAILOR','COFFEE|دار البن','PHARMACY','BAKERY','KLEIN|& SONS','LODGING'])
   plate(f+i*.211,2.947,z,name,3.656,.666,i*Q,'#432f25')
   slab('fabric',f+i*.81,2.537,z,1.711,.096,4.29,0,0,-.17*i)
   for(let j=0;j<11;j++)slab(j%2?'paint':'fabric',f+i*1.678,2.267,z+1.94-j*.388,.061,.277,.379)
  }
  roof(x,h,z,w,d,roll()<.45?slate:corrugated,range(.347,.576))
  shadow(x,z,w*1.42,d*1.39)
 }
 function anchor(x,y,z,s){
  for(let r of [-1,1])brace('rail',x,y-.31*s,z+.21*r*s,x,y-.48*s,z,.114*s)
  pipe('rail',x,y,z,.147*s,1.09*s,.147*s)
  slab('rail',x,y+.225*s,z,.161*s,.084*s,.689*s)
  add(porthole,'bronze',x,y+.644*s,z,.31*s,.31*s,.31*s,0,Q)
 }
 function crane(x,z,sign=1){
  for(let i of [-1,1])for(let j of [-1,1]){
   const a=x+i*2.37,b=z+j*2.812
   slab('cement',a,.343,b,.929,.689,1.21)
   steelLine(a,.52,b,x+i*1.27,6.827,z+j*1.545,.372,'oxide')
   steelLine(a,1,b,x-i*1.39,6.591,z+j*1.472,.157,'oxide')
   steelLine(a,1,b,x+i*1.31,6.43,z-j*1.533,.152,'oxide')
   solidAt(a,2.682,b,.68,5.39,.682,'steel','rail')
  }
  slab('oxide',x,6.863,z,4.69,.51,5.363)
  pipe('rail',x,7.366,z,3.237,.644,3.245)
  slab('olive',x,8.492,z,2.71,1.979,3.12)
  slab('empty',x,8.823,z,2.781,.843,3.18)
  for(let i of [-1,1])for(let j of [-1,1])slab('steel',x+1.35*i,8.866,z+1.51*j,.149,1.056,.142)
  slab('rail',x,9.523,z,3.09,.175,3.54)
  const dx=sign*14.436
  for(let j of [-1,1]){
   let v=z+j*.719
   for(let i of [-1,1])steelLine(x,8.68+i*.722,v,x+dx,16.712+i*.37,v,.211,'oxide')
   for(let n=0;n<14;n++){
    let y=8.68+8.032*n/14,xx=x+dx*n/14
    steelLine(xx,y+(n%2?.584:-.584),v,xx+dx/14,y+(n%2?.086:1.08),v,.116,'oxide')
   }
   steelLine(x,9,v,x-2.112*sign,14.8,v,.227)
   brace('rail',x-2.112*sign,14.8,v,x+dx,16.89,v,.091)
   brace('rail',x-2.112*sign,14.8,v,x-3.25*sign,7.98,v,.099)
   brace('rail',x+dx,16.89,z+j*.343,x+dx,5.311,z+j*.157,.062)
  }
  slab('rail',x-2.87*sign,8.168,z,2.989,1.318,2.667)
  slab('yellow',x+dx,5.066,z,.653,.701,.434)
  add(porthole,'rail',x+dx,4.487,z,.78,.78,.78)
  shadow(x,z,9.4,11.29)
 }


 // Round bilges, flared bow and a continuous sheer line. Three strips
 // share the hull's cross sections so the boot stripe meets the gunwales.
 function frameAt(t){
  const profile=[[-19.46,.01,1.1],[-18,.57,.95],[-15,.898,.66],[-10,.992,.28],[-2,1,.018],[6,1,.061],[10,.99,.099],[15,.892,.21],[18,.72,.47],[18.68,.68,.56]]
  const i=profile.findIndex(row=>row[0]>=t)
  if(i<=0)return i===0?profile[0]:profile.at(-1)
  const a=profile[i-1],b=profile[i]
  return b.map((q,j)=>a[j]+(q-a[j])*(t-a[0])/(b[0]-a[0]))
 }
 const hullPart=(a,b,taper0=1,taper1=1,cap=false)=>{
  const pos=[],uv=[],idx=[]
  for(let i=0;i<=44;i++){
   let [z,w,y]=frameAt(-19.46+38.14*(i/44))
   for(let h of [-1,1])for(let m of [0,1]){
    let side=h*4.57*w*(m?taper1:taper0)
    pos.push(side,(m?b:a)+y*Math.max(0,(m?b:a)/6.25),z)
    uv.push(z*.29,(m+.013*w)*1.41)
   }
   if(!i)continue
   const n=i*4
   idx.push(n-4,n,n+1,n+1,n-3,n-4,n-2,n-1,n+3,n+3,n+2,n-2)
   if(cap)idx.push(n-3,n+1,n+3,n+3,n-1,n-3)
  }
  for(let i of [0,176])idx.push(i,i+1,i+3,i+3,i+2,i)
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx);geo.computeVertexNormals();return geo
 }
 const hulls=[hullPart(-1.78,2.23,.73,.973),hullPart(2.23,5.81,.973,1),hullPart(5.81,6.24,1,1.006,true)]
 const sides=[0x853829,0x2f3a42,0x897768].map((color,i)=>new T.MeshPhongMaterial({color,map:i===2?wood.map:rust,specular:0x14181a,shininess:19,side:T.DoubleSide}))
 function trawler(x,z,small=false){
  const f=small?.433:1
  let base=small?-3.379:-3.86
  for(let j=0;j<3;j++)add(hulls[j],sides[j],x,base,z,f,f,f)
  for(let side of [-1,1]){
   let prev
   for(let i=-8;i<=9;i++){
    const [zz,w,h]=frameAt(i*1.98)
    const low=base+(6.16+h)*f,sx=x+side*(4.464*w-.06)*f,sz=z+zz*f
    if(i%2===0&&!small){
     pipe('empty',sx+.21*side,1.134+h,sz,.451,.109,.451,0,0,Q)
     add(porthole,'rim',sx+.247*side,1.134+h,sz,.448,.448,.448,0,side*Q)
    }
    pipe('rail',sx,low+.601*f,sz,.076*f,1.19*f,.076*f)
    if(prev)for(let dy of [.63,1.132])brace('rail',prev[0],prev[1]+dy*f,prev[2],sx,low+dy*f,sz,.071*f)
    prev=[sx,low,sz]
   }
  }
  if(!small){
   for(let dir of [-1,1]){
    const v=x+dir*3.4
    for(let k=0;k<7;k++)slab('rail',v,2.63+k*.314,z+6.29-k*.54,.879,.167,.639)
    for(let h of [-1,1])brace('steel',v+h*.456,3.3,z+6.29,v+h*.456,5.42,z+2.57,.082)
    slab('rail',x,2.16,z+13.69,5.77,.612,6)
    for(let j=0;j<3;j++)slab('wood',x+dir*1.38,3.217,z+12.1+j*1.91,2.621,1.485,1.758)
   }
   pipe('empty',x,12.54,z+3.531,2.689,.468,2.689,-.137)
   pipe('rail',x,3.48,z+4.62,3.012,2.28,3.012,-.137)
  }
  const y=base+6.226*f
  slab('wood',x,y,z-1.77*f,7.175*f,.28*f,22.514*f)
  for(let j=0;j<3;j++){
   let side=6.96-1.281*j
   slab('paint',x,y+(1+j*2)*f,z-2*f,side*f,2.01*f,side*1.41*f)
   slab('steel',x,y+(2+j*2)*f,z-2*f,(side+.41)*f,.091*f,(side*1.41+.428)*f)
   for(let h=-2;h<=2;h++){
    for(let j2 of [-1,1]){const a=x+j2*(side*.5+.058)*f
    slab(h%2?lampMat:glass,a,y+(1.226+j*2)*f,z-(2+h*1.083)*f,.084*f,f*.711,f*.69)}
   }
  }
  for(let side of [-1,1]){
   let t=z+12.231*side*f
   pipe('rail',x,y+6.651*f,t,.244*f,14.963*f,.244*f)
   slab('rail',x,y+11.239*f,t,6.72*f,.186*f,.191*f)
   for(let m of [-1,1])brace('steel',x,y+13.922*f,t,x+m*2.7*f,y+.761*f,z+(side*5-1)*f,.066*f)
   for(let k=1;k<=3;k++)brace('rail',x+k*.12*f,y+12.2*f,t,x-k*.12*f,y+12.27*f,z+side*f*-12.23,.052*f)
  }
  pipe('rail',x,y+5.38*f,z+4.27*f,2.53*f,9.89*f,2.53*f,-.137)
  pipe('oxide',x,y+8.341*f,z+3.85*f,2.562*f,1.463*f,2.557*f,-.137)
  slab('lamp',x-1*f,y+10.262*f,z+3.56*f,.232*f,.211*f,.232*f)
  if(!small){
   plate(x,-.2,z+18.762,'A L D O R A',4.34,.902,0,'#202933')
   plate(x+4.618,1.068,z-6.58,'A L D O R A',4.52,.936,Q,'#202933')
   plate(x-4.639,1.373,z-4.8,'A L D O R A',4.49,1.165,-Q,'#302f2b')
   anchor(x-3.72,.68,z+12.118,1.75)
  }
 }
 function cup(x,y,z){
  pipe('white',x,y+.046,z,.086,.102,.089)
  pipe('clad',x,y+.096,z,.091,.008,.093)
  pipe('empty',x,y+.1,z,.073,.006,.074)
  add(porthole,'paint',x+.051,y+.057,z,.057,.063,.054)
 }
 function barracks(){
  // The mess and the courtyard used by the opening tracking shot.
  wallAt('brick',0,1.93,8.93,16.8,4.12,.42)
  for(let i of [-1,1]){
   const x=i*8.184
   wallAt('plank',x,1.984,1.563,.386,4.236,14.94,'wood')
   for(let j=0;j<6;j++){
    const b=7.47-j*2.433
    pipe('log',x-i*.203,2.01,b,.225,4.054,.222)
    slab('wood',0,3.863,b,16.578,.216,.217)
    for(let n of [-1,1])steelLine(x-i*.277,2.822,b,x-i*1.705,3.843,b,.183,'wood')
   }
   wallAt('plank',i*5.146,.706,-5.867,6.428,1.421,.36,'wood')
   wallAt('plank',i*5.146,3.435,-5.867,6.428,1.113,.36,'wood',true)
   for(let j=0;j<3;j++){
    const xx=i*(2.976+2.044*j)
    loose('glass',xx,2.12,-5.867,1.974,1.444,.078,'glass',1)
    for(let a of [-1,1])slab('log',xx+a*1.022,2.121,-5.861,.113,1.52,.167)
    slab('wood',xx,2.181,-5.861,2.022,.052,.14)
   }
   for(let j=0;j<4;j++){
    const a=i*6.563,b=6.46-2.72*j
    wallAt('clad',a,.316,b,2.32,.411,1.295,'steel')
    for(let tier of [0,1.39]){
     add(softPanel,'fabric',a,.585+tier,b,2.294,.224,1.28)
     add(softPanel,'paper',a+i*.786,.754+tier,b,.483,.167,.996,.001,.02)
     add(softPanel,'soft',a-i*.408,.712+tier,b,1.415,.154,1.281)
    }
    for(let s of [-1,1])for(let t of [-1,1])pipe('rail',a+s*1.141,1.213,b+t*.662,.057,2.43,.057)
    for(let n=0;n<4;n++)slab('rail',a-i*1.16,n*.428+.321,b-.383,.074,.043,.593)
    shadow(a,b,3.611,2.25)
   }
  }
  wallAt('wood',0,3.646,-5.824,4.113,.854,.451,'wood',true)
  slab('wood',0,.012,1.447,16.42,.083,14.817)
  for(let j=-20;j<=20;j++)slab(clap,0,.056,1.455+j*.351,16.41,.012,.34)
  solidAt(0,4.14,1.45,16.51,.16,14.91,'wood','wood',true)
  shadeBox(0,1.45,16.781,15.413,4.045,true)
  roof(0,4.069,1.438,16.89,15.012,slate,.317,.466)
  for(let j of [-2,2,6]){
   pipe('rail',0,4.491,j,.033,2.72,.042)
   add(cone,'olive',0,3.081,j,.593,.157,.583)
   pipe('lamp',0,2.958,j,.192,.169,.197)
   lamp(0,2.829,j,0xffbc61,7.621,8.613)
  }
  wallAt('plank',1.908,.817,-1.231,2.502,.117,1.24,'wood')
  shadow(1.908,-1.231,3.69,2.341)
  for(let i of [-1,1])for(let j of [-1,1])slab('wood',1.908+1.096*i,.413,-1.231+.464*j,.103,.812,.103)
  slab('paper',1.908,.886,-1.231,1.191,.013,.831,0,-.014)
  for(let j=-2;j<=2;j++){
   slab('olive',1.908+.158*j,.897,-1.231,.008,.004,.68,0,-.054*j)
   slab('olive',1.908,.898,-1.231+j*.127,.969,.005,.009,0,.087)
  }
  slab('blue',1.908,.899,-1.231,.021,.004,.734,0,.97)
  lamp(2.482,1.26,-1.634,0xffca86,4.31,4.46)
  pipe('lamp',2.479,1.076,-1.613,.133,.267,.133)
  for(let t of [.931,1.234])pipe('rail',2.479,t,-1.613,.175,.079,.175)
  slab('olive',2.464,1.043,-.956,.475,.353,.333)
  for(let u=0;u<6;u++)slab('empty',2.401,1.126-u*.031,-.776,.199,.013,.022)
  for(let j of [2.58,2.682])pipe('bronze',j,1.089,-.776,.065,.041,.067,Q)
  brace('steel',2.56,1.173,-.953,2.673,2.15,-.967,.017)
  cup(.599,.881,-1.192);cup(1.871,.889,-1.732)
  slab('yellow',1.394,.905,-1.042,.011,.011,.193,0,.602)
  slab('paper',.87,.893,-1.49,.169,.011,.238,0,-.33)
  for(let j=0;j<9;j++)pipe('bronze',2.241+.051*(j%3),.917,-1.322-j*.021,.016,.067,.018,Q,roll()*.57)
  for(let j=0;j<3;j++){
   let x=-2.802,z=1.374-j*1.031
   wallAt('plank',x,.693,z,2.352,.092,.952,'wood')
   for(let h of [-1,1])slab('log',x+h,.362,z,.096,.627,.862)
   slab('paper',x,.752,z,.256,.012,.341,0,range(-.145,.168))
   for(let n=0;n<5;n++)slab('clad',x,.762,z-.078+n*.022,.164,.004,.003)
   cup(x-.531,.746,z)
   pipe('white',x+.773,.756,z,.342,.035,.331)
   add(softPanel,'burlap',x+.772,.779,z,.26,.089,.198)
  }
  plate(0,2.35,8.692,'R A V E N|A L D O R A',3.881,1.84,pi,'#233b38')
  plate(0,3.521,-5.577,'بورت هافن   •   PORT HAVEN',3.641,.53)
  for(let i of [-1,1]){
   slab('rail',i*2.811,.103,-6.216,3.153,.246,.533)
   bags(i*5.286,-8.37,3)
   pole(i*8.2,-14.49,6.565,true,-i)
   if(i===1)vehicle(6.774,-19.477,'truck')
   else tentage(-8.499,-19.823)
  }
  wires(-8.2,-14.49,8.2,-14.49,5.443,2,.375)
  pathSign(-2.504,-11.671,'الثكنات|BARRACKS',1)
 }
 function tentage(x,z){
  for(let n of [-1,1]){
   slab('fabric',x+.984*n,1.176,z,3.135,.087,5.851,0,0,-.786*n)
   solidAt(x+1.299*n,.62,z,1.19,1.32,5.81,'cloth','fabric')
  }
  shadeBox(x,z,4.01,5.821,2.25)
  emergency(x,z+1.716)
 }


 function interior(o,u,v){
  let side=o.side
  let x=u+side*3.12
  // Fire buckets, a ration calendar and a pinned print in every room.
  pipe('oxide',x,.308,v+2.231,.461,.442,.465)
  pipe('steel',x,.546,v+2.231,.51,.051,.509)
  plate(x+.423*side,1.673,v+2.957,'19   42|H A V E N',.67,1.16,-side*Q,'#c1b197','#36291e')
  if(o.kind==='house'||o.kind==='station'){
   slab('wood',u-side*.032,1.156,v-4.812,4.86,2.161,.467)
   for(let j=0;j<4;j++){
    for(let i=0;i<9;i++)slab(one(['blue','red','olive','paint','burlap']),u-2.068+i*.498,.418+j*.535,v-4.49,.475,range(.272,.438),.28,0,0,range(-.076,.096))
    slab('plank',u,.192+j*.533,v-4.578,4.8,.084,.512)
   }
   solidAt(u,1.137,v-4.747,4.93,2.232,.63,'wood','wood')
  }
  if(o.id==='mess'||o.id==='bakery'){
   for(let i of [-1,1]){
    let a=u+side*i*2.496,b=v+2.714
    wallAt('plank',a,.839,b,1.877,.133,.793,'wood')
    for(let n of [-1,1]){
     let xx=a+n*.653
     pipe('clad',xx,.443,b,.131,.767,.138)
     cup(xx,.918,b)
     pipe('paint',a+.357*n,.921,b+.084,.273,.046,.271)
     add(softPanel,'bronze',a+.357*n,.964,b+.083,.177,.084,.174)
    }
   }
  }
  if(o.id==='ward'||o.id==='dispensary'||o.id==='sailor'){
   let a=u+1.931*side
   for(let j of [-1,1]){
    wallAt('wood',a,.489,v+j*2.357,1.906,.531,.821,'wood')
    add(softPanel,'paper',a,.859,v+j*2.357,1.943,.177,.78)
    add(softPanel,'paint',a-.739*side,1.031,v+j*2.357,.372,.196,.78)
    pipe('rail',a-side,1.172,v+j*2.711,.043,2.149,.042)
    pipe('glass',a-side*.864,1.814,v+j*2.711,.123,.271,.135)
   }
  }
  if(o.id==='radio'||o.id==='exchange'||o.id==='switch'){
   for(let j=0;j<3;j++){
    let zz=v+1.84+j*.813
    wallAt('olive',x,1.156,zz,.558,2.186,.764,'steel')
    for(let m=0;m<5;m++){
     slab('clad',x-side*.297,.46+.35*m,zz,.072,.319,.69)
     for(let n of [-1,1])pipe(m===3?'lamp':'rail',x-side*.354,.479+.35*m,zz+n*.159,.112,.082,.112,0,0,Q)
    }
   }
  }
 }
 function platform(x,z,side){
  const xx=22.17
  for(let j of [-1,1]){
   const a=xx-6.438
   slab('rail',a,4.851,z+j*7.422,11.938,.14,14.857,0,0,.123)
   slab('paint',a,4.911,z+j*7.422,12.009,.029,14.857,0,0,.123)
   for(let u of [1.622,7.071,13.637]){
    let zz=z+j*u
    for(let i of [-1,1]){
     let h=4.793+.47*i
     pipe('rail',a+4.183*i,h*.5,zz,.258,h,.258)
     solidAt(a+4.183*i,h*.5,zz,.31,h,.31,'steel','rail')
     steelLine(a+4.183*i,h-1.578,zz,a+1.44*i,h-.464,zz,.149,'rail')
    }
    slab('lamp',a,4.372,zz,1.103,.112,.36)
    lamp(a,3.925,zz,0xffca7a,5.72,9)
   }
   wallAt('clad',a,.421,z+j*5,1.69,.858,.591,'steel')
  }
  plate(xx-5.9,2.918,z+1.7,'P O R T    H A V E N|02   •   03',4.1,1.473)
  shadeBox(xx-6.4,z,11.92,29.54,4.4)
 }
 function track(x,z,alt=0,span=12.01){
  slab('ash',x,alt-.073,z,3.724,.202,span)
  for(let i=-7;i<=7;i++)slab('wood',x,alt+.057,z+i*.804,2.712,.106,.297)
  for(let j of [-1,1]){
   let a=x+j*.847
   slab('steel',a,alt+.173,z,.132,.192,span)
   slab('rim',a,alt+.271,z,.168,.054,span)
  }
 }
 function viaduct(z){
  slab('rail',10.262,-.316,z,4.238,.544,12.01)
  for(let j of [-1,1]){
   const x=10.345+1.846*j
   slab('rail',x,-1.115,z,.161,2.152,12.054)
   steelLine(x,-2.225,z-6,x,-.34,z+6,.113,'oxide')
  }
  track(10.227,z)
  if((z+6)%36===0)pipe('rough',10.263,-3.622,z+6,1.234,7.012,1.234)
  if(Math.abs(z+2961)<18||Math.abs(z+3081)<14){
   slab('plank',7.855,.063,z,2.457,.184,10.464)
   slab('yellow',7.438,.181,z,.111,.027,10.458)
  }
 }
 function station(o){
  const {id,x,z,lane,side:i}=o
  const W=G.state
  if(o.kind!=='deck'){
   if(lane===0){
    if(id==='mess'){tentage(7,z-5);vehicle(9.214,z+6,'truck')}
    if(id==='yard'){tentage(x-i*8,z+2);tentage(x-i*8,z-5)}
    if(id==='radio')building(x-16,z-8,-1,lane)
    if(id==='ward'||id==='west')tentage(x-i*8.75,z-5)
   }
   if(o.room&&lane>1&&lane<6&&o.kind!=='clinic')roof(o.focus.x,3.736,o.focus.z,8,10.832,slate,.415,.28)
   if(['toll','power','square','gate'].includes(o.kind)&&lane>0) {
    let a=x+14*o.side,b=z-12
    if(!wharf(a,b)&&!rail(a,b)&&A.nearest(a,b).d>=10.134)building(a,b,o.side,lane)
   }
   if(['pier','garage'].includes(o.kind)&&o.lane!==7){
    for(let j of [-1,1]){
     boards(x+4.8,z+j*4.611,2.155,1.151,1.62)
     for(let h=0;h<3;h++)drumAt(x+6.749,z+j*(2.414+h*.794),false,h===1?'red':'oxide',.91)
    }
   }
   if(['exit','platform','centre','line','port','watch','iron','old','east','gate'].includes(id)){
    let a=x-5.772,b=z-5.813
    bags(a,b,4)
    if(['line','iron','centre','exit'].includes(id))drumAt(a,b-2.429,true)
   }
   if(['ward','sailor','bakery','tickets','hall','flats'].includes(id)){
    let xx=x-8.821*o.side
    vehicle(xx,z+2.257,'truck',id==='hall')
    if(id==='ward'||id==='sailor'){
     for(let j of [-1,1]){
      let tx=xx+1.17*j
      slab('white',tx,1.99,z+1.5,.113,.896,.891)
      slab('red',tx+j*.059,1.99,z+1.5,.062,.192,.646)
      slab('red',tx+j*.059,1.99,z+1.5,.062,.631,.221)
     }
    }
   }
   if(['tickets','clock','hall','switch','centre','line'].includes(id)){
    let tx=x+12.419*i,tz=z-6
    if(id==='clock')tx=x-7*i
    pipe('rail',tx,2.618,tz,.286,5.22,.281)
    pipe('paint',tx,4.739,tz,1.542,.296,1.548,Q)
    add(porthole,'bronze',tx,4.742,tz+.139,1.431,1.438,1)
    for(let n=0;n<12;n++)slab('empty',tx+Math.cos(n*pi/6)*.581,4.742+Math.sin(n*pi/6)*.581,tz+.179,.036,.151,.057,0,0,n*pi/6-Q)
    brace('empty',tx,4.74,tz+.212,tx-.091,5.234,tz+.212,.051)
    brace('empty',tx,4.74,tz+.213,tx+.32,4.58,tz+.213,.062)
   }
   if(id==='last')vehicle(x+5.62,z-6.561,'bus')
   if(id==='train'||id==='platform')lamp(9.2,4,z,0xffc477,6.27,9)
   if(id==='beacon'){
    let a=x+14.143
    add(taper,'cement',a,6.383,z,5.513,13.319,5.513)
    pipe('red',a,12.638,z,4.8,.423,4.836)
    pipe('lamp',a,13.784,z,2.558,1.861,2.552)
    for(let j=0;j<8;j++)pipe('rail',a+1.323*Math.cos(j*pi/4),13.875,z+1.323*Math.sin(j*pi/4),.117,1.925,.121)
    add(cone,'oxide',a,15.27,z,4.213,1.046,4.245)
    solidAt(a,6.312,z,5.22,13.11,5.22,'stone','cement')
   }
  }
 }
 function tile(i,j,size){
  let z=j*size,x=i*size
  if(i===1&&wharf(40,z)){
   // Quay edge, tram crane, bollards and a working slip.
   add(L.spotPlane,river,93,-2.757,z,116,1,36.16)
   wallAt('rough',37.612,-1.925,z,3.121,3.914,36.1)
   slab('wood',35.812,.157,z,.18,.347,36.081)
   for(let n=-2;n<=2;n++){
    let zz=z+n*7.2
    pipe('rail',35.674,.398,zz,.463,.711,.441)
    pipe('rail',35.674,.768,zz,.667,.128,.672)
    for(let n of [.407,.788])brace('steel',35.74,n,zz-3.6,35.74,n,zz+3.6,.046)
    pipe('rail',35.737,.414,zz-3.59,.067,.845,.061)
   }
   if(j%3===0)crane(31.5,z+5.372,1)
   else if(j%4===0)trawler(51.6,z)
   else if(j%3===-2)trawler(50,z-4.147,true)
   for(let m of [27,33.3])slab('oxide',m,.04,z,.146,.12,36)
  }
  if(i===1&&rail(22,z))for(let u of [-1,0,1])for(let t of [23.194,28.315])track(t,z+12*u)
  if(z< -2805&&z> -3316)return
  // Keep the approaches open. Perimeter buildings are generated by lot
  // and never appear on top of an accessible room or a street crossing.
  for(let s of [-1,1])for(let d of [-1,1]){
   let a=x+s*9.1,b=z+d*8.96
   let p=A.nearest(a,b)
   if(!p.e||p.d<22||p.rad<25||p.reach>32||wharf(a,b)||rail(a,b))continue
   if(roll()<.74){
    let h=range(5.45,14.1)
    slab(one(['cement','brick',moss,clap]),a,h/2-1,b,12.7,h+2,13.6)
    if(Math.abs(b)>365)roof(a,h,b,12.758,13.612,slate,.325)
    else slab(clap,a,h+.067,b,13.457,.266,14.025)
    for(let axis of [-1,1]){
     for(let yy=2;yy<h;yy+=3.1){
      slab('rail',a+axis*6.39,yy,b,.158,1.439,10.958)
      slab(glass,a,yy,b+6.84*axis,10.233,1.529,.161)
     }
    }
   }
  }
 }
 return {barracks,interior,crane,anchor,building,station,wharf,rail,tile,viaduct,platform}
}


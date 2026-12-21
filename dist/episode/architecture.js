// Port Haven. Prop kits use world units, individually breakable windows,
// physical cover and legible landmarks on both sides of each trail.
function valleyArchitect(L,game){
 const {roll,one,range,add,slab,pipe,brace,shadow,solidAt,wallAt,loose,shadeBox,lamp,fire,rock,M}=L
 const A=ColdAtlas,pi=Math.PI,Q=pi/2
 const toNorth=(n)=>-n
 const edge=new T.BoxGeometry(1,1,1,2,2,2)
 const tire=new T.TorusGeometry(.386,.126,6,18)
 const signCache=new Map(),clothPanels=new Map(),badges=new Map()
 const part=()=>L.unit
 const roundSign=new T.CircleGeometry(.5,16)
 const coldSteel=surfaceMap
 const plane=new T.PlaneGeometry(1,1)
 function satin(label,tint='#efdeaa',back='#223538',border=true){
  let key=label+tint+back+border
  if(signCache.has(key))return signCache.get(key)
  const sheet=tex((q,n)=>{
   q.fillStyle=back;q.fillRect(0,0,n,n)
   if(border){
    q.fillStyle=tint;q.fillRect(4,4,n-8,4);q.fillRect(4,n-8,n-8,4);q.fillRect(4,4,2,n-8);q.fillRect(n-6,4,2,n-8)
   }
   for(let i=0;i<310;i++){q.fillStyle=i%3?'#00000015':'#fbf6bc13';q.fillRect((i*59.21)%n,(i*44.721)%n,(i%4)+.5,1+i%27)}
   const lines=String(label).split('|')
   q.fillStyle=tint;q.font='bold '+(lines.length>1?76:106)+'px Arial'
   q.textAlign='center';q.textBaseline='middle'
   lines.forEach((s,i)=>q.fillText(s,n/2,n*(i+.5)/lines.length,n-28))
  },256)
  sheet.anisotropy=3
  let m=new T.MeshLambertMaterial({map:sheet,transparent:back==='transparent',alphaTest:back==='transparent'?.4:0})
  signCache.set(key,m);return m
 }
 function plate(x,y,z,label,w=1.72,h=.58,rot=0,bg='#1f383b',tint='#f6df9b'){
  const m=satin(label,tint,bg)
  slab('steel',x,y,z,w+.085,h+.086,.061,0,rot)
  add(plane,m,x+.037*Math.sin(rot),y,z+.037*Math.cos(rot),w,h,1,0,rot)
 }
 function pathSign(x,z,label,id=0,rot=0){
  const clr=['#273e44','#594023','#1d4542','#1d354e'][id]||'#453832'
  pipe('branch',x,1.19,z,.098,2.5,.099)
  plate(x,1.93,z,label,1.94,.68,rot,clr)
  for(let j of [0,1])pipe(id===3?'blue':id===2?'green':'yellow',x,.88+j*.145,z,.108,.065,.108)
  shadow(x,z,1.2,.8)
 }
 function boards(x,z,w,h,d,base=0){
  wallAt('wood',x,h*.5+base,z,w,h,d,'wood')
  for(let i of [-1,1]){
   slab('plank',x,base+h/2,z+i*(d/2+.027),w*.111,h*1.21,.049,0,0,.79)
   for(let j of [-1,1])slab('plank',x+j*(w*.43),base+h*.5,z+i*(d/2+.012),.073,h,.051)
   slab('steel',x+i*w*.42,base+h+.009,z,.027,.022,d)
   slab('steel',x,base+h*.5,z+i*d*.505,.212,.116,.018)
  }
  if(base<.1)shadow(x,z,w*1.81,d*2.2)
 }
 function drumAt(x,z,hot=false,paint='oxide',scale=1,base=0){
  let w=.774*scale,h=1.016*scale
  pipe(paint,x,base+h*.5,z,w,h,w)
  pipe(hot?'empty':'steel',x,base+h+.009,z,w*.95,.015,w*.95)
  for(let j of [.02,.29,.63,.94,.998])pipe('clad',x,base+j*h,z,w+.034,.025,w+.034)
  if(hot){
   for(let j=0;j<9;j++)slab('branch',x+Math.sin(j*2.5)*.145,base+h+.04+roll()*.091,z+Math.cos(j*2.5)*.13,.085,.089,.43,roll()*.18,j*.941)
   for(let j=0;j<12;j++)pipe('lamp',x+Math.sin(j*pi/6)*w*.503,base+h*.84,z+Math.cos(j*pi/6)*w*.503,.028,.041,.028)
   fire(x,base+h+.048,z,.574*scale)
   lamp(x,base+h+.4,z,0xff8940,3.4,8,'heat')
  }else{
   pipe('rail',x+w*.31,base+h+.017,z,.082,.02,.082)
   if(roll()<.62)pipe('paint',x,base+h*.52,z,w+.011,.11,w+.011)
  }
  shadow(x,z,w*2.18,w*1.96,base+.019)
  return solidAt(x,base+h*.5,z,w,h,w,'steel',paint,false,round)
 }
 function bags(x,z,n=4,turn=false,high=4,base=0){
  let w=n*.68
  for(let j=0;j<high;j++)for(let i=0;i<n;i++){
   let u=.678*(i-(n-1)*.5)+.095*(j%2?1:-1)
   add(softPanel,'burlap',x+(turn?0:u),base+.13+j*.243,z+(turn?u:0),range(.724,.786),.297,.49,range(-.1,.1),range(-.11,.11)+(turn?Q:0),range(-.044,.044),range(.71,1.06))
  }
  shadow(x,z,turn?1.7:w*1.53,turn?w*1.53:1.75,base+.018)
  const o=solidAt(x,base+.124*high,z,turn?.556:w,.248*high,turn?w:.556,'cloth','burlap')
  o.takeCover=true
  return o
 }
 function bollard(x,z,alt=0,len=3,rot=0,light=false){
  const w=Math.abs(Math.sin(rot))>.7?.61:len,d=w===len?.61:len
  slab('cement',x,.226+alt,z,len,.446,.641,0,rot)
  slab('cement',x,.73+alt,z,len,.658,.393,0,rot)
  solidAt(x,.522+alt,z,w,1.04,d,'stone')
  for(let j=-Math.floor(len/1.3);j<=Math.floor(len/1.3);j++){
   slab('yellow',x+Math.cos(rot)*j*.548,.74+alt,z-Math.sin(rot)*j*.548,.28,.56,.399,0,rot,.33)
  }
  if(light){
   pipe('rail',x,1.249+alt,z,.14,.36,.14)
   pipe('warning',x,1.46+alt,z,.122,.136,.122)
   lamp(x,1.5+alt,z,0xff3921,2.6,4,'flash')
  }
  shadow(x,z,w*1.51,d*1.44,alt+.021)
 }
 function wires(x1,z1,x2,z2,h,n=2,droop=1.26){
  for(let k=0;k<n;k++){
   let from=[x1,h+k*.208,z1]
   for(let i=1;i<=7;i++){
    let t=i/7,to=[x1+(x2-x1)*t,h+k*.208-Math.sin(pi*t)*droop*(1+k*.126),z1+(z2-z1)*t]
    brace('rubber',...from,...to,.022);from=to
   }
  }
 }
 function pole(x,z,height=5.4,tall=false,side=1){
  pipe('branch',x,height/2,z,.204,height,.204)
  for(let y of [height-.81,height-.23]){
   slab('steel',x,y,z,1.032,.077,.103)
   for(let k of [-1,1])pipe('white',x+k*.39,y+.093,z,.087,.16,.087)
  }
  solidAt(x,1.86,z,.23,3.72,.23,'wood','branch')
  if(tall){
   brace('steel',x,height-.68,z,x-side*1.74,height-.25,z,.093)
   slab('steel',x-side*1.73,height-.26,z,.63,.14,.24)
   slab('lamp',x-side*1.73,height-.35,z,.58,.06,.228)
   lamp(x-side*1.75,height-.43,z,0xffc478,11,11,'street')
  }
 }
 function fence(x,z,width=6,axis=false,half=false){
  const sign=i=>axis?[x,z+i]:[x+i,z]
  for(let j=-width*.5;j<=width*.5+.01;j+=2){
   const [a,b]=sign(j)
   pipe('branch',a,.71,b,.15,1.47,.15)
  }
  for(let y of [.41,1.13])slab('log',x,y,z,width,.118,.087,.008,axis?Q:0,.017)
  for(let i=0;i<width*2;i++){
   let [a,b]=sign(i*.5-width*.5+.25)
   if(i%4!==2&&!half)slab('wood',a,.65,b,.371,range(1.21,1.54),.084,0,axis?Q:0,range(-.061,.137))
  }
  solidAt(x,.62,z,axis?.19:width,1.26,axis?width:.19,'wood','plank')
 }
 function rubble(x,z,w,d,k=22,asphalt=false){
  for(let i=0;i<k;i++){
   let a=x+range(-.5,.5)*w,b=z+range(-.5,.5)*d,v=.072+.25*roll()**2
   if(i%9===2)slab('paper',a,.019,b,.147,.011,.24,.013,roll()*3.14)
   else if(i%8===0)slab('plank',a,.049,b,.095,.055,.33+roll()*.51,0,roll()*3.14,.069)
   else add(i%3?L.rockGeo:cube,asphalt?'ash':one(['ash','brick','cement','rough']),a,.041,b,.66*v,.676*v,v,roll()*.4,roll()*3.14,.131)
  }
 }
 function tent(x,z,side=1){
  for(let h of [-2.17,2.17]){
   brace('branch',x,0,z+h,x,2.537,z+h,.12)
   for(let k of [-1,1])brace('steel',x,2.22,z+h,x+k*2.96,.014,z+h*1.23,.017)
  }
  for(let sign of [-1,1]){
   slab('fabric',x+sign*.996,1.376,z,2.84,.043,4.79,0,0,-sign*.77)
   slab('skin',x+sign*1.98,.22,z,.049,.46,4.78)
   solidAt(x+sign*1.575,.66,z,.819,1.34,4.62,'cloth','fabric')
   slab('soft',x+sign*.79,.68,z-2.21,1.47,1.263,.059,0,0,.199*sign)
  }
  shadeBox(x,z,3.42,4.59,2.34)
  shadow(x,z,5.7,7)
  slab('soft',x,.076,z,2.9,.113,4.35)
  for(let i of [-1,1])add(softPanel,'fabric',x+.68*i,.217,z,.73,.173,1.89,.038,-.061)
  pipe('lamp',x,1.656,z+1.86,.1,.192,.1)
  lamp(x,1.517,z+1.73,0xffa63a,1.44,4)
 }
 function camp(x,z,side=1,trail=false){
  const hx=x+side*2.36,hz=z-1.97
  drumAt(hx,hz,true)
  for(let k=0;k<13;k++){
   const ang=2.399*k
   rock(hx+Math.cos(ang)*.55,.042,hz+Math.sin(ang)*.55,.16,.128,.18)
  }
  boards(x-side*3.78,z+3.91,1.31,.939,.89)
  boards(x-side*4.16,z+4.03,.571,.459,.643,.958)
  bags(x+side*2.08,z+6.78,4)
  if(!trail){
   tent(x+side*7,z-5.96)
   pole(x-side*5,z-5,4.34)
   pole(x+side*5,z+8,4.35)
   wires(x-side*5,z-5,x+side*5,z+8,3.97,1,.58)
   for(let j=0;j<6;j++){
    let t=(j+.5)/6
    pipe('lamp',x+side*10*(t-.5),3.87-.58*Math.sin(pi*t),z-5+t*13,.084,.166,.085)
   }
   for(let j=-1;j<=1;j++)add(L.deadGeo,'log',x-side*7.1,.241+.27*j*j,z+.21*j,.446,2.415,.449,Q,.046)
   solidAt(x-side*7.1,.391,z,.941,.782,2.42,'wood','log')
   drumAt(x+side*6.517,z+3.28,false,'olive')
   shadow(x+side*6,z+3,2,4)
  }
 }
 function tower(x,z,high=4.82,remote=true){
  for(let j of [-1,1])for(let k of [-1,1]){
   let tx=x+1.52*j,tz=z+1.52*k
   pipe('rail',tx,high*.5+.78,tz,.149,high+1.51,.149)
   brace('steel',tx,.34,tz,x+1.52*j,high-.23,z-1.52*k,.062)
   solidAt(tx,high*.5,tz,.163,high,.163,'steel','rail')
   for(let y of [high+.46,high+.94]){
    slab('rail',x,y,tz,3.18,.049,.052)
    slab('rail',tx,y,z,.052,.049,3.21)
   }
  }
  for(let i=0;i<14;i++)slab('steel',x-1.54,.323*i+.239,z,.061,.058,.636)
  for(let k of [-.328,.328])pipe('rail',x-1.54,high/2,z+k,.07,high,.07)
  wallAt('plank',x,high-.129,z,3.53,.263,3.53,'wood',true)
  shadeBox(x,z,3.53,3.53,high-.12)
  slab('clad',x,high+2.36,z,3.95,.127,3.92,-.04)
  pipe('steel',x+1.18,high+2.5,z,.078,3.5,.078)
  pipe('warning',x+1.18,high+4.23,z,.094,.179,.098)
  for(let j of [-1,1])slab('wood',x+j*1.54,high+.345,z,.08,.585,3.21)
  slab('lamp',x,high+1.96,z+1.59,.421,.208,.051,.179)
  lamp(x,high+1.87,z+1.6,0xffdfae,11,13,remote?'beam':'street')
  shadow(x,z,6.7,5.2)
 }
 function ruin(x,z,side=1,h=6.9,w=8,d=11){
  const tone=one(['rough','plaster','stucco','brick','cement'])
  const nr=Math.ceil(h/3),end=x-side*w*.48
  wallAt('brick',x,h*.349,z,w*.86,h*.698,d*.91)
  for(let i=0;i<nr;i++){
   let cut=i*2.96
   const color=one([tone,tone,'rough'])
   for(let n=-1;n<=1;n+=2){
    const cx=x+n*w*.477,cz=z+n*d*.472
    slab(color,cx,.572+cut,z,.388,1.186,d)
    slab(color,x,.58+cut,cz,w,1.176,.425)
    slab('cement',x,cut+.051,z,w+.23,.148,d+.23)
    for(let j=-1;j<=1;j++){
     const height=range(.65,1.21)
     for(let k=0;k<2;k++){
      let sx=k?x+j*w*.311:cx,sz=k?cz:z+j*d*.311
      let rot=k?0:Q
      slab(roll()<.72?'empty':'panes',sx,cut+1.796,sz,1.587,1.38,.404,0,rot)
      slab('rail',sx,cut+1.79,sz,.069,1.41,.422,0,rot)
      slab('plank',sx,cut+1.84,sz,1.42,.093,.431,0,rot,range(-.39,.53))
      slab('cement',sx,cut+1.169,sz,1.773,.087,.648,0,rot)
      if(i!==nr-1||roll()<.547)slab(color,sx,cut+2.711,sz,w*.38,.491,.462,0,rot)
     }
    }
    for(let j=-1.5;j<2;j+=1){
     slab('brick',cx,cut+1.89,z+j*d*.304,.411,1.67,.882)
     slab(tone,x+j*w*.302,cut+1.921,cz,.825,1.71,.44)
    }
   }
  }
  solidAt(x,h*.499,z,w,h,d,'stone',tone)
  shadow(x,z,w*1.23,d*1.29)
  for(let i=0;i<11;i++){
   let xx=x+range(-w*.41,w*.41),zz=z+range(-d*.42,d*.42)
   add(L.rockGeo,'brick',xx,nr*2.91+range(-.6,.331),zz,2.18,range(.5,2),1.64,roll()*.781,roll()*pi)
   if(i%2)brace('steel',xx,h-.41,zz,xx-.095,h+.12+roll()*1.7,zz-.141,.038)
  }
  rubble(end-side*.819,z,1.62,d,28)
 }

 function room(o){
  const {side,x,z,kind}=o,u=o.focus.x,v=o.focus.z
  const school=kind==='school'||kind==='station',hospital=kind==='clinic'
  const wallPaint=kind==='house'?'stucco':school?'cement':kind==='shed'?'plank':'plaster'
  const facade=u-side*3.85,back=u+side*3.85,w=7.74,half=5.125
  const windowAt=(x,z,axis=true)=>{
   const dims=axis?[.18,1.31,1.66]:[1.658,1.31,.18]
   loose('glass',x,1.707,z,...dims,'glass',1)
   for(let sign of [-1,1]){
    slab('wood',x+(axis?0:sign*.85),1.704,z+(axis?sign*.85:0),axis?.34:.098,1.46,axis?.098:.34)
    slab(sign>0?'plank':'cement',x,1.706+sign*.695,z,axis?.41:1.97,.121,axis?1.97:.41)
   }
   slab('steel',x,1.727,z,axis?.23:.058,1.42,axis?.058:.23)
   slab('steel',x,1.78,z,axis?.24:1.74,.044,axis?1.74:.24)
  }
  // Walkable interior. The open front faces the trail, with a second exit
  // via the broken back wall; pane colliders are independent of the sill.
  for(let t of [-1,1]){
   let signZ=v+t*half
   wallAt(wallPaint,u+side*.919,1.665,signZ,w-1.83,3.34,.31)
   wallAt('brick',u-side*3.43,1.341,signZ,.877,2.678,.32)
   wallAt('brick',u-side*2.48,.521,signZ,1.411,1.043,.31)
   wallAt(wallPaint,u-side*2.48,2.839,signZ,1.76,.973,.31,'stone',true)
   windowAt(u-side*2.48,signZ,false)
   wallAt(wallPaint,facade,1.679,v+4.417*t,.332,3.341,1.45)
   wallAt(wallPaint,facade,1.659,v+1.426*t,.325,3.343,1.23)
   wallAt('brick',facade,.518,v+t*2.855,.32,1.063,1.673)
   wallAt(wallPaint,facade,2.827,v+t*2.855,.312,1.01,1.737,'stone',true)
   windowAt(facade,v+t*2.855)
   slab('wood',facade,1.21,v+t*.853,.414,2.49,.088)
   slab('cement',facade-side*.767,.071,v+t*3.451,.93,.164,3.34)
  }
  wallAt('brick',back,1.69,v+1.519,.34,3.32,7.31)
  wallAt('rough',back,1.598,v-4.37,.312,3.21,1.63)
  wallAt(wallPaint,facade,2.867,v,.319,.953,1.76,'stone',true)
  if(['flats','exchange','cold','case','baggage'].includes(o.id)){
   let latch=loose('wood',facade,1.181,v,.156,2.37,1.604,'door',2)
   latch.doorId=o.id
   if(game.state.broken[latch.key]==='open'){
    latch.visible=true;latch.dead=true
    latch.position.x+=side*.799;latch.position.z-=.747
    latch.rotation.y=side*1.496
    latch.updateMatrixWorld(true)
   }
  }else{
   loose(kind==='house'?'blue':'wood',facade+side*.59,1.155,v-.764,1.27,2.298,.093,'door',2)
  }
  slab('cement',u,.028,v,w,.063,half*2)
  for(let i=-6;i<=6;i++)slab('plank',u,.061,v+i*.741,7.59,.023,.711)
  shadow(u,v,w+4.6,half*3.5)
  wallAt('rough',u,3.446,v,w+.89,.252,2*half+.52,'stone',true)
  shadeBox(u,v,w+.42,half*2+.22,3.51,true)
  port.interior(o,u,v)
  if(school){
   slab('cement',u,3.881,v,w+.183,.864,2*half+.319)
   for(let t of [-1,1]){
    for(let j=-2;j<=2;j++){
     slab('steel',u+side*3.201*t,4.9,v+2*j,.321,1.56,1.789)
     slab('empty',u+side*3.397*t,4.9,v+2*j,.041,1.292,1.6)
     slab('wood',u+side*3.423*t,4.9,v+2*j,.045,1.337,.051)
    }
    slab(wallPaint,u,4.947,v+half*t,w+.109,1.68,.353)
   }
   slab('brick',u,5.77,v,w+.539,.3,2*half+.782)
   for(let j=0;j<6;j++)rock(u+side*(j-2.5),6.04,v+range(-3,3),1.452,1.366,2.218)
  }else{
   for(let t of [-1,1])slab(kind==='shed'?'olive':'oxide',u+t*2.131,3.989,v,4.738,.146,2*half+.88,0,0,-.234*t)
   pipe('brick',u+side*2.4,4.335,v-2.4,.551,2.263,.555)
   pipe('clad',u+side*2.4,5.422,v-2.4,.71,.221,.714)
  }
  plate(facade-side*.205,2.823,v,o.name,2.381,.657,-side*Q,hospital?'#5b2824':'#253431')
  pipe('lamp',facade-side*.369,2.316,v+.941,.106,.262,.106)
  lamp(facade-.74*side,2.427,v+.929,0xffc277,4.2,7)
  lamp(u-.782*side,2.871,v-.142,hospital?0xadd8ef:0xffc083,7.85,9)
  pipe('lamp',u,2.842,v,.169,.17,.167)
  brace('rubber',u,3.31,v,u,2.93,v,.026)
  // Furniture and traces of the people who had to leave.
  for(let k of [-1,1]){
   let a=u+side*2.561,b=v+3.76*k
   if(school||hospital){
    slab('steel',a,.51,b,1.85,.102,1.026)
    solidAt(a,.374,b,1.85,.71,1.026,'steel')
    if(hospital){
     add(softPanel,'white',a,.624,b,1.8,.169,1.02)
     add(softPanel,'paint',a+.641,.775,b,.442,.176,.74)
     add(softPanel,'soft',a-.343,.741,b,.91,.115,1.017)
     poleTiny(a-.994,b+.486)
    }else{
     slab('wood',a,.618,b,1.88,.151,1.1)
     slab('paper',a,.71,b,.349,.011,.289,0,.57)
     pipe('yellow',a-.44,.752,b,.077,.12,.081)
    }
    for(let i of [-1,1])for(let j of [-1,1])pipe('clad',a+i*.81,.28,b+j*.387,.05,.531,.05)
   }else{
    boards(a,b,1.47,1.101,1.168)
    boards(a+.111,b+.192,.94,.658,.851,1.102)
    if(k>0)drumAt(a-.86*side,b+1.02,false,'olive',.82)
   }
  }
  slab('empty',back-side*.2,1.892,v+.651,.144,1.58,3.04)
  plate(back-side*.298,1.885,v+.651,school?'٠٤   ٠٣   ٠٢   ٠١|الغياب':'NORTH   /   07',2.541,1.324,-side*Q)
  for(let i=0;i<8;i++){
   slab('paper',u+range(-2,2),.081,v+range(-3,3),.193,.01,.269,0,roll()*pi)
  }
  rubble(back,v-3,2.56,3.14,17)
  if(hospital)crossSign(facade-side*.269,2.273,v+4.406,side)
  if(kind==='house')for(let h of [1,2,3]){
   pipe('paint',u+side*2.164,.462,v+h*.45,.119,.395,.106)
   pipe('white',u+side*2.164,.639,v+h*.45,.083,.159,.081)
  }
 }
 function poleTiny(x,z){
  pipe('steel',x,1,z,.039,1.837,.039)
  slab('rail',x,1.87,z,.44,.032,.031)
  add(softPanel,'white',x+.176,1.626,z,.199,.327,.062)
 }
 function crossSign(x,y,z,side){
  slab('white',x,y,z,.061,.86,.883)
  slab('red',x-side*.045,y,z,.047,.594,.186)
  slab('red',x-side*.045,y,z,.047,.196,.634)
 }
 function emergency(x,z){
  slab('soft',x,.267,z,1.36,.533,.91)
  slab('olive',x,.596,z,1.42,.142,.98)
  for(const i of [-1,1]){
   slab('clad',x+i*.493,.353,z,.086,.642,.995)
   slab('rim',x+i*.493,.45,z+.51,.09,.122,.029)
  }
  shadow(x,z,2.36,1.71)
 }
 function cache(o){
  emergency(o.x,o.z)
  solidAt(o.x,.336,o.z,1.38,.664,.943,'steel','olive')
  const mx=o.medical?'red':'yellow'
  slab('white',o.x,.401,o.z+.461,.411,.271,.019)
  if(o.medical){
   slab(mx,o.x,.411,o.z+.481,.221,.059,.023)
   slab(mx,o.x,.411,o.z+.485,.061,.214,.023)
   slab(mx,o.x,.678,o.z,.306,.02,.133)
   slab(mx,o.x,.68,o.z,.132,.02,.38)
  }else for(let i=-1;i<=1;i++)slab(mx,o.x+.096*i,.389,o.z+.479,.041,.191,.019,0,0,-.18)
  pipe('green',o.x+.61,.72,o.z,.048,.147,.051)
 }
 function desk(o){
  let {x,z}=o.focus,v=o.verb
  const base=o.room?.08:0
  if(!v||['secure','hold','defend','escort','armor','join','rescue'].includes(v))return
  if(v==='power'){
   wallAt('clad',x,.747+base,z,.953,1.451,.59,'steel')
   slab('olive',x,1.094+base,z+.314,.866,.624,.106)
   for(let i of [-1,0,1]){
    const a=x+i*.237
    slab('empty',a,1.065+base,z+.377,.157,.22,.061)
    slab('warning',a,1.315+base,z+.378,.088,.057,.04)
    pipe('rail',a,1.091+base,z+.417,.076,.186,.069,Q)
    slab('yellow',a,1.09+base,z+.53,.088,.076,.163,.228)
    for(let n=0;n<7;n++)slab('empty',a,base+.241+n*.056,z+.304,.154,.016,.018)
   }
   plate(x,base+1.61,z,'⚡  /  3',.69,.238)
   shadow(x,z,2.518,1.247)
   lamp(x,base+1.581,z+.353,0xffac55,1.18,2.85)
   return
  }
  for(let i of [-1,1])for(let k of [-1,1])slab('steel',x+.61*i,base+.451,z+.308*k,.064,.899,.066)
  wallAt('plank',x,base+.891,z,1.58,.091,.886,'wood')
  const top=base+.956
  shadow(x,z,2.32,1.5,base+.015)
  if(v==='tune'||v==='end'||v==='signal'){
   slab('olive',x-.208,top+.167,z,.62,.353,.483)
   slab('rail',x-.193,top+.184,z+.249,.559,.263,.035)
   slab('green',x-.318,top+.206,z+.269,.208,.096,.031)
   for(let i of [0,1,2])pipe(i?'steel':'paint',x-.146+i*.076,top+.119,z+.296,.04,.074,.04,Q)
   brace('rail',x-.427,top+.224,z-.128,x-.552,top+1.088,z-.148,.022)
   for(let n=0;n<9;n++)slab('rubber',x-.451+n*.047,top+.36,z-.016,.017,.009,.225)
   pipe('red',x+.32,top+.113,z,.081,.237,.081)
  }else if(v==='watch'){
   for(let k of [-1,1])pipe('rubber',x+k*.083,top+.081,z,.117,.258,.118,Q)
   slab('steel',x,top+.099,z,.107,.078,.106)
   slab('paper',x+.47,top+.012,z,.317,.031,.307,0,-.281)
  }else if(v==='take'||v==='supply'){
   add(softPanel,'fabric',x,top+.14,z,.664,.33,.411)
   for(let i of [-1,1])slab('rubber',x+i*.189,top+.167,z,.034,.331,.401)
   slab('paint',x,top+.164,z+.213,.303,.104,.019)
  }else{
   slab('fabric',x-.121,top,z,.719,.054,.421,0,.036)
   for(let j=0;j<2;j++){
    slab('paper',x-.272+.317*j,top+.034,z,.308,.018,.404,0,.03)
    for(let i=0;i<6;i++)slab('rail',x-.253+.308*j,top+.047,z-.109+i*.042,.239,.004,.009)
   }
   pipe('yellow',x+.271,top+.031,z+.113,.019,.206,.016,.41,0,1.61)
  }
  pipe('steel',x+.622,top+.103,z-.296,.128,.206,.129)
  pipe('lamp',x+.622,top+.242,z-.296,.101,.097,.098)
  lamp(x+.622,top+.31,z-.29,0xffbb68,1.633,2.7)
 }
 function grotto(x,z,side,deep=false){
  const width=deep?7.7:6.8,depth=deep?15:12.66
  for(let k of [-1,1]){
   for(let j=0;j<6;j++){
    let y=range(1.15,1.859),a=x+side*(j*depth/6+.38),b=z+k*(width*.5+range(.561,1.196))
    rock(a,y,b,range(3.9,5.2),range(5,6.63),range(3.13,4.07),false,j%2?'bank':'rock')
    rock(a,.31,b-.74*k,1.78,1.42,1.88)
   }
   solidAt(x+side*depth*.5,1.71,z+k*(width*.5-.31),depth,4.12,.86,'stone','rock')
  }
  for(let j=0;j<8;j++){
   rock(x+side*(j*depth/7+.7),5.13,z,range(5.1,7.2),range(2.1,3.1),range(9.93,11.43))
  }
  for(let k of [-1,0,1])rock(x+side*(depth+.877),1.796,z+k*2.29,5.3,6.82,4.61)
  solidAt(x+side*depth,1.968,z,2.728,4.81,width,'stone','bank')
  solidAt(x+side*depth*.5,4.212,z,depth,1.91,width,'stone','bank',true)
  shadeBox(x+side*depth*.5,z,depth,width,4.26,true)
  for(let k=0;k<4;k++){
   const px=x+side*(1.36+k*2.782)
   for(let j of [-1,1])pipe('branch',px,1.832,z+j*(width*.5-1.067),.174,3.9,.174)
   slab('wood',px,3.159,z,.21,.222,width-1.22)
   if(k%2)pipe('lamp',px,3.009,z,.121,.196,.128)
  }
  lamp(x+side*4,2.91,z,0xffbb73,9,9)
  shadow(x+side*depth*.534,z,depth*1.729,width*1.51)
  if(!deep)drumAt(x+side*5,z+1.89,true,'oxide',.714)
 }

 // An abandoned cargo truck or a stripped commuter bus. Window lights,
 // wheel wells and the suspension break up the silhouette at eye level.
 function vehicle(x,z,type='truck',burnt=false,alt=0){
  const bus=type==='bus',jeep=type==='jeep',length=jeep?4.321:bus?8.32:6.65,w=jeep?1.925:2.42,base=jeep?.43:.59
  const half=length*.5,nose=z+half,tone=burnt?'clad':bus?'white':jeep?'olive':one(['olive','blue','bronze','paint'])
  const y=t=>t+alt
  shadow(x,z,w*1.73,length*1.371,alt+.026)
  slab('rail',x,y(base),z,w*.89,.31,length)
  slab(tone,x,y(base+.441),z,w,.651,length)
  solidAt(x,y(bus?1.43:jeep?.88:1.18),z,w,bus?2.84:jeep?1.78:2.324,length,'steel',tone)
  if(bus){
   slab('blue',x,y(1.29),z,w+.025,.369,length+.015)
   slab('rail',x,y(2.137),z,w-.052,1.151,length-.141)
   slab('white',x,y(2.846),z,w+.13,.235,length+.053)
   for(let k=0;k<3;k++)slab('clad',x,y(3.011),z-2.12+k*2.12,1.03,.153,1.09)
   plate(x,y(2.62),nose+.013,'٠٤   الخطّ الشمالي',1.449,.243)
  }else{
   slab(tone,x,y(base+.847),nose-1.087,w,.47,2.138)
   slab('panes',x,y(base+1.33),nose-1.174,w-.131,.719,1.678)
   slab(tone,x,y(base+1.821),nose-1.137,w+.077,.181,2.008)
   slab('rubber',x,y(base+1.356),nose-.318,.068,.797,.093)
   for(let k=0;k<6;k++)slab('empty',x,y(base-.007+k*.091),nose+.028,w*.546,.057,.042)
   if(!jeep){
    slab('plank',x,y(1.312),z-1.138,w,.626,length-2.416)
    add(softPanel,burnt?'rubber':'fabric',x,y(2.05),z-1.147,w+.041,1.32,length-2.511)
    for(let i=0;i<5;i++)slab('rail',x,y(1.842),z-half+i*.915+.35,w+.056,1.562,.041)
   }
  }
  for(let i of [-1,1]){
   let tx=x+i*w*.493
   if(bus)for(let f=0;f<7;f++){
    let cz=z-half+.778+f*1.112
    slab(f===2&&burnt?'empty':'panes',tx,y(2.077),cz,.104,.938,.964)
    slab('white',tx,y(2.077),cz+.551,.124,1.183,.087)
    slab('steel',tx,y(1.686),cz,.144,.052,1.071)
   }
   for(let j of bus?[-2.71,2.674]:jeep?[-1.34,1.289]:[-2.24,-1.139,2.121]){
    const cz=z+j
    add(tire,'rubber',tx,y(.535),cz,1,1,1,0,Q)
    pipe('rubber',tx,y(.533),cz,.847,.328,.847,0,0,Q)
    pipe('steel',tx+i*.173,y(.534),cz,.539,.091,.539,0,0,Q)
    pipe('rail',tx+i*.215,y(.532),cz,.347,.052,.347,0,0,Q)
    for(let k=0;k<5;k++)pipe('rim',tx+i*.25,y(.526+Math.cos(k*1.257)*.139),cz+Math.sin(k*1.257)*.139,.046,.031,.046,0,0,Q)
   }
   slab(tone,tx,y(base+1.359),nose-.318,.077,.871,.146,-.11)
   slab(tone,tx,y(base+1.359),nose-2,.068,.824,.161)
   slab('rail',tx+i*.16,y(1.876),nose-.819,.29,.047,.168)
   slab('steel',tx+i*.281,y(1.967),nose-.813,.103,.329,.171)
   pipe(!burnt&&i>0?'lamp':'paint',x+i*w*.373,y(base+.329),nose+.061,.271,.129,.28,Q)
   pipe('red',x+i*w*.377,y(base+.19),z-half-.071,.14,.141,.161,Q)
   slab('rail',x,y(base-.097),z+half*i,w+.27,.198,.233)
  }
  if(burnt){fire(x+.3,y(1.388),nose-.055,.87);rubble(x,nose+1.15,w+2,2,26,true)}
 }
 function generator(x,z){
  slab('rail',x,.179,z,2.63,.323,1.61)
  pipe('olive',x-.443,.831,z,1.131,1.632,1.149,0,0,Q)
  wallAt('olive',x+.606,.818,z,1.109,1.106,1.381,'steel')
  solidAt(x-.61,.716,z,1.491,1.39,1.39,'steel')
  for(let j=0;j<8;j++)slab('clad',x+.75,.463+j*.105,z+.716,.577,.043,.103)
  for(let i of [-1,1]){
   pipe('steel',x+i*1.233,.818,z+.683,.11,1.533,.113)
   pipe('steel',x-1.06,.776,z,.505,.179,.51,0,0,Q)
  }
  brace('steel',x-1.194,1.533,z+.691,x+1.25,1.533,z+.691,.094)
  pipe('steel',x-.816,1.524,z-.41,.145,2.5,.148)
  pipe('rail',x-.825,2.84,z-.406,.319,.11,.322)
  lamp(x+.681,1.41,z+.19,0xfe9955,1.42,4,'motor')
  shadow(x,z,4.37,2.84)
 }
 function sawmill(x,z,k){
  for(let j=0;j<4;j++){
   for(let i=0;i<5-j;i++){
    const b=z+(i-2+j/2)*.612,t=.33+j*.575
    add(L.deadGeo,'log',x,t,b,.759,6.62,.77,0,0,Q)
    pipe('plank',x+3.2,t,b,.49,.081,.49,0,0,Q)
    pipe('plank',x-3.31,t,b,.54,.039,.51,0,0,Q)
   }
  }
  shadow(x,z,8.28,4.26)
  solidAt(x,1.03,z,6.52,2.031,2.737,'wood','log')
  if(k){
   for(let sign of [-1,1])for(let j of [-1,1]){
    const sx=x+j*4,sz=z+sign*3.47
    wallAt('plank',sx,2.086,sz,.313,4.178,.296,'wood')
    brace('branch',sx,2.891,sz,sx-j*1.248,4.047,sz,.138)
    slab('wood',x,3.94,sz,8.9,.276,.27)
   }
   wallAt('oxide',x,4.283,z,9.17,.189,8.32,'steel',true)
   shadeBox(x,z,9.17,8.32,4.38)
   lamp(x,3.86,z+2.65,0xffab43,5.113,8)
  }
 }
 function market(x,z,side){
  const m=one(['blue','red','yellow','olive'])
  for(let i of [-1,1])for(let k of [-1,1])pipe('rail',x+k*1.713,1.265,z+i,.068,2.523,.068)
  for(let i=0;i<10;i++){
   let tx=x+(i-4.5)*.396
   slab(i%2?m:'white',tx,2.49,z,.413,.063,2.521,.116)
   slab(i%2?m:'white',tx,2.236,z+1.246,.388,.315,.055,.094)
  }
  wallAt('plank',x,.487,z,3.51,.966,1.463,'wood')
  for(let j of [-1,0,1]){
   slab('branch',x+j*1.063,1.013,z,.954,.206,.881)
   for(let i=0;i<6;i++)add(oval,one(['yellow','red','green']),x+j*1.064+(i%3-1)*.241,1.162,z+(i<3?.18:-.18),.125,.147,.119)
  }
  shadeBox(x,z,4.04,2.54,2.56)
  shadow(x,z,5.59,3.414)
 }
 function gate(x,z,site,wide=5.8){
  for(let j of [-1,1]){
   wallAt('rail',x+j*wide,1.061,z,.689,2.116,.728,'steel')
   for(let k=1;k<5;k++)slab('yellow',x+j*wide,.41*k,z,.709,.134,.734)
   pipe('warning',x+j*wide,2.238,z,.189,.295,.197)
  }
  let bar=new T.Group()
  bar.position.set(x-wide,1.068,z)
  box(wide,0,0,wide*2,.195,.164,M.white,bar)
  const n=Math.ceil(wide*1.74)
  for(let j=0;j<n;j++)box((j+.5)*wide*2/n,0,0,.526,.198,.168,M.red,bar)
  const barrier=solidAt(x,1.068,z,wide*2,.219,.189,'steel','rail')
  const up=!!game.state.done[site.id]||site.id==='v3'
  bar.rotation.z=up?1.47:0
  barrier.dead=up
  part().gates.push({site,bar,barrier,up})
  part().extras.push(bar)
 }
 function lock(o){
  // The unlatched return paths are marked by lit green route posts.
  const x=o.x,z=o.z
  pathSign(x+1.32,z,'ممرّ عودة|مقفل',1)
  for(let j of [-1,1])slab('log',x+j*2.98,.687,z,.924,1.37,.921)
  slab('yellow',x,.896,z,6.7,.124,.061)
 }
 function stop(o){
  const {x,z,kind,side}=o
  const off=(lat,lon)=>A.point(o.e,o.d+lon,lat*side)
  const near=off(4.62,-4.94),far=off(-3.93,3.51)
  switch(kind){
   case 'camp':camp(x,z,side,true);break
   case 'outpost':tower(near.x,near.z,3.43);bags(far.x,far.z,4);break
   case 'logs':sawmill(near.x,near.z,false);break
   case 'vans':case 'wreck':vehicle(near.x,near.z,kind==='vans'?'truck':'jeep',kind==='wreck');break
   case 'checkpoint':bollard(x+side*1.7,z,0,3.1,0,true);vehicle(far.x,far.z,'jeep');bags(near.x,near.z,3);break
   case 'hunter':tent(near.x,near.z);drumAt(far.x,far.z,true);break
   case 'barricade':boards(near.x,near.z,1.66,1.23,1.47);bags(x+side*.99,z-1.56,4);break
   case 'lost':case 'break':boards(far.x,far.z,1.47,.837,1.27);rubble(x,z,4.7,3);break
   case 'cut':for(let i of [-1,1])rock(x+4.926*i,1.397,z,4.935,4.362,4.494,true);break
   case 'ruin':ruin(near.x+side*7,near.z,side,6);break
   case 'detour':vehicle(far.x,far.z,'truck',true);bollard(x+2*side,z);break
   default:pole(near.x,near.z,4.45);break
  }
  if(o.lane>=4)rubble(far.x,far.z,3.15,6.64,22,true)
  if(o.lane===4&&o.d>86)drumAt(x-3*side,z+6,false,'red')
 }

 function place(o){
  const {x,z,lane,kind:k,side:i,id}=o
  if(k==='base'){
   port.barracks()
   return
  }
  port.station(o)
  if(o.room)room(o)
  if(k==='grotto'||k==='tunnel'){
   grotto(x+i*1.83,z,i,k==='tunnel')
   bags(x-i*4.183,z+5.33,5)
   boards(x-i*3.779,z-2.881,1.158,1.116,1.089)
   if(k==='tunnel')lamp(x+7*i,1.612,z,0xd54f29,4.68,6.1,'flash')
  }
  if(k==='camp'||k==='cross'&&o.force||k==='arsenal')camp(x,z,i)
  if(k==='orchard'||k==='well'){
   for(let j of [-1,1])for(let g=0;g<4;g++){
    let xx=x+j*7.182,zz=z-11.54+g*4.46
    pipe('branch',xx,1.111,zz,.31,2.478,.319)
    for(let n=0;n<6;n++){
     let angle=n*2.399
     brace('bark',xx,1.72,zz,xx+1.49*Math.sin(angle),3.2+roll()*2,zz+1.472*Math.cos(angle),.104,L.deadGeo)
    }
    solidAt(xx,1.09,zz,.296,2.2,.29,'wood','log')
    shadow(xx,zz,3.36,3.15)
   }
   if(k==='well'){
    pipe('brick',x+6.92*i,.499,z+3.921,2.518,.998,2.517)
    pipe('empty',x+6.92*i,1.004,z+3.921,2.047,.036,2.04)
    solidAt(x+6.92*i,.492,z+3.92,2.44,1.015,2.44,'stone','brick',false,round)
   }
  }
  if(k==='mill'||k==='logs'||k==='barn'){
   sawmill(x-7.46*i,z-7.82,k!=='logs')
   sawmill(x+i*8.423,z+6.533,false)
   bags(x+i*1.724,z+7.91,3)
   if(k==='mill'){
    pipe('steel',x-i*5.147,1.2,z-2.46,1.61,.12,1.6,Q)
    for(let j=0;j<16;j++)slab('rim',x-i*5.147+.804*Math.cos(j*pi/8),1.2+.804*Math.sin(j*pi/8),z-2.46,.14,.121,.088,0,0,j*pi/8+.37)
    boards(x-i*5.147,z-2.46,2.18,.993,1.248)
    generator(x+i*8,z-4.72)
   }
  }
  if(k==='wreck'||k==='garage'){
   vehicle(x-i*5.65,z-2.433,id==='last'?'bus':'truck',id==='avenue')
   if(k==='garage')vehicle(x+i*8.027,z+5.68,'jeep',true)
   rubble(x,z-3.44,6.572,9.513,28,true)
   bollard(x-3.8*i,z+6.19)
  }
  if(k==='gate'||k==='toll'){
   if(k==='gate'&&id!=='v3')gate(x,z-8.74,o)
   else{
    stationBooth(x+9.174*i,z-1.241,i)
    tower(x-i*8.683,z-5.516,4.286)
   }
   bollard(x-i*3.07,z+6.45,0,3.082,0,true)
   bollard(x+i*3.467,z-4.162)
   bags(x-i*4.987,z-1.871,4,true)
   pole(x+6.69*i,z+5.693,6.091,true,i)
   plate(x-6.22*i,1.639,z+5.76,'توقّف|HALT',1.45,1.024,0,'#7a2722')
   pipe('clad',x-6.22*i,.842,z+5.758,.128,1.7,.123)
   if(id==='centre'||id==='line')vehicle(x+8.55*i,z+7.877,'truck')
  }
  if(k==='quarry'||k==='cut'){
   for(let j of [-1,1])for(let k=0;k<5;k++)rock(x+j*range(8.427,12.031),2.13,z-11.41+5.73*k,5.072,range(6.46,10.209),5.927,true,'bank')
   if(k==='quarry')gate(x,z-7.532,o)
   bags(x-4.191*i,z+.7,4)
   drumAt(x-4*i,z-5.186,true)
  }
  if(k==='signal'||k==='lookout'||k==='tower'){
   tower(x-6.217*i,z-3.615,4.784)
   for(let j of [-1,1])bags(x+2.131*i,z+j*5.67,4)
   if(k==='signal'){
    generator(x+8.32*i,z-3.11)
    pipe('rail',x+9*i,6.7,z+1.14,.214,13.391,.22)
    for(let t of [-1,1])brace('steel',x+9*i,12.47,z+1.14,x+5*i,0,z+6.021*t,.027)
    for(let t of [7,9.343,10.032])slab('white',x+9*i,t,z+1.14,1.981,.061,.062)
    pipe('warning',x+9*i,13.419,z+1.14,.107,.254,.121)
   }
  }
  if(k==='power')generator(x-5.039*i,z+2.277)
  if(k==='market'||k==='square')for(let j of [-1,1]){
   market(x-7.141*i,z+j*4.944,i)
   if(k==='market')market(x+8.72*i,z+j*6.163,-i)
  }
  if(k==='rail')port.platform(x,z,i)
  if(k==='ruin')ruin(x+11.68*i,z+2.743,i,7.848)
  if(k==='arsenal'){
   generator(x-8.13*i,z-2.349)
   for(let j=0;j<3;j++)boards(x-8.351*i,z+1.721*j,1.576,1.11,1.268)
  }
  if(k==='deck'){
   if(id==='span'){
    for(let j of [-1,1])pole(x+7.07*j,z,5.42,true,j)
    for(let j=0;j<2;j++)pipe('red',x-6.914,4.276,z+.261,.467,.362,.491,Q,j*pi)
   }
   bags(x+2.623*i,z+6.77,4)
   bollard(x-3.17*i,z-6.17,0,2.52)
  }
  if(id==='last')pole(x+6.27,z,6.11,true,1)
  if(k==='pier')drumAt(x+7.791,z+2.155,true)
  if(o.force&&k!=='camp'&&k!=='deck'&&k!=='toll'&&k!=='gate'&&k!=='cross'){
   if(o.room||k==='well'||k==='ruin'||k==='orchard'||k==='market')bags(x-3.147*i,z+5.889,4,true)
   if(o.index%3===0)drumAt(x-i*5.8,z-6.97,true)
   else boards(x-i*4.31,z+8.7,1.559,.963,1.211)
  }
  if(k!=='deck'&&o.name){
   let dir=o.room?i:-i
   let sx=x+dir*6.92,sz=z+10.942
   pathSign(sx,sz,o.name+'|'+o.english.toUpperCase(),lane,-.15*dir)
   if(o.verb&&k!=='grotto'&&k!=='tunnel')rubble(x+dir*4,z,3.501,7.1,13,lane>3)
  }
  if((lane===2||lane===3||lane===7)&&k!=='cross'){
   let count=lane===2?2:4
   for(let j=0;j<count;j++){
    const xx=x+(j<2?-i:i)*range(16.81,20.04),zz=z+(j%2?-12:12)
    if(A.nearest(xx,zz).d<8.9)continue
    ruin(xx,zz,Math.sign(xx-x),lane===2?6.11:range(5.01,9.42),8.4,11.727)
   }
  }
  desk(o)
 }
 function stationBooth(x,z,sign){
  wallAt('cement',x,.643,z,3.21,1.281,4.063)
  for(let i of [-1,1])for(let j of [-1,1])slab('rail',x+i*1.476,1.883,z+j*1.888,.126,1.419,.134)
  wallAt('rail',x,2.629,z,3.61,.183,4.48,'steel',true)
  for(let i of [-1,1])loose('glass',x+1.49*i,1.92,z,.049,1.287,3.72,'glass',1)
  lamp(x,1.92,z,0xffbd61,7,6)
  plate(x,2.76,z+2.28,'07',1.104,.522)
 }
 function railStop(x,z,i){
  const rX=x+10.33*i
  for(let j=-22;j<=22;j++){
   const zz=z+j*.78
   slab('branch',rX,.074,zz,2.94,.157,.252,0,range(-.029,.029))
  }
  for(let k of [-1,1])slab('steel',rX+k*.794,.197,z,.123,.184,35.64)
  wallAt('oxide',rX,1.934,z-6,3.102,3.168,10.557,'steel')
  for(let j=-20;j<=20;j++)slab('rail',rX,1.919,z-6+j*.253,3.16,3.165,.041)
  pole(rX+2.2,0+z,6.98,true,-i)
  plate(rX-1.8*i,2.187,z-2.79,'٧   |NORTH',1.518,1.33,-i*Q)
 }

 const river=new T.ShaderMaterial({
  uniforms:{clock38:undergrowthTime,haze:hazeTint,mist:hazeFall,noiseMap:{value:woodsMap('nor',false)}},
  vertexShader:`varying vec3 world;
  void main(){world=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:`uniform sampler2D noiseMap;uniform float clock38,mist;uniform vec3 haze;varying vec3 world;
   void main(){
    vec2 uv=world.xz*.22;
    vec2 a=texture2D(noiseMap,uv+vec2(clock38*.073,clock38*.008)).rg;
    vec2 b=texture2D(noiseMap,uv*.29-vec2(clock38*.029,0.)).rg;
    float foam=smoothstep(1.19,1.52,(a+b).x);
    float d=distance(cameraPosition,world);
    vec3 col=mix(vec3(.025,.054,.067),haze,.23+.27*(a.y+b.x-.8)+.43*foam);
    if(world.x>35.&&world.z> -2790.){
     vec2 st=world.xz+vec2(.33,1.4)*(a+b-vec2(1.));
     vec2 local=vec2(st.x-51.6,mod(st.y+72.,144.)-72.);
     float boat=length(vec2(max(0.,abs(local.y)-12.)*.57,local.x));
     float dark=exp(-max(boat-4.,0.)*.16);
     float ripple=smoothstep(1.017,1.19,a.g+b.g)*.23;
     col=mix(col,vec3(.017,.028,.046),.65*dark)+ripple*vec3(.31,.39,.47);
     float light=exp(-abs(local.y+2.-sin(local.x*13.)*.49)*.51)*smoothstep(0.,2.,local.x-4.)*dark;
     col+=light*(smoothstep(1.,1.26,b.r+a.g)+.19)*vec3(.56,.32,.103);
     col+=.21*vec3(.58,.68,.71)*exp(-abs(boat-4.6)*1.46)*smoothstep(.92,1.29,b.x+a.x);
    }
    gl_FragColor=vec4(mix(haze,col,exp(-mist*mist*d*d)),1.);
    #include <colorspace_fragment>
   }`
 })
 function bridge(q){
  const z=q.z,n=-z
  if(n<2840||n>3292){
   slab('rough',0,-.26,z,17.43,.482,12.04)
   return
  }
  const span=Math.min(...[2841,2961,3081,3201,3294].map(k=>Math.abs(k-n)))
  // Main slab and a lowered, roofed walkway. The floor height is also
  // sampled for shoes, dropped weapons, fragments and patrol positions.
  add(L.spotPlane,river,0,-6.634,z,174,1,12.186)
  port.viaduct(z)
  slab('panels',2.737,-.362,z,10.516,.698,12.027)
  slab('rail',2.737,-.05,z,10.516,.08,12.04)
  for(let j=0;j<6;j++){
   let a=z-6+j*2,y1=A.gallery(-4,a),y2=A.gallery(-4,a+2)
   const yy=(y1+y2)*.5,slope=-Math.atan2(y2-y1,2)
   slab('clad',-5.26,yy-.116,a+1,5.562,.222,Math.hypot(2,y1-y2)+.025,slope)
   for(let k of [-1,1]){
    let x=k<0?-7.79:-2.487
    if(yy<-.111||k<0)brace('steel',x,y1+.821,a,x,y2+.821,a+2,.059)
    if(yy<-.111)pipe('rail',x,yy+.412,a+1,.078,.816,.077)
   }
   if(yy<-.274){
    let h=-yy+.79
    solidAt(-2.42,yy+h*.5,a+1,.177,h,2,'steel')
    slab('oxide',-2.442,yy*.5,a+1,.108,-yy+.201,2.01)
   }
   if(yy< -3.24){
    wallAt('rail',-5.233,-.213,a+1,5.49,.376,2.026,'steel',true)
    shadeBox(-5.19,a+1,5.58,2.07,-.21,true)
    if(j%2===0)slab('rail',-5.211,-.562,a+1,5.785,.266,.313)
   }
   if(n%24<12&&j%3===0)slab('yellow',2.621,.009,a+1,.119,.018,1.278)
  }
  for(let side of [-1,1]){
   const x=side*7.915
   let y=A.gallery(x,z)
   solidAt(x,y+.567,z,.227,1.133,11.99,'steel','steel')
   for(let j=0;j<3;j++){
    const zz=z+j*4-4
    const h=A.gallery(x,zz)
    pipe('steel',x,h+.596,zz,.119,1.151,.119)
    for(let f of [.521,1.116])brace('steel',x,A.gallery(x,zz-2)+f,zz-2,x,A.gallery(x,zz+2)+f,zz+2,.061)
   }
   const height=8.727+Math.sin(n*.054)*1.741
   slab('oxide',x*1.041,height*.5-1.327,z-6,.611,height+3.6,.773)
   brace('oxide',x*1.04,-.707,z-6,x*1.04,7.627,z+6,.547,cube)
   brace('rail',x*1.04,7.627,z-6,x*1.04,7.627,z+6,.418,cube)
   if(n%48===18){
    pipe('cement',x*.872,-4.312,z,1.739,8.236,1.694)
    pipe('warning',x,2.876,z,.193,.32,.191)
   }
  }
  brace('rail',-8.17,7.636,z-6,8.17,7.636,z-6,.479,cube)
  brace('oxide',-8.139,7.693,z-6,8.139,7.693,z+6,.219,cube)
  if(span>=30){
   slab('lamp',-4.874,-.837,z,.657,.077,.148)
   lamp(-4.877,-1.069,z,0xff9346,3.183,6.4)
  }
  if(n%36===18){
   slab('lamp',4.9,7.357,z-6,1.035,.232,.484)
   lamp(4.9,6.87,z-6,0xffdb9f,18.543,11,'beam')
   bollard(.44,z-1,0,2.945,0,true)
  }else if(n%36===6){
   bags(5.732,z-1,3,false,4)
   if(span>22)bags(-6.286,z+2.561,2,false,3,A.gallery(-6,z+2.561))
  }else if(span>32){
   vehicle(4.74,z,'jeep',n%72===30)
  }
  if(span<9){
   plate(-5.68,3.438,z,'ممر صيانة|SERVICE',3.464,.751)
   slab('rail',-4.2,3.941,z,8.552,.183,.193)
   for(let i=0;i<4;i++)slab('yellow',-4.5-i*.152,.018,z-2,.078,.018,1.134,0,-.404)
  }
 }
 function tile(i,j,size){
  // Place street fronts and telephone lines by distance along each road,
  // never through a crossing. The same seed is used for every revisit.
  const x=i*size,z=j*size,half=size/2
  port.tile(i,j,size)
  const near=(p)=>p.x>=x-half&&p.x<x+half&&p.z>=z-half&&p.z<z+half
  if(z> -3331&&z< -2812)return
  for(let e of A.edges){
   if(e.kind==='bridge'||Math.min(e.a.z,e.b.z)>z+half+28||Math.max(e.a.z,e.b.z)<z-half-28||
    Math.min(e.a.x,e.b.x)>x+half+28||Math.max(e.a.x,e.b.x)<x-half-28)continue
   const town=e.lane>=0
   const step=town?17.35:e.kind==='tar'?32.8:49
   for(let t=19;t<e.length-11;t+=step){
    const mid=A.point(e,t)
    if(!near(mid)||A.nearest(mid.x,mid.z).rad<21)continue
    L.seed=L.seedAt(e.id,Math.floor(t*46))
    const a=A.point(e,t,6.78),b=A.point(e,t-step,6.78)
    if(town||e.kind==='tar'){
     for(let side of [-1,1]){
      let spot=A.point(e,t,side*(town?15.642:16.252))
      const hit=A.nearest(spot.x,spot.z)
      if(hit.rad<24||hit.d<12.4||port.wharf(spot.x,spot.z)||port.rail(spot.x,spot.z))continue
      if(town&&roll()<.798)port.building(spot.x,spot.z,side,e.lane)
      else if(roll()<.81){
       wallAt('rough',spot.x,1.526,spot.z,7.221,3.021,7.438)
       rubble(spot.x-side*4.637,spot.z,1.23,5.144)
      }
     }
     if(roll()<.675)pole(a.x,a.z,5.985,true,1)
     if(t>step&&roll()<.69)wires(a.x,a.z,b.x,b.z,5.638,2,.677)
     if(town&&roll()<.425){
      let p=A.point(e,t,-6.249)
      if(A.nearest(p.x,p.z).d>4.8)vehicle(p.x,p.z,'jeep',roll()<.23)
     }
    }else{
     if(e.kind==='hedge'&&roll()<.48)fence(a.x,a.z,6,true)
     if(roll()<.36)pole(a.x,a.z,4.8)
     if(roll()<.39){
      let sign=A.point(e,t,-3.847)
      pipe('branch',sign.x,.635,sign.z,.137,1.269,.137)
      for(let n of [.83,.98])pipe(e.lane===2?'green':e.lane===1?'yellow':'blue',sign.x,n,sign.z,.145,.105,.145)
     }
    }
   }
  }
 }
 const port=portIndustry(L,game,{river,plate,pathSign,boards,drumAt,rubble,bags,vehicle,pole,wires,bollard,room,emergency,softPanel,plane,ruin,market})
 return {place,stop,cache,bridge,lock,tile,plate,vehicle,bags,shadow,generator,port}
}

// A continuous valley. Only the neighbourhood of the player is resident.
// Static instances are batched separately from the bullet/collision proxies.
function dawnWorld(G){
 const R=G.route,p=c.position,root=new T.Group(),tiles=new Map(),size=64
 s.add(root)
 const sack=new T.IcosahedronGeometry(.5,1),pine=barkShape(true),crag=cragShape(),flint=new T.IcosahedronGeometry(.5,0)
 const air=dawnAtmosphere(G,root)
 const wild=dawnWilds(G),{pine:leaves,grass,fern,fir,reed,bracken,bush}=wild
 const bark=new T.MeshLambertMaterial({map:woodsMap('bark'),color:0x897d70})
 const deckPaint=paint(0x767771)
 deckPaint.map=rust.clone();deckPaint.map.repeat.set(3,22);deckPaint.map.needsUpdate=true
 const footway=wood.clone();footway.map=wood.map.clone();footway.map.repeat.set(1,12);footway.map.needsUpdate=true
 const stone=new T.MeshPhongMaterial({map:woodsMap('lichen'),color:0x787b78,bumpMap:woodsMap('course',false),bumpScale:.04})
 const steel=paint(0x536069),red=paint(0x9b402c),roof=paint(0x434f51),cloth=new T.MeshLambertMaterial({color:0x827153,side:T.DoubleSide})
 const chalk=new T.MeshBasicMaterial({color:0xffcd71}),light=new T.MeshBasicMaterial({color:0xffdc94})
 const slate=masonry('broken_wall',2,1,0x938a7e),blue=masonry('blue_plaster_weathered',1,1,0xa8afb4)
 const soil=woodsMap('needles'),nor=woodsMap('nor',false),road=street.map
 const map=tex((q,n)=>{
  q.fillStyle='black';q.fillRect(0,0,n,n)
  q.scale(n/1600,n/2000);q.translate(800,1000)
  q.lineJoin=q.lineCap='round'
  function stroke(a,b,w=6){
   q.beginPath();q.moveTo(a.x,a.z);q.lineTo(b.x,b.z)
   q.strokeStyle='#666';q.lineWidth=w+3;q.stroke()
   q.strokeStyle='#fff';q.lineWidth=w;q.stroke()
  }
  for(let {points} of Object.values(R.chains))for(let i=1;i<points.length;i++)stroke(points[i-1],points[i])
  for(let key of R.branches){
   stroke(R.byId.track,R.chains[key].points[0])
   stroke(R.chains[key].points.at(-1),R.byId.road)
  }
  stroke({x:0,z:930},R.byId.mouth);stroke({x:0,z:181},{x:0,z:-860},9)
  for(let x=-400;x<=400;x+=100)stroke({x,z:-100},{x,z:-860},7)
  for(let z=-100;z>=-860;z-=100)stroke({x:-430,z},{x:430,z},7)
 },2048)
 map.flipY=false;map.colorSpace=T.NoColorSpace
 const village=[[103,563],[149,551],[154,582],[109,591],[-122,451],[-126,487],[186,411],[145,432],[29,389],[-34,382],[-22,636],[-72,662],[-137,323],[-177,300],[431,541],[394,547]]
 const farms=[[-237,661],[211,499],[-365,314],[324,695]]
 const foundry=[[236,290],[-262,-607]]
 const plots=[...R.all,...R.calls,...R.cuts,...R.cuts.map(a=>({x:a.exit[0],z:a.exit[1]})),
  ...village.map(([x,z])=>({x,z,r:11})),...farms.map(([x,z])=>({x,z,r:42})),
  ...foundry.map(([x,z])=>({x,z,r:26})),{x:0,z:920,r:32}]
 const terrain=dawnGround(G,root,soil,road,map,grain,{
  height:EchoGround.island,plots,
  hole:(x,z)=>Math.abs(z)<40||x>2&&x<6&&Math.abs(z)<60,
  path:'muddy_tracks',normal:'muddy_tracks-normal',arm:'muddy_tracks-arm',second:'sparse_grass',shore:'coast_sand_rocks_02',
  road:'(1.-smoothstep(-99.,-58.,site.y))*(1.-smoothstep(435.,470.,abs(site.x)))*(.68+.32*path)',
  coast:'smoothstep(632.,671.,abs(site.x)+grit.r*11.)',
  cover:'smoothstep(.42,.75,grit.r*.8+small.b*.43)'
 })
 const earth=terrain.earth
 // Cut a trench in both banks for the under-deck ramps.
 const ground=new T.PlaneGeometry(1,1);ground.rotateX(-Math.PI/2)
 const slabs=[]
 function bank(x,z,w,d,y=0,material=earth){
  const a=mesh(ground,x,y,z,w,1,d,material,root);a.earth=material===earth;a.receiveShadow=air.shadow;slabs.push(a)
  return a
 }
 const water=dawnRiver(root,nor,woodsMap('lichen'))
 bank(0,0,1600,80,-5.7,water)
 for(const side of [-1,1])bank(side*758,0,218,2020,-1.49,water)
 const deck=bank(-1,0,14,80,0,deckPaint);deck.coverKind='steel'
 bank(4,0,3.8,72,-3.2,footway)
 for(let k of [-1,1]){
  const ramp=bank(4,48*k,3.99,Math.hypot(24,3.2),-1.6,wood)
  ramp.rotation.x=-k*Math.atan(3.2/24)
 }
 // The winding surface of this path is shared by bullets, feet and navigation.
 const climb=bank(29,87,5,Math.hypot(22,8),4,wood)
 climb.rotation.x=Math.atan(8/22)
 bank(29,70,10,12,8,wood)
 const bridge=q=>Math.abs(q.z)<=60&&q.x>=-8&&q.x<=6
 function floor(q){
  const z=Math.abs(q.z)
  if(q.x>=2&&q.x<=6&&z<=60&& (z>=40||q.y<0))return -3.2*clamp((60-z)/24,0,1)
  if(Math.abs(q.x-29)<=2.5&&q.z>=76&&q.z<=98)return 8*(98-q.z)/22
  if(Math.abs(q.x-29)<=5&&q.z>=64&&q.z<=76)return 8
  return terrain.height(q.x,q.z)
 }
 const signs=new Map()
 function label(text){
  if(!signs.has(text)){
   const m=tex((q,n)=>{
    q.fillStyle='#233437';q.fillRect(0,0,n,n)
    q.strokeStyle='#ddb370';q.lineWidth=7;q.strokeRect(5,14,n-10,n-28)
    q.textAlign='center';q.font='bold 85px Arial';q.fillStyle='#ffe1a2';q.fillText(text,n/2,n*.66,n-44)
   },512)
   signs.set(text,new T.MeshBasicMaterial({map:m}))
  }
  return signs.get(text)
 }
 const sites=[...R.all,...R.calls]
 const fires=[{x:-1.15,z:918.35,y:.1},{x:-5.26,z:32.59,y:2.25},{x:2.04,z:-26.83,y:2.29}]
 const camps=[]
 for(let q of sites.filter(q=>q.unit&&q.site!=='same')){
  const x=q.x+10,z=q.z+9
  camps.push({x,z,q})
  fires.push({x,z,y:.88})
 }
 const cuts=R.cuts.flatMap(q=>[{...q,far:true},{...q,x:q.exit[0],z:q.exit[1],far:false}])
 const decor=new T.Object3D(),tint=new T.Color()
 function tile(i,j){
  const group=new T.Group(),batches=new Map(),walls=[],roofs=[],covers=[],thickets=[]
  const X=i*size,Z=j*size
  let grain=(Math.imul(i,193021)^Math.imul(j,413239)^71335)>>>0
  const detail=()=>{grain=(Math.imul(grain,1664525)+1013904223)>>>0;return grain/4294967296}
  let seed=(Math.imul(i,115927)^Math.imul(j,79939)^90237)>>>0
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const owns=(x,z)=>x>=X&&x<X+size&&z>=Z&&z<Z+size
  let grounded=false
  function draw(geo,m,x,y,z,w,h,d,turn=0,tilt=0,roll=0,shade=1){
   if(typeof m==='number')m=mats[m]??=new T.MeshLambertMaterial({color:m})
   let key=geo.id+'_'+m.id,b=batches.get(key)
   if(!b)batches.set(key,b={geo,m,list:[]})
   if(grounded)y+=terrain.height(x,z)
   decor.position.set(x,y,z);decor.rotation.set(tilt,turn,roll,'YXZ');decor.scale.set(w,h,d);decor.updateMatrix()
   b.list.push([decor.matrix.clone(),shade])
  }
  function shadow(x,z,w,d,turn=0){
   draw(shadeGeo,shadeMat,x,.018,z,w,d,1,turn,-Math.PI/2)
  }
  function obstacle(x,y,z,w,h,d,m,kind='stone',cover=false){
   const a=new T.Mesh(cube,m)
   if(grounded)y+=terrain.height(x,z)
   a.position.set(x,y,z);a.scale.set(w,h,d);a.updateMatrixWorld()
   a.coverKind=kind;walls.push(a)
   if(y-h/2<.24&&z*z>1600)shadow(x,z,1.58*w+1.24,1.77*d+1.26)
   if(cover)covers.push(a)
   return a
  }
  const put=(x,y,z,w,h,d,m,...angles)=>draw(cube,m,x,y,z,w,h,d,...angles)
  function blockAt(x,y,z,w,h,d,m,kind,cover){
   put(x,y,z,w,h,d,m);obstacle(x,y,z,w,h,d,m,kind,cover)
  }
  function pile(x,z,h=1.1,w=3){
   obstacle(x,h/2,z,w,h,.94,wood,'wood',true)
   for(let n=0;n<4;n++)for(let a of [-1,1])draw(sack,cloth,x+a*w*.238,h*(.125+n*.25),z+.049*Math.sin(n+x),w*.631,.403,1.09,rng()*.12,0,0,.8+rng()*.4)
  }
  function building(x,z,kind,empty=false){
   const broken=kind==='ruin',clinic=kind==='clinic',station=kind==='station',w=station?8:5,d=5
   const m=clinic?blue:broken?slate:plaster
   shadow(x,z,19,16);shadow(x+1,z+2,13,15)
   put(x,.028,z,2*w,.052,10,wood)
   put(x,.067,z+5.3,2.28,.138,.93,wall)
   for(let a of [-1,1]){
    put(x+a*(w-.08),1.81,z+d+.22,.42,3.69,.26,brick)
    put(x+a*(w+.13),1.91,z+d-.75,.14,3.83,.14,steel)
    for(let n=0;n<3;n++)put(x+a*(w+.14),n+1,z+d-.75,.21,.1,.21,iron)
    if(broken){
     for(let n=0;n<17;n++){
      let u=x+a*(1.5+n%5*.51)
      put(u,.12+Math.floor(n/5)*.208,z+d+.215,.47,.185,.13,brick)
     }
     for(let n=0;n<5;n++)put(x+1.9*n-3.83,3.63,z,.22,.18,10,wood,0,.03*n)
    }
   }
   blockAt(x,1.8,z-d,2*w,3.6,.4,m)
   for(let a of [-1,1]){
    blockAt(x+a*w,1.82,z,.38,3.64,d*2,m)
    const u=x+a*(w+1.14)*.5
    blockAt(u,.55,z+d,w-1.14,1.1,.4,m)
    blockAt(u,3,z+d,w-1.14,1.2,.4,m)
    for(let side of [-1,1])blockAt(u+side*(w-1.14)*.35,1.75,z+d,(w-1.14)*.30,1.3,.4,m)
    put(u,1.08,z+d,w*.54,.11,.68,wood)
    put(u,1.74,z+d,.076,1.34,.11,wood)
    if(!empty)put(x+a*2.9,.38,z-3.5,2,.76,.83,wood)
    if(broken)for(let t=0;t<24;t++)draw(flint,stone,x+a*(1.8+rng()*4),.08,z+4+rng()*4,.7,.37,.38,rng()*5)
    if(!empty&&(!broken||a<0))put(x+a*w*.5,4.06,z,w+1,.18,11.2,roof,0,0,-a*.19)
    if(empty)for(let n=0;n<2;n++){
     const v=4.8+n*3
     blockAt(u,v,z+d,w-.1,2.9,.41,m)
     put(u,v,z+d+.25,1.4,1.42,.12,rng()<.2?light:0x182021)
     put(u,v,z+d+.33,.083,1.44,.09,wood)
     blockAt(x+a*w,v,z,.4,3,10,m)
    }
   }
   if(empty){blockAt(x,6.31,z-5,10,6,.39,m);blockAt(x,9.42,z,10.4,.34,10.5,roof)}
   blockAt(x,3.07,z+d,2.3,1.08,.36,m)
   if(!broken){roofs.push({x,z,y:3.63,w:2*w,d:10});blockAt(x,3.62,z,2*w,.12,10,wood,'wood')}
   if(clinic){
    put(x,3,z+5.24,2,.99,.085,0xd2d4ba)
    put(x,3,z+5.31,.29,.89,.09,red);put(x,3,z+5.32,.91,.29,.09,red)
   }else if(!empty)put(x,3,z+5.3,3.4,.8,.1,label(station?'محطة الشمال':broken?'البريد':'المخفر'))
   if(!empty){
    for(let a of [-1,1]){
     put(x+a*2.6,1.79,z-4.76,2,1.25,.17,wood)
     put(x+a*2.6,1.79,z-4.64,1.85,1.09,.1,0xb4aa86)
    }
    put(x,2.91,z-2,.81,.11,.28,light)
    put(x,.73,z-1,2,.12,1.1,wood)
    for(let a of [-1,1])put(x+a*.86,.37,z-1,.12,.74,.89,wood)
    put(x,.83,z-1,.6,.07,.42,0xf1da9c)
   }
   for(let t=0;t<14;t++){
    let a=t%2?1:-1
    draw(flint,0x302e29,x+a*(1.4+rng()*(w-1.5)),.21+rng()*.78,z+5.21,.12+rng()*.2,.12,.05)
   }
  }
  function cavern(x,z,start){
   let d=start?12:8,w=start?6:5
   for(let a of [-1,1]){
    obstacle(x+a*(w+.75),2,z,2,5,2*d,stone)
    for(let n=-d;n<=d;n+=2)draw(crag,stone,x+a*(w+1.4),1.1,z+n,4+rng(),6+rng()*3,4+rng(),rng()*4)
    for(let n=0;n<10;n++)draw(crag,stone,x+a*(w-.45),.22,z-d+rng()*d*2,1.7,.9,1.6,rng()*3)
   }
   let back=start?1:-1
   blockAt(x,2,z+back*d,w*2,5,1,stone)
   for(let n=-w;n<=w;n+=2)draw(crag,stone,x+n,1,z+back*d,4,7,4,rng()*3)
   obstacle(x,4.55,z,w*2,1.35,d*2,stone)
   for(let n=-d;n<=d;n+=3)draw(crag,stone,x,5.85,z+n,18,4.7,7,0,rng()*.23)
   put(x,5.13,z,w*2+4,1.95,d*2,stone)
   roofs.push({x,z,w:w*2,d:d*2,y:4})
   for(let t=0;t<45;t++)draw(flint,stone,x+rng()*w*2-w,.025,z-d+rng()*2*d,.19,.12,.26,rng()*5)
   if(start){
    for(let n=0;n<13;n++){
     let v=n*6.283/13
     draw(crag,stone,-1.15+Math.sin(v)*.66,.12,918.35+Math.cos(v)*.66,.46,.28,.33,v)
    }
    for(let v of [0,1,2])draw(round,bark,-1.15,.16,918.35,.16,1.03,.17,v,1.55)
    for(let a of [-1,1])for(let u=0;u<3;u++)put(x+a*4.28,.46,z+u*1.42,1,.94,1,wood)
   }
  }
  function truck(x,z,wreck=false){
   blockAt(x,1,z,2.7,1.7,6.3,steel,'steel',true)
   put(x,1.93,z-1.36,2.68,1.94,3.73,wreck?roof:cloth)
   obstacle(x,2.36,z-1.36,2.68,1.08,3.73,cloth,'wood')
   obstacle(x,2.15,z+1.3,2.66,1.09,1.5,steel,'steel')
   for(let a of [-1,1]){
    put(x+a*1.356,1.91,z-1.36,.089,.153,3.76,wood)
    put(x+a*1.356,1.29,z-1.33,.103,.202,3.8,steel)
    for(let i=0;i<6;i++)put(x+a*1.36,2.08,z-3.14+.693*i,.084,1.69,.095,steel)
    put(x+a*1.217,1.9,z+1.036,.133,1.4,.142,steel)
    put(x+a*1.518,2.198,z+1.75,.114,.407,.33,iron)
    put(x+a*1.33,1.04,z+2.08,.54,.21,1.64,steel)
    for(let v of [-2.1,-.86,2.02]){
     draw(round,steel,x+1.53*a,.56,z+v,.63,.085,.63,0,0,1.57)
     draw(round,iron,x+1.61*a,.56,z+v,.28,.148,.28,0,0,1.57)
    }
   }
   put(x,.75,z+3.17,2.83,.3,.22,steel)
   put(x,2.16,z+2.044,.12,1.08,.06,steel)
   if(wreck){
    put(x+.52,2.19,z+2.089,.067,1.41,.074,iron,0,0,-.81)
    put(x-.53,2.09,z+2.12,.064,1.36,.077,iron,0,0,1.1)
    put(x,1.976,z+2.585,2.414,.11,1.48,roof,0,.41)
   }
   put(x,2,z+1.3,2.66,1.23,1.45,0x253742)
   put(x,2.65,z+1.3,2.7,.13,1.63,steel)
   for(let a of [-1,1]){
    for(let t of [-2.1,-.86,2.02])draw(round,0x191c20,x+a*1.32,.56,z+t,1.17,.44,1.17,0,0,Math.PI/2)
    put(x+a,1.38,z+3.17,.38,.3,.09,light)
    put(x+a*1.28,2.14,z+2,.09,1.03,.13,steel)
   }
   for(let t=-4;t<=4;t++)put(x+t*.14,1.23,z+3.19,.08,.78,.08,0x1f2321)
  }
  function post(x,z,text){
   put(x,1.19,z,.16,2.38,.16,wood)
   put(x,2.09,z,3.5,.86,.13,label(text))
   put(x,1.32,z,.23,.28,.24,chalk)
  }
  function site(q){
   const {x,z,site:k}=q
   if(k==='same'||k==='trail')return
   if(k==='station'){
    for(let a of [-1,1]){
     for(let n=0;n<3;n++)put(x+a*(7+n*2),.15,z-14,.09,.3,32,steel)
     for(let n=0;n<17;n++)put(x+9*a,.061,z+2-n*2,5,.12,.39,wood)
    }
    post(x+3,z+9,'الرصيف  ٧')
   }
   if(k==='clinic'){
    for(let a of [-1,1]){
     const u=x+a*3.35
     put(u,.54,z+.9,1.19,.21,2.41,0xccc4a3)
     put(u,.72,z-.03,.99,.19,.48,0xbeb798)
     for(let side of [-1,1])put(u,.26,z+.9+side,1.03,.52,.104,steel)
     obstacle(u,.31,z+.9,1.18,.62,2.39,steel)
    }
   }
   if(k==='market')for(let k=0;k<4;k++){
    const u=x+(k%2?1:-1)*(5+3*Math.floor(k/2))
    for(let n=0;n<12;n++)draw(sack,n%3?0x9b4a22:0x879444,u+rng()*.8,1.02,z+rng()*.8-.4,.23,.21,.23)
    put(u,1.67,z-2.1,1.54,1.98,.06,k%2?0x91472f:0x395764)
   }
   if(k==='tower'){
    for(let a of [-1,1]){
     for(let j of [-1,1])blockAt(x+a*4.8,4,z+j*5.8,.45,8,.45,wood,'wood')
     for(let n=0;n<11;n++)put(x+2.38*a,8.44-n*.727,z+6+n*2,.2,1.12,.2,stripe)
     put(x+2.42*a,4.89,z+17,.12,.13,23.4,steel,0,Math.atan(8/22))
     put(x+a*4.9,8.48,z,.2,.96,12,wood)
    }
    for(let t=0;t<22;t++)put(x,8.02-t*8/22,z+6+t,4.8,.06,.14,t%4===0?chalk:wood)
    put(x,8.19,z-5.94,10,.38,.13,wood)
    for(let u of [-4.8,4.8])put(x+u,8.6,z-5.94,.18,1.2,.18,wood)
    for(let t=0;t<4;t++)put(x,8.04,z+3-t,.52,.05,.19,chalk)
    post(x+4,z+28,'↑   ٠١')
    put(x,7.84,z,10,.19,12,wood)
    post(x-4,z+28,'المرصد  ↑')
    return
   }
   if(['house','clinic','ruin','station'].includes(k))building(x,z,k)
   else if(k==='cave')cavern(x,z,false)
   else if(k==='truck')truck(x+3.8,z-1)
   else if(k==='rock'){
    for(let a of [-1,1])for(let j=0;j<4;j++){
     const u=x+a*(6+rng()*3),v=z-3+j*3
     draw(crag,stone,u,.66,v,4,3+j*.58,5,rng()*3)
     obstacle(u,1.14,v,3,2.7,3,stone)
    }
   }else if(k==='mill'){
    for(let n=0;n<6;n++)draw(round,bark,x-4+n%3*.81,Math.floor(n/3)*.76+.41,z,.83,7,.83,0,Math.PI/2)
    obstacle(x-3.2,.8,z,2.48,1.6,7,bark,'wood',true)
    for(let a of [-1,1])for(let b of [-1,1])put(x+a*5,2.3,z+b*4,.36,4.6,.36,wood)
    put(x,4.6,z,11,.25,9,roof,0,0,.09)
    roofs.push({x,z,w:11,d:9,y:4.55})
    draw(round,steel,x+2,1.5,z-1,2.33,.19,2.33,0,0,1.57)
   }else if(k==='market'||k==='tent'){
    for(let a of [-1,1]){
     const u=x+a*4
     for(let b of [-1,1])for(let t of [-1,1])put(u+1.7*b,1.42,z+2.3*t,.09,2.84,.09,wood)
     for(let n=0;n<8;n++)put(u-1.75+n*.5,2.84,z,.51,.08,5.2,n%2?cloth:a<0?red:blue,0,0,.12*a)
     blockAt(u,.48,z,3.4,.96,1.3,wood,'wood',true)
     roofs.push({x:u,z,w:4,d:5,y:2.8})
    }
   }else if(k==='well'){
    draw(round,wall,x, .5,z-2,3,1,3)
    draw(round,0x171d21,x,1.01,z-2,2.3,.03,2.3)
    obstacle(x,.5,z-2,2.8,1,2.8,wall)
   }else if(k==='radio'){
    blockAt(x-2,1.13,z-2,1.56,2.26,1,steel,'steel')
    for(let a of [-1,1])put(x-2+a*.46,7,z-2,.12,14,.12,steel)
    for(let n=0;n<13;n++)put(x-2,1+n,z-2,1.37,.07,.07,stripe,0,0,n%2?.8:-.8)
    put(x-2,14,z-2,.22,.43,.22,light)
   }
   if(k==='cave'){
    for(let a of [-1,1]){
     for(let n=0;n<5;n++)put(x+a*4,1.7,z-6+n*3,.26,3.4,.3,wood)
     put(x+a*4,3.47,z,.29,.33,15,wood)
     put(x+a*3.87,2.55,z+3,.35,.38,.39,light)
    }
    for(let t=-6;t<=6;t+=3)put(x,3.42,z+t,8.3,.26,.3,wood)
   }
   if(!['house','station','clinic','ruin','rock','cover'].includes(k)){
    blockAt(x,.42,z-1.28,1.39,.84,.76,wood,'wood')
    put(x,.92,z-1.28,.66,.16,.41,q.kind==='read'?0xefdbac:steel)
    put(x,.94,z-1.05,.17,.08,.08,chalk)
    if(q.kind==='signal'||q.kind==='repair'||q.kind==='cut'){
     for(let u of [-.26,0,.26]){
      draw(round,steel,x+u,1.17,z-1.16,.11,.07,.11,0,1.57)
      put(x+u,1.19,z-1.19,.04,.33,.06,steel)
      put(x+u,1.38,z-1.17,.16,.08,.09,red)
     }
    }
   }
   if(q.unit){
    pile(x-7,z+12);pile(x+5,z+16,1.19,4)
    pile(x+14,z-5,1.24);pile(x-12,z-9)
   }
  }
  if(owns(0,918))cavern(0,918,true)
  if(owns(0,811)){
   for(let k=0;k<28;k++)for(let side of [-1,1]){
    const z=815+k*.29
    put(side*1.12+Math.sin(z*.51)*.14,.026,z,.26,.01,.13,0x291c12,.12)
   }
   post(-5,811,'المغارة  ←');post(0,811,'القرية  ↑');post(5,811,'المنشرة  →')
  }
  for(let q of sites)if(owns(q.x,q.z))site(q)
  for(let q of cuts)if(owns(q.x,q.z)){
   for(let a of [-1,1])blockAt(q.x+2*a,1.52,q.z-2,.42,3.04,3,slate)
   blockAt(q.x,3,q.z-2,4.7,.48,3,slate)
   blockAt(q.x,1.5,q.z-3.3,4,3,.43,steel)
   put(q.x,2.8,q.z-.4,3.8,.75,.12,label(q.name))
  }
  for(let {x,z} of camps)if(owns(x,z)){
   draw(round,red,x,.44,z,.73,.88,.73)
   for(let n=0;n<3;n++)draw(round,steel,x,.12+.34*n,z,.77,.07,.77)
   obstacle(x,.44,z,.71,.88,.71,steel,'steel')
   blockAt(x+3,.62,z-2,2,1.24,1.6,wood,'wood',true)
   for(let u of [-.78,.78])put(x+3+u,.62,z-2,.11,1.26,1.62,steel)
   put(x+3,.66,z-1.19,.65,.17,.08,0xf3ddab)
   put(x+3,.66,z-1.18,.17,.65,.08,0xf3ddab)
  }
  if(owns(0,0)){
   // The upper chord and gussets carry the diagonal braces. A shared
   // centre line stays walkable towards either end of the span.
   for(let z=-40;z<=40;z+=8){
    put(-1,5.16,z,14.49,.311,.38,steel)
    for(const dy of [-.182,.182])put(-1,5.16+dy,z,14.49,.061,.63,steel)
    for(const side of [-1,1]){
     put(-1+side*5.77,4.08,z,3.15,.225,.26,steel,0,0,-side*.73)
     put(-1+side*6.66,4.71,z,.84,.68,.12,red)
     put(-1+side*6.7,4.08,z+.18,.57,.22,.26,0x252f32)
     put(-1+side*6.7,4.02,z+.337,.47,.14,.07,light)
     if(z<40){
      put(-1+side*.19,5.34,z+4,15.8,.135,.157,steel,side*.519)
      put(-1+side*6.94,5.14,z+4,.36,.45,8,steel)
      put(-1+side*6.94,1.19,z+4,.18,.13,8,steel)
      for(let f of [.25,.5,.75])put(-1+side*6.94,1.28,z+8*f,.08,.49,.073,steel)
      put(-1+side*6.93,-.64,z+4,.36,.31,8,steel)
      put(-1+side*6.99,-.32,z+4,.28,.44,8,red)
      // Sagging power cables. Successive straight tubes meet on a parabola.
      for(let j=0;j<4;j++){
       const v=j*.25,y=4.88-1.88*v*(1-v),y2=4.88-1.88*(v+.25)*(.75-v)
       put(-1+side*4.62,(y+y2)*.5,z+.98+j*2,.034,.037,Math.hypot(2,y-y2)+.059,0x222524,0,Math.atan2(y-y2,2))
      }
     }
     const pad=-1+side*6.93
     for(let y of [1.46,4.75]){
      put(pad,y,z,.476,.73,.69,steel)
      for(let n of [-1,1])for(let m of [-1,1])
       put(pad-side*.243,y+n*.21,z+m*.213,.081,.093,.099,iron)
     }
    }
    put(-1,-.53,z,14,.23,.33,steel)
    for(let side of [-1,1])put(4+side*1.73,-1.91,z,.127,2.67,.14,steel)
   }
   for(let x of [2.29,5.74]){
    for(let y of [-2.81,-2.29])put(x,y,0,.096,.063,80,steel)
    put(x,-.72,0,.141,.183,80,red)
    for(let n=-38;n<40;n+=4){
     put(x,-2.52,n,.09,1.38,.074,steel)
     put(x,-.729,n,.2,.28,.18,iron)
    }
   }
   for(let side of [-1,1]){
    const z=side*39.66
    put(-1,4.49,z,5.56,.87,.14,steel)
    put(-1,4.49,z+.119*side,5.22,.71,.13,label('معبر الشمال   /   ٠٧'),side===1?0:Math.PI)
    for(let x of [-4.19,2.19])put(x,4.53,z,.084,1.1,.22,iron)
    // Low curbs keep the bottom passage separate from the bridge deck.
    for(let x of [2,6]){
     put(x,-.59,side*48,.098,.12,24.32,steel,0,-side*Math.atan(3.2/24))
     put(x,-1.24,side*48,.121,.081,24.32,steel,0,-side*Math.atan(3.2/24))
    }
    for(let z of [-27,2,25]){
     put(-1+side*3.51,.016,z,6.56,.027,.13,iron)
     for(let n=0;n<9;n++)put(-1+side*(.47+n*.729),.041,z,.09,.033,.09,steel)
    }
   }
   // Wrecks are physical cover. Keep the deck and both ramps distinct.
   truck(-5.03,30.26,true)
   truck(2.09,-29.14,true)
   for(let u of [-5.4,3.83]){
    const z=u>0?13:-14.28
    blockAt(u,.74,z,1.78,1.48,1.21,wood,'wood',true)
    for(let a of [-1,1]){
     put(u+a*.66,.74,z,.126,1.51,1.239,steel)
     put(u,.74,z+a*.623,2.135,.167,.071,wood,0,0,.567)
    }
   }
   for(let i=0;i<86;i++){
    let a=detail()<.5?-1:1,z=detail()*76-38
    let x=-1+a*(4.7+1.78*detail()),w=.12+detail()*.29
    if(i%3)draw(flint,stone,x,.046,z,w,.16,w*.74,detail()*6)
    else put(x,.074,z,.17,.087,.44+detail()*.79,wood,detail()*6)
   }
   for(let z=-37;z<=37;z+=5){
    put(-1,.019,z,.103,.022,2.11,stripe)
    for(let a of [-1,1]){
     const x=a<0?-7.33:5.33
     put(x,.019,z,.13,.025,4.94,stripe)
     put(x,1.12,z,.32,.055,.38,chalk)
    }
   }
   for(let a of [-1,1]){
    for(let n=0;n<28;n++){
     const x=9+n*3.2
     for(let side of [-1,1]){
      draw(crag,stone,side*x,-3.4,40*a,7,7.1,6.9,.5*n)
      if(n%3===0)draw(crag,stone,side*x,-4.51,34*a,5,4.87,5,.85*n)
     }
    }
   }
   for(let a of [-1,1]){
    const u=a===1?5.94:-7.94
    blockAt(u,.55,0,.29,1.1,80,steel,'steel')
    blockAt(u,-1.9,0,.42,3.8,80,steel,'steel')
    for(let z=-40;z<=40;z+=8){
     put(u,2.51,z,.35,5.2,.42,steel)
     obstacle(u,3.04,z,.35,4.2,.42,steel,'steel')
     if(z<40)put(u,2.42,z+4,.23,.23,9.1,red,0,z%16?.51:-.51)
    }
    blockAt(2.04,-1.92,a*48,.15,3.85,24,steel,'steel')
    put(4,-2,a*36,3.6,.08,.12,chalk)
    put(4,.042,a*60,4,.06,.43,stripe)
    for(let z=39;z<=59;z+=2)for(let x of [2,6])put(x,1.06-(60-z)*.133,a*z,.13,1.9,.13,stripe)
    for(let n=0;n<6;n++)blockAt(-7+n*1.15,1.08,a*99,1.15,2.16,1.85,wall)
    for(let z of [7,24])pile(a===1?-4:1,z*a)
    post(8,61*a,'الصيانة  ↓')
   }
   // Bullet-proof deck above the service walkway, open at both ends.
   obstacle(-1,-.21,0,14,.4,80,steel,'steel')
   put(-1,-.24,0,14,.4,80,steel)
   for(let z=-32;z<=32;z+=8){
    put(2,-2.12,z,.12,1.8,.12,steel)
    put(2,-1.36,z,.14,.15,8,steel)
    put(4,-.51,z,1,.12,.19,light)
    for(let x of [-6,-1])put(x,-3,z,.65,6,.65,wall)
   }
  }
  // Keep trees, apartment blocks and road furniture out of scripted spaces.
  const clear=(x,z,rad)=>sites.every(q=>Math.hypot(x-q.x,z-q.z)>rad)&&cuts.every(q=>Math.hypot(x-q.x,z-q.z)>8)
  // A second ring of abandoned houses, beyond the three occupied rooms.
  for(let [x,z] of village){
   if(owns(x,z))building(x,z,x%2?'ruin':'house',true)
  }
  if(Z< -100){
   for(let x=-400;x<=400;x+=100)for(let z=-850;z< -100;z+=8){
    if(!owns(x,z))continue
    put(x,.023,z,.18,.021,3.42,0xaa9f80)
    for(let k of [-1,1])put(x+k*4,.047,z,.23,.095,7.93,wall)
   }
   for(let x=-432;x<=432;x+=21)for(let z=-837;z< -100;z+=21){
    if(!owns(x,z)||Math.abs(x)<16||Math.abs(x-Math.round(x/100)*100)<9||Math.abs(z-Math.round(z/100)*100)<9||!clear(x,z,19))continue
    if(rng()<.81)building(x,z,rng()<.61?'ruin':'house',true)
    else if(rng()<.6)truck(x,z)
    else pile(x,z)
   }
  }
  // Telegraph poles and wires are a continuous visual guide to the exit.
  if(Z< -55)for(let z=-855;z< -76;z+=32){
   for(let x of [-307,-107,7,193,293])if(owns(x,z)&&clear(x,z,12)){
    draw(round,bark,x,3.4,z,.29,6.8,.29)
    put(x,6.51,z,2.29,.19,.19,wood)
    for(let a of [-1,1]){
     put(x+a*.87,6.72,z,.135,.29,.137,0xb8c8bf)
     put(x+a*.87,6.78,z+16,.031,.031,32,0x242628)
    }
   }
  }
  grounded=true
  for(let t=0;t<86;t++){
   const x=X+rng()*size,z=Z+rng()*size
   if((z>38&&z<72&&Math.abs(x-z*.41)<9)||Math.abs(z)<46||Math.abs(x)<8||z< -90&&Math.abs(x)<440||z>887&&Math.abs(x)<12||!clear(x,z,20)||Math.abs(x)>652||
    farms.some(([u,v])=>Math.abs(u-x)<30&&Math.abs(v-z)<30)||foundry.some(([u,v])=>Math.abs(u-x)<20&&Math.abs(v-z)<20)||
    Math.abs(x-29)<8&&z<104&&z>62)continue
   let w=.36+rng()*.42,h=7+rng()*12,angle=rng()*6.28
   if(t<9){
    draw(crag,stone,x,.18,z,2.1,h*.159,2.4,angle)
    obstacle(x,.64,z,1.56,1.32,1.71,stone,'stone',true)
   }else{
    draw(pine,bark,x,-.12,z,w,h,w,angle)
    const span=Math.min(13.4,h*(.72+.23*detail()))
    draw(leaves,fir,x,.39+rng()*.94,z,span,h*.994,span,angle,0,0,.73+rng()*.47)
    obstacle(x,3,z,w,6,w,bark,'wood')
    shadow(x+1.6,z-1.3,2.4,6.68,-.77)
    if(t%3===1){
     const width=1.42+detail()*2.78
     const u=x+Math.sin(angle)*1.53,v=z+Math.cos(angle)*1.53
     draw(leaves,fir,u,-.12,v,width,width,width,angle+1.87,0,0,.93)
     thickets.push({x:u,z:v,r:width*.234,h:width*.88})
     for(let a of [angle,angle+2,angle+4]){
      draw(round,bark,x+.36*Math.cos(a),.21,z+.36*Math.sin(a),w*.4,1.25,w*.39,-a,0,1.03)
     }
    }
   }
   for(let n=0;n<4;n++){
    let a=angle+n*1.57,v=1.1+rng()*.9
    draw(n?grass:fern,n?reed:bracken,x+Math.sin(a)*v,-.04,z+Math.cos(a)*v,v,v,v,a)
   }
   if(t%5===0){
    let u=detail()*.75+.52
    draw(bush,wild.leaves,x+.72,.06,z-.63,1.35*u,u*1.26,u*1.35,angle)
    thickets.push({x:x+.72,z:z-.63,r:u*.69,h:u*1.24})
   }
   for(let n=0;n<4;n++)draw(flint,stone,x+rng()*3,.024,z-rng()*3,.22,.14,.26,rng()*6)
  }
  // Narrow the open road into two wet ruts between loose clusters of
  // grass, stones and saplings. These props never change the collision grid.
  if(Z>=0)for(let k=0;k<(G.low?126:202);k++){
   const x=X+detail()*size,z=Z+detail()*size
   if(z<56||Math.abs(x)<2.55||Math.abs(x-29)<5&&z<101||z>904&&Math.abs(x)<8)continue
   const angle=detail()*6.28,b=detail()
   const n=G.low?2:3
   for(let j=0;j<n;j++){
    const w=.48+detail()*.78,u=x+Math.cos(angle+j)*.53,v=z+Math.sin(angle+j)*.81
    draw(grass,reed,u,-.024,v,w*1.62,w*(b<.5?.91:.53),w*1.58,angle+j,0,0,.81+detail()*.45)
   }
   if(b>.885)draw(fern,bracken,x,0,z,.97,.65,.97,angle)
   if(k%4===1)draw(flint,stone,x,.024,z,.16+detail()*.27,.075,.22,angle)
   if(b<.077&&z>110&&Math.abs(x)>4.7&&clear(x,z,12)){
    const h=1.61+2.38*detail()
    draw(pine,bark,x,0,z,.109,h,.109,angle)
    draw(leaves,fir,x,-.19,z,1.34*h,h,1.34*h,angle,0,0,1.06)
    thickets.push({x,z,r:h*.29,h:h*.81})
    shadow(x,z,2.11,2.32,0)
   }
  }
  for(const {geo,m,list} of batches.values()){
   const batch=new T.InstancedMesh(geo,m,list.length)
   for(let [index,[matrix,v]] of list.entries()){
    batch.setMatrixAt(index,matrix)
    if(v!==1)batch.setColorAt(index,tint.setScalar(v))
   }
   if(air.shadow&&(m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshStandardMaterial)){
    batch.receiveShadow=true
    batch.castShadow=geo!==flint&&geo!==grass&&geo!==fern
   }
   batch.userData.parts=list
   batch.userData.limit=geo===crag?136:geo===flint?24:geo===grass||geo===fern||geo===bush?(G.low?25:34):
    geo===leaves||geo===pine?(G.low?62:75):geo===shadeGeo?47:94
   // Cache the full tile bounds once. A compacted near subset would lose
   // valid transforms when the player later approached its opposite edge.
   if(batch.computeBoundingSphere)batch.computeBoundingSphere()
   else batch.frustumCulled=false
   group.add(batch)
  }
  root.add(group)
  return {walls,roofs,covers,group,thickets}
 }
 const coverPlants=[]
 // Dense shrubs partly break up a silhouette, especially while crouched.
 // They never block bullets. Trunks and stone use hard collision separately.
 function concealment(observer,subject){
  const height=subject.y-floor(subject)
  if(height>2.1||height<0)return 0
  const dx=observer.x-subject.x,dz=observer.z-subject.z,span=dx*dx+dz*dz
  if(span<4)return 0
  let hidden=0
  for(const b of coverPlants){
   const x=b.x-subject.x,z=b.z-subject.z
   if(x*x+z*z>21||b.h<height-.44)continue
   const t=clamp((x*dx+z*dz)/span,0,1)
   const gap=Math.hypot(dx*t-x,dz*t-z)
   if(gap<b.r)hidden=Math.max(hidden,(1-gap/b.r)*clamp((b.h-height+.44)*1.23,0,1))
  }
  return hidden
 }
 let cell='',lastX=1e5,lastZ=1e5,roofs=[],covers=[],grid=new Map()
 const firesPool=[]
 function load(){
  const a=Math.floor(p.x/size),b=Math.floor(p.z/size),key=a+','+b
  if(cell!==key){
   cell=key;lastX=1e5
   for(const [id,t] of tiles){
    const [x,z]=id.split(',').map(Number)
    if(Math.abs(x-a)>2||Math.abs(z-b)>2){
     for(let m of t.group.children)m.dispose()
     root.remove(t.group);tiles.delete(id)
    }
   }
   for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
    const id=i+','+j
    if(!tiles.has(id))tiles.set(id,tile(i,j))
   }
  }
  if(Math.hypot(p.x-lastX,p.z-lastZ)<7)return
  lastX=p.x;lastZ=p.z
  // Fog hides the far canopy. Compact visible transforms on cell changes,
  // not per frame. Keep the geometry buffers for a tile until eviction.
  for(const tile of tiles.values())for(const batch of tile.group.children){
   let n=0
   const {parts,limit}=batch.userData
   for(const [m,v] of parts){
    const e=m.elements
    if((p.x-e[12])**2+(p.z-e[14])**2>limit*limit)continue
    batch.setMatrixAt(n,m)
    if(batch.instanceColor)batch.setColorAt(n,tint.setScalar(v))
    n++
   }
   batch.count=n;batch.visible=n>0
   batch.instanceMatrix.needsUpdate=true
   if(batch.instanceColor)batch.instanceColor.needsUpdate=true
  }
  roofs=[];covers=[];grid.clear();solid.length=0;coverPlants.length=0
  solid.push(...slabs);terrain.load()
  for(const t of tiles.values()){
   roofs.push(...t.roofs)
   for(const b of t.thickets)if((b.x-p.x)**2+(b.z-p.z)**2<156)coverPlants.push(b)
   for(const m of t.walls){
    let {x,z}=m.position,w=m.scale.x/2,d=m.scale.z/2
    if(Math.abs(x-p.x)>95+w||Math.abs(z-p.z)>95+d)continue
    solid.push(m)
    for(let i=Math.floor((x-w-.6)/5);i<=Math.floor((x+w+.6)/5);i++)
     for(let j=Math.floor((z-d-.6)/5);j<=Math.floor((z+d+.6)/5);j++){
      const k=i*1000+j
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(m)
     }
   }
   covers.push(...t.covers.filter(a=>a.position.distanceTo(p)<71))
  }
  winter.zone(roofs,p)
  const nearest=fires.filter(f=>Math.hypot(f.x-p.x,f.z-p.z)<43)
  firesPool.forEach(({group},i)=>{
   const f=nearest[i]
   if(f){group.position.set(f.x,f.y,f.z);group.scale.setScalar(f.y>.5?.52:.69)}
   else group.position.set(0,-100,0)
  })
 }
 function room(x,z){return roofs.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)}
 // Short ray through the local grid, from shoulder height to the muzzle.
 function obstructed(origin,yaw,pitch,length){
  const cs=Math.cos(pitch)*length
  const end={x:origin.x-Math.sin(yaw)*cs,y:origin.y+length*Math.sin(pitch)-.12,z:origin.z-Math.cos(yaw)*cs}
  const start={x:origin.x,y:origin.y-.15,z:origin.z}
  for(let i=Math.floor(Math.min(start.x,end.x)/5);i<=Math.floor(Math.max(start.x,end.x)/5);i++)
   for(let j=Math.floor(Math.min(start.z,end.z)/5);j<=Math.floor(Math.max(start.z,end.z)/5);j++)
    for(let piece of grid.get(i*1000+j)||[])if(DawnTactics.segmentShielded(start,end,piece,.04))return true
  return end.y<G.feet+.07
 }
 function clear(x,z,y,radius=.36){
  const q={x,z,y},h=floor(q),u=Math.abs(z)
  if(x< -684||x>684||z< -867||z>927||Math.abs(h-y)>.55)return false
  if(u<40&&(x< -7.45||x>5.57||h<0&&x<2.39))return false
  if(!G.data.done.gateB&&Math.abs(z+673)<.54&&x>166.5&&x<177.5)return false
  if(z<61&&!G.data.done.counter&&Math.abs(x)<9&&z>39)return false
  if(u<=60&&u>=40&&x>5.6&&x<6.29)return false
  for(let m of grid.get(Math.floor(x/5)*1000+Math.floor(z/5))||[]){
   let v=m.position,b=m.scale
   if(Math.abs(x-v.x)<b.x/2+radius&&Math.abs(z-v.z)<b.z/2+radius&&v.y+b.y/2>h+.14&&v.y-b.y/2<h+1.8)return false
  }
  return true
 }
 function init(){
  setup();clearTroops()
  woods=city=true;cityStep=groveStep=0;wave=2
  woodFloor=slabs[0]
  grove.visible=urban.visible=dome.visible=marker.visible=false
  for(let o of [...portScenery,...plume,halo,sunset,motes,spill])o.visible=false
  air.init()
  for(let lamp of bayLights)lamp.intensity=0
  for(let b of burnSites)b.group.visible=false
  burnSites.length=0
  for(let i=0;i<5;i++)burning(0,-100,0,.6)
  firesPool.push(...burnSites)
  c.far=158;c.updateProjectionMatrix()
  load();s.updateMatrixWorld(true)
 }
 function draw(){
  const t=fireTime,day=G.weather.day
  undergrowthTime.value=t;duskShift.value=day
  wild.light(day);air.update(day,t,room(p.x,p.z)||bridge(p)&&p.y<0)
 }
 G.floor=floor;G.bridge=bridge;G.room=room
 G.atLookout=()=>p.z>=63&&p.z<=98&&Math.abs(p.x-29)<=5.2&&G.feet>.01
 G.shelter=q=>room(q.x,q.z)||bridge(q)&&q.y<0
 G.hideRain=G.shelter
 G.natural=()=>clamp((p.z+65)/160,0,1)
 G.onSoil=q=>q.z>150||q.z>60&&Math.abs(q.x)>5
 function surface(u){
  if(G.props?.isBrokenGlass(u))return 'glass'
  if(bridge(u))return u.y<-.24?'wood':'metal'
  if(G.atLookout()&&Math.abs(u.x-29)<5||room(u.x,u.z)&&u.z<895)return 'wood'
  if(Math.abs(u.x)>653)return Math.abs(u.x)>679?'water':'sand'
  if(G.onSoil(u))return G.weather.ground>.25?'mud':'soil'
  return 'stone'
 }
 function emitters(){
  const list=[]
  const add=(x,y,z,type)=>{if(Math.hypot(p.x-x,p.z-z)<46)list.push({x,y,z,type})}
  if(Math.abs(p.z)<64)add(p.x,-4,clamp(p.z,-36,36),'water')
  if(Math.abs(p.x)>644)add(Math.sign(p.x)*686,-1,p.z,'sea')
  for(const [x,z] of foundry)add(x+5,3,z,'factory')
  add(-3,2,913,'drip')
  for(const q of sites)if(q.site==='mill')add(q.x-1,1,q.z,'motor')
  return list.slice(0,3)
 }
 G.world={root,terrain,clear,surface,emitters,occluded:screened,concealment,obstructed,load,init,draw,camps,cuts,get covers(){return covers}}
}

// A continuous valley. Only the neighbourhood of the player is resident.
// Static instances are batched separately from the bullet/collision proxies.
function dawnWorld(G){
 const R=G.route,p=c.position,root=new T.Group(),tiles=new Map(),size=64
 const story=G.seasonMode,region=G.map.biome||"forest",wildness=G.map.natural??1
 const creek=G.trial||story&&region==='forest'
 const sites=[...R.all,...(R.optional||[]),...(R.events||[]),...R.calls]
 const lanes=story?G.map.lanes:[]
 // The corridor plans are immutable and shared by visual, surface and
 // collision generation. All buildings are oriented to the actual road.
 const axisDistance=(q,seg)=>{
  const a=seg.a,b=seg.b
  return Math.hypot(q.x-clamp(q.x,Math.min(a.x,b.x),Math.max(a.x,b.x)),q.z-clamp(q.z,Math.min(a.z,b.z),Math.max(a.z,b.z)))
 }
 const nearLane=(x,z,r)=>lanes.some(l=>axisDistance({x,z},l)<r)
 const naturalPass=['forest','alpine','snowtown','plains'].includes(region)
 const buried=['underground','tunnels','lab'].includes(region)
 const warehouse=['harbor','industry','airfield'].includes(region)
 const walled=['prison','fortress'].includes(region)
 const corridor=[],floorRoutes=[],dockZones=[]
 if(story){
  const occupied=[]
  const boxHit=(a,b,pad=0)=>Math.abs(a.x-b.x)<(a.w+b.w)*.5+pad&&Math.abs(a.z-b.z)<(a.d+b.d)*.5+pad
  const reserves=sites.map(q=>{
   const wide=['station','market','cave'].includes(q.site)?19:['rock','mill','tent'].includes(q.site)?16:12
   return {x:q.x,z:q.z+1,w:wide,d:wide+4}
  })
  // The playable centre and branch mouths remain unobstructed even at
  // right-angle intersections. Don't let one module close a second route.
  function valid(b){
   if(reserves.some(q=>boxHit(b,q,2.1))||occupied.some(q=>boxHit(b,q,.75)))return false
   return !lanes.some(({a,b:c})=>boxHit(b,{x:(a.x+c.x)/2,z:(a.z+c.z)/2,w:Math.abs(a.x-c.x)+5.6,d:Math.abs(a.z-c.z)+5.6}))
  }
  // Process the authored inter-sector routes and entry first, then local
  // passages. The deterministic spacing creates an irregular street wall,
  // not a repeated row of barriers.
  for(const [i,l] of [...lanes].sort((a,b)=>({entry:0,main:1,local:2}[a.kind]-({entry:0,main:1,local:2}[b.kind]))).entries()){
   const {a,b,kind}=l,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),horizontal=!!dx
   const n=Math.ceil(len/(kind==='local'?12:14)),step=len/n
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,x=a.x+dx*t,z=a.z+dz*t,seed=EchoGround.hash(i,j,G.index*641)
    floorRoutes.push({x,z,w:horizontal?step+.2:8,d:horizontal?8:step+.2,horizontal,kind})
    for(const side of [-1,1]){
     const mix=EchoGround.hash(i*2+side,j,G.index*47)
     const depth=naturalPass?4.8:buried?.53:walled?2.2:warehouse?6.8:7.4
     const length=Math.min(step-.8,kind==='local'?11:13.5)
     if(length<3.5)continue
     const width=buried?4.7:naturalPass?6.2:warehouse?6.1:5.05
     const off=width+depth/2+(!buried&&mix>.86?2.2:0)
     const q={x:x+(horizontal?0:side*off),z:z+(horizontal?side*off:0),w:horizontal?length:depth,d:horizontal?depth:length,horizontal,side,length,depth,seed,mix,kind}
     if(!valid(q))continue
     occupied.push(q);corridor.push(q)
    }
   }
  }
  // Close the corners of local districts too. The two outside edges of
  // each hub contain larger landmarks rather than parallel street rows:
  // service buildings/high stone cuts and irregular connecting courtyards.
  for(const a of G.map.stages){
   for(let k=0;k<18;k++){
    const t=k*Math.PI/9,seed=EchoGround.hash(a.index,k,G.index*191)
    const radius=k%3===0?20:k%3===1?35:48
    const x=Math.round(a.x+Math.cos(t)*radius),z=Math.round(a.z+Math.sin(t)*radius)
    const horizontal=k%3!==1,side=k%2?1:-1,length=10+seed*6,depth=naturalPass?5.9:buried||walled?2.5:9.4
    const q={x,z,w:horizontal?length:depth,d:horizontal?depth:length,horizontal,side,length,depth,seed,mix:EchoGround.hash(a.index,k,G.index*1773),kind:'district'}
    if(!valid(q))continue
    occupied.push(q);corridor.push(q)
   }
  }
  // Harbor districts expose actual dock basins, not distant ocean scenery.
  // Place them off the authored routes so quay walls do not close objectives.
  if(region==='harbor'){
   for(const a of G.map.stages.filter((_,i)=>i%2===0)){
    const candidates=[[-60,16],[60,-14],[-13,-62],[8,63],[-72,-25],[72,24]]
    for(const [u,v] of candidates){
     const q={x:a.x+u,z:a.z+v,w:34,d:32}
     if(!valid(q)||dockZones.some(b=>boxHit(b,q,8)))continue
     dockZones.push(q);break
    }
   }
  }
 }

 // The sandbox keeps every original camp, trail destination, creek and
 // benchmark coordinate. Its new authored footpaths only organize the
 // intervening scenery; there is still no artificial corridor boundary.
 const forestLayout=G.trial?{segments:[],edges:[],landmarks:[],shelters:[]}:null
 const forestBins=new Map()
 function inForest(x,z,pad=0){return Math.abs(x)<630-pad&&z>154+pad&&z<882-pad}
 function forestDistance(x,z,l){
  const dx=l.b.x-l.a.x,dz=l.b.z-l.a.z,t=clamp(((x-l.a.x)*dx+(z-l.a.z)*dz)/Math.max(.001,dx*dx+dz*dz),0,1)
  return Math.hypot(x-l.a.x-t*dx,z-l.a.z-t*dz)
 }
 function nearForestTrail(x,z,r){
  if(!forestLayout)return false
  const a=Math.floor(x/64),b=Math.floor(z/64)
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)if((forestBins.get(i*1000+j)||[]).some(l=>forestDistance(x,z,l)<r))return true
  return false
 }
 if(forestLayout){
  const {segments,edges,landmarks,shelters}=forestLayout
  const stations=[[-64,686],[-52,682],[-48,670],[-38,661],[-4,750],[-15,742]]
  const reserved=sites.map(q=>({x:q.x,z:q.z,r:q.site==='mill'||q.site==='rock'?19:q.site==='station'?18:15})).concat(
   sites.filter(q=>q.unit&&q.site!=='same').map(q=>({x:q.x+10,z:q.z+9,r:9})),
   R.cuts.flatMap(q=>[{x:q.x,z:q.z,r:13},{x:q.exit[0],z:q.exit[1],r:13}]),
   [[103,563],[149,551],[154,582],[109,591],[-122,451],[-126,487],[186,411],[145,432],[29,389],[-34,382],[-22,636],[-72,662],[-137,323],[-177,300],[431,541],[394,547]].map(([x,z])=>({x,z,r:14})),
   [[-237,661],[211,499],[-365,314],[324,695]].map(([x,z])=>({x,z,r:39})),
   [[236,290]].map(([x,z])=>({x,z,r:28})),
   stations.map(([x,z])=>({x,z,r:3.1})))
  const nearCreek=(x,z,r)=>z>EchoCreek.z0-r&&z<EchoCreek.z1+r&&Math.abs(x-EchoCreek.shape(clamp(z,EchoCreek.z0,EchoCreek.z1)).center)<5+r
  function available(x,z,r){
   return inForest(x,z,r+1)&&!nearCreek(x,z,r)&&!reserved.some(q=>Math.hypot(x-q.x,z-q.z)<q.r+r)
  }
  function addSegment(a,b,style,width=4.2){
   if(!inForest(a.x,a.z)||!inForest(b.x,b.z)||Math.hypot(b.x-a.x,b.z-a.z)<1)return
   const l={a,b,width,style},xmin=Math.floor(Math.min(a.x,b.x)/64),xmax=Math.floor(Math.max(a.x,b.x)/64),zmin=Math.floor(Math.min(a.z,b.z)/64),zmax=Math.floor(Math.max(a.z,b.z)/64)
   segments.push(l)
   for(let i=xmin;i<=xmax;i++)for(let j=zmin;j<=zmax;j++){
    const key=i*1000+j;if(!forestBins.has(key))forestBins.set(key,[]);forestBins.get(key).push(l)
   }
  }
  function path(points,style,width=4.2){
   for(let i=1;i<points.length;i++)addSegment({x:points[i-1][0],z:points[i-1][1]},{x:points[i][0],z:points[i][1]},style,width)
  }
  // The arrival route and the fixed six-station measurement path remain
  // walkable. The creek path is intentionally wading terrain, no deck.
  path([[-64,686],[-52,682],[-48,670],[-38,661],[-29,652],[-17,655],[-7,670],[0,686]],'arrival',4.4)
  path([[-64,686],[-73,696],[-72,712],[-57,725],[-42,731],[-26,735],[-15,742],[-4,750],[13,763],[27,783],[19,801],[0,816]],'creek',3.7)
  path([[-41,657],[-53,645],[-57,630],[-50,615],[-31,604],[-13,607],[8,617],[31,614],[49,592],[79,579],[128,566]],'village',4.4)
  path([[-64,686],[-93,698],[-119,719],[-146,734],[-152,759]],'quarry',4.4)
  path([[0,816],[30,826],[56,818],[74,802],[98,794],[124,799],[150,793],[177,770]],'lumber',4.7)
  // Authored local branch changes stay on the original landmark network.
  // Long inter-site walks are broken into modest, irregularly bent pieces.
  for(const chain of ['west','mid','east']){
   const points=R.chains[chain].points.filter(q=>q.site!=='same'&&inForest(q.x,q.z))
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/33))
    let prev={x:a.x,z:a.z}
    for(let j=1;j<=n;j++){
     const t=j/n,seed=EchoGround.hash(i,j,chain==='west'?171:chain==='mid'?221:369),off=j===n?0:(seed-.5)*Math.min(24,len*.14)
     const dest={x:clamp(Math.round(a.x+dx*t-dz/len*off),-627,627),z:clamp(Math.round(a.z+dz*t+dx/len*off),157,879)}
     addSegment(prev,dest,chain,chain==='east'?4.8:4.2);prev=dest
    }
   }
  }
  // Landmark sets are selected off the routes: a timber cabin with a real
  // furnished interior, a damaged lodge, a stone foreman's office, open
  // equipment stores, or a climbable ranger station. Foundations only
  // flatten these small immediate footprints, not the trails or the creek.
  const groups=[
   {name:'مخفر الغابة',type:['cabin','ruin','loft'],points:[[-23,680],[-19,678],[-15,690],[-79,669],[-94,680],[-78,719],[-95,723],[-32,699],[-5,639]]},
   {name:'كوخ الحارس',type:['cabin','store','ruin'],points:[[-40,605],[-19,589],[65,619],[83,614],[91,598],[117,611],[136,610]]},
   {name:'مقلع الحجر',type:['ruin','loft','store'],points:[[-318,765],[-341,760],[-390,756],[-402,782],[-389,838],[-326,841],[-518,733],[-555,729],[-571,673]]},
   {name:'محطة الفحم',type:['cabin','loft','store'],points:[[-280,437],[-296,418],[-218,429],[-222,379],[-279,376],[-335,299],[-336,276]]},
   {name:'مستودع الحطابين',type:['store','cabin','loft'],points:[[171,804],[210,805],[228,772],[379,762],[425,769],[442,805],[537,719],[580,714],[591,668]]},
   {name:'مأوى القرية',type:['cabin','ruin','loft'],points:[[-72,480],[-68,442],[-65,414],[-4,405],[33,418],[67,446],[206,468],[192,478]]},
   {name:'نقطة المسح',type:['loft','store','ruin'],points:[[377,187],[393,180],[407,214],[540,238],[555,257],[592,267],[461,377],[474,392]]}
  ]
  for(let i=0;i<groups.length;i++){
   const group=groups[i];let n=0
   for(const [x,z] of group.points){
    if(n>=3)break
    const type=group.type[n],radius=type==='store'?7.8:8.6
    if(!available(x,z,radius)||nearForestTrail(x,z,radius+3.4))continue
    const q={x,z,r:radius,type,name:group.name,seed:EchoGround.hash(i,n,871)}
    landmarks.push(q);reserved.push({...q,r:radius+2});n++
    // A short approach to the front door. Existing major trails are
    // unaltered, but a newcomer can see the branching track.
    const near=segments.map(l=>({l,d:forestDistance(x,z+6,l)})).sort((a,b)=>a.d-b.d)[0]
    if(near&&near.d<31){
     const {a,b}=near.l,dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z+6-a.z)*dz)/(dx*dx+dz*dz),0,1)
     addSegment({x,z:z+6},{x:a.x+dx*t,z:a.z+dz*t},'cabin',2.5)
    }
   }
  }
  // Deliberate edge clusters, never a continuous fence. Tree/stone/log
  // silhouettes establish bends and local cover while gaps still allow
  // a player to leave a trail and roam freely.
  for(const [i,l] of segments.entries()){
   const dx=l.b.x-l.a.x,dz=l.b.z-l.a.z,len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/12))
   for(let j=0;j<n;j++)for(const side of [-1,1]){
    const s=EchoGround.hash(i*2+side,j,331),t=(j+.5)/n,off=(l.style==='arrival'?4.35:5.15)+s*1.85
    const x=l.a.x+dx*t-dz/len*off*side,z=l.a.z+dz*t+dx/len*off*side
    if(s>.86||!available(x,z,1.75)||nearForestTrail(x,z,3.35)||edges.some(e=>Math.hypot(e.x-x,e.z-z)<3.1))continue
    edges.push({x,z,yaw:Math.atan2(dx,dz),seed:s,type:s<.25?'rock':s<.54?'tree':s<.7?'hedge':'timber',style:l.style})
   }
   if(['quarry','lumber','west','east','mid'].includes(l.style)&&len>14&&i%17===4){
    const x=(l.a.x+l.b.x)*.5,z=(l.a.z+l.b.z)*.5
    // Short covered rest passages: overhead beam spans with wide feet
    // outside either side of the existing path. No creek crossing altered.
    if(!available(x,z,8)||shelters.some(q=>Math.hypot(q.x-x,q.z-z)<75))continue
    const horizontal=Math.abs(dx)>Math.abs(dz)
    const w=horizontal?6.4:7.8,d=horizontal?7.8:6.4
    if([-1,1].some(a=>[-1,1].some(b=>nearForestTrail(x+a*(w*.5-.21),z+b*(d*.5-.22),2.1))))continue
    shelters.push({x,z,horizontal,style:l.style,seed:EchoGround.hash(i,43,289)})
    reserved.push({x,z,r:7.2})
   }
  }
 }

 s.add(root)
 const sack=new T.IcosahedronGeometry(.5,1),pine=barkShape(true),crag=cragShape(),flint=new T.IcosahedronGeometry(.5,0)
 if(G.enhanced)G.densityField=dawnField()
 const air=dawnAtmosphere(G,root)
 const architecture=dawnBuildings(G),industry=dawnIndustry(G,architecture),smokes=dawnPlumes(G,root)
 const laneGable=story?new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]),{depth:1,bevelEnabled:false}):null
 if(laneGable)laneGable.translate(0,0,-.5)
 const laneRib=story?new T.TorusGeometry(1,.048,6,20,Math.PI):null
 const bio=G.enhanced?(G.bio=dawnGrove(G)):null
 if(bio){pine.userData.beyond=bio.near;pine.userData.range=bio.cap}
 const wild=dawnWilds(G),{pine:leaves,grass,fern,fir,reed,bracken,bush}=wild
 const bark=new T.MeshLambertMaterial({map:woodsMap('bark'),color:0x897d70})
 const deckPaint=paint(0x767771)
 deckPaint.map=rust.clone();deckPaint.map.repeat.set(3,22);deckPaint.map.needsUpdate=true
 const footway=wood.clone();footway.map=wood.map.clone();footway.map.repeat.set(1,12);footway.map.needsUpdate=true
 const stone=G.finish('rock_face_03',0x8b897d,.86,.04)
 const steel=paint(0x536069),red=paint(0x9b402c),roof=paint(0x434f51),cloth=G.finish('denim_fabric_03',0xbba679,.91,0)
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
  if(story){for(const l of lanes)stroke(l.a,l.b,l.kind==='local'?6:8);return}
  if(forestLayout){for(const l of forestLayout.segments)stroke(l.a,l.b,l.width);return}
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
 const village=story?[]:[[103,563],[149,551],[154,582],[109,591],[-122,451],[-126,487],[186,411],[145,432],[29,389],[-34,382],[-22,636],[-72,662],[-137,323],[-177,300],[431,541],[394,547]]
 const farms=story?[]:[[-237,661],[211,499],[-365,314],[324,695]]
 const foundry=story?[]:[[236,290],[-262,-607]]
 const plots=[...R.all,...(R.optional||[]),...(R.events||[]),...R.calls,...R.cuts,...R.cuts.map(a=>({x:a.exit[0],z:a.exit[1]})),
  ...village.map(([x,z])=>({x,z,r:11})),...farms.map(([x,z])=>({x,z,r:42})),
  ...foundry.map(([x,z])=>({x,z,r:26})),...floorRoutes.map(({x,z})=>({x,z,r:13,feather:8})),...corridor.map(({x,z,w,d})=>({x,z,r:Math.max(w,d)/2+1,feather:9})),...dockZones.map(({x,z,w,d})=>({x,z,r:Math.max(w,d)/2+3,feather:8})),...(forestLayout?.landmarks||[]).map(({x,z,r})=>({x,z,r:r+1.5,feather:7})),story?{...G.map.startPoint,r:18}:{x:0,z:920,r:32}]
 const terrain=dawnGround(G,root,soil,road,map,grain,{
  height:story?(x,z)=>DawnSeason.elevation(G.map,EchoGround.noise,x,z):EchoGround.island,plots,adjust:creek?EchoCreek.carve:undefined,
  hole:(x,z)=>story?dockZones.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.d/2):Math.abs(z)<40||x>2&&x<6&&Math.abs(z)<60,
  path:'muddy_tracks',normal:'muddy_tracks-normal',arm:'muddy_tracks-arm',second:'sparse_grass',shore:'coast_sand_rocks_02',
  road:story?(['city','capital','harbor','industry','airfield','prison','lab','fortress','underground'].includes(region)?'path*.92':'path*.25'):'(1.-smoothstep(-99.,-58.,site.y))*(1.-smoothstep(435.,470.,abs(site.x)))*(.68+.32*path)',
  coast:story?'0.':'smoothstep(632.,671.,abs(site.x)+grit.r*11.)',
  cover:'smoothstep(.42,.75,grit.r*.8+small.b*.43)'
 })
 const earth=terrain.earth
 if(creek)G.creek=EchoCreek.create(T,root,terrain.height,G.sky,hazeTint,hazeFall)
 // Cut a trench in both banks for the under-deck ramps.
 const ground=new T.PlaneGeometry(1,1);ground.rotateX(-Math.PI/2)
 const slabs=[]
 function bank(x,z,w,d,y=0,material=earth){
  const a=mesh(ground,x,y,z,w,1,d,material,root);a.earth=material===earth;a.receiveShadow=air.shadow;slabs.push(a)
  return a
 }
 const water=dawnRiver(root,nor,woodsMap('lichen'))
 if(story){bank(0,0,1,1,-100);if(region==='harbor'){bank(-755,0,200,1900,-1.5,water);for(const q of dockZones)bank(q.x,q.z,q.w+1.8,q.d+1.8,-.5,water)}}else{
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
 }
 const bridge=q=>!story&&Math.abs(q.z)<=60&&q.x>=-8&&q.x<=6
 function floor(q){
  if(story){const natural=terrain.height(q.x,q.z);return G.props?.floor(q,natural)??natural}
  const z=Math.abs(q.z)
  if(q.x>=2&&q.x<=6&&z<=60&& (z>=40||q.y<0))return -3.2*clamp((60-z)/24,0,1)
  if(Math.abs(q.x-29)<=2.5&&q.z>=76&&q.z<=98)return 8*(98-q.z)/22
  if(Math.abs(q.x-29)<=5&&q.z>=64&&q.z<=76)return 8
  const natural=terrain.height(q.x,q.z)
  return G.props?.floor(q,natural)??natural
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

 const fires=story?[]:[{x:-1.15,z:918.35,y:.1},{x:-5.26,z:32.59,y:2.25},{x:2.04,z:-26.83,y:2.29}]
 const camps=[]
 for(let q of sites.filter(q=>q.unit&&q.site!=='same')){
  const x=q.x+10,z=q.z+9
  camps.push({x,z,q})
  fires.push({x,z,y:.88})
 }
 const flagMats=story?[0x7d2525,0xc49837,0x397b50].map(color=>new T.MeshLambertMaterial({color})):null
 const stageFlags=story?G.map.stages.map(a=>{
  const y=terrain.height(a.x-5,a.z+6),base=new T.Group()
  base.position.set(a.x-5,y,a.z+6);root.add(base)
  box(0,2.25,0,.095,4.5,.095,steel,base)
  const flag=box(.58,3.83,0,1.16,.69,.035,flagMats[0],base)
  return {flag,stage:a.index}
 }):[]
 const cuts=R.cuts.flatMap(q=>[{...q,far:true},{...q,x:q.exit[0],z:q.exit[1],far:false}])
 const pipeline=dawnStream(G,root,air,{flint,crag,grass,fern,bush,leaves,pine,
  distantPine:wild.distantPine,distantFir:wild.distantFir})
 const visibility=dawnGrid(G),grid=visibility.grid
 function tile(i,j){
  const walls=[],roofs=[],covers=[],thickets=[],props=[],lights=[],smoke=[]
  const X=i*size,Z=j*size
  let grain=(Math.imul(i,193021)^Math.imul(j,413239)^71335^(story?Math.imul(G.index,733):0))>>>0
  const detail=()=>{grain=(Math.imul(grain,1664525)+1013904223)>>>0;return grain/4294967296}
  let seed=(Math.imul(i,115927)^Math.imul(j,79939)^90237^(story?Math.imul(G.index,13991):0))>>>0
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const owns=(x,z)=>x>=X&&x<X+size&&z>=Z&&z<Z+size
  let grounded=false
  const {draw,finish,section}=pipeline.batches((x,z)=>grounded?terrain.height(x,z):0)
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
   if(bio){
    bio.wall(draw,x,z,w,h)
    // Consume the original placement draws to retain all later sites.
    for(let i=0;i<16;i++)rng()
    return
   }
   for(let n=0;n<4;n++)for(let a of [-1,1])draw(sack,cloth,x+a*w*.238,h*(.125+n*.25),z+.049*Math.sin(n+x),w*.631,.403,1.09,rng()*.12,0,0,.8+rng()*.4)
  }
  const kit={draw,section,put,blockAt,obstacle,roofs,props,lights,shadow,label,flint,stone,steel,red,slate,blue,
   pine,bark,cloth,roof,post,owns,crag,sack,detail,rng,grass,reed,smoke}
  function building(x,z,kind,loft=false,skin={}){
   architecture.home(kit,x,z,kind,loft,skin)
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
   if(['house','clinic','ruin','station'].includes(k)){
    // Keep these exceptional layouts navigable with the existing real
    // stairs/upper-floor system. Rescue/clinic nodes remain single-level.
    const loft=story&&!buried&&(k==='ruin'||(k==='house'||k==='station')&&q.stage%3===1&&q.kind!=='rescue'&&q.kind!=='escort')
    building(x,z,k,loft,loft?{open:true,hideLabel:q.optional}:undefined)
   }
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
   }else if(k==='market')industry.market(kit,x,z)
   else if(k==='tent'){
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
    if(story&&buried){
     for(let j=0;j<5;j++)put(x-2,1.12+j*.19,z-1.46,1.23,.12,.087,j%2?steel:iron)
     put(x-2,2.03,z-1.47,.77,.25,.11,0x476859)
     for(let j=0;j<4;j++)put(x-2.48+j*.3,1.62,z-1.43,.096,.097,.075,j%2?red:light)
    }else{
     for(let a of [-1,1])put(x-2+a*.46,7,z-2,.12,14,.12,steel)
     for(let n=0;n<13;n++)put(x-2,1+n,z-2,1.37,.07,.07,stripe,0,0,n%2?.8:-.8)
     put(x-2,14,z-2,.22,.43,.22,light)
    }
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
    const positions=[[-7,12],[5,16],[14,-5],[-12,-9]]
    for(let i=0;i<positions.length;i++){
     const [u,v]=positions[i]
     if(!story||!nearLane(x+u,z+v,4.1)&&sites.every(other=>other===q||Math.hypot(other.x-x-u,other.z-z-v)>9))pile(x+u,z+v,i===1?1.19:i===2?1.24:1.1,i===1?4:3)
    }
   }
  }
  for(const [x,z] of farms)if(owns(x,z))industry.field(kit,x,z)
  for(const [x,z] of foundry)if(owns(x,z))industry.factory(kit,x,z)
  if(!story&&owns(0,918))cavern(0,918,true)
  if(!story&&owns(0,811)){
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
   props.push({type:'crate',x:x+4.73,y:.52,z:z-3.78,w:1.04,h:1.04,thick:.88})
   if(bio){
    bio.camp(draw,x,z)
    obstacle(x,.44,z,.71,.88,.71,steel,'steel')
    obstacle(x+3,.62,z-2,2,1.24,1.6,wood,'wood',true)
    continue
   }
   draw(round,red,x,.44,z,.73,.88,.73)
   for(let n=0;n<3;n++)draw(round,steel,x,.12+.34*n,z,.77,.07,.77)
   obstacle(x,.44,z,.71,.88,.71,steel,'steel')
   blockAt(x+3,.62,z-2,2,1.24,1.6,wood,'wood',true)
   for(let u of [-.78,.78])put(x+3+u,.62,z-2,.11,1.26,1.62,steel)
   put(x+3,.66,z-1.19,.65,.17,.08,0xf3ddab)
   put(x+3,.66,z-1.18,.17,.65,.08,0xf3ddab)
  }
  if(story){
   const empty=(x,z,r=15)=>sites.every(q=>Math.hypot(x-q.x,z-q.z)>r)
   // Terrain is flattened where these structures stand; their wall,
   // floor and roof pieces all use the same streamed physical proxies.
   grounded=true
   function buildPass(q){
    const {x,z,horizontal:h,side,length:L,depth:D,seed,mix}=q
    // local u runs along the street, local v points away from its centre
    const point=(u,v)=>({x:x+(h?u:side*v),z:z+(h?side*v:u)})
    const putLocal=(u,y,v,w,H,d,mat)=>{const p=point(u,v);put(p.x,y,p.z,h?w:d,H,h?d:w,mat)}
    const wallLocal=(u,y,v,w,H,d,mat,kind='stone',cover=false)=>{const p=point(u,v);blockAt(p.x,y,p.z,h?w:d,H,h?d:w,mat,kind,cover)}
    const tall=warehouse?5.4:buried?4.48:walled?4.1:3.55
    const facade=warehouse?(mix<.34?steel:mix<.67?slate:brick):buried?slate:walled?stone:mix<.32?brick:mix<.64?blue:slate
    const trim=warehouse?steel:buried?steel:walled?stone:wood
    if(naturalPass){
     // Uneven rock cuts, tree trunks and short dry-stone walls form the
     // outdoor passages without turning forests into indoor mazes.
     const alpine=region==='alpine',forest=region==='forest'
     for(let u=-L/2+1.8;u<L/2;u+=3.6){
      const a=point(u,.3),r=EchoGround.hash(Math.round(a.x),Math.round(a.z),43)
      if(forest||region==='snowtown'){
       const y=4.7+r*4.6,w=.31+r*.31
       if(bio){bio.tree(kit,a.x,a.z,w,y,r*6.28,0);bio.large(draw,a.x,a.z,y,Math.min(6,y*.68),r*6.28,.8+r*.2,0)}
       else draw(leaves,fir,a.x,.3,a.z,y*.72,y,y*.72,r*5)
       draw(pine,bark,a.x,-.14,a.z,w,y,w,r*6);obstacle(a.x,2,a.z,w,4,w,bark,'wood')
      }
      const v=point(u,1)
      if(alpine||forest&&r>.43||region==='snowtown'&&r>.53){
       const H=(alpine?3.4:1.94)+r*1.18
       draw(crag,stone,v.x,H*.38,v.z,h?3.9:3,H,h?3:3.9,r*2)
       obstacle(v.x,H*.46,v.z,h?3.1:2.5,H*.93,h?2.5:3.1,stone,'stone',true)
      }else if(!forest){
       // Interrupted old wall, capped individually rather than a single
       // long box. Height leaves views over the adjoining terrain.
       wallLocal(u,.82,1.24,3.42,1.64,.84,slate,'stone',true)
       putLocal(u,1.66,1.24,3.49,.18,.97,stone)
      }else{
       const b=point(u,1.5),w=1.9+r
       if(bio)bio.close(draw,'heath',b.x,-.03,b.z,w,w,w,r*6)
       else draw(bush,wild.leaves,b.x,.05,b.z,w,w,w,r*6)
       thickets.push({x:b.x,z:b.z,r:w*.64,h:w*.9})
      }
     }
     if(L>7&&mix>.51&&mix<.77){
      const q0=point(-L*.19,1.3)
      if(region==='forest'){
       draw(round,bark,q0.x,.39,q0.z,.65,3.55,.65,0,h?0:Math.PI*.5,h?Math.PI*.5:0)
       obstacle(q0.x,.42,q0.z,h?3.3:.57,.59,h?.57:3.3,bark,'wood',true)
      }else for(let k=0;k<6;k++){const a=point(-L*.38+k*.66,1.9);draw(flint,stone,a.x,.14,a.z,.48,.28,.41,k*.4)}
     }
     if(region==='plains'&&mix>.57&&L>8){
      // A timber field shelter, with a visible open front and table.
      const H=3.1
      for(const u of [-L*.43,L*.43])for(const v of [-1.5,1.5])wallLocal(u,H*.5,v,.16,H,.16,wood,'wood')
      wallLocal(0,.67,D*.5-.21,L,1.34,.28,wood,'wood',true)
      putLocal(0,H,0,L+.45,.16,D+.36,roof)
      roofs.push({x,z,w:q.w,d:q.d,y:terrain.height(x,z)+H})
     }
     return
    }
    if(buried||walled){
     const H=tall+(walled&&mix>.65?.8:0)
     wallLocal(0,H*.5,0,L,H,D,facade,walled?'stone':'steel',false)
     putLocal(0,H+.07,0,L+.11,.23,D+.28,trim)
     for(let u=-L*.43;u<L*.5;u+=3.45){
      const v=-D*.51
      putLocal(u,H*.5,v,.31,H,.27,trim)
      if(buried){
       putLocal(u,H-.42,v-.22,.8,.16,.34,steel)
       putLocal(u,H-.5,v-.36,.65,.085,.12,light)
      }
     }
     if(buried&&L>5)lights.push({x:x+(h?0:-side*.65),y:terrain.height(x,z)+H-.4,z:z+(h?-side*.65:0),power:7,color:mix>.5?0x9fb9a8:0xffc37e})
     return
    }
    // Buildings flanking streets: real door/window apertures and a modest
    // furnished interior, not a billboard facade or solid hollow cube.
    const high=warehouse?tall:mix>.81?8.05:mix>.45?6.8:tall
    const H=high,w=L*.5,d=D*.5,front=-d,back=d
    const damaged=!warehouse&&seed>.71&&mix<.7,pitched=!warehouse&&mix<.45,storefront=!warehouse&&seed<.27
    // Coarse street silhouette shares the same dimensions and openings
    // switch at the same threshold as the existing city buildings.
    section(x,z,false)
    putLocal(0,H*.5,0,L,H,D,facade)
    if(pitched){
     const rise=1.05+.3*seed
     for(const dir of [-1,1]){
      const a=point(0,dir*D*.25),slope=dir*side*Math.atan2(rise,D*.5)
      put(a.x,H+rise*.5,a.z,h?L+.55:Math.hypot(D*.5,rise)+.34,.16,h?Math.hypot(D*.5,rise)+.34:L+.55,architecture.tiles,0,h?slope:0,h?0:-slope)
      const g=point(dir*L*.5,0)
      draw(laneGable,facade,g.x,H,g.z,D,rise,.31,h?Math.PI/2:0)
     }
    }else putLocal(0,H+.13,0,L+.19,.26,D+.38,warehouse?architecture.sheet:roof)
    if(H>3.7)for(let u=-w+1.45;u<w-1;u+=2.9)putLocal(u,4.92,front-.19,1.51,1.8,.075,0x354147)
    putLocal(0,1.2,front-.19,1.91,2.4,.08,0x34362e)
    section(x,z,true)
    putLocal(0,.025,0,L,.05,D,warehouse?slate:wood)
    wallLocal(0,H*.5,back,L,H,.31,facade)
    for(const u of [-w,w])wallLocal(u,H*.5,0,.32,H,D,facade)
    const doorW=warehouse?Math.min(3.9,L*.46):2.05,doorH=warehouse?3.05:2.38
    // Two solid piers split by an open, modelled entrance.
    const opening=(warehouse&&mix>.52)?doorW:2.05
    for(const s of [-1,1]){
     const span=(L-opening)*.5,u=s*(opening+span)*.5
     const win=span>3.8&&!warehouse
     if(win){
      wallLocal(u,.52,front,span,1.04,.32,facade)
      wallLocal(u,2.95,front,span,1.0,.32,facade)
      const pane=storefront?2.45:mix>.6?1.48:1.86,edge=(span-pane)*.5
      for(const sign of [-1,1])wallLocal(u+sign*(pane+edge)*.5,1.69,front,edge,1.31,.32,facade)
      putLocal(u,1.04,front-.12,pane+.21,.16,.51,trim)
      for(const sign of [-1,1])putLocal(u+sign*pane*.48,1.73,front-.11,.085,1.35,.18,trim)
      putLocal(u,2.41,front-.12,pane+.23,.12,.32,trim)
      putLocal(u,1.73,front+.19,.06,1.28,.061,trim)
      if(!storefront&&seed<.49)for(const sign of [-1,1]){
       putLocal(u+sign*(pane*.5+.23),1.73,front-.21,.42,1.24,.14,wood)
       for(let yy=1.19;yy<2.29;yy+=.23)putLocal(u+sign*(pane*.5+.23),yy,front-.29,.42,.045,.085,steel)
      }
      if(damaged)for(let j=0;j<3;j++)putLocal(u+(j-1)*pane*.18,1.39+j*.24,front-.21,pane*.88,.091,.135,wood)

     }else wallLocal(u,Math.min(3.45,H)*.5,front,span,Math.min(3.45,H),.32,facade)
    }
    wallLocal(0,(H+doorH)*.5,front,opening,H-doorH,.32,facade)
    // Upper masonry, windows, ledges and rain-darkened skirting. The upper
    // volume is deliberately non-walkable, while the ground floor is real.
    if(H>3.7){
     if(damaged){
      for(let u=-w+.65;u<w-.4;u+=1.3){
       const rem=1.15+EchoGround.hash(Math.floor(x+u*33),Math.floor(z),66)*(H-4.65)
       wallLocal(u,3.44+rem*.5,front,1.28,rem,.34,facade)
      }
      putLocal(0,3.49,front-.06,L,.21,.37,wood)
      for(let u=-w+.9;u<w;u+=2.2)putLocal(u,4.21,front,.15,1.4,.33,wood)
     }else{
      wallLocal(0,(H+3.44)*.5,front,L,H-3.44,.32,facade)
      for(let u=-w+1.45;u<w-1;u+=2.9){
       const paneW=warehouse?1.75:mix>.8?1.24:1.51
       const yy=warehouse?4.42:4.81,paneH=warehouse?1.36:1.6
       putLocal(u,yy,front-.19,paneW,paneH,.075,seed>.74&&!damaged?0x9b8357:0x354147)
       putLocal(u,yy-paneH*.49,front-.26,paneW+.26,.17,.48,trim)
       putLocal(u,yy,front-.24,.076,paneH,.08,trim)
       putLocal(u,yy,front-.24,paneW,.071,.08,trim)
       if(warehouse){for(let v=yy-.48;v<yy+.56;v+=.31)putLocal(u,v,front-.25,paneW,.048,.052,steel);for(const k of [-.31,.31])putLocal(u+k,yy,front-.25,.054,paneH,.054,steel)}
       if(H>7.5){putLocal(u,6.9,front-.19,paneW,1.2,.075,0x354147);putLocal(u,6.3,front-.25,paneW+.18,.14,.35,trim);putLocal(u,6.9,front-.24,.069,1.19,.07,trim)}
      }
      if(!warehouse&&seed>.45&&L>9){
       wallLocal(0,3.67,front-.58,3.1,.22,1.15,slate)
       for(let u=-1.45;u<1.51;u+=.31)putLocal(u,4.09,front-1.04,.045,.7,.045,steel)
       putLocal(0,4.44,front-1.04,3.15,.065,.065,steel)
       for(const u of [-1.4,1.4])putLocal(u,4.44,front-.51,.06,.06,1.12,steel)
      }
     }
     putLocal(0,3.48,front-.17,L+.13,.13,.44,trim)
    }
    for(const k of [-1,1])putLocal(k*(opening*.5-.07),doorH*.5,front-.07,.13,doorH,.46,trim)
    putLocal(0,doorH,front-.11,opening+.23,.16,.51,trim)
    putLocal(0,.063,front-.35,opening+.4,.126,.8,slate)
    wallLocal(0,H-.08,0,L,.16,D,warehouse?steel:wood,warehouse?'steel':'wood')
    if(pitched){
     const rise=1.05+.3*seed
     for(const dir of [-1,1]){
      const a=point(0,dir*D*.25),slope=dir*side*Math.atan2(rise,D*.5)
      put(a.x,H+rise*.5,a.z,h?L+.55:Math.hypot(D*.5,rise)+.34,.16,h?Math.hypot(D*.5,rise)+.34:L+.55,architecture.tiles,0,h?slope:0,h?0:-slope)
      const g=point(dir*L*.5,0)
      draw(laneGable,facade,g.x,H,g.z,D,rise,.31,h?Math.PI/2:0)
     }
     putLocal(w*.45,H+1.43,d*.24,.63,1.25,.61,brick)
     putLocal(w*.45,H+2.03,d*.24,.76,.17,.74,slate)
    }else if(!damaged){
     putLocal(0,H+.13,0,L+.19,.26,D+.38,warehouse?architecture.sheet:roof)
     for(const dir of [-1,1])putLocal(0,H+.33,dir*d,L+.21,.38,.29,facade)
     for(const u of [-w,w])putLocal(u,H+.33,0,.29,.38,D,facade)
     if(warehouse||seed>.43){
      putLocal(w*.48,H+.57,d*.3,1.02,.88,.8,steel)
      putLocal(w*.48,H+1.02,d*.3,1.15,.13,.89,roof)
      for(let v=-.29;v<.3;v+=.13)putLocal(w*.48,H+.59,d*.3+v,1.04,.053,.045,iron)
     }
    }else{
     for(let u=-w+.43;u<w;u+=.86)putLocal(u,H-.15,0,.15,.23,D,wood)
     putLocal(-w*.52,H+.05,0,L*.38,.19,D,roof)
    }
    roofs.push({x,z,w:q.w,d:q.d,y:terrain.height(x,z)+H})
    for(let u=-w+1;u<w;u+=2.7)putLocal(u,H-.24,front-.16,.17,.24,.42,trim)
    putLocal(0,.17,back-.22,L,.35,.5,slate)
    if(warehouse){
     for(let u=-w+.7;u<w;u+=1.7)putLocal(u,H*.49,back-.23,.15,H*.95,.23,steel)
     for(const v of [-d+.65,d-.65])putLocal(0,H-.38,v,L,.25,.25,steel)
     if(L>7){wallLocal(-w+1.2,.73,back-.91,1.5,1.46,1.04,wood,'wood',true);putLocal(-w+1.2,1.51,back-.91,1.6,.12,1.06,steel)}
    }else if(L>7){
     wallLocal(w-1.15,.55,back-.83,1.33,1.1,1.05,wood,'wood',true)
     putLocal(w-1.15,1.13,back-.83,1.4,.12,1.13,wood)
    }
    const lamp=point(0,-d-.27)
    putLocal(0,doorH+.34,front-.22,.42,.31,.18,steel)
    putLocal(0,doorH+.27,front-.33,.33,.12,.17,light)
    if(mix>.35){
     const end=point(0,-d-4.2)
     lights.push({...lamp,y:terrain.height(x,z)+doorH+.21,power:warehouse?8:3.7,color:0xffcc84,beam:{x:end.x,y:terrain.height(end.x,end.z)+.06,z:end.z,radius:warehouse?1.95:1.32}})
    }
    if(warehouse&&mix>.6&&L>7){
     for(const u of [-w+.7,w-.7])wallLocal(u,.72,front-.77,1,1.44,.76,steel,'steel',true)
    }
    if(L>7&&(!warehouse&&storefront||warehouse&&mix>.48)){
     const names=warehouse?['مخزن','المرفأ','ورشة','المستودع']:['المخبز','البريد','المقهى','السوق']
     putLocal(0,doorH+.38,front-.31,Math.min(3.25,L*.48),.53,.12,label(names[Math.floor(seed*4)]))
     if(storefront){putLocal(0,doorH+.03,front-.69,Math.min(L*.85,6.4),.15,1.36,red);for(const u of [-2.55,2.55])putLocal(u,doorH-.11,front-.74,.13,.29,1.21,steel)}
    }
    if(warehouse){
     // Exterior service pipes, braces and a drain; use the same material
     // library as the existing industrial set.
     for(const yy of [3.87,4.23]){
      const a=point(0,front-.22)
      if(h)draw(round,steel,a.x,yy,a.z,.15,L*.93,.15,0,0,Math.PI*.5)
      else draw(round,steel,a.x,yy,a.z,.15,L*.93,.15,0,Math.PI*.5,0)
      for(let u=-w+1;u<w;u+=2.3)putLocal(u,yy,front-.22,.14,.31,.3,iron)
     }
     putLocal(w-.45,1.85,front-.24,.18,3.7,.2,steel)
     putLocal(w-.45,3.77,front-.24,.34,.17,.34,steel)
    }else{
     putLocal(w-.39,H*.5,front-.23,.11,H,.127,steel)
     putLocal(w-.39,.26,front-.34,.14,.19,.25,steel)
     if(damaged)for(let j=0;j<7;j++){
      const a=point(-w+1+(j%3)*.38,front-.52-Math.floor(j/3)*.31)
      draw(crag,slate,a.x,.13+.07*(j%3),a.z,.38+.07*j,.29+.05*(j%3),.34,.35*j)
     }
    }
    section(x,z,null)
   }
   for(const q of corridor)if(owns(q.x,q.z))buildPass(q)
   for(const q of dockZones)if(owns(q.x,q.z)){
    const {x,z,w,d}=q
    for(const side of [-1,1]){
     blockAt(x+side*w*.5,.34,z,.82,.68,d+.8,slate,'stone')
     blockAt(x,.34,z+side*d*.5,w+.8,.68,.82,slate,'stone')
     put(x+side*w*.5,.73,z,1.02,.15,d+1.02,steel)
     put(x,.73,z+side*d*.5,w+1.02,.15,1.02,steel)
     for(let u=-d*.43;u<d*.47;u+=4){
      draw(round,iron,x+side*(w*.5+.75),.37,z+u,.51,.75,.51)
      draw(round,steel,x+side*(w*.5+.75),.78,z+u,.65,.14,.65)
      put(x+side*(w*.5+1.06),1.22,z+u,.09,1.05,.09,steel)
      if(u+4<d*.47)put(x+side*(w*.5+1.06),1.73,z+u+2,.075,.078,4,steel)
     }
    }
    for(let k=0;k<6;k++)put(x-w*.42+k*.65,.16,z+d*.5+1.39,.57,.32,2.16,wood)
    post(x+w*.5+2,z+d*.5+2,'رصيف الميناء')
   }
   for(const q of floorRoutes)if(owns(q.x,q.z)){
    const {x,z,w,d,horizontal:h,kind}=q
    // Covered tunnel roofs, ceiling beams and lights alternate with
    // junction halls; travel remains through an open physical passage.
    const sectionSeed=EchoGround.hash(Math.round(x*7),Math.round(z*7),G.index*41)
    const along=h?w:d
    // A curved rib-vault inside the ceiling adds an identifiable tunnel
    // silhouette. All decorative ribs and panels stay above walk height;
    // the full outer slab and sidewalls own the physical envelope.
    if(buried&&(region==='underground'||kind!=='local'&&empty(x,z,8))){
     const H=4.6,rw=h?w+.4:10,rd=h?10:d+.4
     blockAt(x,H+.12,z,rw,.24,rd,steel,'steel')
     roofs.push({x,z,w:rw,d:rd,y:terrain.height(x,z)+H})
     const spring=2.23,radius=4.55,rise=2.2
     // Fill missing side spans up to the next junction or door. These
     // narrow physical pieces cannot intersect another reserved lane.
     if((region==='underground'||region==='tunnels')&&kind!=='local'){
      const part=Math.ceil(along/2.85),len=along/part
      for(let j=0;j<part;j++)for(const side of [-1,1]){
       const u=-along/2+(j+.5)*len,xx=x+(h?u:side*4.72),zz=z+(h?side*4.72:u)
       const w0=h?len+.04:.38,d0=h?.38:len+.04
       if(!empty(xx,zz,13)||nearLane(xx,zz,3.45)||nearLane(xx+(h?len*.48:0),zz+(h?0:len*.48),3.2)||nearLane(xx-(h?len*.48:0),zz-(h?0:len*.48),3.2))continue
       if(corridor.some(b=>Math.abs(b.x-xx)<(b.w+w0)*.5&&Math.abs(b.z-zz)<(b.d+d0)*.5))continue
       blockAt(xx,H*.5,zz,w0,H,d0,slate,'stone')
       put(xx,2.38,zz,h?w0:.53,.14,h?.53:d0,steel)
      }
     }
     for(let j=0;j<8;j++){
      const a=j*Math.PI/8,b=(j+1)*Math.PI/8,u=radius*Math.cos(a),v=radius*Math.cos(b),A=spring+rise*Math.sin(a),B=spring+rise*Math.sin(b),mid=(u+v)*.5,yy=(A+B)*.5,angle=Math.atan2(B-A,v-u)
      put(x+(h?0:mid),yy,z+(h?mid:0),h?along:Math.hypot(v-u,B-A)+.06,.17,h?Math.hypot(v-u,B-A)+.06:along,j%3===0?slate:steel,0,h?-angle:0,h?0:angle)
     }
     for(const t of [-along*.41,along*.41]){
      const xx=x+(h?t:0),zz=z+(h?0:t)
      draw(laneRib,steel,xx,spring,zz,radius,rise,.82,h?Math.PI/2:0)
      for(const side of [-1,1])put(xx+(h?0:side*radius),spring*.5,zz+(h?side*radius:0),h?.34:.28,spring,h?.28:.34,steel)
     }
     put(x,H-.27,z,h?.5:1.15,.08,h?1.15:.5,light)
     lights.push({x,y:terrain.height(x,z)+H-.42,z,power:7,color:sectionSeed>.45?0xaac7bd:0xe1ba7f})
    }else if(warehouse&&kind!=='local'&&sectionSeed>.46&&empty(x,z,8)){
     // Heavy cross-braced gantry and service pipes bridge the industrial
     // aisle. A player sees the overhead structure without a fake platform.
     const H=5.65,width=11.3,depth=sectionSeed>.73?along+.2:2.1
     if(sectionSeed>.73){
      blockAt(x,H,z,h?depth:width,.18,h?width:depth,architecture.sheet,'steel')
      roofs.push({x,z,w:h?depth:width,d:h?width:depth,y:terrain.height(x,z)+H})
     }
     for(const t of [-depth*.4,depth*.4]){
      const xx=x+(h?t:0),zz=z+(h?0:t),low=H-.97,high=H-.05
      for(const y of [low,high])put(xx,y,zz,h?.23:width,.21,h?width:.23,steel)
      for(let j=0;j<6;j++){
       const step=width/6,u=-width/2+(j+.5)*step,dy=(j%2?1:-1)*Math.atan2(high-low,step),L=Math.hypot(step,high-low)
       put(xx+(h?0:u),(low+high)*.5,zz+(h?u:0),h?.12:L,.12,h?L:.12,steel,0,h?-dy:0,h?0:dy)
      }
      for(const side of [-1,1]){
       const ux=xx+(h?0:side*5.47),uz=zz+(h?side*5.47:0)
       put(ux,low*.5,uz,.2,low,.2,steel)
       put(ux,low*.5,uz,.34,.16,.34,iron)
      }
     }
     for(const t of [-.4,.4])put(x+(h?t:0),H-.28,z+(h?0:t),h?.14:width,.15,h?width:.14,steel)
    }else if(walled&&kind!=='local'&&sectionSeed>.69&&empty(x,z,9)){
     // Masonry gateway: the opening is genuinely clear and framed in
     // stone, while the lintel and jambs have corresponding collision.
     const radius=4.6,spring=2.65,rise=1.62
     for(const side of [-1,1]){
      const xx=x+(h?0:side*radius),zz=z+(h?side*radius:0)
      blockAt(xx,spring*.5,zz,h?1.03:.76,spring,h?.76:1.03,slate,'stone')
      put(xx,spring,zz,h?1.27:.92,.25,h?.92:1.27,stone)
     }
     draw(laneRib,slate,x,spring,z,radius,rise,2,h?Math.PI/2:0)
     blockAt(x,spring+rise+.24,z,h?1.06:9.6,.48,h?9.6:1.06,slate,'stone')
     put(x,spring+rise+.54,z,h?1.23:9.85,.18,h?9.85:1.23,stone)
    }
    if(!naturalPass){
     if(buried)put(x,.018,z,w,.036,d,slate)
     else{
      // Raised pavement edges and lane surface seams are decorative,
      // shallow enough for the player and NPCs to cross freely.
      for(const s of [-1,1]){
       const xx=x+(h?0:s*3.6),zz=z+(h?s*3.6:0)
       put(xx,.045,zz,h?w:.18,.09,h?.18:d,slate)
       put(x+(h?0:s*4.01),.025,z+(h?s*4.01:0),h?w:.65,.05,h?.65:d,slate)
      }
      if(kind!=='local'&&warehouse)put(x,.032,z,h?w*.4:.075,.012,h?.075:d*.4,0x93866a)
      if(kind!=='local'&&empty(x,z,10)){
       const s0=EchoGround.hash(Math.round(x*2),Math.round(z*2),197)
       const side=s0<.5?-1:1,xx=x+(h?0:side*3.8),zz=z+(h?side*3.8:0)
       // Edge dressing leaves the central road fully walkable.
       for(let j=0;j<6;j++){
        const a=(j-2.5)*.56,b=Math.sin(j*2.3)*.3
        draw(flint,j%3?slate:wood,xx+(h?a:b),.045+(j%3)*.025,zz+(h?b:a),.23+.07*(j%4),.09+.04*(j%3),.31,j*.7)
       }
       if(s0>.46&&s0<.75){
        blockAt(xx,.42,zz,h?1.15:.72,.84,h?.72:1.15,wood,'wood',true)
        for(const k of [-.38,.38])put(xx+(h?k:0),.42,zz+(h?0:k),h?.085:.78,.89,h?.78:.085,steel)
       }
       if(s0>.81&&s0<.91&&!h)truck(x+side*3.22,z,true)
       if(s0>.68&&s0<.8&&['harbor','industry','city','capital','airfield'].includes(region)){
        // Wires across the street, high above the player's walkable space.
        for(const side of [-1,1]){
         const ux=x+(h?0:side*4.57),uz=z+(h?side*4.57:0)
         put(ux,2.55,uz,.14,5.1,.14,steel)
         put(ux,4.85,uz,h?.48:.14,.15,h?.14:.48,wood)
        }
        for(let j=0;j<4;j++){
         const a=-4.57+j*2.285,b=a+2.285,y=4.89-.42*(1-Math.pow(a/4.57,2)),y2=4.89-.42*(1-Math.pow(b/4.57,2)),m=(a+b)*.5,dy=Math.atan2(y2-y,b-a)
         for(let k=0;k<2;k++)put(x+(h?k*.27:m),(y+y2)*.5,z+(h?m:k*.27),h?.038:Math.hypot(b-a,y2-y),.038,h?Math.hypot(b-a,y2-y):.038,0x282b29,0,h?-dy:0,h?0:dy)
        }
       }
      }
     }
    }
   }
   for(const a of G.map.stages)if(owns(a.x,a.z)){
    post(a.x-2,a.z+5,'قطاع '+String(a.index+1).padStart(2,'0'))
    // Atmospheric street fixture at the existing signpost location. Pure
    // scenery; light never modifies visibility, collisions or NPC detection.
    if(!naturalPass&&region!=='underground'){
     const x=a.x-2,z=a.z+5
     put(x,3.44,z,.14,2.16,.14,steel);put(x+.33,4.45,z,.74,.17,.28,steel)
     put(x+.59,4.35,z,.33,.14,.24,light)
     const u=a.x+1.9,v=a.z+2.0
     lights.push({x:x+.59,y:terrain.height(x+.59,z)+4.30,z,power:12,color:0xc0d4e8,beam:{x:u,y:terrain.height(u,v)+.08,z:v,radius:2.2}})
    }
    // A small readable courtyard at each objective instead of a sprawling
    // field. Its surrounding architecture supplies enclosure and cover.
    if(region==='underground'){
     const H=5.35,w=23,d=23
     blockAt(a.x,H,a.z,w,.38,d,steel,'steel')
     roofs.push({x:a.x,z:a.z,w,d,y:terrain.height(a.x,a.z)+H})
     for(const side of [-1,1]){
      put(a.x+side*8.4,H-.41,a.z,.34,.51,d,steel)
      put(a.x,H-.39,a.z+side*8.4,w,.45,.35,steel)
      put(a.x+side*5,H-.64,a.z,1.45,.1,.28,light)
      lights.push({x:a.x+side*5,y:terrain.height(a.x,a.z)+H-.79,z:a.z,power:9,color:0xabc4b5})
     }
    }
    if(!naturalPass){
     for(const i of [-1,1])put(a.x+i*6.3,.027,a.z,1.2,.054,12.1,slate)
     put(a.x,.019,a.z,12,.038,11.6,warehouse?steel:slate)
    }
   }
   // Landscape distributions differ by chapter rather than showing
   // the prologue's fixed village/bridge in every scene.
   grounded=true
   for(let n=0;n<Math.round(12+wildness*68);n++){
    const x=X+rng()*size,z=Z+rng()*size
    if(!empty(x,z,15)||nearLane(x,z,11)||dockZones.some(q=>Math.abs(x-q.x)<q.w/2+2&&Math.abs(z-q.z)<q.d/2+2)||Math.hypot(x-G.map.startPoint.x,z-G.map.startPoint.z)<14)continue
    if(region==='underground'||region==='lab'&&n%2===0)continue
    const angle=rng()*6.28,h=6+rng()*11,w=.28+rng()*.45
    if(n%7===0||wildness<.21){
     if(['city','capital','industry','airfield','harbor','prison','fortress','lab'].includes(region)&&n%3===0&&empty(x,z,24)&&!nearLane(x,z,22)){
      building(x,z,region==='industry'?'ruin':'house',true)
     }else if(region==='alpine'||region==='forest'||region==='snowtown'||wildness>.3){
      draw(crag,stone,x,.5,z,2.3,1.8,2.5,angle)
      obstacle(x,.66,z,1.9,1.32,1.9,stone,'stone',true)
     }
     continue
    }
    if(rng()>wildness)continue
    if(bio){bio.tree(kit,x,z,w,h,angle,n);bio.large(draw,x,z,h,Math.min(12,h*.85),angle,.85+rng()*.25,n)}
    draw(pine,bark,x,-.12,z,w,h,w,angle);obstacle(x,3,z,w,6,w,bark,'wood')
    if(!bio)draw(leaves,fir,x,.5,z,h*.82,h,h*.82,angle)
    if(n%3===0){
     const q=x+1.6,v=z-1.1,scale=1.2+rng()
     if(bio)bio.close(draw,'heath',q,-.055,v,scale,scale,scale,angle)
     else draw(bush,wild.leaves,q,.05,v,scale,scale,scale,angle)
     thickets.push({x:q,z:v,r:scale*.6,h:scale*.9})
    }
    for(let j=0;j<3;j++){const u=x+Math.sin(angle+j)*1.7,v=z+Math.cos(angle+j)*1.7;draw(grass,reed,u,-.02,v,1.1,.8,1.1,angle+j)}
   }
   return {walls,roofs,covers,...finish(),thickets,props,lights,smoke}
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
  const outside=(x,z,extent)=>village.every(([u,v])=>Math.abs(u-x)>extent||Math.abs(v-z)>extent)&&(!forestLayout||forestLayout.landmarks.every(q=>Math.hypot(x-q.x,z-q.z)>q.r+Math.min(extent*.3,3)))
  const clear=(x,z,rad)=>outside(x,z,12.4)&&sites.every(q=>Math.hypot(x-q.x,z-q.z)>rad)&&cuts.every(q=>Math.hypot(x-q.x,z-q.z)>8)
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
    if(!owns(x,z)||foundry.some(([u,v])=>Math.abs(u-x)<24&&Math.abs(v-z)<24)||Math.abs(x)<16||Math.abs(x-Math.round(x/100)*100)<9||Math.abs(z-Math.round(z/100)*100)<9||!clear(x,z,19))continue
    if(rng()<.81)building(x,z,rng()<.61?'ruin':'house',true)
    else if(rng()<.6)truck(x,z)
    else pile(x,z)
   }
  }
  if(Z< -70)for(let x=-400;x<410;x+=100)for(let z=-842;z<-110;z+=47){
   if(owns(x+5.38,z)&&clear(x+5.38,z,15))industry.street(kit,x+5.38,z)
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

  if(forestLayout){
   const {landmarks,edges,shelters}=forestLayout
   for(const q of landmarks)if(owns(q.x,q.z)){
    const {x,z,type,name,seed}=q
    // Existing physically navigable architecture supplies detailed doors,
    // window panes, furniture, stairs and real upper floors.
    if(type==='store'){
     const w=9.8,d=7.6,H=3.35
     put(x,.028,z,w,.056,d,wood)
     for(const a of [-1,1]){
      blockAt(x+a*w*.5,H*.5,z,.2,H,d,wood,'wood')
      for(let j=0;j<4;j++)put(x+a*w*.51,.47+j*.76,z,.09,.09,d,steel)
      for(const b of [-1,1])blockAt(x+a*w*.48,H*.5,z+b*d*.45,.34,H,.39,bark,'wood')
     }
     blockAt(x,H*.5,z-d*.5,w,H,.23,wood,'wood')
     put(x,H,z,w+.8,.27,d+1.0,architecture.sheet)
     obstacle(x,H,z,w,.27,d,wood,'wood')
     roofs.push({x,z,w,d,y:H})
     for(let j=-3;j<=3;j++)put(x+j*1.38,H-.34,z,.15,.18,d,wood)
     for(let j=0;j<3;j++){
      const u=x-1.6+j*1.4,v=z-2.7
      blockAt(u,.57,v,1.2,1.14,1.03,wood,'wood',true)
      for(const t of [-.41,.41])put(u+t,.57,v,.09,1.15,1.04,steel)
     }
     props.push({type:'crate',x:x+3,y:.56,z:z+.81,w:1.09,h:1.12,thick:1.03})
     put(x,H-.47,z+d*.5+.13,3.24,.61,.13,label(name))
     put(x,2.56,z-.26,.56,.12,.23,light);lights.push({x,y:2.49,z,power:6.3,color:0xffc68d})
    }else{
     const kind=type==='ruin'?'ruin':'house',loft=type==='loft'
     building(x,z,kind,loft,{width:loft?5:4.4,wall:type==='ruin'?slate:wood,roof:seed>.42?architecture.tiles:architecture.sheet,flat:false,lit:seed>.35,open:true,name,trim:wood})
    }
    // Small outdoor working yard, tool chest, stacked timber and a
    // lantern, with a visibly open approach straight to the door.
    const side=seed>.5?1:-1
    for(let j=0;j<4;j++){
     const u=x+side*(5.9+j*.16),v=z-3.2+j*.67
     draw(round,bark,u,.46+j*.19,v,.43,2.1,.43,0,Math.PI*.5,0)
    }
    blockAt(x+side*6.45,.36,z+1.4,1.19,.72,.84,wood,'wood',true)
    put(x+side*6.45,.77,z+1.4,1.29,.11,.91,steel)
    post(x-side*5.65,z+6.4,name)
    put(x-side*5.65,1.47,z+6.4,.19,.31,.15,light)
    lights.push({x:x-side*5.65,y:1.48,z:z+6.4,power:3,color:0xffbc72,
     beam:{x:x-side*5.65,y:terrain.height(x-side*5.65,z+4.15)+.08,z:z+4.15,radius:.7}})
   }
   grounded=true
   for(const q of edges)if(owns(q.x,q.z)){
    const {x,z,yaw,type,seed}=q
    if(type==='rock'){
     const w=2.05+seed*3.8,H=1.05+seed*4.3
     draw(crag,stone,x,H*.38,z,w,H,w*.86,yaw+.49)
     obstacle(x,H*.42,z,w*.72,H*.88,w*.65,stone,'stone',true)
     for(let j=0;j<3;j++)draw(flint,stone,x+Math.cos(yaw+j)*1.12,.09,z+Math.sin(yaw+j)*1.12,.38+.15*j,.24,.44,j*.8)
    }else if(type==='tree'){
     const h=6.8+seed*9,w=.37+seed*.28
     if(bio){bio.tree(kit,x,z,w,h,yaw,0);bio.large(draw,x,z,h,Math.min(11,h*.78),yaw,.86+seed*.19,0)}
     else draw(leaves,fir,x,.2,z,h*.8,h,h*.8,yaw)
     draw(pine,bark,x,-.12,z,w,h,w,yaw);obstacle(x,3,z,w,6,w,bark,'wood')
     if(bio)bio.close(draw,'bracken',x+.59,-.02,z-.55,1.4,1.12,1.27,yaw)
    }else if(type==='hedge'){
     for(let j=0;j<3;j++){
      const u=x+Math.sin(yaw)*(j-1)*.78,v=z+Math.cos(yaw)*(j-1)*.78,scale=1.3+seed*.75
      if(bio)bio.close(draw,j===1?'heath':'bracken',u,-.04,v,scale,scale,scale,yaw+j)
      else draw(bush,wild.leaves,u,.02,v,scale,scale,scale,yaw)
      thickets.push({x:u,z:v,r:scale*.57,h:scale*.85})
     }
    }else{
     // Old stacked logs and broken fence ends, not artificial barricades.
     for(let j=0;j<3;j++)draw(round,bark,x,.24+.32*j,z,.53,2.8,.53,0,Math.PI*.5,0)
     obstacle(x,.53,z,.79,1.06,2.65,bark,'wood',true)
     if(bio)bio.close(draw,'stump',x+.92,.0,z-.4,.67,.75,.67,yaw)
    }
   }
   for(const q of shelters)if(owns(q.x,q.z)){
    const {x,z,horizontal:h,style,seed}=q,w=h?6.4:7.8,d=h?7.8:6.4,H=3.4
    for(const a of [-1,1])for(const b of [-1,1]){
     const u=x+a*(w*.5-.21),v=z+b*(d*.5-.22)
     blockAt(u,H*.5,v,.37,H,.38,bark,'wood')
     put(u,H-1.02,v,.26,1.12,.26,steel)
    }
    put(x,H+.04,z,w+.6,.23,d+.57,style==='quarry'?architecture.sheet:architecture.tiles)
    obstacle(x,H+.04,z,w+.6,.23,d+.57,wood,'wood')
    roofs.push({x,z,w,d,y:terrain.height(x,z)+H})
    for(const a of [-1,1])put(x+(h?0:a*(w*.5-.25)),H-.28,z+(h?a*(d*.5-.25):0),h?w:.25,.28,h?.25:d,wood)
    for(let j=0;j<4;j++)put(x+(h?(j-1.5)*1.51:0),H-.23,z+(h?0:(j-1.5)*1.51),h?.18:w,.22,h?d:.18,wood)
    const xx=x+(h?0:3.4),zz=z+(h?3.4:0)
    put(xx,1.64,zz,.35,.34,.35,light)
    put(xx,1.86,zz,.45,.13,.43,steel)
    lights.push({x:xx,y:terrain.height(xx,zz)+1.64,z:zz,power:3.2,color:0xffc27e})
   }
  }
  grounded=true
  for(let t=0;t<86;t++){
   const x=X+rng()*size,z=Z+rng()*size
   if((z>38&&z<72&&Math.abs(x-z*.41)<9)||Math.abs(z)<46||Math.abs(x)<8||z< -90&&Math.abs(x)<440||z>887&&Math.abs(x)<12||!clear(x,z,20)||Math.abs(x)>652||
    forestLayout&&(nearForestTrail(x,z,3.6)||forestLayout.shelters.some(q=>Math.hypot(x-q.x,z-q.z)<7))||
    farms.some(([u,v])=>Math.abs(u-x)<30&&Math.abs(v-z)<30)||foundry.some(([u,v])=>Math.abs(u-x)<20&&Math.abs(v-z)<20)||
    Math.abs(x-29)<8&&z<104&&z>62)continue
   let w=.36+rng()*.42,h=7+rng()*12,angle=rng()*6.28
   if(t<9){
    if(bio){
     bio.close(draw,t%2?'slate':'gneiss',x,.21,z,.92,h*.088,.69,angle)
    }else draw(crag,stone,x,.18,z,2.1,h*.159,2.4,angle)
    obstacle(x,.64,z,1.56,1.32,1.71,stone,'stone',true)
   }else{
    if(bio)bio.tree(kit,x,z,w,h,angle,t)
    draw(pine,bark,x,-.12,z,w,h,w,angle)
    const span=Math.min(13.4,h*(.72+.23*detail()))
    const lift=.39+rng()*.94,tone=.73+rng()*.47
    if(bio)bio.large(draw,x,z,h,span,angle,tone,t)
    else draw(leaves,fir,x,lift,z,span,h*.994,span,angle,0,0,tone)
    obstacle(x,3,z,w,6,w,bark,'wood')
    if(!bio||!air.shadow)shadow(x+1.6,z-1.3,2.4,6.68,-.77)
    if(t%3===1){
     const width=1.42+detail()*2.78
     const u=x+Math.sin(angle)*1.53,v=z+Math.cos(angle)*1.53
     if(bio)bio.small(draw,u,v,width,angle+1.87,.96,1.32)
     else draw(leaves,fir,u,-.12,v,width,width,width,angle+1.87,0,0,.93)
     thickets.push({x:u,z:v,r:width*.234,h:width*.88})
     if(!bio)for(let a of [angle,angle+2,angle+4]){
      draw(round,bark,x+.36*Math.cos(a),.21,z+.36*Math.sin(a),w*.4,1.25,w*.39,-a,0,1.03)
     }
    }
   }
   for(let n=0;n<4;n++){
    let a=angle+n*1.57,v=1.1+rng()*.9
    const u=x+Math.sin(a)*v,wz=z+Math.cos(a)*v
    if(bio&&!n)bio.close(draw,'bracken',u,-.011,wz,v,v,v,a)
    else draw(n?grass:fern,n?reed:bracken,u,bio?-.012:-.04,wz,v,v,v,a)
   }
   if(t%5===0){
    let u=detail()*.75+.52
    if(bio)bio.close(draw,'heath',x+.72,-.064,z-.63,u,u,u,angle)
    else draw(bush,wild.leaves,x+.72,.06,z-.63,1.35*u,u*1.26,u*1.35,angle)
    thickets.push({x:x+.72,z:z-.63,r:u*.69,h:u*1.24})
   }
   for(let n=0;n<4;n++)draw(flint,stone,x+rng()*3,.024,z-rng()*3,.22,.14,.26,rng()*6)
  }
  // Narrow the open road into two wet ruts between loose clusters of
  // grass, stones and saplings. These props never change the collision grid.
  if(Z>=0)for(let k=0;k<[78,126,202,253,307][G.prefs.vegetation];k++){
   const x=X+detail()*size,z=Z+detail()*size
   if(z<56||Math.abs(x)>647||forestLayout&&nearForestTrail(x,z,1.65)||!outside(x,z,7.6)||farms.some(([u,v])=>Math.abs(u-x)<26&&Math.abs(v-z)<26)||foundry.some(([u,v])=>Math.abs(u-x)<18&&Math.abs(v-z)<18)||sites.some(q=>Math.abs(x-q.x)<9.7&&Math.abs(z-q.z)<7.41)||Math.abs(x)<2.55||Math.abs(x-29)<5&&z<101||z>904&&Math.abs(x)<8)continue
   const angle=detail()*6.28,b=detail()
   const n=G.prefs.vegetation<2?2:3
   for(let j=0;j<n;j++){
    const w=.48+detail()*.78,u=x+Math.cos(angle+j)*.53,v=z+Math.sin(angle+j)*.81
    draw(grass,reed,u,-.024,v,w*1.62,w*(b<.5?.91:.53),w*1.58,angle+j,0,0,.81+detail()*.45)
   }
   if(bio)bio.roadside(draw,x,z,angle,.81+.71*b,k)
   if(b>.885){
    if(bio)bio.close(draw,'frond',x,-.021,z,1.2,.91,1.15,angle)
    else draw(fern,bracken,x,0,z,.97,.65,.97,angle)
   }
   if(k%4===1)draw(flint,stone,x,.024,z,.16+detail()*.27,.075,.22,angle)
   if(b<.077&&z>110&&Math.abs(x)>4.7&&clear(x,z,12)){
    const h=1.61+2.38*detail()
    if(bio)bio.small(draw,x,z,h,angle,1.06,1.27)
    else{
     draw(pine,bark,x,0,z,.109,h,.109,angle)
     draw(leaves,fir,x,-.19,z,1.34*h,h,1.34*h,angle,0,0,1.06)
    }
    thickets.push({x,z,r:h*.29,h:h*.81})
    shadow(x,z,2.11,2.32,0)
   }
  }
  return {walls,roofs,covers,...finish(),thickets,props,lights,smoke}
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
 let cell='',lastX=1e5,lastZ=1e5,roofs=[],covers=[]
 const firesPool=[]
 G.roomLights=dawnLamps(G,root)
 function load(){
  const a=Math.floor(p.x/size),b=Math.floor(p.z/size),key=a+','+b
  if(cell!==key){
   cell=key;lastX=1e5
   for(const [id,t] of tiles){
    const [x,z]=id.split(',').map(Number)
    if(Math.abs(x-a)>2||Math.abs(z-b)>2){
     pipeline.release(t);tiles.delete(id)
    }
   }
   for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
    const id=i+','+j
    if(!tiles.has(id))tiles.set(id,tile(i,j))
   }
  }
  if(Math.hypot(p.x-lastX,p.z-lastZ)<(bio?2.12:6)&&!G.props.reload)return
  lastX=p.x;lastZ=p.z
  pipeline.compact(tiles.values())
  roofs=[];covers=[];visibility.clear();solid.length=0;coverPlants.length=0
  solid.push(...slabs);terrain.load();visibility.fixed(solid)
  for(const t of tiles.values()){
   roofs.push(...t.roofs)
   for(const b of t.thickets)if((b.x-p.x)**2+(b.z-p.z)**2<156)coverPlants.push(b)
   for(const m of t.walls)visibility.register(m)
   covers.push(...t.covers.filter(a=>a.position.distanceTo(p)<71))
  }
  G.props.load([...tiles.values()].flatMap(t=>t.props))
  smokes.load([...tiles.values()].flatMap(t=>t.smoke))
  G.roomLights.load([...tiles.values()].flatMap(t=>t.lights))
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
  if(G.trial&&(Math.abs(x)>630||z<154||z>882))return false
  if(story&&dockZones.some(q=>Math.abs(x-q.x)<q.w/2+.25&&Math.abs(z-q.z)<q.d/2+.25))return false
  if(x< -684||x>684||z< -867||z>927||Math.abs(h-y)>.55)return false
  if(!story&&u<40&&(x< -7.45||x>5.57||h<0&&x<2.39))return false
  if(!story&&!G.data.done.gateB&&Math.abs(z+673)<.54&&x>166.5&&x<177.5)return false
  if(!story&&z<61&&!G.data.done.counter&&Math.abs(x)<9&&z>39)return false
  if(!story&&u<=60&&u>=40&&x>5.6&&x<6.29)return false
  if(G.props?.blocked(x,z,h,radius))return false
  for(let m of grid.get(Math.floor(x/5)*1000+Math.floor(z/5))||[]){
   let v=m.position,b=m.scale
   if(Math.abs(x-v.x)<b.x/2+radius&&Math.abs(z-v.z)<b.z/2+radius&&v.y+b.y/2>h+(m.landing?.28:.14)&&v.y-b.y/2<h+1.8)return false
  }
  return true
 }
 function openCrate(x,z,b){
  if(Math.hypot(x-p.x,z-p.z)<.87||Math.abs(terrain.height(x,z)-(b.position.y-b.scale.y/2))>.76)return false
  for(const m of grid.get(Math.floor(x/5)*1000+Math.floor(z/5))||[]){
   const a=m.position,v=m.scale
   if(Math.abs(x-a.x)<(v.x+b.scale.x)/2&&Math.abs(z-a.z)<(v.z+b.scale.z)/2&&a.y-v.y/2<b.position.y+.47)return false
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
  smokes.draw(t);G.roomLights.draw(p,t);undergrowthTime.value=t;duskShift.value=day
  if(story){const active=R.stageOf(G.data);for(const q of stageFlags)q.flag.material=flagMats[q.stage<active||R.ready(G.data)?2:q.stage===active?1:0]}
  wild.light(day);air.update(day,t,room(p.x,p.z)||bridge(p)&&p.y<0)
 }
 G.floor=floor;G.bridge=bridge;G.room=room
 G.atLookout=()=>!story&&p.z>=63&&p.z<=98&&Math.abs(p.x-29)<=5.2&&G.feet>.01
 G.shelter=q=>room(q.x,q.z)||bridge(q)&&q.y<0
 G.hideRain=G.shelter
 G.natural=()=>story?wildness:clamp((p.z+65)/160,0,1)
 G.onSoil=q=>story?wildness>.27:q.z>150||q.z>60&&Math.abs(q.x)>5
 function surface(u){
  if(creek&&EchoCreek.contains(u.x,u.z))return G.weather.settled>.68?'ice':'water'
  if(G.props?.isBrokenGlass(u))return 'glass'
  if(bridge(u))return u.y<-.24?'wood':'metal'
  if(story&&room(u.x,u.z))return buried?'stone':warehouse?'metal':'wood'
  if(G.atLookout()&&Math.abs(u.x-29)<5||room(u.x,u.z)&&u.z<895)return 'wood'
  if(!story&&Math.abs(u.x)>653)return Math.abs(u.x)>679?'water':'sand'
  if(G.onSoil(u)){
   if(G.enhanced&&G.weather.settled>.21)return 'snow'
   if(G.enhanced&&G.weather.dust>.42)return 'sand'
   return G.weather.ground>.25?'mud':'soil'
  }
  return 'stone'
 }
 function emitters(){
  const list=[]
  const add=(x,y,z,type)=>{if(Math.hypot(p.x-x,p.z-z)<46)list.push({x,y,z,type})}
  if(creek){const z=clamp(p.z,EchoCreek.z0,EchoCreek.z1),q=EchoCreek.shape(z);if(q.ends>.15&&G.weather.settled<.68)add(q.center,terrain.height(q.center,z)+.15,z,'water')}
  if(!story&&Math.abs(p.z)<64)add(p.x,-4,clamp(p.z,-36,36),'water')
  if((!story||region==='harbor')&&Math.abs(p.x)>644)add(Math.sign(p.x)*686,-1,p.z,'sea')
  if(story&&region==='harbor')for(const q of dockZones)add(clamp(p.x,q.x-q.w/2,q.x+q.w/2),-.3,clamp(p.z,q.z-q.d/2,q.z+q.d/2),'sea')
  for(const [x,z] of foundry)add(x+5,3,z,'factory')
  if(!story)add(-3,2,913,'drip')
  else if(['lab','underground','tunnels'].includes(region))for(const a of G.map.stages)add(a.x,2,a.z,'drip')
  for(const q of sites)if(q.site==='mill')add(q.x-1,1,q.z,'motor')
  return list.slice(0,3)
 }
 G.world={root,terrain,clear,openCrate,surface,emitters,layout:story?{corridor,floorRoutes,dockZones}:null,forestLayout,occluded:visibility.sight,concealment,obstructed,load,init,draw,camps,cuts,get covers(){return covers}}
}

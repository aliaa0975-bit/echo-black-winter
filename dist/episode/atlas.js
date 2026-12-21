// Distances are in metres. The atlas is the shared source for streamed
// streets, the paper map, civilians, patrols and objective navigation.
const ColdAtlas=(()=>{
 const stages=[["الثكنات","Barracks","اجمع فرقة الغراب وأنقذ الجرحى","Regroup with Raven and evacuate the wounded","05:46"],["الميناء","Harbour","احمِ عمال الرصيف مع دخول المدرّعات","Cover the dockers as the armour arrives","06:12"],["الحي القديم","Old quarter","أوصل العائلات إلى الملجأ","Get the families to shelter","06:43"],["انهيار الدفاعات","The breach","أنقذ وثائق الإجلاء وتراجع مع الفرقة","Save the evacuation records and fall back","07:16"],["المحطة","Railway station","أخرج القطار الأول قبل سقوط الوسط","Get the first train out before the centre falls","07:58"],["مخازن المرفأ","Warehouses","أنقذ البحّارة مع وصول رتل جديد","Rescue the sailors as enemy trucks arrive","08:32"],["جسر المدينة","City bridge","أنقذ طاقم قطار الإجلاء الثاني","Rescue the crew of the second train","09:06"],["الإجلاء","Evacuation","احمِ آخر قافلة ثم غادر بورت هافن","Protect the convoy and leave Port Haven","09:39"]]
 const orders=[
  ["mess",0,0,34,"shed","join",-1,"b02",1,"المطبخ","Mess hall","ابحث عن ميلر قرب المطبخ","Find Miller at the kitchen"],
  ["radio",0,17,83,"power","join",1,"b01",2,"اللاسلكي","Radio hut","أخرج دانيال من غرفة اللاسلكي","Get Daniel out of the radio hut"],
  ["ward",0,-21,126,"clinic","join",-1,"b04",2,"المستشفى الميداني","Field hospital","التحق بالمسعف ريـد","Reach Reed, the squad medic"],
  ["yard",0,4,178,"camp","hold",1,"b08",2,"ساحة التدريب","Drill yard","احمِ نقل الجرحى إلى العربة","Cover the stretcher party"],
  ["arms",0,37,203,"depot","supply",-1,"b07",2,"مخزن العتاد","Quartermaster","خذ مؤن الفرقة وبندقية الخدمة","Collect provisions and a service rifle"],
  ["west",0,-9,256,"square","rescue",-1,"b06",3,"الجناح الغربي","West wing","أخرج الحارس من تحت الأنقاض","Bring the guard out of the rubble"],
  ["work",0,-47,287,"garage","secure",1,"b09",2,"ورشة النقل","Motor pool","أمّن مخرج سيارات الإسعاف","Secure the ambulance exit"],
  ["gate",0,-6,350,"gate","defend",1,"b10",3,"بوابة الثكنات","Barracks gate","دافع عن البوابة وافتح طريق الميناء","Defend the gate and open the port road"],
  ["beacon",1,-5,412,"tower","signal",-1,"d01",2,"منارة الحوض","Lighthouse","أرسل إشارة للسفن","Signal the ships"],
  ["pier",1,23,475,"pier","rescue",-1,"d03",2,"رصيف الفحم","Coal pier","ساعد عامل الرافعة","Help the crane operator"],
  ["iron",1,-21,519,"wreck","armor",-1,"d02",3,"المصفحة","Armoured column","احمِ الحاجز من المصفحة","Defend the roadblock against the armoured car"],
  ["crane",1,21,572,"garage","power",-1,"d04",2,"رافعة الحوض","Dock crane","شغّل ونش العبّارة","Power the ferry winch"],
  ["customs",1,-9,632,"house","read",-1,"d08",2,"الجمارك","Customs office","خذ سجل مسافري العبّارة","Recover the ferry manifest"],
  ["ferry",1,17,687,"pier","escort",-1,"d05",3,"مرسى العبّارة","Ferry slip","رافق موظف الرصيف إلى العبّارة","Escort the attendant to the ferry"],
  ["port",1,-23,728,"square","hold",-1,"d06",3,"ساحة الميناء","Port square","احمِ آخر عمّال الميناء","Protect the last dock shift"],
  ["retreat",1,-51,779,"gate","defend",-1,"d07",2,"طريق الحي","Quarter road","غطِّ الانسحاب من الميناء","Cover the withdrawal from port"],
  ["flats",2,-47,853,"house","rescue",1,"r01",2,"دار المعلّم","Schoolmaster’s house","افتح الدار للعائلة العالقة","Get the family out of the house"],
  ["alley",2,-108,874,"market","secure",-1,"r02",3,"زقاق السوق","Market lane","أمّن الزقاق من الدورية","Clear the patrol from the lane"],
  ["water",2,-121,950,"well","escort",1,"r03",2,"بئر الحي","Old well","رافق العائلة حتى المخبز","Escort the family to the bakery"],
  ["bakery",2,-69,950,"shed","read",1,"r04",2,"المخبز","Bakery","طابق اسم الموظف بقائمة الناجين","Check the clerk against the survivor list"],
  ["dispensary",2,-63,1014,"clinic","rescue",-1,"r06",3,"مستوصف الحي","Infirmary","أَسعِف الممرّض المصاب","Treat the wounded orderly"],
  ["crossing",2,-134,1039,"wreck","hold",1,"r05",3,"ممر الإسعاف","Ambulance lane","غطِّ عبور سيارة الإسعاف","Cover the ambulance crossing"],
  ["refuge",2,-112,1105,"school","power",-1,"r08",2,"ملجأ المدرسة","School shelter","أعد إنارة الملجأ","Restore the shelter lights"],
  ["steps",2,-49,1149,"square","defend",-1,"r10",3,"مدخل الملجأ","Shelter entrance","أبقِ طريق الملجأ مفتوحاً","Keep the shelter road open"],
  ["wall",3,-26,1210,"ruin","hold",1,"f01",3,"السور الشمالي","North wall","ثبّت الدفاع عند السور","Hold the north wall"],
  ["watch",3,48,1251,"lookout","secure",1,"f04",3,"برج المراقبة","Watch post","أمّن الممر من تعزيزات العدو","Clear the relief column from the passage"],
  ["hall",3,53,1315,"station","read",1,"f02",3,"مبنى البلدية","Town hall","خذ أوراق البلدية المختومة","Collect the sealed papers"],
  ["exchange",3,-14,1314,"power","power",-1,"f03",2,"المقسم","Exchange","أعد الاتصال بالمحطة","Restore the station line"],
  ["convoy",3,-28,1399,"wreck","armor",-1,"f08",3,"ساحة البريد","Post square","أوقف المدرّعة عن ملاحقة القافلة","Protect the convoy from the armour"],
  ["files",3,49,1421,"depot","take",-1,"f05",3,"أرشيف الإجلاء","Evacuation archive","استرجع الصفحات المبعثرة","Retrieve the scattered pages"],
  ["rubble",3,80,1497,"ruin","rescue",1,"f09",2,"المغفر","Police post","ساعد الرسول المصاب","Help the wounded messenger"],
  ["line",3,20,1545,"toll","defend",1,"f10",4,"حاجز المحطة","Station checkpoint","أمّن تراجع الحامية","Cover the garrison’s retreat"],
  ["tickets",4,6,1613,"station","rescue",-1,"t01",2,"شباك التذاكر","Ticket hall","اعثر على ناظر المحطة","Find the station master"],
  ["baggage",4,-61,1661,"depot","supply",1,"t04",2,"الأمتعة","Luggage hall","اجمع أغطية للركاب","Gather blankets for the passengers"],
  ["platform",4,-16,1730,"rail","secure",1,"t02",3,"الرصيف الأول","Platform one","أخلِ مدخل الرصيف","Clear the platform entrance"],
  ["clock",4,-14,1801,"tower","signal",-1,"t03",2,"برج الساعة","Clock tower","أعلن وصول قطار الإجلاء","Announce the evacuation train"],
  ["station",4,-74,1834,"square","escort",1,"t09",3,"صالة الركاب","Concourse","رافق عائلات الحي إلى القطار","Escort families to the train"],
  ["switch",4,-39,1904,"power","power",1,"t05",2,"غرفة الإشارة","Signal cabin","شغّل إشارة المغادرة","Set the departure signal"],
  ["train",4,-1,1972,"rail","hold",1,"t06",4,"رصيف المغادرة","Departure platform","غطِّ مغادرة قطار الإجلاء","Protect the departing train"],
  ["centre",4,-3,2052,"gate","defend",-1,"t07",3,"وسط المدينة","City centre","انسحب إلى طريق المخازن","Cover the warehouse road"],
  ["store",5,-51,2110,"garage","secure",-1,"w01",3,"مدخل المخازن","Warehouse entrance","افتح ممراً بين الشاحنات","Clear a path through the trucks"],
  ["dock",5,16,2161,"pier","hold",-1,"w02",3,"حوض السفن","Ship basin","ادفع المهاجمين عن الرصيف","Hold the attackers off the quay"],
  ["cold",5,-17,2232,"depot","rescue",-1,"w03",3,"المخزن المبرّد","Cold store","أنقذ البحّارة المحاصرين","Free the trapped sailors"],
  ["coats",5,-72,2280,"shed","supply",1,"w04",2,"الخزّان","Locker room","خذ المعاطف للبحّارة","Find coats for the sailors"],
  ["sailor",5,-21,2350,"clinic","rescue",1,"w05",3,"نقطة الإنقاذ","First aid point","عالج ربان السفينة","Treat the ship’s captain"],
  ["slip",5,18,2417,"pier","escort",-1,"w06",3,"حوض النجاة","Lifeboat slip","رافق الناجين إلى القارب","Get the survivors to the boat"],
  ["slipway",5,-1,2497,"garage","hold",-1,"w07",3,"ورشة السفن","Boatyard","غطِّ القارب حتى يبتعد","Cover the lifeboat as it leaves"],
  ["north",5,-36,2601,"toll","defend",1,"w08",4,"رصيف الشمال","North quay","افتح طريق الجسر","Open the bridge road"],
  ["signal",6,0,2704,"tower","signal",-1,"j01",2,"منارة الجسر","Bridge signal","حذّر عمّال السكة","Warn the rail workers"],
  ["approach",6,0,2818,"gate","secure",-1,"j02",3,"رأس الجسر","Bridgehead","افتح مدخل الجسر","Clear the bridge entrance"],
  ["span",6,0,2890,"deck","hold",1,"j03",3,"العارضة الأولى","First span","غطِّ توقف القطار","Cover the train as it stops"],
  ["engine",6,0,2961,"deck","rescue",1,"j04",3,"القاطرة","Locomotive","اسحب السائق إلى الأمان","Bring the driver to safety"],
  ["gallery",6,0,3021,"deck","rescue",-1,"j06",2,"ممر الصيانة","Service gallery","ساعد عامل السكة أسفل الجسر","Help the rail worker below the bridge"],
  ["cabin",6,0,3081,"deck","take",1,"j09",3,"العربة الأخيرة","Rear carriage","خذ حقيبة الضابط","Collect the officer’s case"],
  ["east",6,0,3161,"deck","escort",1,"j07",3,"الممشى الشرقي","East walkway","أوصل الطاقم إلى نهاية الجسر","Escort the crew to the far end"],
  ["far",6,0,3259,"deck","defend",1,"j08",3,"الضفة الأخرى","Far bank","ادفع آخر هجوم عن الطاقم","Repel the attack on the crew"],
  ["exit",7,12,3351,"toll","hold",1,"x01",3,"حاجز الخروج","Exit post","غطِّ وصول الناجين","Cover the arriving survivors"],
  ["lantern",7,63,3417,"shed","power",-1,"x02",2,"فوانيس الطريق","Road lamps","شغّل مصابيح الممر","Light the passage"],
  ["old",7,15,3482,"market","secure",-1,"x03",3,"ساحة الرحيل","Departure square","افتح طريق الحافلات","Clear the bus lane"],
  ["case",7,-42,3530,"house","read",-1,"x05",2,"مكتب الضابط","Officer’s office","افحص أختام الحقيبة","Examine the seals on the case"],
  ["refit",7,-21,3611,"depot","supply",1,"x08",2,"خيمة الإغاثة","Relief depot","وزّع المؤن على المسافرين","Distribute supplies to travellers"],
  ["last",7,20,3667,"garage","escort",-1,"x04",3,"آخر حافلة","Last bus","رافق الركّاب إلى الحافلة","Escort the passengers to the bus"],
  ["avenue",7,64,3748,"wreck","hold",1,"x07",3,"مخرج المدينة","City limit","غطِّ انسحاب آخر حافلة","Cover the last bus"],
  ["raven",7,22,3821,"gate","defend",-1,"x09",3,"درب رافن","Raven road","اسحب فرقة الغراب من المدينة","Get Raven out of the city"]
 ]
 const byId={},places=[],goals=[],lanes=stages.map(()=>[]),edges=[],encounters=[],links=[],crates=[]
 let seed=7318491
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const at=(x,n)=>({x,z:-n})
 function station(id,lane,x,n,kind,name,verb='',what='',report='',entry='',force=0,slot=0){
  if(byId[id])throw Error(id)
  const site={id,lane,x,z:-n,kind,name,verb,what,entry,report,force,slot,index:places.length,ways:[]}
  const room=kind==='house'||kind==='clinic'||kind==='shed'||kind==='school'||kind==='power'||kind==='station'||kind==='depot'
  const side=slot||((site.index*5%7)<3?-1:1)
  const target=room?[side*8,-2]:kind==='grotto'?[side*9.5,.3]:kind==='pier'?[side*4,0]:
   kind==='signal'?[side*5,-2]:kind==='lookout'?[side*5,0]:kind==='toll'?[side*6,-.7]:
   kind==='deck'?[side*3.2,0]:kind==='end'?[0,-3]:kind==='gate'?[side*4.2,0]:[side*4.5,-1]
  site.side=side
  site.room=room
  site.focus={x:x+target[0],z:-n+target[1]}
  site.r=kind==='deck'?8.1:lane>=2?23.7:21
  if(kind==='base')site.r=21
  byId[id]=site;places.push(site)
  if(verb){goals.push(site);site.order=lanes[lane].length;lanes[lane].push(site)}
  return site
 }

 station('home',0,0,0,'base','معسكر الغراب').english='Camp Raven'
 for(const [id,lane,x,n,kind,verb,side,entry,count,name,english,what,how] of orders){
  let u=station(id,lane,x,n,kind,name,verb,what,'',entry,count,side)
  u.english=english;u.how=how
  if(['secure','hold','defend','armor','escort'].includes(verb))u.focus={x:x+(kind==='deck'?1.13:0),z:-n}
  if(id==='gallery')u.focus={x:-4.7,z:-3021}
  if(id==='engine')u.focus={x:4.412,z:-2961}
 }
 const radius={pine:10.7,hedge:12,track:8.8,short:8.1,tar:15.7,town:14.35,bridge:9.65,alley:8.2}
 let serial=0
 function route(a,b,kind,options={}){
  a=typeof a==='string'?byId[a]:a
  b=typeof b==='string'?byId[b]:b
  const lane=options.lane??Math.max(a.lane,b.lane)
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
  if(!(len>2))throw Error('Short edge '+a.id+' '+b.id)
  let count=Math.max(2,Math.ceil(len/34))
  const straight=kind==='bridge'||kind==='town'||kind==='alley'||kind==='tar'
  const amp=straight?0:Math.min(kind==='tar'?11:25,len*.134)*(random()<.5?-1:1)
  const side=random()>.5?1:-1
  let pts=[a],total=0,ds=[0]
  for(let k=1;k<=count;k++){
   const t=k/count
   const bend=amp*Math.sin(Math.PI*t)*(.65+Math.sin(t*6.283+side)*.84+.21*Math.cos(t*13.23))
   const q=k===count?b:{x:a.x+t*dx+bend*dz/len,z:a.z+t*dz-bend*dx/len}
   const prev=pts.at(-1)
   total+=Math.hypot(q.x-prev.x,q.z-prev.z);ds.push(total);pts.push(q)
  }
  const edge={a,b,kind,pts,length:total,ds,width:radius[kind],lane,id:serial++,...options}
  a.ways.push(edge);b.ways.push(edge);edges.push(edge)
  if(options.short)links.push(edge)
  return edge
 }
 function chain(names,kind,options){
  let group=names.split(' ')
  for(let i=1;i<group.length;i++)route(group[i-1],group[i],kind,options)
 }
 function extra(id,x,n,lane,kind='turn'){
  return station(id,lane,x,n,kind,'')
 }

 let prev=byId.home
 for(let u of goals){
  route(prev,u,u.kind==='deck'||prev.kind==='deck'?'bridge':u.lane===0||u.lane===2||u.lane===4?'town':'tar',{lane:u.lane})
  prev=u
 }
 // Local approach loops, rescue shortcuts and side streets.
 for(let ids of ['home radio','mess ward','yard west','ward work','beacon iron','iron customs','crane port',
 'retreat alley','alley bakery','water dispensary','dispensary refuge','steps wall','watch exchange',
 'exchange convoy','hall files','files line','tickets platform','baggage station','clock train',
 'switch centre','store cold','dock slip','cold sailor','sailor slipway','old exit','case last',
 'lantern old avenue','refit raven']){
  let a=ids.split(' ')
  for(let j=1;j<a.length;j++)if(!byId[a[j]].ways.some(e=>e.a===byId[a[j-1]]||e.b===byId[a[j-1]]))route(a[j-1],a[j],'alley')
 }
 for(let [id,x,z,u,v,kind] of [
 ['messLane',-45,85,'mess','ward','cut'],['millLane',54,278,'arms','gate','barricade'],
 ['quay',-65,607,'iron','ferry','cut'],['oldLane',-154,1007,'water','crossing','logs'],
 ['hotel',2,1246,'wall','hall','ruin'],['museum',-58,1490,'convoy','line','ruin'],
 ['yardLane',55,1821,'platform','train','ruin'],['fish',-96,2498,'coats','north','cut'],
 ['ramp',-51,2728,'north','approach','ruin'],['schoolLane',-31,3428,'exit','case','ruin'],
 ['lampLane',-54,3734,'refit','raven','ruin']]){
  let e=extra(id,x,z,byId[u].lane)
  e.style=kind
  chain(u+' '+id+' '+v,'alley')
 }
 // Index the stroked roads in 32 m cells. The exact same nearest-point
 // calculation supplies terrain weights, AI steering and the compass.
 const cellSize=32,key=(x,z)=>Math.floor(x/cellSize)+Math.floor(z/cellSize)*2048
 const cache=new Map(),areas=new Map()
 function add(map,obj,x1,z1,x2,z2){
  for(let dz=Math.floor(z1/cellSize);dz<=Math.floor(z2/cellSize);dz++)
   for(let dx=Math.floor(x1/cellSize);dx<=Math.floor(x2/cellSize);dx++){
    let k=dx+dz*2048
    if(!map.has(k))map.set(k,[])
    map.get(k).push(obj)
   }
 }
 for(let e of edges)for(let j=1;j<e.pts.length;j++){
  let a=e.pts[j-1],b=e.pts[j],dx=b.x-a.x,dz=b.z-a.z,len=e.ds[j]-e.ds[j-1]
  const seg={e,x:a.x,z:a.z,dx,dz,len,inv:1/(len*len),start:e.ds[j-1],idx:j}
  add(cache,seg,Math.min(a.x,b.x)-32,Math.min(a.z,b.z)-32,Math.max(a.x,b.x)+32,Math.max(a.z,b.z)+32)
 }
 for(let p of places)add(areas,p,p.x-36,p.z-36,p.x+36,p.z+36)
 function nearest(x,z,whole=false){
  const k=key(x,z)
  let min=Infinity,reach=Infinity,rx=x,rz=z,seg=null,u=0,side=0,area=null,spot=Infinity
  const sections=cache.get(k)
  if(sections)for(const f of sections){
   let ax=x-f.x,az=z-f.z,t=Math.max(0,Math.min(1,(f.dx*ax+f.dz*az)*f.inv))
   let ox=ax-f.dx*t,oz=az-f.dz*t,d=Math.sqrt(ox*ox+oz*oz)
   reach=Math.min(reach,d-f.e.width)
   if(d<min){min=d;seg=f;u=t;side=Math.sign(ox*f.dz-oz*f.dx);rx=x-ox;rz=z-oz}
  }
  const hubs=areas.get(k)
  if(hubs)for(let p of hubs){
   let d=(x-p.x)**2+(z-p.z)**2
   if(d<spot){area=p;spot=d}
   if(p.kind!=='turn')reach=Math.min(reach,Math.sqrt(d)-p.r)
  }
  if(!seg&&whole){
   // Only used by the map for a point well outside the chart.
   let best=places.reduce((a,b)=>(b.x-x)**2+(b.z-z)**2<(a.x-x)**2+(a.z-z)**2?b:a)
   return nearest(best.x,best.z)
  }
  return {d:min,x:rx,z:rz,side,area,rad:Math.sqrt(spot),reach,e:seg?.e,along:seg?seg.start+seg.len*u:0,seg}
 }
 function point(e,s,lateral=0){
  s=Math.max(0,Math.min(s,e.length))
  let i=1
  while(s>e.ds[i]&&i<e.pts.length-1)i++
  const a=e.pts[i-1],b=e.pts[i],d=e.ds[i]-e.ds[i-1],tx=(b.x-a.x)/d,tz=(b.z-a.z)/d
  return {x:a.x+tx*(s-e.ds[i-1])-tz*lateral,z:a.z+tz*(s-e.ds[i-1])+tx*lateral,tx,tz}
 }
 function buildPlan(site,open){
  const costs=new Map([[site,0]]),next=new Map(),pending=new Set([site])
  while(pending.size){
   let m=null,low=Infinity
   for(const p of pending)if(costs.get(p)<low){m=p;low=costs.get(m)}
   pending.delete(m)
   for(let e of m.ways){
    if(e.short&&!open)continue
    let q=m===e.a?e.b:e.a
    const cost=low+e.length
    if((costs.get(q)??Infinity)<=cost)continue
    costs.set(q,cost);next.set(q,e);pending.add(q)
   }
  }
  return {costs,next,site,open}
 }
 function guide(pos,plan,look=13,full=false){
  // Only the landings connect the road and lower path. Never point a player
  // through the retaining wall, even on the return from a missed rescue.
  if(onBridge(pos.x,pos.z)&&plan.site.kind==='deck'){
   const u=plan.site,lower=u.id==='gallery',target=u.focus,route=[{x:pos.x,z:pos.z}]
   const height=gallery(pos.x,pos.z),column=lower?-4.61:1.03
   if((pos.x< -2.35)!==lower){
    let at=pos.z
    if(gallery(-5,pos.z)<-.002){
     const crossings=[2848,2961,3081,3201,3282]
     let min=Infinity
     for(let z of crossings){
      const score=Math.abs(-z-pos.z)+Math.abs(target.z+z)+.032*Math.abs(pos.z+z)
      if(score<min){at=-z;min=score}
     }
    }
    if(Math.abs(at-pos.z)>1)route.push({x:pos.x< -2.35?-4.42:.25,z:at})
    route.push({x:column,z:at})
   }
   route.push(target)
   let total=0
   for(let i=1;i<route.length;i++)total+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z)
   return {route,distance:total,ahead:route[1]}
  }
  const p=nearest(pos.x,pos.z,true),e=p.e
  const a=(plan.costs.get(e.a)??Infinity)+p.along,b=(plan.costs.get(e.b)??Infinity)+e.length-p.along
  let to=a<b?e.a:e.b,dist=a<b?p.along:e.length-p.along
  const target=plan.site.focus,dd=Math.hypot(pos.x-target.x,pos.z-target.z)
  let ahead=dist>look?point(e,p.along+(to===e.b?look:-look)):null
  const route=[{x:pos.x,z:pos.z}]
  function trace(edge,from,until){
   if(!full)return
   let j=until>from?1:edge.ds.length-2,step=until>from?1:-1
   for(;j>0&&j<edge.ds.length-1;j+=step)if((edge.ds[j]-from)*step>0&&(edge.ds[j]-until)*step<0)route.push(edge.pts[j])
  }
  trace(e,p.along,to===e.b?e.length:0);route.push(to)
  if(p.d>8&&dist>12)ahead=point(e,p.along+(to===e.b?6:-6))
  for(let guard=0;to!==plan.site&&guard<places.length;guard++){
   const edge=plan.next.get(to)
   if(!edge)break
   const forward=edge.a===to
   if(!ahead&&dist+edge.length>look)ahead=point(edge,forward?look-dist:edge.length-(look-dist))
   trace(edge,forward?0:edge.length,forward?edge.length:0)
   to=forward?edge.b:edge.a;dist+=edge.length;route.push(to)
   if(ahead&&!full)break
  }
  route.push(target)
  if(dd<24||!ahead)ahead=target
  return {ahead,route,distance:dd<24?dd:Math.min(a,b)+p.d}
 }
 const f=(s)=>s.e?.kind
 function coverAt(x,z){
  const p=nearest(x,z)
  if(!p.e)return false
  return p.reach<0
 }

 const stops=[]
 for(let u of goals){
  const q={id:u.id,x:u.x,z:u.z,force:u.force,kind:u.kind,lane:u.lane,site:u,
   post:['tower','lookout','toll'].includes(u.kind),seed:Math.floor(random()*1e6),serial:u.index}
  encounters.push(q)
  let offset=u.kind==='deck'?1.68:-3.93*u.side
  if(u.order%2===0||u.verb==='supply'||u.kind==='deck')
    crates.push({id:u.id,x:u.x+offset,z:u.z+4.7,dept:u.lane,medical:u.order%4===2||u.room||u.kind==='deck'})
 }
 for(const e of edges){
  if(e.kind==='bridge'||e.length<81)continue
  const d=e.length*.5,p=point(e,d)
  if(nearest(p.x,p.z).rad<29||stops.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<35))continue
  let kind=['checkpoint','barricade','vans','wreck','break','checkpoint','barricade'][e.id%7]
  stops.push({...p,id:'block'+e.id,e,d,lane:e.lane,side:e.id%2?1:-1,kind})
 }
 // The left-hand deck is a covered service gallery with ramps up to the
 // transverse landings. No teleportation between levels.
 function onBridge(x,z){return z< -2848&&z> -3283&&Math.abs(x)<12}
 function gallery(x,z){
  if(!onBridge(x,z)||x> -2.35)return 0
  const n=-z
  const d=Math.min(Math.abs(n-2841),Math.abs(n-2961),Math.abs(n-3081),Math.abs(n-3201),Math.abs(n-3294))
  return -3.76*Math.min(1,Math.max(0,(d-12)/18))
 }
 return {stages,places,byId,edges,goals,lanes,encounters,stops,crates,links,nearest,guide,point,buildPlan,coverAt,onBridge,gallery}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=ColdAtlas

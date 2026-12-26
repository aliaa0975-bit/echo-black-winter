// A chapter is a complete local quest graph, not a copy of the prologue's
// objective names or checkpoint. Locations and environment profiles are
// independent from the forest sandbox and the original Before Dawn save.
const DawnSeason=(()=>{
 const data=typeof EchoSeasonData!=='undefined'?EchoSeasonData:require('./season-data.js')
 const old=typeof DawnRoute!=='undefined'?DawnRoute:require('./route.js')
 const profiles=[
 // biome, start hour, climate, tree cover, relief, architectural focus
 ['harbor',5.7,'harbor',.12,1.7,['house','station','market','ruin','station','mill','cover','clinic']],
 ['plains',7.1,'rain',.32,3.2,['cover','rock','truck','house','tent','mill','clinic','cover']],
 ['forest',5.15,'forest',1,8,['tent','rock','cave','station','station','house','mill','tent']],
 ['city',8.4,'city',.16,2,['ruin','house','market','clinic','house','market','house','clinic']],
 ['airfield',11.2,'dry',.08,1.3,['house','tent','ruin','mill','clinic','mill','cover','truck']],
 ['snowtown',8.05,'blizzard',.43,9,['cover','house','ruin','tent','clinic','house','market','truck']],
 ['tunnels',18.8,'underground',.05,.9,['house','station','cave','ruin','clinic','mill','market','cover']],
 ['industry',14.6,'industry',.09,2.4,['mill','truck','mill','ruin','station','mill','house','cover']],
 ['prison',7.6,'cold',.26,9.5,['cover','tent','market','house','clinic','house','truck','cover']],
 ['lab',9.35,'cold',.09,8,['rock','house','mill','house','radio','house','mill','clinic']],
 ['capital',6.9,'city',.12,1.7,['ruin','house','house','market','clinic','radio','market','cover']],
 ['plains',10.5,'rain',.44,4,['cover','truck','tent','house','cover','house','station','cover']],
 ['alpine',16.2,'blizzard',.37,13,['rock','rock','cover','tent','clinic','cave','market','cover']],
 ['fortress',13.4,'cold',.22,5.2,['cover','market','house','tent','clinic','market','house','cover']],
 ['underground',23,'underground',0,.15,['cave','house','clinic','radio','mill','mill','clinic','cover']]
 ]
 // Layouts are eight authored sector centers per chapter. All use the
 // same metre-based physics; no overlapping stage footprints.
 const layouts=[
 [[-210,610],[-370,405],[-205,190],[75,105],[240,-140],[390,-325],[65,-480],[-210,-675]],
 [[-460,585],[-230,440],[40,510],[245,250],[440,30],[255,-235],[-70,-460],[-330,-650]],
 [[-240,680],[-460,510],[-180,345],[110,430],[370,230],[410,-40],[140,-270],[-130,-455]],
 [[-330,545],[-100,380],[180,440],[400,205],[210,-35],[-80,-210],[-335,-445],[-115,-685]],
 [[-415,610],[-150,500],[130,350],[410,420],[365,75],[95,-180],[-240,-400],[-405,-660]],
 [[-230,630],[-430,420],[-185,220],[80,340],[350,100],[290,-185],[20,-405],[-180,-660]],
 [[-300,600],[-20,480],[260,330],[430,105],[270,-125],[-10,-190],[-300,-410],[-100,-670]],
 [[-425,515],[-190,630],[80,390],[340,255],[420,-40],[190,-245],[-130,-440],[-395,-625]],
 [[-300,635],[-80,475],[200,520],[410,275],[185,25],[-50,-220],[-290,-400],[-415,-650]],
 [[-420,650],[-165,420],[110,540],[350,315],[410,15],[140,-245],[-165,-405],[-335,-650]],
 [[-360,630],[-110,390],[165,465],[430,210],[280,-100],[10,-285],[-270,-455],[-430,-680]],
 [[-470,560],[-210,390],[55,560],[330,330],[420,30],[210,-205],[-85,-435],[-390,-670]],
 [[-365,665],[-145,478],[150,540],[390,290],[275,55],[20,-195],[-250,-440],[-430,-650]],
 [[-440,610],[-185,435],[115,530],[385,265],[430,-45],[135,-255],[-135,-475],[-390,-690]],
 [[-325,580],[-90,405],[170,530],[380,295],[305,15],[45,-200],[-205,-425],[-370,-640]]
 ]
 // Explicit choices for the GDD's three principal puzzles. They are
 // fictional documentary/card puzzles and require no external knowledge.
 const quizzes=[
 [['اختر شعار الميناء','مرساة','غراب','ثلج'],['رتّب البطاقات 3،1،2','1،2،3','3،2،1','2،1،3'],['الغراب قبل الثلج والمرساة بعد الثلج','غراب،ثلج،مرساة','ثلج،غراب،مرساة','مرساة،ثلج،غراب']],
 [['اختر صندوق الخبز','خبز','ماء','دواء'],['اجمع 4 و7 و2','13','12','15'],['أ=4، ب=2، ج=7. اقرأ ج أ ب','742','427','724']],
 [['طابق شارة الشجرة','شجرة','نجمة','مفتاح'],['رتب مواعيد القطارات','08:00،09:00،11:00','11:00،09:00،08:00','09:00،08:00،11:00'],['الشهادة أ: الضابط فالك. ب: الضابط فالك. ج: الضابط رين. اختر الاسم المشترك.','فالك','رين','بلاك']],
 [['اختر شارة المستشفى البيضاء','هلال أبيض','نجمة سوداء','مرساة زرقاء'],['الجدول: ندى=12، عمر=15، سامي=19. اختر المطابقة','ندى 12، عمر 15، سامي 19','ندى 15، عمر 19، سامي 12','ندى 19، عمر 12، سامي 15'],['أ يحمل ختم 12؛ ب يحمل 21؛ المرجع 21','السجل ب','السجل أ','كلاهما']],
 [['طابق ختم الغراب','غراب','هلال','شمس'],['رتّب أربع صفحات','1،2،3،4','4،3،2،1','2،4،1،3'],['المرجع نجمة ودائرتان. اختر الوثيقة المخالفة','نجمتان ودائرة','نجمة ودائرتان - أ','نجمة ودائرتان - ب']],
 [['طابق صورة الدواء','دواء','خبز','ترس'],['وزع 12 بطاقة على 3 عائلات','4','3','6'],['القمر قبل الشجرة، الجبل بعد الشجرة، النهر أخيراً','قمر،شجرة،جبل،نهر','شجرة،قمر،نهر،جبل','قمر،جبل،شجرة،نهر']],
 [['اختر علامة الشبح','شبح','غراب','مفتاح'],['دائرة،مربع،دائرة،مربع، ...','دائرة','مربع','مثلث'],['الأجزاء: الصفحة 1=2، 2=6، 3=8. اقرأ 2،3،1','682','268','826']],
 [['طابق صورة الترس','ترس','قمر','مفتاح'],['اجمع 6+5+7','18','16','19'],['التواريخ: 9=ن،12=و،15=ر. الترتيب التصاعدي','نور','ورن','رون']],
 [['طابق اسم الأسيرة','إيلينا','ميلر','مورغان'],['إيلينا=7 وصورة شجرة، دانيال=8 وصورة قمر. اختر ملف إيلينا','إيلينا،شجرة،7','إيلينا،قمر،8','دانيال،شجرة،7'],['اختر الثلج وتاريخ 14 والرقم 7','ثلج،14،7','ثلج،14،8','شمس،14،7']],
 [['طابق الدائرة','دائرة','مربع','مثلث'],['2،4،8،16، ...','32','24','20'],['أ=مثلث، ب=دائرة، ج=مربع. اقرأ مربع،مثلث،دائرة','ج أ ب','أ ج ب','ب أ ج']],
 [['طابق ختم القيادة: غراب داخل مربع','غراب داخل مربع','غراب داخل دائرة','مفتاح داخل مربع'],['رتّب تقارير 13،9،10 حسب التاريخ','9،10،13','13،10،9','10،13،9'],['اختر رقم 13 وتوقيع بلاك وختم W','13،بلاك،W','13،مورغان،W','12،بلاك،W']],
 [['علم نورفان: شجرة خضراء. اختره','شجرة خضراء','شجرة زرقاء','قمر أخضر'],['5،10،15، ...','20','25','19'],['أ قبل ب، ج بعد ب، د قبل أ','د،أ،ب،ج','أ،د،ج،ب','ب،أ،د،ج']],
 [['طابق شارة ميلر','غراب','ثلج','شمس'],['اجمع 3+8+6','17','16','18'],['التواريخ: 1 شمس،2 ورقة،3 ثلج،4 زهرة','شمس،ورقة،ثلج،زهرة','زهرة،ثلج،ورقة،شمس','شمس،ثلج،ورقة،زهرة']],
 [['طابق مفتاح القلعة','مفتاح','شجرة','ترس'],['شبكة: ○△□ / △□○ / □○؟','△','□','○'],['الأول زوجي 1–3، الثاني أكبر بواحد، الثالث مجموعهما','235','123','245']],
 [['طابق ندفة الثلج','ندفة الثلج','شمس','قمر'],['البطاقات: 1 قمر،2 مفتاح،3 غراب،4 شمس','قمر،مفتاح،غراب،شمس','شمس،غراب،مفتاح،قمر','قمر،غراب،شمس،مفتاح'],['الشمس قبل الغراب؛ الغراب قبل القمر؛ الثلج بعد القمر؛ المفتاح أخيراً','شمس،غراب،قمر،ثلج،مفتاح','غراب،شمس،قمر،ثلج،مفتاح','شمس،قمر،غراب،مفتاح،ثلج']]
 ]
 function quiz(row,seed){const [prompt,...values]=row,answer=values[0],shift=seed%values.length;return {prompt,answer,choices:values.slice(shift).concat(values.slice(0,shift))}}
 function chapter(id){
  const d=data[id-1],[biome,start,climate,natural,relief,features]=profiles[id-1],anchors=layouts[id-1]
  const compact=.53,layout=2
  const all=[],optional=[],byId={},chains={},codes={},calls=[],cuts=[],events=[]
  // Each sector has a close-spaced group of destinations rather than a
  // collection of unrelated camps hundreds of metres apart. Rotate the
  // local grid across chapters so the route has its own rhythm.
  const stages=d.stages.map((title,i)=>({title,index:i,x:Math.round(anchors[i][0]*compact),z:Math.round(anchors[i][1]*compact),site:features[i]}))
  const slots=[[0,0],[-28,0],[-28,-28],[0,-28],[28,-28],[28,0],[28,28],[-28,28],[0,0],[-50,-20],[-50,20],[50,-20],[50,20]]
  function offset(stage,slot){
   const [u,v]=slots[slot],rot=(id+stage)%4
   return rot===0?[u,v]:rot===1?[-v,u]:rot===2?[-u,-v]:[v,-u]
  }
  const insert=(q,isOptional=false)=>{byId[q.id]=q;(isOptional?optional:all).push(q);(chains[q.key]??={name:isOptional?'الملفات الجانبية':d.stages[q.stage],points:[]}).points.push(q);return q}
  function at(stage,slot,kind,title,site='trail',unit=0,story=title,extra={}){
   const a=stages[stage],[dx,dz]=offset(stage,slot)
   const x=a.x+dx,z=a.z+dz
   return {id:'s'+(stage+1)+'-'+slot,key:'stage'+(stage+1),stage,x,z,kind,title,site,unit,story,...extra}
  }
  for(let i=0;i<8;i++){
   const st=stages[i],units=3+(id+i)%2
   insert(at(i,0,'clear',st.title,st.site,units,'تم تأمين '+st.title+'.'))
   if([2,5,6].includes(i)){
    insert(at(i,1,'rescue','اعثر على الناجين · '+st.title,'tent',2,'الناجي مستعد للمغادرة.'))
    insert(at(i,2,'escort','أوصل الناجي إلى نقطة الأمان','clinic',2,'وصل الناجي إلى المسعفين.'))
   }else if([1,4].includes(i)){
    insert(at(i,1,'hold','ثبّت الموقع · '+st.title,'cover',3,'وصلت الوحدة إلى الموقع.'))
    insert(at(i,2,'supply','استرجع المؤن للفرقة','truck',1,'وصلت المؤن.'))
   }else insert(at(i,1,'read','افحص دليل المنطقة · '+st.title,'house',1,'أضيف الدليل إلى دفتر الميدان.'))
   const qi=[0,3,6].indexOf(i)
   if(qi>=0)insert(at(i,3,'puzzle',d.primary[qi].split(':')[0],'radio',0,'تم حفظ دليل '+d.primary[qi].split(':')[0]+'.',{quiz:quiz(quizzes[id-1][qi],id+i)}))
  }
  const final=at(7,4,'read','اخرج مع الفرقة · نهاية الحلقة','cover',0,d.ending)
  final.id='letter';insert(final)
  for(let i=0;i<d.optional.length;i++){
   const stage=Math.floor(i*8/d.optional.length),q=at(stage,5+i%2,'read','ملف جانبي: '+d.optional[i],'house',0,'استرجعت '+d.optional[i]+'.')
   insert({...q,id:'optional'+i,key:'optional',optional:true},true)
  }
  for(let i=0;i<3;i++){
   const n=id+2,archive=[['بطاقة الأرشيف '+String(id).padStart(2,'0')+': اختر نفس الرقم',String(id).padStart(2,'0'),String(id+1).padStart(2,'0'),String(id+2).padStart(2,'0')],['رتب '+n+'، '+(n+2)+'، '+(n+1),n+'،'+(n+1)+'،'+(n+2),(n+2)+'،'+n+'،'+(n+1),(n+1)+'،'+(n+2)+'،'+n],['مجموع العددين '+(2*n+2)+' والفرق 2',n+' و'+(n+2),(n+1)+' و'+(n+2),n+' و'+(n+1)]]
   const q=at(2+i*2,7,'puzzle','أرشيف '+(i+1),'radio',0,'تم حل لغز الأرشيف.',{quiz:quiz(archive[i],id+i)})
   insert({...q,id:'archive'+i,key:'optional',optional:true},true)
  }
  // Keep both canonical map anchors for old UI helpers but no bridge gates.
  byId.mouth=all[0];byId.track=all[0];byId.road=all[0]
  // Additional local events hold the same stage until its actual combat
  // budget is achieved. Their rotations are saved, never advanced by idle time.
  const eventNames=['حماية المؤن من التعزيزات','صد موجة جديدة قرب موقع المرحلة','تأمين مجموعة المنسحبين','حماية نقطة الإسعاف']
  for(let i=0;i<8;i++){
   const list=eventNames.map((name,j)=>{
    const q=at(i,9+j,j%2?'clear':'hold',name+' · '+stages[i].title,j%2?'truck':'cover',3,stages[i].title+' · اكتملت المهمة الإضافية.',{repeat:true})
    q.id='event'+i+'-'+j;q.key='event';byId[q.id]=q;return q
   })
   events.push(list)
  }
  chains.event={name:'الأحداث الإضافية',points:events.flat()}
  const startPoint={x:stages[0].x+(id%2?-17:17),z:stages[0].z+69}
  const entryFacing={x:startPoint.x,z:stages[0].z+39}
  // Straight lane pieces join into dog-leg routes. The distance field
  // reserves their walkable centres before the world places scenery.
  const lanes=[],laneKeys=new Set()
  function segment(a,b,kind){
   if(Math.hypot(a.x-b.x,a.z-b.z)<.5)return
   const k=[a.x,a.z,b.x,b.z].join(',') // deduplicate forward and reversed pieces
   const rev=[b.x,b.z,a.x,a.z].join(',')
   if(laneKeys.has(k)||laneKeys.has(rev))return
   laneKeys.add(k);lanes.push({a:{x:a.x,z:a.z},b:{x:b.x,z:b.z},kind})
  }
  function connect(a,b,kind,flip=false){
   const corner=flip?{x:b.x,z:a.z}:{x:a.x,z:b.z}
   segment(a,corner,kind);segment(corner,b,kind)
  }
  segment(startPoint,entryFacing,'entry');segment(entryFacing,{x:stages[0].x,z:entryFacing.z},'entry');segment({x:stages[0].x,z:entryFacing.z},stages[0],'entry')
  for(let i=1;i<stages.length;i++){
   const a=stages[i-1],b=stages[i],mid=Math.round((a.z+b.z)/2)
   // A short, deliberately broken sight line rather than a giant diagonal.
   const u={x:a.x,z:mid},v={x:b.x,z:mid}
   segment(a,u,'main');segment(u,v,'main');segment(v,b,'main')
  }
  for(const q of [...all,...optional,...events.flat()])connect(stages[q.stage],q,'local',(q.stage+id)%2===0)
  // Several local objectives share the same street. Merge overlapping
  // collinear pieces so pavement/ceiling meshes cannot occupy the same
  // plane and main passages retain their width through local junctions.
  const groups=new Map(),priorities={local:0,main:1,entry:2}
  for(const l of lanes){
   const horizontal=l.a.z===l.b.z,axis=horizontal?'x':'z',fixed=horizontal?l.a.z:l.a.x,key=(horizontal?'h':'v')+fixed
   const g=groups.get(key)||{horizontal,fixed,spans:[]}
   g.spans.push({lo:Math.min(l.a[axis],l.b[axis]),hi:Math.max(l.a[axis],l.b[axis]),kind:l.kind});groups.set(key,g)
  }
  lanes.length=0
  for(const {horizontal,fixed,spans} of groups.values()){
   const stops=[...new Set(spans.flatMap(s=>[s.lo,s.hi]))].sort((a,b)=>a-b),local=[]
   for(let j=1;j<stops.length;j++){
    const lo=stops[j-1],hi=stops[j]
    const hits=spans.filter(s=>s.lo<=lo&&s.hi>=hi).sort((a,b)=>priorities[b.kind]-priorities[a.kind])
    if(!hits.length)continue
    const kind=hits[0].kind,prev=local.at(-1)
    if(prev&&prev.kind===kind&&prev.hi===lo)prev.hi=hi
    else local.push({lo,hi,kind})
   }
   const point=x=>horizontal?{x,z:fixed}:{x:fixed,z:x}
   for(const {lo,hi,kind} of local)lanes.push({a:point(lo),b:point(hi),kind})
  }
  // Old saves have no layout marker; preserve their exact achievements,
  // inventories, timer and checkpoint sequence while remapping location
  // into the current sector instead of stranding the player in empty land.
  function migrate(s){
   if(s.layout===layout)return s
   const stage=stageOf(s),oldStart={x:anchors[0][0]-26,z:anchors[0][1]+32}
   const next=active(s)[0]||byId.letter
   const recovered=stage===0&&!Object.keys(s.done).length&&Math.hypot(s.x-oldStart.x,s.z-oldStart.z)<12?startPoint:{x:next.x,z:next.z+7}
   return {...s,...recovered,feet:0,layout,friend:s.follower?[recovered.x+1,recovered.z+1]:s.friend}
  }
  function fresh(){return {...old.fresh(),chapter:id,layout,x:startPoint.x,z:startPoint.z,selected:all[0].id,extras:{},assisted:{},stageCombat:Array(8).fill(0),stageEvents:Array(8).fill(0),difficulty:'normal',route:'',done:{},preview:false}}
  const next=(s,key)=>chains[key]?.points.find(q=>!(q.optional?s.extras?.[q.id]:s.done[q.id]))
  function stageOf(s){
   if(s.eventActive&&byId[s.eventActive]?.repeat)return byId[s.eventActive].stage
   if(s.battle&&byId[s.battle.id])return byId[s.battle.id].stage
   for(let i=0;i<8;i++){
    if(all.some(q=>q.stage===i&&q.id!=='letter'&&!s.done[q.id]))return i
    if(!s.preview&&s.stageCombat[i]<900)return i
   }
   return 7
  }
  function creditCombat(s,elapsed,{engaged,active,hidden=false,busy=false}){
   if(!Number.isFinite(elapsed)||elapsed<=0||elapsed>2||!engaged||!active||hidden||busy||ready(s))return false
   const stage=stageOf(s)
   s.combat+=elapsed;s.stageCombat[stage]+=elapsed;return true
  }
  function ready(s){return all.every(q=>s.done[q.id])&&(s.preview||s.stageCombat.every(t=>t>=900)&&s.combat>=7200)}
  function active(s){
   if(ready(s))return []
   const stage=stageOf(s)
   if(s.battle&&byId[s.battle.id])return [byId[s.battle.id]]
   if(s.eventActive&&byId[s.eventActive]?.repeat)return [byId[s.eventActive]]
   let current=all.find(q=>q.stage===stage&&q.id!=='letter'&&!s.done[q.id])
   if(!current&&!s.preview&&s.stageCombat[stage]<900)current=events[stage][s.stageEvents[stage]%events[stage].length]
   if(!current&&stage===7&&!s.done.letter)current=byId.letter
   if(!current)return []
   if(s.follower)return [current]
   return [current,...optional.filter(q=>q.stage<=stage&&!s.extras?.[q.id])]
  }
  function valid(s){
   if(!s||s.layout!==undefined&&s.layout!==layout||s.chapter!==id||s.v!==1||![s.x,s.z,s.yaw,s.hp,s.activeTime,s.combat,s.walked,s.meds].every(Number.isFinite)||Math.abs(s.x)>684||s.z>927||s.z<-867||s.hp<=0||s.hp>100||s.activeTime<0||s.combat<0||s.combat>s.activeTime||s.walked<0||s.meds<0||s.meds>6)return false
   if(!['done','extras','assisted','alarms','defeated','opened','used'].every(k=>s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k])))return false
   if(!['easy','normal','hard'].includes(s.difficulty)||typeof s.preview!=='boolean'||!Array.isArray(s.stageCombat)||s.stageCombat.length!==8||!s.stageCombat.every(t=>Number.isFinite(t)&&t>=0)||!Array.isArray(s.stageEvents)||s.stageEvents.length!==8||!s.stageEvents.every(t=>Number.isSafeInteger(t)&&t>=0))return false
   if(Math.abs(s.stageCombat.reduce((a,b)=>a+b,0)-s.combat)>.025)return false
   let missing=false
   for(const q of all){if(!s.done[q.id])missing=true;else if(missing)return false}
   if(!s.preview){
    for(const q of all)if(s.done[q.id]&&q.stage>0&&s.stageCombat.slice(0,q.stage).some(t=>t<900))return false
    if(s.done.letter&&s.stageCombat.some(t=>t<900))return false
   }
   if(!Object.entries(s.done).every(([k,v])=>all.some(q=>q.id===k)&&v===true)||!Object.entries(s.extras).every(([k,v])=>optional.some(q=>q.id===k)&&v===true))return false
   if(!Object.entries(s.assisted).every(([k,v])=>byId[k]?.quiz&&v===true))return false
   if(s.eventActive&&!byId[s.eventActive]?.repeat)return false
   if(s.follower&&byId[s.follower]?.kind!=='rescue')return false
   if(s.battle&&(!byId[s.battle.id]||byId[s.battle.id].kind!=='hold'||![s.battle.wave,s.battle.waves,s.battle.count].every(Number.isInteger)||s.battle.wave<0||s.battle.wave>s.battle.waves||s.battle.waves>6||s.battle.count<1||s.battle.count>4||!Number.isFinite(s.battle.delay)||typeof s.battle.deployed!=='boolean'))return false
   if(s.seq!==undefined&&(!Number.isSafeInteger(s.seq)||s.seq<0))return false
   if(s.feet!==undefined&&(!Number.isFinite(s.feet)||s.feet<-18||s.feet>40))return false
   if(s.friend&&(!Array.isArray(s.friend)||s.friend.length!==2||!s.friend.every(Number.isFinite)))return false
   if(s.loadout&&(!s.loadout.kit||!['pistol','ak','grenades'].every(k=>Number.isInteger(s.loadout.kit[k])&&s.loadout.kit[k]>=0)||![s.loadout.rounds,s.loadout.stored].every(n=>Number.isInteger(n)&&n>=0&&n<=60)))return false
   return true
  }
  const route={all,optional,events:events.flat(),byId,chains,codes,calls,cuts,branches:[],minimum:7200,targetMinutes:d.minutesOfActiveCombat,active,next,fresh,valid,migrate,stageOf,creditCombat,ready,opposition:()=>({waves:3,count:3,delay:5})}
  return {...d,id,title:d.title,location:d.location,biome,climate,start,natural,relief,stages,route,startPoint,entryFacing,lanes,sealed:biome==='underground',echo:['tunnels','underground','lab'].includes(biome)?.7:.12,theme:[41+id%8,2.15+id%3*.34,0,3,7,10,5,8,2,7],endingLines:[d.dialogue,d.ending,id===15?'نهاية الشتاء الأسود':('التقرير التالي: '+data[id].title)]}
 }
 const maps=data.map(d=>chapter(d.episode))
 function elevation(map,noise,x,z){
  const a=noise((x+map.id*69)/106,(z-map.id*23)/106,map.id*13+67)
  const b=noise(x/39,z/39,map.id*7+21)
  return map.relief*(a*a*.8+b*.2)-map.relief*.23
 }
 return {maps,chapter,elevation}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DawnSeason

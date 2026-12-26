// Optional environmental activities in the campaign and free forest.
// Separate keys in the existing checkpoint "used" dictionary preserve saves,
// required objectives, combat quota and free-roam independence.
const DawnScenes=(()=>{
 const types={
  lamp:{title:'شغّل مولّد الإنارة',enter:'دانيال: صندوق الإنارة قريب، يمكن إعادة الضوء للممر.',done:'أضاءت مصابيح الممر.',cue:'cCatch'},
  radio:{title:'أعد الاتصال بالفرقة',enter:'مورغان: محطة اتصال صغيرة. جرّب الاتصال بها.',done:'مورغان: الإشارة واضحة، استلمنا الاتصال.',cue:'receiver',voice:'radioYes'},
  aid:{title:'افتح حقيبة الإسعاف',enter:'المسعف: بقيت حقيبة إسعاف في هذه المنطقة.',done:'عُثر على ضماد في حقيبة الإسعاف.',cue:'fabric',med:true},
  archive:{title:'استخرج السجل من الحقيبة',enter:'دانيال: حقيبة وثائق قرب الطريق. افحصها.',done:'أضيف السجل الميداني إلى المحفوظات.',cue:'fabric'},
  winch:{title:'شغّل رافعة المخزن',enter:'مورغان: الرافعة توقفت قرب المخزن.',done:'ارتفع الحمل عن الأرض وانفتح مجال الرؤية.',cue:'openGate'},
  valve:{title:'أغلق صمام تسرّب البخار',enter:'دانيال: بخار كثيف عند الأنبوب. ابحث عن الصمام.',done:'توقف البخار وأصبح الممر أوضح.',cue:'portRattle'},
  signal:{title:'ارفع علامة الإخلاء',enter:'مورغان: ضع علامة مرئية للناجين في المنطقة.',done:'ارتفعت علامة الإخلاء وتم تسجيل الموقع.',cue:'receiver',voice:'radioYes'},
  shelter:{title:'أعد تشغيل فانوس المأوى',enter:'دانيال: مأوى صغير وفانوس مطفأ قريباً.',done:'أصبح المأوى مضاءً من جديد.',cue:'cCatch'},
  console:{title:'شغّل لوحة الإشارات',enter:'مورغان: لوحة الإشارات منقطعة؛ افحصها بجوار الممر.',done:'عادت مؤشرات اللوحة إلى العمل.',cue:'receiver'},
  drain:{title:'أوقف تدفق الماء',enter:'دانيال: هناك تسرب قرب الطريق.',done:'توقف التسرب وانحسر الماء من الحوض.',cue:'portRattle'},
  cargo:{title:'افتح صندوق المساعدة',enter:'المسعف: صندوق مساعدات للناجين، لا تتركه مغلقاً.',done:'فُتح صندوق المساعدة وأُخذ ضماد.',cue:'woodHit',med:true},
  clock:{title:'أعد تشغيل ساعة المحطة',enter:'دانيال: ساعة الخدمة متوقفة بجوار الطريق.',done:'عادت ساعة الخدمة إلى الدوران.',cue:'receiver'}
 }
 // Eight deliberately chosen activities per episode, rather than filling
 // identical empty maps with identical repeating events.
 const arrangements=[
  ['radio','winch','aid','lamp','clock','cargo','signal','archive'],
  ['signal','drain','aid','radio','cargo','shelter','archive','lamp'],
  ['shelter','signal','aid','clock','radio','archive','cargo','lamp'],
  ['lamp','console','aid','archive','clock','cargo','signal','radio'],
  ['radio','signal','cargo','lamp','clock','aid','console','archive'],
  ['shelter','lamp','aid','radio','drain','archive','cargo','signal'],
  ['lamp','valve','aid','console','archive','drain','cargo','radio'],
  ['winch','valve','aid','console','lamp','cargo','archive','radio'],
  ['signal','lamp','aid','archive','radio','cargo','console','clock'],
  ['console','valve','aid','lamp','radio','archive','drain','signal'],
  ['clock','lamp','aid','archive','radio','cargo','console','signal'],
  ['signal','shelter','aid','radio','cargo','drain','archive','lamp'],
  ['shelter','signal','aid','radio','cargo','lamp','archive','clock'],
  ['signal','lamp','aid','console','archive','cargo','radio','winch'],
  ['lamp','valve','aid','console','archive','drain','signal','radio']
 ]
 function plans(map){
  const order=arrangements[map.id-1]||[]
  return map.stages.map((s,i)=>({stage:i,x:s.x,z:s.z,key:'scene:'+map.id+':'+i,type:order[i],...types[order[i]]}))
 }
 // Free-roam stations are anchored to actual existing forest sites, not to
 // campaign stage numbers. The start lantern and creek-side tank use fixed
 // local points; other locations are taken from the native DawnRoute.
 const forest=[
  ['start','shelter','مأوى بداية الغابة','أشعل فانوس المأوى','فانوس مطفأ قرب بداية الطريق.','أُعيدت الإنارة إلى مأوى البداية.',-64,686],
  ['well','signal','بئر القرية','ارفع علامة طريق البئر','هناك علامة قديمة مطوية قرب بئر القرية.','أصبحت علامة البئر ظاهرة من الطريق.'],
  ['creek','drain','ضفة الجدول','أغلق صمام خزان المخيم','خزان ماء صغير يتسرّب عند ضفة الجدول.','توقف تسرب الخزان الصغير. جريان الجدول الطبيعي مستمر.',-20,748],
  ['axle','archive','شاحنة البريد','استرجع رسائل الشاحنة','حقيبة بريد مهجورة قرب طريق الشاحنة.','حُفظت رسائل الشاحنة في سجل الاستكشاف.'],
  ['quarry','signal','مقلع الحجارة','ارفع علامة المقلع','علامة الطريق قرب المقلع منخفضة.','رُفعت العلامة وأصبح المقلع معلماً مرئياً.'],
  ['chain','winch','رافعة المقلع','شغّل رافعة الحمولات','رافعة صغيرة متوقفة قرب مخزن الحجارة.','ارتفعت حمولة الرافعة عن الأرض.'],
  ['ledger','archive','مكتب المخزن الغربي','اجمع دفتر المخزن','هناك حقيبة سجلات منسية قرب مكتب المخزن.','حُفظ دفتر المخزن الغربي.'],
  ['house','lamp','بيت الطبيب','شغّل مصباح بيت الطبيب','صندوق إنارة مطفأ على طريق بيت الطبيب.','عادت الإنارة عند بيت الطبيب.'],
  ['bread','cargo','ساحة المخبز','افتح صندوق مساعدات المخبز','صندوق مساعدات قريب من ساحة المخبز.','فُتح الصندوق وعُثر على ضماد.'],
  ['clinic','aid','محطة الإسعاف','افتح حقيبة المحطة الطبية','حقيبة إسعاف قرب المحطة.','أُخذ ضماد من حقيبة المحطة.'],
  ['tower','radio','برج المياه','أعد الاتصال من برج المياه','محطة اتصال قديمة قرب برج المياه.','عادت إشارة برج المياه واستلمت الفرقة الاتصال.'],
  ['school','clock','مدرسة القرية','أعد تشغيل ساعة المدرسة','ساعة خدمة متوقفة بجوار المدرسة.','عادت ساعة المدرسة للدوران.'],
  ['timber','cargo','عربة الجذوع','افتح صندوق مؤن الحطّابين','صندوق مؤن مهجور بجانب طريق الجذوع.','فُتح صندوق الحطّابين وعُثر على ضماد.'],
  ['motor','console','مولّد المنشرة','أعد تشغيل لوحة المنشرة','لوحة خدمة متوقفة قرب مولّد المنشرة.','عادت مؤشرات لوحة المنشرة للعمل.'],
  ['saw','valve','مضخة المنشرة','أوقف تسرّب بخار المضخة','بخار من أنبوب خدمة قرب المنشرة.','توقف تسرّب البخار وأصبح المكان أوضح.'],
  ['triage','aid','نقطة الإسعاف الشمالية','فتّش حقيبة المسعف','حقيبة إسعاف متروكة عند الطريق الشمالي.','أُخذ ضماد من حقيبة المسعف.']
 ]
 function forestPlans(route){
  return forest.map(([id,type,location,title,enter,done,x,z],i)=>{
   const anchor=x===undefined?route.byId[id]:{x,z}
   if(!anchor)throw Error('Missing forest activity anchor: '+id)
   return {...types[type],stage:i,x:anchor.x,z:anchor.z,key:'forest:scene:'+id,seenKey:'forest:seen:'+id,type,location,title,enter,done,
    radii:id==='start'?[6,8,10,12,15,18,21]:[8,10,12,15,17,20,24]}
  })
 }
 function recorded(data,q){return data.used?.[q.key]===true}
 function discovered(data,q){return recorded(data,q)||!!q.seenKey&&data.used?.[q.seenKey]===true}
 function discover(data,q){
  if(!q.seenKey||discovered(data,q))return false
  ;(data.used??={})[q.seenKey]=true
  return true
 }
 function complete(data,q){
  if(recorded(data,q))return false
  ;(data.used??={})[q.key]=true
  if(q.seenKey)data.used[q.seenKey]=true
  if(q.med)data.meds=Math.min(6,(data.meds||0)+1)
  return true
 }
 function position(q,clear,route=[]){
  // Choose a deterministic accessible spot close to each stage, without
  // filling doorway/corridor centers or intersecting a mission interaction.
  const offset=(q.stage*2.399+q.key.length*.47)
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  for(const r of q.radii||[8,10,12,15,17])for(let k=0;k<16;k++){
   const a=offset+k*Math.PI/8
   const p={x:q.x+Math.cos(a)*r,z:q.z+Math.sin(a)*r}
   if(route.some(x=>distance(p,x)<4.5)||!clear(p.x,p.z,.8))continue
   for(let phi of [a+Math.PI,a+Math.PI/2,a-Math.PI/2,a]){
    const t={x:p.x+1.8*Math.cos(phi),z:p.z+1.8*Math.sin(phi)}
    const m={x:(t.x+p.x)*.5,z:(t.z+p.z)*.5}
    if(!route.some(x=>distance(t,x)<3.8)&&clear(t.x,t.z,.48)&&clear(m.x,m.z,.48))return {...p,yaw:Math.atan2(t.x-p.x,t.z-p.z)}
   }
  }
  return null
 }
 return {types,arrangements,plans,forestPlans,recorded,discovered,discover,complete,position}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DawnScenes

function dawnSceneEvents(G){
 if((!G.trial&&!G.seasonMode)||!G.world?.root)return
 const S=DawnScenes,R=G.route,W=G.world,p=c.position
 const forest=G.trial,plans=forest?S.forestPlans(R):S.plans(G.map),loaded=new Map(),announced=new Set(),positions=new Map()
 const unlocked=q=>forest||q.stage<=R.stageOf(G.data)
 const benchmarkRoute=()=>forest&&G.bench?.session?.active&&G.bench.session.route
 const geometry={box:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(1,1,1,10),ball:new T.SphereGeometry(1,8,5),ring:new T.TorusGeometry(1,.13,5,16)}
 const makeMat=color=>new T.MeshLambertMaterial({color})
 const mats={wood:makeMat(0x76513c),dark:makeMat(0x303b38),metal:makeMat(0x6f7770),cloth:makeMat(0xc6b58b),red:makeMat(0x9b3b37),paper:makeMat(0xdfcfb6),glass:makeMat(0x587579),black:makeMat(0x292a2a),green:new T.MeshBasicMaterial({color:0x63b694}),amber:new T.MeshBasicMaterial({color:0xddad62}),white:new T.MeshBasicMaterial({color:0xf6d6a2}),steam:new T.MeshBasicMaterial({color:0xabb1a8,transparent:true,opacity:.15,depthWrite:false}),liquid:new T.MeshBasicMaterial({color:0x56747a,transparent:true,opacity:.58,depthWrite:false})}
 // Reuse the real world material maps for worn wood, canvas and
 // painted equipment rather than giving the objects a flat plastic surface.
 if(typeof wood!=='undefined'&&wood.clone){
  mats.wood=wood.clone();mats.wood.color.setHex(0x9f886a)
 }
 if(G.finish){
  mats.cloth=G.finish('denim_fabric_03',0xc7b28c,.89,0)
  mats.red=G.finish('denim_fabric_03',0xa94b42,.79,.01)
  mats.dark=G.finish('corrugated_iron_03',0x62706b,.72,.14)
 }
 function piece(root,mat,x,y,z,w,h,d,geo='box'){
  const o=new T.Mesh(geometry[geo],mats[mat]);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;root.add(o);return o
 }
 function holder(root,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);return g
 }
 const signCache=new Map()
 function plaque(root,q){
  let m=signCache.get(q.type)
  if(!m){
   const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#182522e8';ctx.fillRect(0,0,384,96);ctx.strokeStyle='#baa57a';ctx.lineWidth=3;ctx.strokeRect(3,3,378,90)
   ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f0deb6';ctx.fillText(q.title,192,49)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;m=new T.SpriteMaterial({map,transparent:true,depthTest:true});signCache.set(q.type,m)
  }
  const o=new T.Sprite(m);o.position.set(0,1.53,0);o.scale.set(1.5,.375,1);root.add(o);return o
 }
 function details(q,root){
  const items={}
  const box=(m,x,y,z,w,h,d,parent=root)=>piece(parent,m,x,y,z,w,h,d)
  const rod=(m,x,y,z,r,h,parent=root)=>piece(parent,m,x,y,z,r,h,r,'rod')
  const light=(x,y,z,color=0xffd8a0)=>{
   const lamp=new T.PointLight(color,0,9,1.8);lamp.position.set(x,y,z);root.add(lamp);items.light=lamp;return lamp
  }
  const dial=(x,y,z,r=.11,parent=root)=>{
   const part=holder(parent,x,y,z);piece(part,'metal',0,0,0,r,r,.08,'ring');box('metal',0,0,.01,2*r,.025,.045,part);box('metal',0,0,.01,.025,2*r,.045,part);return part
  }
  function caseBody(color='dark',width=.68){
   box('wood',0,.32,0,width+.15,.62,.56)
   for(let i of [-1,1]){
    box('dark',i*(width*.5+.04),.32,.287,.054,.63,.025)
    box('wood',0,.32+i*.24,.29,width+.16,.052,.045)
    box('metal',i*(width*.40),.64,.229,.032,.16,.026)
   }
   box(color,0,.68,0,width,.21,.45)
   items.lid=holder(root,0,.79,-.22);box(color,0,.026,.225,width,.052,.45,items.lid)
   box('metal',-.20,.79,.24,.055,.12,.028);box('metal',.20,.79,.24,.055,.12,.028)
   return items.lid
  }
  if(q.type==='lamp'){
   box('dark',0,.36,0,.76,.70,.48);box('metal',0,.56,.25,.59,.30,.055);items.rotor=dial(0,.56,.29,.105)
   box('black',0,.18,.254,.53,.22,.065);rod('metal',-.28,1.14,-.12,.055,1.0)
   box('dark',-.28,1.61,-.12,.47,.31,.25);items.glow=box('amber',-.28,1.61,.025,.39,.23,.035);light(-.28,1.65,.24)
   box('red',.27,.6,.30,.046,.08,.025)
   for(let i=0;i<4;i++)box('black',-.17,.24+i*.055,.268,.30,.019,.022)
   for(let i of [-.26,.26])box('metal',i,.02,0,.14,.045,.51)
   rod('dark',.31,.13,-.13,.021,.24).rotation.z=Math.PI/2
  }else if(q.type==='radio'){
   box('wood',0,.32,0,.72,.63,.46);box('dark',0,.73,0,.64,.22,.42)
   box('glass',-.11,.73,.23,.31,.11,.035);items.glow=box('amber',-.11,.73,.255,.22,.035,.01)
   for(let i=0;i<4;i++)rod('metal',.16+i*.057,.72,.22,.023,.04).rotation.x=Math.PI/2
   items.antenna=holder(root,-.25,.84,-.12);rod('metal',0,.38,0,.023,.76,items.antenna);rod('dark',0,.82,0,.017,.19,items.antenna)
   box('black',-.23,.86,.03,.27,.06,.12).rotation.y=.22
   for(let i of [-.29,.29]){box('metal',i,.70,0,.025,.24,.43);box('wood',i,.34,.24,.045,.64,.028)}
   box('metal',.0,.855,-.15,.29,.035,.12)
  }else if(q.type==='aid'||q.type==='archive'||q.type==='cargo'){
   caseBody(q.type==='aid'?'red':q.type==='cargo'?'cloth':'dark',q.type==='cargo'?.92:.68)
   if(q.type==='aid'){box('paper',0,.055,.20,.20,.025,.06,items.lid);box('paper',0,.055,.20,.06,.025,.20,items.lid)}
   items.contents=holder(root,0,.86,0)
   for(let i=0;i<3;i++)box(q.type==='archive'?'paper':'cloth',-.20+i*.20,.012,i%2*.08-.03,q.type==='archive'?.18:.15,.043,.19,items.contents).rotation.y=(i-1)*.18
  }else if(q.type==='winch'){
   box('metal',-.66,1.20,-.36,.11,2.4,.12);box('metal',.66,1.20,-.36,.11,2.4,.12);box('metal',0,2.33,-.36,1.43,.18,.17)
   box('dark',.66,.84,-.25,.32,.35,.28)
   for(let i of [-.66,.66])box('metal',i,.035,-.36,.36,.07,.52)
   items.rotor=dial(.62,.86,-.09,.16);items.load=holder(root,0,.39,-.31)
   box('wood',0,0,0,.84,.62,.53,items.load);for(let i of [-.30,.30])box('metal',i,0,.28,.04,.64,.025,items.load)
   items.cable=rod('black',0,1.51,-.36,.022,1.7)
  }else if(q.type==='valve'||q.type==='drain'){
   rod('metal',-.41,.78,0,.14,1.56);const horizontal=rod('metal',.10,.93,0,.14,1.05);horizontal.rotation.z=Math.PI/2
   items.rotor=dial(-.18,.91,.20,.18);box('metal',.49,.89,0,.24,.27,.24)
   for(let y of [.22,1.30])rod('dark',-.41,y,0,.176,.07)
   for(let x of [-.02,.34]){const joint=rod('dark',x,.93,0,.177,.08);joint.rotation.z=Math.PI/2}
   box('metal',-.41,.07,0,.41,.14,.34)
   items.particles=Array.from({length:7},(_,i)=>piece(root,q.type==='drain'?'liquid':'steam',.57,.68,0,.12,.14,.12,'ball'))
   if(q.type==='drain'){items.pool=piece(root,'liquid',.55,.024,.12,.58,.018,.50,'ball')}
  }else if(q.type==='signal'){
   rod('metal',0,1.2,0,.044,2.4);box('metal',0,.10,0,.48,.20,.36)
   items.flag=holder(root,.21,.48,0);box('cloth',.16,0,0,.67,.42,.035,items.flag)
   box('red',.16,0,.025,.67,.11,.027,items.flag);box('red',.16,0,.026,.11,.42,.028,items.flag)
  }else if(q.type==='shelter'){
   box('wood',0,.22,0,.73,.44,.48)
   rod('dark',0,.63,0,.19,.38);rod('metal',0,.42,0,.23,.065);rod('metal',0,.84,0,.23,.07)
   items.glow=rod('amber',0,.63,0,.12,.29);light(0,.74,.04)
   for(let i of [-.15,.15])box('metal',i,.63,.12,.026,.45,.035)
  }else if(q.type==='console'){
   box('dark',0,.54,0,.75,1.07,.46);box('metal',0,1.08,0,.78,.12,.49)
   box('black',0,1.20,-.035,.59,.28,.12);items.glow=box('amber',0,1.20,.034,.5,.18,.022)
   items.switch=holder(root,.19,1.10,.18);rod('metal',0,.07,0,.03,.15,items.switch);box('red',0,.14,0,.09,.07,.07,items.switch)
   for(let i=0;i<4;i++)box(i===2?'red':'metal',-.26+i*.105,1.151,.17,.055,.028,.052)
   box('metal',0,.64,.242,.59,.48,.035)
   box('dark',0,.64,.266,.52,.39,.026)
   box('metal',.16,.67,.291,.07,.13,.030)
   for(let i=0;i<5;i++)box('black',-.09,.26+i*.047,.242,.24,.016,.033)
  }else if(q.type==='clock'){
   rod('metal',0,.86,0,.07,1.72);const face=rod('cloth',0,1.8,0,.30,.115);face.rotation.x=Math.PI/2
   const border=piece(root,'dark',0,1.8,.07,.30,.30,.05,'ring');items.hand=holder(root,0,1.8,.09)
   box('black',0,.13,0,.024,.25,.022,items.hand);box('black',.07,0,.015,.15,.035,.022,items.hand)
   for(let i=0;i<12;i++){const a=i*Math.PI/6,b=box('dark',Math.sin(a)*.245,1.8+Math.cos(a)*.245,.102,.015,.045,.018);b.rotation.z=-a}
   box('wood',0,.12,0,.45,.24,.38)
  }
  const mounts={
   lamp:[.27,.49,.288],radio:[.27,.76,.237],aid:[.25,.7,.23],
   archive:[.25,.7,.23],cargo:[.33,.7,.23],winch:[.65,.96,-.09],
   valve:[-.18,.79,.19],drain:[-.18,.79,.19],signal:[0,.15,.19],
   shelter:[0,.47,.19],console:[.22,.78,.288],clock:[0,.19,.20]
  }
  const [x,y,z]=mounts[q.type];box('dark',x,y,z,.11,.093,.04)
  const indicator=box('amber',x,y,z+.027,.063,.053,.018);items.indicator=indicator
  return items
 }
 function place(q){
  const floor=(x,z)=>G.floor({x,z,y:0})
  const clear=(x,z,r)=>{
   if(forest&&(Math.abs(x)>626||z<158||z>878||typeof EchoCreek!=='undefined'&&EchoCreek.contains(x,z)))return false
   if(!W.clear(x,z,floor(x,z),r))return false
   // Reserve space around existing door/window/crate interactions and
   // native supply pickup prompts so an activity can always win its own UI.
   if(G.props?.nearby&&[...G.props.nearby.values()].some(m=>Math.hypot(m.d.x-x,m.d.z-z)<2.85))return false
   return !W.camps.some(c=>Math.hypot(c.x+3-x,c.z-2-z)<2.95)
  }
  // Stable for the entire loaded session across tile streaming and reloads
  // of its meshes. Deterministic search is repeated only on first discovery.
  const point=(forest&&positions.get(q.key))||S.position(q,clear,[...R.all,...(R.optional||[]),...(R.events||[])])
  if(!point)return null
  if(forest)positions.set(q.key,point)
  const root=new T.Group();root.position.set(point.x,floor(point.x,point.z),point.z);root.rotation.y=point.yaw
  W.root.add(root)
  return {q,root,point,items:details(q,root),sign:plaque(root,q),u:S.recorded(G.data,q)?1:0}
 }
 let nearby=null,lastCheck=-Infinity,sessionData=G.data,scenePrompt=false
 const dist=q=>Math.hypot(p.x-q.x,p.z-q.z)
 function hidePrompt(){if(scenePrompt){$('use').hidden=true;scenePrompt=false}}
 function tick(dt){
  if(G.data!==sessionData){
   for(const e of loaded.values())W.root.remove(e.root)
   loaded.clear();announced.clear();nearby=null;lastCheck=-Infinity;sessionData=G.data
  }
  if(clock-lastCheck>.4||clock<lastCheck){
   lastCheck=clock
   for(const q of plans){
    if(dist(q)<64&&!loaded.has(q.key)){
     const e=place(q);if(e)loaded.set(q.key,e)
    }else if(dist(q)>86&&loaded.has(q.key)){
     W.root.remove(loaded.get(q.key).root);loaded.delete(q.key)
    }
   }
  }
  for(const e of loaded.values()){
   const {q,items:u}=e
   const solved=S.recorded(G.data,q),goal=solved?1:0
   e.u+=clamp(goal-e.u,-dt*1.5,dt*1.5);const f=e.u
   const power=solved?f:0
   u.indicator.material=solved?mats.green:mats.amber
   if(u.glow){const sputter=(q.type==='lamp'||q.type==='console')&&!solved&&Math.sin(clock*2.1+q.stage)<-.92;u.glow.material=solved?mats.white:mats.amber;u.glow.visible=!sputter}
   if(u.light)u.light.intensity=power*(dist(e.point)<24?12:0)
   if(u.rotor){u.rotor.rotation.z=q.type==='valve'||q.type==='drain'?f*2.1:solved?f*2.2+clock*(q.type==='lamp'?6:.25):0}
   if(u.antenna)u.antenna.rotation.z=(1-f)*-.72
   if(u.lid)u.lid.rotation.x=-1.55*f
   if(u.contents)u.contents.visible=f>.30&&f<.95
   if(u.load){u.load.position.y=.39+1.35*f;u.cable.position.y=1.52+.675*f;u.cable.scale.y=1.7-1.35*f}
   if(u.flag){u.flag.position.y=.48+1.52*f;u.flag.rotation.y=.12*Math.sin(clock*1.7+q.stage)*f}
   if(u.switch)u.switch.rotation.x=.5-f
   if(u.hand)u.hand.rotation.z=solved?-clock*.105:0.62
   if(u.pool){u.pool.scale.x=.58*(1-f);u.pool.scale.z=.50*(1-f);u.pool.visible=f<.98}
   if(u.particles)for(let i=0;i<u.particles.length;i++){
    const m=u.particles[i],phase=(clock*.66+i/u.particles.length)%1
    m.visible=f<.94;m.position.set(.55+.37*phase,.83+(q.type==='valve'?1.2:-.69)*phase,Math.sin(phase*3.1+i)*.16)
    const scale=(.12+.35*phase)*(1-f);m.scale.set(scale,scale*(q.type==='valve'?1.1:.5),scale)
   }
   e.sign.visible=!solved&&dist(e.point)<14
  }
  nearby=null
  if(G.busy()||G.data.battle||G.inCombat()||benchmarkRoute()){scenePrompt=false;return}
  const stage=forest?-1:R.stageOf(G.data)
  const current=forest?[...loaded.values()].filter(e=>!S.discovered(G.data,e.q)&&dist(e.point)<16).sort((a,b)=>dist(a.point)-dist(b.point))[0]:loaded.get(plans[stage]?.key)
  if(current&&!S.recorded(G.data,current.q)&&!announced.has(current.q.key)&&dist(current.point)<16){
   announced.add(current.q.key);G.message(current.q.enter,4.5)
   if(forest&&S.discover(G.data,current.q))G.save()
  }
  const near=[...loaded.values()].filter(e=>unlocked(e.q)&&!S.recorded(G.data,e.q)&&dist(e.point)<2.6).sort((a,b)=>dist(a.point)-dist(b.point))[0]
  // The native action takes precedence if mission, door or pickup already
  // owns it. This preserves both mouse/keyboard and existing touch UI.
  if(near&&$('use').hidden){
   nearby=near;scenePrompt=true;$('use').hidden=false;$('actionText').textContent=near.q.title
  }else scenePrompt=false
 }
 const step=G.step,perform=G.perform
 G.step=dt=>{step(dt);if(run&&G.started&&!G.busy())tick(dt);else{nearby=null;hidePrompt()}}
 function interact(e){
  if(!e||!unlocked(e.q)||benchmarkRoute()||G.inCombat()||G.data.battle||G.busy()||dist(e.point)>2.8||!S.complete(G.data,e.q))return false
  clip(e.q.cue,.48);clip('receiver',.19);G.message(e.q.done,5)
  if(e.q.voice)radio(e.q.voice,4,8)
  else if(['aid','cargo','archive','console','lamp'].includes(e.q.type)&&clock>=(G.nextMissionRadio??-1)){
   radio('radioYes',3,6);G.nextMissionRadio=clock+12
  }
  nearby=null;hidePrompt();G.save()
  return true
 }
 G.perform=()=>{if(perform())return true;return interact(nearby)}
 const caption=G.voice.caption
 const captions={radioYes1:'مفهوم، قيادة. أتحرك الآن.',radioYes2:'الصوت واضح. انتهى.'}
 G.voice.caption=(id,line)=>captions[id]||caption(id,line)
 // Keep optional activity history in the native field notebook, separate
 // from the required mission log and stage combat quota.
 const journal=G.journal
 if(!forest)G.journal=()=>{
  const wasOpen=G.overlay
  journal()
  if(wasOpen||!G.overlay)return
  const solved=plans.filter(q=>S.recorded(G.data,q))
  const list=solved.map(q=>'<p><b>قطاع '+(q.stage+1)+' · '+q.title+'</b><br>'+q.done+'</p>').join('')
  $('dawnSheet').insertAdjacentHTML('beforeend','<details><summary>أنشطة الميدان · '+solved.length+' / '+plans.length+'</summary>'+(list||'<p>ابحث عن التجهيزات الصغيرة قرب الطرق والمباني. هذه الأنشطة اختيارية.</p>')+'</details>')
 }
 // Native forest weather/benchmark page embeds this small discovery
 // notebook; locations are free hints, not objectives or timed gates.
 function forestMarkup(){
  if(!forest)return ''
  const count=plans.filter(q=>S.recorded(G.data,q)).length,seen=plans.filter(q=>S.discovered(G.data,q)).length
  const distance=q=>Math.round(dist(positions.get(q.key)||q))
  const bearing=q=>{
   const a=positions.get(q.key)||q,angle=Math.atan2(a.x-p.x,p.z-a.z)
   return ['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'][(Math.round(angle/(Math.PI*.25))+8)%8]
  }
  const pending=plans.filter(q=>!S.recorded(G.data,q)).sort((a,b)=>distance(a)-distance(b))
  const next=pending[0]
  return '<section class="forestActivities"><h3>نشاطات واستكشاف الغابة</h3><p>مكتشف '+seen+' / '+plans.length+' · مكتمل '+count+' / '+plans.length+'</p>'+
   '<p>'+(next?'أقرب نشاط غير مكتمل: '+next.location+' · '+distance(next)+' م تقريباً · '+bearing(next):'اكتملت نشاطات الغابة. يبقى التجوّل حراً.')+'</p>'+
   '<details><summary>المواقع وسجل الاكتشاف</summary>'+plans.map(q=>'<p><b>'+q.location+'</b> · '+(S.recorded(G.data,q)?'✓ مكتمل':S.discovered(G.data,q)?'مكتشف':'غير مكتشف')+'<br>'+q.title+' · '+distance(q)+' م تقريباً · '+bearing(q)+(S.recorded(G.data,q)?'<br>'+q.done:'')+'</p>').join('')+
   '</details><p>نشاطات اختيارية؛ تقدر تستكشف بأي ترتيب. لا تؤثر على مهام الحلقات أو مسار قياس الأداء.</p></section>'
 }
 G.sceneEvents={plans,tick,loaded,interact,forestMarkup,count:()=>plans.filter(q=>S.recorded(G.data,q)).length,seen:()=>plans.filter(q=>S.discovered(G.data,q)).length}
}

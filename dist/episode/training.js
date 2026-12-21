// Short, optional onboarding in the barracks. Uses the normal controller
// and input map. It owns a disposable state and never touches a checkpoint.
function havenDrill(G){
 const R=HavenRules,p=c.position,aim=new T.Raycaster(),target=new V(),focus=new V()
 let on=false,index=0,mark=null,shot=null,opened=false,attempts=0,at=-8,finished=false
 const list=[
  ['الممر','Leave the barracks','امشِ من الباب إلى ساحة الثكنة','Walk through the doorway into the courtyard'],
  ['بوصلة الميدان','Field compass','افتح الخريطة ولاحظ موقعك ثم ارجع','Open the map, find your position, then return'],
  ['رماية تجريبية','Practice target','وجّه النقطة إلى القرص البرتقالي وأطلق','Place the dot on the orange disc and fire'],
  ['أوامر الفرقة','Squad orders','افتح أوامر الفرقة وأعطِ ميلر أمراً','Open squad orders and give Miller an order'],
  ['اختبار الأرشيف','Practice document','اقترب من الهدف الخشبي وافحص البطاقة','Go to the wooden target and inspect the card']
 ]
 const l=(a,b)=>G.text(a,b)
 function build(){
  if(mark)return
  mark=joint(s,0,0,0)
  for(const i of [-1,1])box(i*.422,.768,0,.076,1.516,.144,wood,mark)
  box(0,1.35,-.02,1.44,1.6,.155,wood,mark)
  shot=cyl(0,1.35,.078,1.263,.069,1.263,0xf8c880,mark)
  shot.rotation.x=Math.PI*.5
  for(let k=0;k<4;k++){
   const w=1.026-.211*k
   cyl(0,1.35,.119+k*.009,w,.016,w,k%2?0xff8c36:0x643917,mark).rotation.x=Math.PI*.5
  }
  box(0,2.243,.08,.31,.23,.031,0xdec497,mark)
 }
 function begin(){
  on=true;index=attempts=0;finished=opened=false
  const st=G.state
  st.roster.miller.joined=true;st.roster.miller.at={x:-2.4,z:-8.165}
  st.done.mess=true
  st.roster.miller.hp=100;st.order=4
  st.start={x:0,y:1.62,z:2.2,yaw:0,pitch:-.087,crouched:false}
 }
 function ready(){
  build()
  const pos=G.slip({x:.3,z:-15.86},4.3,.82)||{x:.18,z:-12}
  mark.visible=true;mark.position.set(pos.x,G.floor(pos),pos.z)
  mark.updateMatrixWorld(true);target.copy(mark.position);target.y=1.36
  focus.set(0,1.31,-7.62)
  at=clock-1;kit.pistol=120;kit.grenades=0
  G.notice(l('تدريب مستقل. تقدمك في القصة محفوظ','Training is separate from your campaign'),3.7)
 }
 function stop(){if(mark)mark.visible=false;on=finished=opened=false;index=attempts=0}
 function next(){
  if(finished)return
  index++;clip('ep_pencil',.28);at=clock+.29
  if(index>=list.length){finished=true;G.show('trained');return}
  G.notice(l(list[index][0],list[index][1]),1.73,'good')
 }
 function achieve(id){
  if(!on||finished)return
  if(id==='map'&&index===1){opened=true;return}
  if(index===3&&id==='order'){next();return}
  if(index===2&&id==='fire'){
   aim.setFromCamera({x:0,y:0},c)
   if(aim.intersectObject(shot,false).length){
    located('ep_chain',target,.44,1.418)
    next()
   }else if(clock>at){
    G.notice(l('صوّب على الدائرة بوسط اللوح','Aim at the round centre of the board'),1.6)
    at=clock+3
   }
  }
 }
 function tick(dt){
  if(!on||finished)return
  if(kit.pistol<8)kit.pistol=42
  if(index===0&&p.z<=-6.72)next()
  if(index===1&&opened)next()
  const a=G.cast.alive.get('miller')
  if(a){
   if(index<3){
    a.vector=[0,0];a.face=p;a.alert=false;a.takeKnee=false;a.patrol=true
    a.moveGoal=null;trackTarget(a,dt);walk(a,dt)
   }else G.cast.tick(dt)
  }
  if(p.distanceToSquared(mark.position)>50*50){
   p.set(0,1.62,-7.8);G.notice(l('عدت إلى ساحة التدريب','Back in the practice yard'))
  }
 }
 function offer(){
  return index===4&&p.distanceToSquared(mark.position)<12.62?{type:'drill',text:l('افحص البطاقة','Examine the card')}:null
 }
 function use(){if(offer())G.show('puzzle','practice')}
 function answer(input){
  if(!on||index!==4||G.overlay!=='puzzle')return
  if(input==='✳'||input==='skip'){
   G.resumeOverlay();next()
  }else{
   attempts++
   G.ui.puzzle(R.puzzles[1],input==='help'?'help':'retry')
  }
 }
 function locate(){
  let q=list[Math.min(index,list.length-1)]
  let point=index===0?focus:target,d=Math.hypot(p.x-point.x,p.z-point.z)
  return {ahead:point,point,kind:'drill',site:ColdAtlas.byId.home,raw:d,distance:d,label:l(q[0],q[1]),
   what:l(q[2],q[3]),progress:index/list.length,route:[p,point]}
 }
 G.training={begin,ready,stop,achieve,offer,use,answer,tick,locate,get on(){return on},get index(){return index},get attempts(){return attempts}}
}

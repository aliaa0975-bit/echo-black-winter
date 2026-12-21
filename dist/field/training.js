// A disposable run. No checkpoint, profile progress or active battle time.
function havenDrill(G){
 const p=c.position
 const lessons=[
  G.native?['move','تقدّم على درب الصنوبر','Advance along the pine trail']:['move','اخرج من الثكنة إلى الساحة','Walk out of the barracks'],
  ['fire','صوّب نحو لوحة الرمي وأطلق','Aim at the range board and fire'],
  ['reload','أعد التلقيم','Reload your pistol'],
  ['order','افتح أوامر الفرقة وأعطِ ميلر أمراً','Open Orders and give Miller a command'],
  ['file','اقترب من لوحة الرمي وافحص الشارة','Walk to the board and inspect the badge']
 ]
 let on=false,i=0,target=null,hitAt=-10
 const aim=new V(),out=new V(-.52,1.2,G.native?185.2:-8.3)
 function board(){
  const group=new T.Group()
  box(0,1.49,0,1.55,1.85,.11,0x563d29,group)
  for(const side of [-1,1])box(side*.51,.39,0,.12,.79,.12,0x695643,group)
  for(const [j,d] of [1.34,1.13,.91,.7,.48,.27].entries()){
   cyl(0,1.49,.07+j*.01,d,.022,d,j===5?0xdd6427:j%2?0x2c3334:0xe6d1a0,group).rotation.x=Math.PI/2
  }
  s.add(group)
  return group
 }
 function begin(){
  on=true;i=0;hitAt=-10
  const st=G.state
  // The instructor is already with us. Keep the story untouched.
  st.roster.miller.joined=true
  st.roster.miller.at={x:-1.5,z:G.native?188.9:-4.5}
 }
 function ready(){
  if(!target)target=board()
  const z=G.native?180.25:-15
  const spot=G.slip({x:G.native?0:-.52,z},3)||{x:0,z}
  target.position.set(spot.x,0,spot.z)
  target.visible=true
  target.updateMatrixWorld(true)
  G.protectedUntil=Infinity
 }
 function stop(){
  on=false
  if(target)target.visible=false
 }
 function achieve(key){
  if(!on||key!==lessons[i]?.[0]||key==='fire')return
  i++;clip('ep_pencil',.38)
 }
 function strike(ray,obstacle){
  if(!on||!target?.visible)return false
  const h=ray.intersectObject(target,true)[0]
  if(!h||obstacle&&obstacle.distance<h.distance)return false
  if(i===1){i++;hitAt=clock;G.state.hits++;hit=.18}
  located('woodHit',h.point,.54)
  return true
 }
 function tick(dt){
  if(i===0&&p.z<(G.native?185.65:-6.2))achieve('move')
  if(i===2&&(loading||rounds===equipped().capacity))achieve('reload')
  if(kit.pistol<18)kit.pistol=36
  if(kit.ak<36)kit.ak=60
  target.rotation.x=-.2*Math.max(0,1-(clock-hitAt)*2)
  G.cast.tick(dt)
 }
 function offer(){
  if(i===4&&Math.hypot(p.x-target.position.x,p.z-target.position.z)<3.2)
   return {type:'drill',text:G.text('افحص الشارة','Inspect badge')}
  return null
 }
 function locate(){
  aim.copy(i?target.position:out)
  return {point:aim,ahead:aim,distance:Math.hypot(p.x-aim.x,p.z-aim.z),label:G.text(...lessons[i].slice(1)),progress:i/lessons.length}
 }
 G.training={begin,ready,stop,achieve,tick,offer,locate,strike,
  use(){if(offer())G.show('practice')},
  get on(){return on},get step(){return i},get size(){return lessons.length}}
}

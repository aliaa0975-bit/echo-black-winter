// Staged in the playable map. The camera follows the radio signal from the
// water to the barracks, then returns to the player's actual eye position.
function havenCinema(G){
 const R=HavenRules,A=ColdAtlas,B=HavenBrief,p=c.position,actors=[]
 const aim=new V(),eye=new V(),point=new V(),euler=new T.Euler()
 let scene='',age=0,cues=[],end=0,previous=0,atDoor=0,viewed=0,danger=false,lastFrame=-1
 let castIn=false,base=null,gang=[],doorView=null,firstSound=0
 const lerp=(a,b,t)=>a+(b-a)*t
 const ar=(a,b)=>G.text(a,b)
 const opts=()=>G.prefs
 const caption=(a,b)=>G.ui.filmText(G.local(a),G.local(b))
 const elapsed=()=>age
 function actorsOut(){
  for(let a of actors)G.cast.remove(a)
  actors.length=0;gang=[];castIn=false
 }
 function stop(){
  actorsOut()
  cues.length=0;scene='';danger=false
  if(doorView)doorView.visible=false
  G.hideHands=false
  if(base){p.copy(base.pos);yaw=base.yaw;pitch=base.pitch;base=null}
 }
 function at(t,fn){
  cues.push({t,fn,fired:false})
 }
 function voice(t,key,id=null){
  at(t,()=>{
   let a=id&&actors.find(m=>m.idTag===id)
   G.speech.say(key,a||null,8,true)
  })
  return t+Math.max(1.29,G.voice.duration?.(key)??G.speech.length(key))+.43
 }
 function begin(kind){
  scene=kind;age=0;danger=false;castIn=false;cues=[];lastFrame=-1
  G.voice.reset()
  base={pos:p.clone(),yaw,pitch}
  G.overlay=null
  $('hud').style.display='block';$('menu').style.display='none'
  document.exitPointerLock?.()
  G.ui.cinematic(true)
  G.hideHands=true
  G.frameSplash=0
  G.ambient.tick(.01)
 }
 function assign(id,x,z,dir,role,i){
  let a=G.cast.make(id,{x,z},'raven',i)
  a.rotation.y=dir;a.castRole=role;a.unarmed=true;a.gesture=true
  a.face=new V(x+Math.sin(dir),1.47,z+Math.cos(dir))
  a.gait=0;a.visibleTarget=false;a.takeKnee=false;a.vector=[0,0]
  a.acting=role
  actors.push(a)
  return a
 }
 function barracks(){
  if(castIn)return
  castIn=true
  assign('miller',-2.91,2.391,3.017,'coffee',0)
  assign('reed',-4.314,.218,1.49,'letter',2)
  assign('daniel',2.39,.021,-3.10,'receiver',1)
  assign('mate',-2.76,-1.454,.52,'supper',0)
  let c=actors[0]
  c.cup=joint(c.hands[1],-.033,.014,.042)
  cyl(.0,.0,.0,.09,.114,.09,0xc8baa6,c.cup)
  cyl(.0,.058,.0,.081,.002,.081,0x4d3425,c.cup)
  let n=actors[1]
  let mic=actors[2].receiver=joint(actors[2].hands[1],0,.014,.033)
  cyl(0,0,0,.035,.151,.036,0x281f16,mic)
  for(let j of [-1,1]){
   cyl(0,j*.071,-.011,.073,.039,.073,0x1b1c19,mic)
   cyl(0,j*.089,-.011,.062,.011,.062,0x544732,mic)
  }
  box(0,.004,.04,.129,.003,.187,0xeee4c3,n.hands[1]).rotation.x=.14
  cyl(.015,-.019,.014,.008,.188,.008,0xc49054,n.hands[0]).rotation.x=.49
  for(const a of [actors[0],actors[1],actors[3]]){
   let chair=joint(a,0,0,-.097)
   box(0,.459,0,.43,.089,.446,0x674c32,chair)
   for(let j of [-1,1])for(let k of [-1,1])box(.169*j,.23,.171*k,.038,.46,.038,0x463827,chair)
   a.chair=chair
  }
 }
 function hand(a,hand,i,breath){
  let v=i?1:-1
  const coffee=a.castRole==='coffee',letter=a.castRole==='letter',signal=a.castRole==='receiver',meal=a.castRole==='supper'
  let z=age-firstSound,drink=ease(z,0,1.7)-ease(z,3.02,4.46)
  let alarm=ease(age,atDoor-1,atDoor+.24)
  const t=clock+a.member
  if(coffee&&i){
   hand.position.set(.176-.129*drink,.281+.253*drink+.008*Math.sin(t),.355-.204*drink)
   hand.rotation.set(-.121-.49*drink,0,.027)
  }else if(letter&&i){
   hand.position.set(.173,.288,.362);hand.rotation.set(-.46,0,.18)
  }else if(letter){
   hand.position.set(-.027+.063*Math.sin(t*2.22),.343,.317+.017*Math.sin(t*11))
   hand.rotation.set(-.554,.55,-.381)
  }else if(signal){
   let pull=i?ease(age,atDoor-4.24,atDoor-3.38):0
   hand.position.set(.171*v-.052*pull,.065+.464*pull,.428-.281*pull)
   hand.rotation.set(-.49+.417*pull,.14*v,(.76-.491*pull)*v)
  }else if(meal||coffee){
   let bite=meal?ease(Math.cos(t*1.46),.037,.86):0
   hand.position.set(.136*v,.296+.257*bite+.013*Math.cos(2*t),.338-.145*bite)
   hand.rotation.set(-.522,.081*v,.543*v)
  }else{
   hand.position.set(v*(.177+.054*alarm),.272+.036*Math.sin(clock*4.6),.33)
   hand.rotation.set(-.424,.07*v,v*.68)
  }
  if(alarm){
   hand.position.y+=alarm*(.427-hand.position.y)
   hand.rotation.z+=alarm*v*.41
  }
 }
 function directActors(dt){
  const shock=ease(age,atDoor-2.06,atDoor-1.68)-ease(age,atDoor-.52,atDoor+1.15)
  for(let a of actors){
   const seat=!!a.chair,call=a.castRole==='receiver'
   a.patrol=true;a.takeKnee=false;a.gesture=true;a.flash.visible=false
   a.breathAt=Math.max(a.breathAt,clock+.2)
   walk(a,dt)
   if(seat){
    a.root.position.y-=.308*(1-ease(age,atDoor-.66,atDoor+.16))
    for(let l of a.legs){l.hip.rotation.x=-1.39;l.knee.rotation.x=1.49;l.boot.rotation.x=-.072}
   }
   const watch=ease(age,firstSound+1.19,firstSound+2.44)-ease(age,firstSound+7.4,firstSound+9.11)
   a.chest.rotation.x+=seat?.192:.057
   a.head.rotation.x+=.164+(a.acting==='letter'?.21:0)-.207*watch+.019*Math.sin(clock*4.31)
   a.head.rotation.y+=Math.sin(clock*.76+a.member)*.209+watch*(seat?-.41:.63)
   const tense=ease(age,atDoor-4.6,atDoor-3.66)
   if(call){
    a.head.rotation.y+=tense*.824
    a.chest.rotation.y+=tense*.131
    a.head.rotation.x-=tense*.24
    a.receiver.visible=age>atDoor-4.3
   }
   if(a.castRole==='coffee'){
    const d=ease(age-firstSound,.01,1.86)-ease(age-firstSound,3,4.65)
    a.head.rotation.y*=1-d
    a.head.rotation.x-=d*.142
   }
   a.chest.rotation.x+=shock*.543;a.root.rotation.z+=shock*.24;a.head.rotation.x+=shock*.369
   if(seat&&a.cup&&shock>.1)a.cup.visible=false
   a.updateMatrixWorld(true)
  }
 }
 function open(){
  begin('intro')
  const subtitle=['بورت هافن','Port Haven']
  caption(subtitle,['جمهورية ألدورا   /   شتاء 1942','ALDORA   /   WINTER 1942'])
  firstSound=7.51
  at(.74,()=>clip('ep_horn',.142,.649,.697,0,1210))
  at(4.89,()=>{barracks();caption(['معسكر الغراب','Camp Raven'],['إجازة الفرقة   /   05:46','ON LEAVE   /   05:46'])})
  at(6.42,()=>clip('ep_paper',.327,-.42))
  let t=voice(firstSound,'h1','miller')
  t=voice(t,'h2')
  at(t-.41,()=>clip('ep_pencil',.18,-.13))
  t=voice(t+.11,'h3','reed')
  t=voice(t+.16,'h4','miller')
  at(t-.2,()=>{caption(['',''],['','']);clip('ep_dial',.27,.56,.984);clip('pass',.183,[-.58,2,.51],1,.21,1430)})
  t=voice(t+.86,'h5','daniel')
  atDoor=t+1.33
  at(t-.659,()=>{
   danger=true;G.frameSplash=.31
   burst(new V(-1.929,1.18,-13.834),23,true)
   blastReport(new V(-1.929,1.18,-13.834))
   for(let o of solid.slice())if(o.episodeFragile==='glass'&&o.position.x<-.15&&o.position.z> -8&&o.position.z< -4.5)
    G.fracture(o,o.position,2)
  })
  at(t+.16,()=>clip('ep_alarm',.26,.11,.868,0,3750))
  t=voice(t+.534,'h6','daniel')
  t=voice(t+.16,'h7')
  at(t-.24,()=>{
   G.hideHands=false;checkAt=clock;stereoTake('p19Check',.52)
   caption(['ساعة الصفر','Zero Hour'],['الحلقة الأولى','EPISODE 01'])
  })
  end=t+1.342
  currentShot(0)
 }
 function rails(t,a,b,e,f,angle=56){
  t=clamp(t,0,1)
  const k=t*t*(3-2*t)
  p.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k))
  point.set(lerp(e[0],f[0],k),lerp(e[1],f[1],k),lerp(e[2],f[2],k))
  let shake=G.frameSplash*G.motion
  if(shake>.001){
   point.x+=Math.sin(age*74)*shake*1.51;point.y+=Math.sin(age*117)*shake
  }
  c.fov=angle+Math.max(0,1-c.aspect)*21;c.updateProjectionMatrix()
  c.lookAt(point);euler.setFromQuaternion(c.quaternion,'YXZ');yaw=euler.y;pitch=euler.x
  c.updateMatrixWorld(true)
 }
 function currentShot(t){
  if(t<4.89){
   rails(t/4.89,[64.8,5.17,-541.7],[72.56,2.26,-559.31],[36,4.12,-579],[42,4.73,-574],49)
  }else if(t<7.48){
   rails((t-4.89)/2.59,[1.96,2.12,6.07],[.76,1.58,4.59],[-1.43,1.61,-1.66],[-1.84,1.14,-.93],59)
  }else if(t<firstSound+5.03){
   rails((t-firstSound)/5.03,[-1.13,1.637,.646],[-1.96,1.321,.467],[-2.811,1.15,2.34],[-2.87,1.201,2.13],46)
  }else if(t<atDoor-5.76){
   rails((t-firstSound-5)/(atDoor-firstSound-10.74),[-3.511,1.749,2.024],[-3.174,1.416,1.19],[-4.196,1.066,.26],[-3.909,1.226,.146],48)
  }else if(t<atDoor-2.47){
   rails((t-atDoor+5.76)/3.29,[.758,1.518,-1.703],[1.319,1.524,-2.08],[2.376,1.15,-.851],[2.343,1.489,-.107],42)
  }else if(t<atDoor+1.4){
   rails((t-atDoor+2.47)/3.87,[.183,1.432,1.669],[-.347,1.345,.047],[.79,1.658,-10],[-.487,1.372,-15.4],55)
  }else{
   const a=clamp((t-atDoor-1.4)/(end-atDoor-1.4),0,1)
   rails(a,[.69,1.417,.91],[0,1.62,0],[2.412,1.58,.074],[0,1.1,-10],lerp(49,G.fieldOfView(1.5),a))
  }
 }

 function caseModel(){
  if(doorView)return
  doorView=joint(s,0,0,0)
  let note=tex((q,n)=>{
   q.fillStyle='#e1c39b';q.fillRect(0,0,n,n)
   q.fillStyle='#382e24';q.font='bold 30px monospace';q.textAlign='center'
   q.fillText('A L D O R A',n/2,50)
   q.font='18px monospace';q.fillText('P O R T    H A V E N   /   4 2',n/2,83)
   for(let i=0;i<10;i++){
    q.fillStyle=i===3?'#2f3133':'#80694e';q.fillRect(n*.14,121+i*25,n*(.5+.221*rand()),6)
   }
   q.fillStyle='#773329';q.fillRect(52,412,157,11)
   q.save();q.translate(373,366);q.strokeStyle='#171711';q.lineWidth=9
   for(let j=0;j<6;j++){
    q.rotate(Math.PI/3)
    q.beginPath();q.moveTo(0,0);q.lineTo(0,86)
    for(let k of [31,52]){q.moveTo(-24,k+16);q.lineTo(0,k);q.lineTo(24,k+16)}
    q.stroke()
   }
   q.restore()
  },512)
  box(0,-.06,0,.623,.112,.427,0x3e2621,doorView)
  for(let k of [-1,1])box(.206*k,-.046,.217,.054,.049,.018,0xc6a35c,doorView)
  const letter=mesh(new T.PlaneGeometry(.335,.337),.023,.004,0,1,1,1,new T.MeshLambertMaterial({map:note}),doorView)
  letter.rotation.x=-Math.PI/2;letter.rotation.z=-.14
  box(.016,.107,-.257,.59,.314,.034,0x513419,doorView).rotation.x=-.49
 }
 function transition(i,final=false){
  begin(final?'outro':'transfer')
  previous=i
  const data=B.scenes[i]
  if(final){
   caption(['سقوط بورت هافن','Fall of Port Haven'],[data[0],data[1]])
   caseModel();doorView.visible=false
   let t=1.19
   for(let j=1;j<=7;j++){
    if(j===3)at(t-.2,()=>{
     caption(['',''],['',''])
     clip('ep_paper',.38)
     doorView.visible=true
     doorView.position.set(base.pos.x,base.pos.y-.423,base.pos.z-.651)
    })
    if(j===6)at(t-.2,()=>caption(['ندفة الثلج السوداء','The black snowflake'],['على أوراقنا نحن','On our own orders']))
    t=voice(t,'z'+j)
   }
   end=t+1.12
  }else{
   caption([A.stages[i+1][0],A.stages[i+1][1]],[data[0],data[1]])
   let t=voice(.39,data[2])
   t=voice(t,data[3])
   end=t+.64
  }
 }
 function vista(){
  const old=A.lanes[previous][7],fresh=A.lanes[previous+1]?.[0]||old
  const n=age/end,basePoint=base.pos
  if(scene==='outro'&&doorView?.visible){
   const {x,y,z}=doorView.position
   rails(n,[x+.071,y+.521,z+.367],[x+.013,y+.328,z+.274],[x,y,z],[x+.051,y,z+.03],47)
  }else{
   // Only short travel above the present sector, so the next interactive
   // frame resumes at exactly the same location as the checkpoint.
   const dx=old.x,dz=old.z
   rails(n,[dx-8,9.2,dz+11],[dx+4.6,7.09,dz+6.1],[dx,1.33,dz],[lerp(dx,fresh.x,.22),1.1,dz-13],51)
  }
 }
 function finishScene(){
  const intro=scene==='intro',outro=scene==='outro'
  G.voice.reset();G.ui.cinematic(false)
  stop()
  G.frameSplash=0;danger=false
  c.rotation.set(pitch,yaw,0,'YXZ');c.updateMatrixWorld(true)
  G.land.refresh(p);G.setPreferences()
  if(outro){
   G.hideHands=true;run=false;G.active=false
   G.show('report')
   return
  }
  if(intro){
   for(let o of solid.slice())if(o.episodeFragile==='glass'&&o.position.x<-.15&&o.position.z> -8&&o.position.z< -4.5){
    o.visible=false;o.dead=true;G.state.broken[o.key]=1
   }
   G.land.invalidate();G.land.refresh(p);G.save('arrival')
  }
  G.continuePlay(intro?'first':'transfer')
 }
 function stepScene(dt,time){
  if(!scene||G.overlay)return
  const h=Math.min(.139,Math.max(.001,dt))
  age+=h;clock+=h
  G.frameSplash*=Math.exp(-3.777*h)
  if(age>=end){finishScene();return}
  if(scene==="intro"&&age<4.89&&Math.floor(age*5.4)!==Math.floor((age-h)*5.4)){puff(new V(51.6,12.497,-572.52),new V(-.33,1.78,1.17),1.49,3.62)}
  if(scene==='intro')currentShot(age)
  else vista()
  G.land.refresh(p)
  for(let q of cues)if(!q.fired&&q.t<=age){q.fired=true;q.fn()}
  if(actors.length)directActors(h)
  G.speech.finishLine();G.speech.mix();G.voice.score()
  rainSound();G.scenery.tend(h);G.ambient.tick(h)
  if(!G.hideHands)pose(h)
  updateFires(h);effects(h)
  G.ambient.draw(h);G.scenery.render()
  animateActors();renderEcho()
  G.ui.frameFilm(age,end,G.frameSplash)
 }
 function skip(){
  if(!scene)return
  finishScene()
 }
 G.film={actors,open,transition,step:stepScene,hand,stop,skip,get active(){return !!scene},get intro(){return scene==='intro'},get danger(){return danger},get age(){return age}}
}

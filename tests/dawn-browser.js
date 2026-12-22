// Evaluated by tools/dawn-smoke.py in an isolated browser context.
// Teleport between sites and resolve combat via the normal wound handler.
// This exercises transitions and interactions, but cannot measure play time.
()=>{
 const G=expedition,R=DawnRoute
 const check=(ok,why)=>{if(!ok)throw Error(why)}
 function steps(n){
  for(let i=0;i<n&&run;i++){hp=100;simulate(.05)}
 }
 function clearWave(){
  for(let a of [...bots])wound(a,500,c.position,a.position.clone().add(new V(0,1.3,0)),'body',1)
 }
 function visit(q){
  const {id,kind}=q
  check(G.targets().includes(q),'Not available: '+id)
  G.data.selected=q.key
  G.travel(q.x,q.z,id==='view'?8:0)
  if(kind==='escort')G.actors.at(-1).position.set(q.x,0,q.z+1)
  steps(11)
  check(G.world.clear(q.x,q.z,G.feet),'Blocked site: '+id)
  if(kind==='look'){
   focusGun(true);yaw=Math.atan2(29,70);pitch=-.12;steps(45)
  }else if(kind==='hold'){
   useNearby()
   for(let n=0;G.data.battle&&n<10;n++){
    G.data.battle.delay=0;steps(2)
    check(bots.some(a=>a.reinf),'No reinforcements: '+id)
    clearWave();steps(2)
   }
  }else if(!['walk','cross'].includes(kind)){
   if(kind==='rescue'||kind==='clear')clearWave()
   steps(1);useNearby()
   if(G.overlay){
    const code=R.codes[id]||(kind==='repair'?'3124':'2413')
    for(let k of code)document.querySelector('[data-n="'+k+'"]').click()
   }else steps(70)
  }
  check(q.key==='support'?G.data.support===R.calls.indexOf(q)+1:G.data.done[id],'Incomplete: '+id)
  check(R.valid(G.read()),'Invalid save: '+id)
 }
 function walkRoute(x,z,heading,steps){
  G.travel(x,z);yaw=heading;keys.KeyW=true
  let low=0
  for(let i=0;i<steps;i++){move(.05);low=Math.min(low,G.feet)}
  keys.KeyW=false
  return low
 }
 walkRoute(29,101,0,128);check(G.feet===8,'Lookout ramp')
 walkRoute(0,67,0,60);check(c.position.z>=61,'Premature crossing')
 for(let q of R.all.slice(1,-2)){
  if(q.id==='cross'){
   clearWave()
   // Allow the fully fatigued return journey and uphill ramp, still require both exits.
   for(let [x,y] of [[-1.5,0],[4,-3.2]]){
    check(walkRoute(x,68,0,670)===y&&c.position.z< -70,'Outbound '+x)
    check(walkRoute(x,-68,Math.PI,670)===y&&c.position.z>70,'Return '+x)
   }
  }
  visit(q)
 }
 for(let q of R.calls)visit(q)
 check(G.target().key==='support','Convoy arrived before 90 active minutes')
 // Boundary fixture only. Do not use this as measured completion time.
 G.data.activeTime=R.minimum
 visit(R.byId.evac);visit(R.byId.letter)
 check(G.film.active&&G.season.cleared[1],'Outro or unlock missing')
 G.film.direct(4);G.film.direct(4);G.film.direct(9)
 check(!G.film.active&&mode==='won','Ending has no exit')
 return {mode,main:Object.keys(G.data.done).length,extra:G.data.support}
}

// Exercise the script order and gameplay actually shipped at /. Only the
// browser, GPU and audio device are stubbed. No episode entry is loaded.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,'../dist',file),'utf8')
const html=read('index.html')
const scripts=[...html.matchAll(/<script src="([^"?]+)(?:\?[^"]*)?"/g)].map(m=>m[1])
assert.deepEqual(scripts.slice(0,2),['three.js','rig.js'])
assert(!scripts.includes('episode/campaign.js')&&!scripts.includes('field/runtime.js'))
assert.match(read('field.html'),/location.replace\('\.\/'\)/)
const harborModels=JSON.parse(read('rig.js').slice(19,-1))
const THREE=require('../dist/three.js')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{
 shadowMap={};domElement={}
 setPixelRatio(){}setSize(){}render(scene){scene.updateMatrixWorld()}
}
const storage=new Map(),db={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const makeElement=()=>({
 style:{setProperty(){}},dataset:{},textContent:'',classList:{toggle(){},add(){},remove(){}},
 addEventListener(){},append(){},setAttribute(){},focus(){},replaceChildren(){},querySelector:makeElement,
 click(){this.onclick?.()},
 getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>({addColorStop(){}}))})
})
const elements=new Map(),handlers={}
const listen=(key,fn)=>(handlers[key]??=[]).push(fn)
const document={body:{prepend(){}},addEventListener:listen,createElement:makeElement,createElementNS:makeElement,
 getElementById(id){
  if(!elements.has(id)){
   const node=makeElement()
   Object.assign(node,{id,closest:()=>node,contains:()=>true,
    getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})})
   elements.set(id,node)
  }
  return elements.get(id)
 }}
let devicePixelRatio=1,innerWidth=810,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{}
const boot=[
 'const module=undefined;let window;',
 ...scripts.slice(2).map(name=>read(name)+(name==='game.js'?
  '\nwhenReady=f=>f();extraReel=null;window={PointerEvent:true,localStorage:db,addEventListener(){}};ctx={state:"running",currentTime:0};':''))
].join('\n;\n')
eval(boot+'\n;('+check.toString()+')()')
function check(){
 const G=rangeSystems
 assert(!expedition&&!fieldOnly)
 assert.deepEqual(reels.map(r=>r.file),['action37','control-en37','horizon37','ak37','metal68','radio-squelch80'])
 assert.equal(G.latest(),null)
 function advance(n=1){
  for(let i=0;i<n;i++){
   simulate(.05);G.present(.05);G.draw(.05);G.restoreLook()
  }
 }
 function checkpoint(){
  assert(G.save('manual'))
  const rec=G.latest(G.state.mode,'manual')
  assert(rec&&EchoRange.valid(rec.data))
  const actual=()=>[G.state.lane,G.state.mode,rounds,stored,totalAmmo(),hp,G.extras().length,bots.length,fallen.length,G.horizon.riding,c.position.z]
  const before=actual()
  G.restart(rec)
  assert.deepEqual(actual(),before)
  return rec
 }
 // Safari only synthesizes a click on the primary touch. Simulate four
 // independent contacts with no click events and release out of order.
 function contact(kind,id,control,x=50,y=50){
  const node=control==='look'?r.domElement:$(control)
  const e={target:node,pointerId:id,pointerType:'touch',clientX:x,clientY:y,
   cancelable:true,stopPropagation(){},preventDefault(){this.handled=true}}
  for(const fn of handlers['pointer'+kind])fn(e)
  assert(e.handled,kind+' '+control)
 }
 $('campaign').click()
 G.field.peace(true);pitch=.4
 contact('down',1,'pad',50,13)
 contact('down',2,'fire')
 advance(2)
 assert(held&&jy>.9&&rounds<12)
 contact('down',3,'look')
 contact('move',3,'look',80)
 assert(yaw<-.05)
 contact('down',4,'grenade')
 assert.equal(handling.type,'throw')
 contact('up',4,'grenade')
 contact('up',3,'look')
 const firstShots=G.state.shots
 advance(22)
 assert.equal(kit.grenades,2)
 assert(shells.some(f=>f.active))
 advance(12)
 assert(G.state.shots>firstShots&&held&&jy>.9)
 contact('up',2,'fire')
 assert(!held&&jy>.9)
 contact('down',2,'reload')
 contact('up',2,'reload')
 assert(loading>clock)
 contact('move',1,'pad',50,90)
 const old=c.position.z
 advance(4)
 assert(c.position.z>old+.2&&loading&&jy<-.9)
 contact('down',3,'crouch');contact('up',3,'crouch')
 assert(crouched&&jy<-.9)
 contact('cancel',1,'pad')
 assert(!jx&&!jy)
 advance(56);assert.equal(rounds,12)
 contact('down',1,'fire');advance(2)
 contact('down',2,'grenade');contact('up',2,'grenade')
 contact('up',1,'fire')
 const lastShots=G.state.shots
 advance(34)
 assert.equal(G.state.shots,lastShots)
 contact('down',1,'pad',50,15)
 contact('down',2,'fire')
 contact('down',3,'pause')
 assert(G.overlay==='pause'&&!jy&&!jx&&!held&&!queued)
 G.home()
 for(const [id,index] of [['campaign',0],['district',2],['start',5]]){
  $(id).click();assert(run)
  assert.equal(G.state.lane,index)
  assert.equal(G.extras().length,0)
  assert(sidearm&&!kit.rifle)
  advance(2)
  assert.deepEqual([rounds,kit.pistol,kit.grenades],[12,36,3])
  assert.equal(G.state.episode,0)
  if(id==='district'){
   smash(cityDoor(),cityDoor().position,3)
   checkpoint()
   assert(!cityDoor().visible&&!solid.includes(cityDoor()))
  }
  if(id==='start'){
   crack(sections[0],5);crack(sections[1],2)
   checkpoint()
   assert(!solid.includes(sections[0]))
   assert.equal(sections[1].integrity,3)
  }
  G.field.weather('climate','snow')
  G.squad(true)
  assert.equal(G.extras().length,3)
  G.field.peace(true)
  const rec=checkpoint()
  assert.equal(G.weather.code,'snow')
  assert.equal(G.hit(10),0)
  const bad=structuredClone(rec.data)
  bad.mission.map=id==='start'?'campaign':'start'
  assert(!EchoRange.valid(bad))
  assert(!EchoRange.valid({...rec.data,inventory:{...rec.data.inventory,stored:200}}))
  G.pause()
  const played=G.state.played,startClock=clock
  simulate(.05)
  assert.deepEqual([G.state.played,clock],[played,startClock])
  G.home(true)
  assert(!run)
 }
 const original=G.latest('field','manual')
 G.start('drill')
 assert(G.training.on&&woods&&!bots.length)
 assert(!G.save('manual'))
 G.home()
 assert.deepEqual(G.latest('field','manual'),original)
 G.start('endless',null,0)
 for(let i=0;i<EchoRange.sites.length;i++){
  if(i)G.travel(i)
  advance()
  assert.equal(EchoRange.sector(),i)
  assert(G.endless)
  if(!i){
   assert(G.field.transport('bike'))
   advance()
   useNearby();assert(G.horizon.riding)
   checkpoint()
   useNearby();assert(!G.horizon.riding)
  }
  if(i===7)assert(G.field.transport('boat'))
  checkpoint()
 }
 assert.equal(G.latest('endless','manual').data.lane,7)
 assert.deepEqual(G.latest('field','manual'),original)
 assert([...storage.keys()].every(k=>k.startsWith('echo.range.')))
 G.home()
 console.log('ECHO native maps, optional systems, 8 sectors and isolated saves passed')
}

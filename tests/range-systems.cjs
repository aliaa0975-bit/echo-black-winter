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
const elements=new Map()
const document={body:{prepend(){}},addEventListener(){},createElement:makeElement,createElementNS:makeElement,
 getElementById(id){
  if(!elements.has(id))elements.set(id,makeElement())
  return elements.get(id)
 }}
let devicePixelRatio=1,innerWidth=810,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{}
const boot=[
 'const module=undefined;let window;',
 ...scripts.slice(2).map(name=>read(name)+(name==='game.js'?
  '\nwhenReady=f=>f();extraReel=null;window={localStorage:db,addEventListener(){}};ctx={state:"running",currentTime:0};':''))
].join('\n;\n')
eval(boot+'\n;('+check.toString()+')()')
function check(){
 const G=rangeSystems
 assert(!expedition&&!fieldOnly)
 assert.equal(reels.length,4)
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

// Drive the deployed listening page with its real scripts and decoded samples.
// The fake output records scheduled PCM ranges, gains and cancellation.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const dir=__dirname+'/../dist/'
const html=fs.readFileSync(dir+'armory.html','utf8')
const hits={},events=[],listeners={}
let resume,block=true,render
const wait=new Promise(ok=>{resume=ok})
class Control{
 constructor(){
  this.children=[];this.dataset={};this.selectedIndex=0;this.width=1152;this.height=96
  this.flags=new Set()
  this.classList={add:k=>this.flags.add(k),remove:k=>this.flags.delete(k)}
 }
 add(node){this.children.push(node)}
 append(...nodes){this.children.push(...nodes)}
 setAttribute(k,v){this[k]=v}
 closest(){return this.heading?{querySelector:()=>({textContent:this.heading})}:null}
 getContext(){return {clearRect(){},fillRect(){}}}
}
const dom=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Control()]))
const fixed=[...html.matchAll(/ data-play="([^"]+)"[^>]*>([^<]+)</g)].map(m=>Object.assign(new Control(),{
 dataset:{play:m[1]},textContent:m[2],heading:m[1].startsWith('rifle')?'AK-47':'P19'
}))
function all(){return [...fixed,...dom.effects.children]}
function param(){return {setValueAtTime(n){this.value=n},linearRampToValueAtTime(n){this.value=n}}}
function node(){
 return {gain:param(),pan:param(),frequency:param(),Q:param(),playbackRate:param(),
 connect(n){return n},stop(){this.stopped=true},
 start(t,off,len){
  if(this.buffer.length===32)return
  assert(t>=0&&off>=0&&len>0&&off+len<=this.buffer.duration+.0001)
  assert(this.playbackRate.value>0&&this.buffer)
  events.push({src:this,t,off,len})
 }}
}
class Device{
 constructor(){this.currentTime=.25;this.state='suspended';this.sampleRate=32000;this.destination=node()}
 resume(){this.state='running';return Promise.resolve()}
 createGain(){return node()}
 createStereoPanner(){return node()}
 createBiquadFilter(){return node()}
 createBufferSource(){return node()}
 createBuffer(n,length,hz){
  const rows=Array.from({length:n},()=>new Float32Array(length))
  return {sampleRate:hz,duration:length/hz,length,getChannelData:j=>rows[j]}
 }
 async decodeAudioData(data){
  const name=data.file
  const wav=require('./pcm.js')(name)
  const buf=this.createBuffer(1,wav.length/2,32000),p=buf.getChannelData(0)
  for(let i=0;i<p.length;i++)p[i]=wav.readInt16LE(2*i)/32768
  buf.file=name
  return buf
 }
}
const on=(name,fn)=>listeners[name]=fn
const world=vm.createContext({
 window:{AudioContext:Device,addEventListener:on},setTimeout,clearTimeout,AbortController,
 document:{getElementById:id=>dom[id],createElement:()=>new Control(),querySelectorAll:all,addEventListener:on},
 Option:class{constructor(text,value){this.value=value;this.text=text}},
 requestAnimationFrame:cb=>{render=cb;return 1},cancelAnimationFrame:()=>{render=null},
 async fetch(url){
  const [_,name,v]=url.match(/^audio\/(.+)\.(?:mp3|wav)\?v=(37|68|80)$/)
  assert.equal(v,({'radio-squelch80':'80',metal68:'68'})[name]||'37')
  const raw=fs.readFileSync(dir+url.split('?')[0])
  hits[name]=1+(hits[name]||0)
  if(block)await wait
  return {ok:true,arrayBuffer:async()=>({byteLength:raw.length,file:name})}
 }
})
for(const [,file] of html.matchAll(/<script src="([^"?]+)[^"]*"/g))
 vm.runInContext(fs.readFileSync(dir+file,'utf8'),world,{filename:file})
const run=s=>vm.runInContext(s,world)
async function main(){
 const buttons=all()
 assert.equal(fixed.length,8)
 assert.equal(dom.effects.children.length,16)
 assert.equal(dom.voice.children.length,173)
 assert.equal(new Set(dom.voice.children.map(opt=>opt.text)).size,173)
 assert(dom.stop.disabled)
 // Suppressor first, then interrupt the first request before the audio arrives.
 const gun=k=>buttons.find(b=>b.dataset.play===k)
 const earlier=gun('rifleSoft').onclick()
 const latest=gun('rifle').onclick()
 assert.equal(events.length,0)
 assert.deepEqual(hits,{ak37:1})
 block=false;resume()
 await Promise.all([earlier,latest])
 assert.equal(events.length,12)
 assert(events.every(e=>e.src.buffer.file==='ak37'))
 assert.equal(gun('rifle')['aria-pressed'],'true')
 await gun('rifle').onclick()
 assert(events.every(e=>e.src.stopped))
 assert(dom.stop.disabled)
 for(const b of buttons){
  const k=b.dataset.play
  events.length=0
  await b.onclick()
  assert(!dom.stop.disabled&&events.length>0,k+' '+dom.now.textContent)
  assert(dom.now.textContent.includes(b.textContent))
  assert(run('heights.some(x=>x>.001)'),k)
  if(k==='rifle'||k==='rifleLoad'||k==='rifleCheck')assert(events.every(e=>e.src.buffer.file==='ak37'))
  if(k.endsWith('Soft'))assert(events.every(e=>e.src.buffer.duration<.4))
  if(k==='hand')assert(events.every(e=>e.src.buffer.file==='action37'))
  dom.stop.onclick()
  assert(events.every(e=>e.src.stopped)&&!b.flags.has('isPlaying'))
 }
 dom.prev.onclick();assert.equal(dom.voice.selectedIndex,172)
 dom.next.onclick();assert.equal(dom.voice.selectedIndex,0)
 for(const [j,opt] of dom.voice.children.entries()){
  events.length=0
  dom.voice.selectedIndex=j;dom.voice.onchange()
  assert(dom.speaker.textContent&&dom.spoken.textContent===opt.text&&/[A-Z]/.test(opt.text))
  assert(!/[\u0600-\u06ff]/.test(opt.text))
  await dom.speak.onclick()
  assert.equal(dom.now.textContent,opt.text)
  const radio=run("('ru'.includes(vox[choices[list.selectedIndex]][0][0])||/^radioYes[12]$/.test(choices[list.selectedIndex]))")
  assert.deepEqual(events.map(e=>e.src.buffer.file),radio?['radio-squelch80','control-en37','radio-squelch80']:['control-en37'])
  assert.equal(events[radio?1:0].off,run('lineTimes[choices[list.selectedIndex]][0]'))
 }
 run('ctx.currentTime+=25');render();assert(dom.stop.disabled)
 await gun('air').onclick()
 listeners.keydown({key:'Escape'});assert(dom.stop.disabled)
 await gun('battle').onclick()
 listeners.pagehide();assert(dom.stop.disabled)
 assert.deepEqual(hits,{ak37:1,action37:1,horizon37:1,'control-en37':1,'radio-squelch80':1})
 console.log('Listening page OK. All 24 mixes, 173 English lines, original AK and cancellation during loading')
}
main().catch(e=>{console.error(e);process.exitCode=1})

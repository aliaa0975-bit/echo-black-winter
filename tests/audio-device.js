// Device facsimile for launch, cache integrity and interruption only.
// Validate the real assets with pcm.js in the other tests.
const log37=[], hooks37={}, signals37={}
let state37='running',promise37=false,slow37=false,retry37='',broken37='',short37='',invalid37='',mobile37=false
const interrupted37=[]
function stub37(){
 return {gain:{},frequency:{},pan:{},Q:{},playbackRate:{},threshold:{},ratio:{},knee:{},attack:{},release:{},
 connect(o){return o},start(...a){log37.push({src:this,a})},stop(){this.onended?.()}}
}
class Device37{
 constructor(){this.state='suspended';this.destination={};this.currentTime=.01;this.sampleRate=44100}
 resume(){
  this.state=state37
  if(this.state==='running')this.onstatechange?.()
  if(promise37)return Promise.resolve()
 }
 createBuffer(ch,size,hz){return {prime:size===32,duration:size/hz,getChannelData:()=>new Float32Array(size)}}
 createBufferSource(){return stub37()}
 createGain(){return stub37()}
 createBiquadFilter(){return stub37()}
 createStereoPanner(){return stub37()}
 createDynamicsCompressor(){return stub37()}
 decodeAudioData(data,success,fail){
  const reel=reels.find(r=>r.size===data.byteLength)
  assert(reel,'truncated input reached decoder')
  let name=reel.file
  signals37[name]=(signals37[name]||0)+1
  const last=Object.values(reel.cues).at(-1)
  const leader=new Float32Array(8820)
  if(invalid37!==name)leader[5733]=.867
  const res={duration:short37===name?2:last[0]+last[1]+.161,sampleRate:44100,getChannelData:()=>leader,name}
  if(mobile37){setImmediate(()=>success(res));return}
  return Promise.resolve(res)
 }
}
let hits37={},resolves37=[]
globalThis.window={webkitAudioContext:Device37,addEventListener:(name,handler)=>hooks37[name]=handler}
globalThis.fetch=async(path,init)=>{
 const file=path.split('/').pop().split('.')[0]
 const reel=reels.find(r=>r.file===file)
 const ext=['ak37','metal68','radio-squelch80'].includes(file)?'.wav':'.mp3'
 const version={metal68:68,'radio-squelch80':80}[file]||37
 assert(reel&&path.endsWith(ext+'?v='+version),path)
 hits37[file]=(hits37[file]||0)+1
 if(slow37)await new Promise(next=>resolves37.push({file,next}))
 if(broken37===file)throw Error('network offline')
 const bytes=fs.readFileSync(__dirname+'/../dist/audio/'+file+ext)
 assert.equal(bytes.length,reel.size)
 if(retry37===file&&hits37[file]===1)return {ok:true,arrayBuffer:()=>new ArrayBuffer(355)}
 return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}
}
const settle37=()=>new Promise(ok=>setImmediate(ok))
const reset37=()=>{
 if(run)finish('pause')
 if(demo)silenceDemo()
 mode='intro'
 ctx=null;master=null;decoder=null
 for(const reel of reels){reel.set(null);reel.raw=null;reel.retry=false}
 broken37=short37=invalid37=retry37=''
 state37='running';hits37={};log37.length=0
}

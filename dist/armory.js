'use strict'
const $=id=>document.getElementById(id)
const ease=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
let ctx,samples,akBank,lineBank,fieldBank,metalBank,referenceRadioBank,session=0,raf=0,button=null,sources=[]
const lineNames={e:'HOSTILE',g:'HOSTILE',u:'OVERWATCH',r:'CONTROL',p:'ECHO',t:'ECHO'}
const lineOrder=['danger1','wildFrag1','back1','wildBack','wildHurt2','panic2','wildBlind','wood1','contactB','radioYes1']
const choices=[...new Set([...lineOrder,...Object.keys(vox)])]
const effectNames=[
 ['swap','تبديل السلاح'],['take','التقاط الكلاشنكوف'],['ammo','عتاد'],['frag','رمانة'],['left','طلقة من اليسار'],['right','طلقة من اليمين'],
 ['battle','قتال بعيد'],['air','طيارة وقصف'],['burst','انفجار'],['shock','تحت النار'],['rain','مطر'],['night','ليل الغابة'],
 ['walk','خطوات'],['glass','زجاج'],['door','باب خشب'],['wall','حائط']
]
const mixes={
 hand:[[0,'p19_0',.81,'stereo'],[.304,'p19_1',.81,'stereo']],
 rifle:[[0,'ak0',.826,'stereo'],...[1,2,0,1,2].map((n,i)=>[.088*(i+1),'ak'+n,.711,'stereo'])],
 rifleSoft:[[0,'softAK0',.623],[.088,'softAK1',.623],[.176,'softAK2',.623]],
 handSoft:[[0,'softP0',.593],[.304,'softP1',.593]],
 rifleLoad:[[0,'akReload',.59,'stereo']],handLoad:[[0,'p19Load',.693,'stereo']],
 rifleCheck:[[0,'akCheck',.51,'stereo']],handCheck:[[0,'p19Check',.51,'stereo']],
 swap:[[0,'holster',.48,'stereo'],[.252,'draw',.58,'stereo']],
 take:[[0,'fabric',.462,-.27],[.042,'cCatch',.639,-.24],[.17,'stock',.407,.206],[.332,'cFold',.637,.125]],
 ammo:[[0,'ammo',.708,-.33],[.112,'stock',.297,-.112,1.38],[.187,'cStock',.593,.348],[.204,'casing',.266,.28,1.094]],
 frag:[[0,'stock',.378,-.29,.81],[.079,'tin',.817,.29],[.194,'casing',.382,.191,1.41]],
 left:[[0,'near0',.878,[-.25,.018,-.96,.17,-.63]],[.012,'whizz',.46,[-.83,.027,-.969,.161,-.4]]],
 right:[[0,'near2',.878,[.25,.018,.96,.17,.63]],[.012,'whizz',.46,[.83,.027,.969,.161,.4]]],
 battle:[[0,'farLine',.22,-.235,1,1690,0,7.07],[1.04,'distantA',.334,.71,.95,2030],[3.46,'distantB',.31,-.77,.914,1970]],
 air:[[0,'pass',.448,[-.84,3.16,-.71,6.39,.815,9.72,.91],1,6740,1.816,10.35],
  ...[.776,.954,.682].map((r,i)=>[5.03+i*.585,'thunder',.43,(i-1)*.43,r,1790])],
 burst:[[0,'blast',.781,.044],[.129,'rollout',.316,-.36,.934,1430],[.37,'shingle',.23,.64]],
 shock:[[0,'near3',.736,[.05,.019,.95,.18,.47]],[.28,'pant0',.323],[.43,'wildPin1',.697],[1.642,'pant2',.291],
  ...Array.from({length:7},(_,i)=>[i*.454,'heartbeat',.407])],
 rain:[[0,'rainL',.34,-1,1,10130,0,5],[0,'rainR',.34,1,1,10130,0,5],[0,'tapsL',.436,-1,1,9840,0,5],[0,'tapsR',.436,1,1,9840,0,5]],
 night:[[0,'nightL',.026,-1,1,3400,0,5.31],[0,'nightR',.026,1,1,3400,0,5.31]],
 walk:['leaf1','leaf4','stride1','stride5','floor2','floor5'].map((k,i)=>[i*.422,k,.463,(i%2?.27:-.27)]),
 glass:[[0,'shatter',.687]],door:[[0,'woodHit',.498],[.402,'woodBreak',.849]],wall:[[0,'stoneHit',.478],[.336,'stoneBreak',.825]]
}
function which(id){return reels[radioRefTimes[id]?5:metalTimes[id]?4:lineTimes[id]?1:fieldTimes[id]?2:akTimes[id]||id.startsWith('softAK')?3:0]}
async function fetchBank(reel){
 if(reel.get())return reel.get()
 if(reel.loading)return reel.loading
 reel.loading=(async()=>{
  for(let i=0;i<2;i++)try{
   const bytes=await limitWait(readReel(reel,i>0),25000)
   const buf=alignReel(await limitWait(decodeOn(ctx,bytes),15500),reel.cues)
   reel.set(buf);return buf
  }catch(e){if(i)throw e}
 })().finally(()=>{reel.loading=null})
 return reel.loading
}
const meter=$('wave'),pen=meter.getContext('2d'),bins=128
const heights=new Float32Array(bins)
function draw(progress){
 pen.clearRect(0,0,meter.width,meter.height)
 for(let i=0;i<bins;i++){
  const h=4+86*Math.min(1,Math.sqrt(heights[i]))
  pen.fillStyle=i/bins<progress?'#ffc36b':'#486069'
  pen.fillRect(i*9,48-h/2,5,h)
 }
}
function quiet(){
 session++
 cancelAnimationFrame(raf)
 for(const s of sources)try{s.stop()}catch{}
 sources=[]
 if(button){button.classList.remove('isPlaying');button.setAttribute('aria-pressed','false');button=null}
 $('stop').disabled=true
 $('now').textContent='اختر صوتًا للتشغيل'
 $('time').textContent='00.0 / 00.0';heights.fill(0);draw(0)
}
function compose(items){
 const events=[]
 for(const [at,id,level,pan=0,rate=1,cut=19000,skip=0,cap=Infinity] of items){
  if(id.startsWith('soft')){
   const buf=quietTake(id.startsWith('softP'),+id.at(-1))
   events.push({at,buf,offset:0,duration:buf.duration,pan:0,level,rate,cut})
   continue
  }
  for(const key of pan==='stereo'&&ctx.createStereoPanner?[id,id+'R']:[id]){
   const [off,len]=radioRefTimes[key]||clips[key]
   events.push({at,buf:which(key).get(),offset:off+skip,duration:Math.min(cap,len-skip),
    level,rate,cut,pan:pan==='stereo'?(ctx.createStereoPanner?(key===id?-1:1):0):pan})
  }
 }
 return events
}
function listen(events,serial){
 const duration=Math.max(...events.map(e=>e.at+e.duration/e.rate))
 const sink=ctx.createGain()
 sink.gain.value=.671;sink.connect(ctx.destination)
 const start=ctx.currentTime+.039
 for(const e of events){
  const source=ctx.createBufferSource(),amplifier=ctx.createGain()
  source.buffer=e.buf;source.playbackRate.value=e.rate
  const from=start+e.at,to=from+e.duration/e.rate
  let node=source
  if(e.cut<18000){
   const filter=ctx.createBiquadFilter()
   filter.frequency.value=e.cut;filter.Q.value=.41;node=node.connect(filter)
  }
  if(e.pan&&ctx.createStereoPanner){
   let p=ctx.createStereoPanner()
   if(Array.isArray(e.pan)){
    p.pan.setValueAtTime(e.pan[0],from)
    for(let j=1;j<e.pan.length;j+=2)p.pan.linearRampToValueAtTime(e.pan[j+1],from+e.pan[j]/e.rate)
   }else p.pan.value=e.pan
   node=node.connect(p)
  }
  amplifier.gain.setValueAtTime(e.level,from)
  amplifier.gain.setValueAtTime(e.level,to-Math.min(.11,.041*e.duration))
  amplifier.gain.linearRampToValueAtTime(0,to)
  node.connect(amplifier).connect(sink)
  source.start(from,e.offset,e.duration);sources.push(source)
  const x=e.buf.getChannelData(0),hz=e.buf.sampleRate,left=Math.round(e.offset*hz)
  for(let j=0;j<e.duration*hz;j+=17){
   const bin=Math.min(bins-1,Math.floor((e.at+j/(hz*e.rate))*bins/duration))
   heights[bin]=Math.max(heights[bin],Math.abs(x[left+j]||0)*e.level*1.34)
  }
 }
 function stamp(t){return t.toFixed(1).padStart(4,'0')}
 function update(){
  if(serial!==session)return
  const t=Math.max(0,ctx.currentTime-start)
  if(t>=duration+.024){quiet();return}
  $('time').textContent=stamp(Math.min(t,duration))+' / '+stamp(duration)
  draw(t/duration);raf=requestAnimationFrame(update)
 }
 update()
}
async function play(key,control,label){
 const same=button===control
 quiet()
 if(same)return
 const serial=session,radio=!!vox[key]&&('ru'.includes(vox[key][0][0])||/^radioYes[12]$/.test(key)),items=mixes[key]||(radio?[[0,'refOpening',.736],[radioRefTimes.refOpening[1],key,.736],[radioRefTimes.refOpening[1]+lineTimes[key][1],'refClosing',.736]]:[[0,key,.736]])
 button=control;button.classList.add('isPlaying');button.setAttribute('aria-pressed','true')
 $('stop').disabled=false
 $('now').textContent='تجهيز الصوت…'
 try{
  if(!ctx||ctx.state==='closed'){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   ctx.onstatechange=()=>{if(ctx.state==='interrupted')quiet()}
  }
  const activate=limitWait(ctx.resume(),3500)
  const unlock=ctx.createBufferSource()
  unlock.buffer=ctx.createBuffer(1,32,ctx.sampleRate);unlock.connect(ctx.destination);unlock.start(0)
  const files=new Set(items.map(it=>which(it[1])))
  await Promise.all([activate,...Array.from(files,fetchBank)])
  if(serial!==session)return
  if(ctx.state!=='running')throw Error('suspended')
  $('now').textContent=label
  listen(compose(items),serial)
 }catch{
  if(serial!==session)return
  quiet();$('now').textContent='تعذّر تشغيل الصوت. اضغط مجددًا للمحاولة.'
 }
}
const list=$('voice')
function choose(n){
 quiet();n=(n+choices.length)%choices.length;list.selectedIndex=n
 const [v,t]=vox[choices[n]]
 $('speaker').textContent=lineNames[v[0]]
 $('spoken').textContent=t
 $('position').textContent=String(n+1).padStart(3,'0')+' / '+choices.length
}
for(const key of choices)list.add(new Option(vox[key][1],key))
for(const [key,title] of effectNames){
 const b=document.createElement('button');b.className='play';b.dataset.play=key;b.textContent=title
 $('effects').append(b)
}
for(const b of document.querySelectorAll('[data-play]')){
 const name=b.closest('.gun')?.querySelector('h2').textContent
 b.onclick=()=>play(b.dataset.play,b,(name?name+'  ·  ':'')+b.textContent)
}
$('stop').onclick=quiet
$('speak').onclick=()=>play(choices[list.selectedIndex],$('speak'),$('spoken').textContent)
$('prev').onclick=()=>choose(list.selectedIndex-1)
$('next').onclick=()=>choose(list.selectedIndex+1)
list.onchange=()=>choose(list.selectedIndex)
window.addEventListener('pagehide',quiet)
window.addEventListener('keydown',e=>{if(e.key==='Escape')quiet()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
choose(0)

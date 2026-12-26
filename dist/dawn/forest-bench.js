// Local-only forest measurements. Samples are measured active frame intervals,
// not fabricated FPS; no device data is sent anywhere.
const EchoForestBench=(()=>{
 const empty=()=>({frames:0,ms:0,max:0,draw:0,triangles:0,textures:0,bins:new Uint32Array(5001)})
 function sample(s,ms,info){
  if(!Number.isFinite(ms)||ms<=0)return
  s.frames++;s.ms+=ms;s.max=Math.max(s.max,ms);s.bins[Math.min(5000,Math.ceil(ms))]++
  s.draw=Math.max(s.draw,info?.render?.calls||0);s.triangles=Math.max(s.triangles,info?.render?.triangles||0);s.textures=Math.max(s.textures,info?.memory?.textures||0)
 }
 function summary(s){
  let n=Math.ceil(s.frames*.01),left=n,total=0
  for(let i=s.bins.length-1;i>=0&&left>0;i--){const q=Math.min(left,s.bins[i]);total+=q*i;left-=q}
  return {frames:s.frames,activeSeconds:s.ms/1000,averageFPS:s.ms?1000*s.frames/s.ms:null,averageFrameMs:s.frames?s.ms/s.frames:null,approximateOnePercentLowFPS:total?1000*n/total:null,maxFrameMs:s.frames?s.max:null,maxDrawCalls:s.draw,maxTriangles:s.triangles,maxTextureObjects:s.textures}
 }
 const stat=()=>({n:0,ms:0,max:0})
 function add(s,v){if(Number.isFinite(v)&&v>=0){s.n++;s.ms+=v;s.max=Math.max(s.max,v)}}
 const reportStat=s=>({samples:s.n,averageMs:s.n?s.ms/s.n:null,maxMs:s.n?s.max:null})
 // Asynchronous GPU timing: at most two outstanding queries and one per
 // fifteen frames. Unsupported/disjoint results are never called GPU times.
 function gpu(gl){
  let ext=null;try{ext=gl?.getExtension?.('EXT_disjoint_timer_query_webgl2')||null}catch{}
  let active=null,queue=[],count=0,s=stat(),discarded=0,failed=false
  const del=q=>{try{gl.deleteQuery(q)}catch{}}
  function poll(){
   if(!ext||failed)return
   try{
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)){discarded+=queue.length;queue.forEach(del);queue=[];return}
    while(queue.length&&gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE)){
     const q=queue.shift();add(s,gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);del(q)
    }
   }catch{queue.forEach(del);queue=[];failed=true}
  }
  function begin(){
   poll();count++
   if(!ext||failed||active||queue.length>=2||count%15)return
   let q=null;try{q=gl.createQuery();if(q){gl.beginQuery(ext.TIME_ELAPSED_EXT,q);active=q}}catch{if(q)del(q);failed=true}
  }
  function end(){if(active){const q=active;active=null;try{gl.endQuery(ext.TIME_ELAPSED_EXT);queue.push(q)}catch{del(q);failed=true}}}
  return {begin,end,poll,reset(){end();queue.forEach(del);queue=[];count=discarded=0;s=stat()},report(){poll();return {...reportStat(s),supported:!!ext&&!failed,discarded,pending:queue.length}}}
 }
 const stations=[
  {id:'start',x:-64,z:686,name:'بداية الدرب',preset:'still',hour:8.12},
  {id:'canopy',x:-52,z:682,name:'المظلة النباتية',preset:'fog',hour:6.68},
  {id:'rain',x:-48,z:670,name:'أرض مبتلة',preset:'natural',detail:'heavy',hour:10.11},
  {id:'snow',x:-38,z:661,name:'الثلج',preset:'snow',detail:'blizzard',hour:10.24},
  {id:'wind',x:-4,z:750,name:'المجرى والرياح',preset:'sand',hour:13.2},
  {id:'night',x:-15,z:742,name:'الليل عند المجرى',preset:'still',hour:21.71}
 ]
 function route(resolve){
  const points=stations.map(s=>{const p=resolve(s);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))throw Error('Station unavailable: '+s.id);return {...s,x:p.x,z:p.z}})
  let index=0,held=0,splits=[]
  return {get current(){return points[Math.min(index,points.length-1)]},get complete(){return index>=points.length},get index(){return index},get size(){return points.length},
   tick(position,dt,metric){
    if(index>=points.length||!Number.isFinite(dt)||dt<=0)return null
    const station=points[index]
    if(Math.hypot(position.x-station.x,position.z-station.z)>3){held=0;return null}
    held+=Math.min(.12,dt)
    if(held<4)return null
    splits.push({station:station.id,activeSeconds:metric.activeSeconds,frames:metric.frames})
    index++;held=0
    return {next:points[index]||null,complete:index===points.length}
   },report(){return {routeId:'forest-dawn-1',points:points.map(p=>({...p})),completed:index,complete:index===points.length,splits:splits.slice()}}}
 }
 function create(gl,now=()=>new Date().toISOString()){
  const timer=gpu(gl)
  let s=empty(),cpu=stat(),last=null,active=false,started=null,finished=null,config=null,path=null,heap=null
  const stop=()=>{active=false;last=null;finished=now()}
  return {start(settings,r=null){s=empty();cpu=stat();heap=null;last=null;active=true;started=now();finished=null;config={...settings};path=r;timer.reset()},
   stop,pause(){last=null},frame(t,info,isActive){
    if(!active||!isActive){last=null;return}
    if(last!==null&&t>last)sample(s,t-last,info)
    last=t;if(s.ms>=1800000)stop()
   },beginRender(){if(active)timer.begin()},endRender(ms,usedHeap){if(active){timer.end();add(cpu,ms);if(Number.isFinite(usedHeap))heap=Math.max(heap||0,usedHeap)}else timer.end()},
   get active(){return active},get hasSession(){return !!started},get route(){return path},
   get counters(){return {frames:s.frames,activeSeconds:s.ms/1000}},
   report(){return {...summary(s),started,finished,recording:active,settings:config,route:path?.report()||null,cpuCallback:reportStat(cpu),gpuRender:timer.report(),peakReportedJSHeapBytes:heap,targetDurationSeconds:1800,scope:'Active shown frames; CPU callback elapsed and sampled WebGL2 GPU render time only. JS heap is not total RAM. No power, temperature or VRAM measurement.'}}
  }
 }
 return {empty,sample,summary,gpu,route,stations,create}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoForestBench

function dawnForestBench(G){
 const session=EchoForestBench.create(r.getContext?.())
 const p=c.position
 const config=()=>({quality:EchoCampaign.labels[G.prefs.preset],targetFPS:G.prefs.targetFPS,adaptive:G.prefs.adaptive,resolution:G.displayReadout().current,mobile:G.device.mobile,logicalCores:navigator.hardwareConcurrency||null,approximateDeviceMemoryGB:navigator.deviceMemory||null})
 function setStation(q){
  G.data.atmosphere={at:G.data.activeTime,hour:q.hour,weather:86,preset:q.preset,...(q.detail?{detail:q.detail}:{})}
  G.refreshClimate(G.data.activeTime);G.message('محطة القياس: '+q.name+' · اثبت ٤ ثوانٍ',4)
 }
 function start(fixed=false){
  let path=null
  if(fixed){
   try{
    path=EchoForestBench.route(q=>{
     for(let i=0;i<35;i++){
      const d=i===0?0:.77*Math.sqrt(i),a=i*2.39996,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d,y=G.floor({x,z,y:0})
      if(G.world.clear(x,z,y,.55))return {x,z}
     }
     return null
    })
   }catch{G.message('تعذّر تثبيت محطة آمنة. ارجع إلى بداية الغابة.',5);return false}
  }
  session.start(config(),path)
  if(path)setStation(path.current)
  return true
 }
 function step(dt){
  if(!session.active||!session.route||session.route.complete)return
  const q=session.route.tick(p,dt,session.counters)
  if(q?.complete){session.stop();G.message('اكتمل مسار القياس. افتح الأجواء ونزّل التقرير.',6)}
  else if(q?.next)setStation(q.next)
 }
 function download(){
  if(!session.hasSession)return
  const data={...session.report(),game:G.seasonMode?'ECHO '+G.map.title:'ECHO Forest',exportedAt:new Date().toISOString(),currentResolution:G.displayReadout().current}
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download=G.seasonMode?'echo-chapter-'+G.index+'-benchmark.json':'echo-forest-benchmark.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),800)
 }
 G.bench={session,start,step,download}
}

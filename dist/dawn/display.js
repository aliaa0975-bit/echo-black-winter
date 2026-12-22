// The selected value is an upper bound on physical pixels, independent of
// CSS pixels. Recompute after rotation, zoom and dynamic scale changes.
const EchoDisplay=(()=>{
 const edges=[0,-1,1280,1920,2560,3840]
 function fit(o,w,h,dpr,device,adaptive=1){
  const q=o.preset,index=o.pixelTarget
  const limit=Math.max(w,h)
  const automatic=device.mobile?[.88,1.3,1.72,2.02,2.35]:[.84,1.12,1.46,1.84,2.1]
  const target=index===-1?dpr:index>0?index/limit:Math.min(dpr,automatic[q])
  const cap=Math.min(device.maxEdge/limit,Math.sqrt(device.pixelBudget/(w*h)))
  return Math.max(1/limit,Math.min(target,cap)*adaptive)
 }
 return {fit,edges}
})()
if(typeof module!=='undefined')module.exports=EchoDisplay

function dawnDisplay(G){
 const gl=r.getContext()
 const mobile=/Android|iPhone|iPod|iPad/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/i.test(navigator.platform)
 const ram=navigator.deviceMemory||0,thin=mobile&&ram&&ram<=3
 const budget=mobile?(thin?1190000:2280000):ram&&ram<4?2350000:8294400
 const maxEdge=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),r.capabilities.maxTextureSize,
  ...gl.getParameter(gl.MAX_VIEWPORT_DIMS))
 const device=G.device={mobile,ram,thin,pixelBudget:budget,maxEdge}
 G.renderRatio=(w,h)=>EchoDisplay.fit(G.prefs,w,h,devicePixelRatio||1,device,resolution)
 G.displayReadout=()=>{
  const opts=G.prefs
  const target=EchoDisplay.fit(opts,renderWidth,renderHeight,devicePixelRatio||1,device)
  const current=gl.drawingBufferWidth+' × '+gl.drawingBufferHeight
  return {current,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,target,device}
 }
}

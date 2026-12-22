// The weather fronts move in simulation time. No real date, time zone or
// network clock is involved. Saving or stopping preserves the front.
const EchoClimate=(()=>{
 const limits=n=>Math.min(1,Math.max(0,n))
 function smooth(v,a,b){const n=limits((v-a)/(b-a));return n*n*(3-2*n)}
 const profiles={
  front:{air:5,rain:.81,wind:1.07,mist:.37,cold:.64,storms:true}
 }
 function sample(map,seconds){
  const o=profiles[map.climate],id=map.id
  const t=seconds+(id-1)*117.07
  const hour=(map.start+seconds/(map.hourLength||90))%24
  const angle=(hour-6)*Math.PI/12
  const sun=Math.sin(angle),day=smooth(sun,-.29,.42),edge=1-smooth(Math.abs(sun),.02,.39)
  const pulse=Math.sin(.032*t)+.51*Math.sin(.087*t+.56)+.23*Math.sin(.15*t)
  const storm=smooth(pulse,.12,1.21)
  const front=limits(.59+.38*pulse+.15*Math.cos(.018*t))
  const wind=o.wind*(.56+.57*front+.14*Math.sin(.31*t)+.55*storm)
  const rain=o.rain?limits(o.rain*(.065+.84*front+.56*storm)):0
  const snow=o.snow?limits(o.snow*(.26+.46*front+.68*storm)):0
  const dust=o.dust?limits(o.dust*(.06+.31*front+.79*storm)):0
  const ash=o.ash?o.ash*(.43+.57*front):0
  const ground=o.rain?limits(.15+o.rain*(.53+.4*Math.cos(.018*t)+.31*front)):0
  const settled=o.snow?limits(.17+.59*smooth(seconds,0,185)+.16*Math.sin(.013*t)):0
  const air=o.air+sun*4-2*storm
  const fog=limits(o.mist+.24*(1-day)+.12*rain+.32*snow+.57*dust+.14*ash+.083*Math.cos(.052*t))
  const period=39+id*.18,bolt=(t+13)%period
  const thunder=!!(o.storms&&rain>.45&&bolt<.32)
  const flash=thunder?Math.max(0,1-bolt*14,.68-Math.abs(bolt-.184)*6):0
  const cold=o.cold?o.cold*(1-smooth(air,2,10)):0
  const heat=o.heat?limits((o.heat+.27*day-.21*dust)*day):0
  return {hour,sun,angle,day,edge,wind,storm,front,rain,snow,dust,ash,ground,settled,air,fog,thunder,
    flash,bolt:Math.floor((t+13)/period),cold,heat,wetness:rain,visibility:limits(1-.18*rain-.24*snow-.33*dust-.08*ash-.11*(1-day))}
 }
 return {sample,profiles}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoClimate

function dawnClimate(G){
 const w=G.weather
 const values=G.sky={wind:{value:1},snow:{value:0},dust:{value:0},rain:{value:0},wet:{value:.3},
  storm:{value:0},sun:{value:new V(0,1,-.4)},light:{value:1},warm:{value:0},heat:{value:0},time:{value:0}}
 let bolt=-1,clap=0
 G.refreshClimate=(t,dt=0)=>{
  const q=G.trial&&G.data.atmosphere
  const sea=q?EchoClimate.sample({...G.map,start:q.hour-q.weather/90},t-q.at+q.weather):EchoClimate.sample(G.map,t)
  Object.assign(w,sea)
  const under=G.map.sealed
  if(under){w.rain=w.snow=w.dust=w.ground=w.flash=w.wetness=0}
  if(G.prefs.noFlash)w.flash=0
  values.time.value=clock
  values.wind.value=w.wind;values.wet.value=w.ground;values.rain.value=w.rain
  values.snow.value=w.settled;values.dust.value=w.dust+w.ash
  values.storm.value=w.storm;values.light.value=w.day;values.warm.value=w.edge
  values.heat.value=w.heat;values.sun.value.set(.89*Math.cos(w.angle),w.sun,-.42).normalize()
  Object.assign(G.state.body,{wet:w.ground,dirt:clamp(G.data.walked/2410,0,1),heat:clamp(1-(clock-firedAt)/7,0,1)})
  G.period?.pose(dt)
  if(!run||G.film?.active)return
  if(w.thunder&&bolt!==w.bolt&&!under){
   bolt=w.bolt;clap=clock+.76+Math.abs(Math.sin(w.bolt*13))*2.1
  }
  if(clap&&clock>clap){G.soundscape?.thunder();clap=0}
 }
 G.refreshClimate(G.data.activeTime)
}

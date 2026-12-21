// The field chart is rebuilt only when opened or a sector is selected.
// Roads belong to the printed base map. Patrols, civilians and undiscovered
// checkpoints never leak through the paper overlay.
function havenCharts(G,icon,button,esc){
 const A=ColdAtlas,R=HavenRules,B=HavenBrief
 const l=(a,b)=>G.text(a,b),local=p=>G.local(p)
 const stage=n=>local(A.stages[n]),N=n=>String(n+1).padStart(2,'0')
 const service=n=>l(['تعطّل الخدمات','إغاثة محدودة','خدمات ميدانية','مؤن متاحة'][n],['Services offline','Limited relief','Field services','Supplies available'][n])
 const color=n=>G.prefs.contrast?['#b0bfcd','#68ffc1','#ffef36','#ff8b9c','#95ffff'][n]:R.palette[n]
 const stroke=['#797867','#436139','#956726','#962d24','#1a6456']
 const paint=(pt,r,ink,line='none',w=0)=>'<circle cx="'+pt[0]+'" cy="'+pt[1]+'" r="'+r+'" fill="'+ink+'" stroke="'+line+'" stroke-width="'+w+'"/>'
 const line=(a,b,c,d=1,dash='')=>'<path d="M'+a.join(' ')+' L'+b.join(' ')+'" stroke="'+c+'" fill="none" stroke-width="'+d+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>'
 function draw(st,lane,report=false){
  const current=st.lane===lane,live=G.active&&!report,unit=live?c.position:st.start
  const goals=A.lanes[lane],area=[...goals,A.lanes[lane-1]?.at(-1)||A.byId.home]
  const q=R.current(st),known=st.fronts[lane]!==0
  const path=live?G.story.locate(true):null
  let minx=Math.min(...area.map(e=>e.x))-29,maxx=Math.max(...area.map(e=>e.x))+29
  let z0=Math.min(...area.map(e=>e.z))-34,z1=Math.max(...area.map(e=>e.z))+32
  const landscape=true,w=684,h=465
  const scaleX=(w-151)/(z1-z0),scaleY=Math.min(2.2,(h-110)/(maxx-minx))
  // North runs to the right. East is down, as shown by the compass rose.
  const xy=o=>[+(76+(z1-o.z)*scaleX).toFixed(1),+(h*.5+(o.x-(minx+maxx)*.5)*scaleY).toFixed(1)]
  const inChart=pt=>pt[0]>30&&pt[0]<w-30&&pt[1]>40&&pt[1]<h-22
  const pts=list=>list.filter(o=>Number.isFinite(o.x+o.z)).map(o=>xy(o).join(',')).join(' ')
  let ink='#423d30',water='#738f92',blue='#1f585d',sectors=st.fronts[lane]||0
  let a='<svg class="paperMap" aria-hidden="true" viewBox="0 0 684 465" xmlns="http://www.w3.org/2000/svg" dir="ltr">'
  a+='<defs><pattern id="grid" patternUnits="userSpaceOnUse" width="29" height="29"><path d="M0 29V0H29" fill="none" stroke="#625633" opacity=".34" stroke-width=".84"/></pattern><pattern id="hatching" patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 0L6 6" stroke="'+stroke[sectors]+'" opacity=".31"/></pattern></defs>'
  if([1,5].includes(lane)){
   let z=xy({x:37,z:0})[1]
   a+='<path fill="'+water+'" opacity=".61" d="M0 '+z+'h684V465H0Z"/>'
   for(let n=0;n<8;n++)a+=line([72+n*71,z-2],[72+n*71,z+22+14*(n%3)],ink,5)
  }
  if(lane===6){
   let a1=xy({x:0,z:-2856})[0],a2=xy({x:0,z:-3284})[0]
   a+='<path fill="'+water+'" opacity=".56" d="M'+a1+' 0H'+a2+'V465H'+a1+'Z"/>'
  }
  a+='<rect width="684" height="465" fill="url(#grid)"/>'
  for(let j=0;j<9;j++)for(let z=0;z<2;z++){
   if(z&&[1,5].includes(lane)||lane===6)continue
   a+='<path d="M-11 '+(z?h-j*7:j*7)+' q85 41 136 7 t168 11 t169 -5 t246 16" fill="none" stroke="#716947" opacity=".33" stroke-width="1.1"/>'
  }
  if(known){
   let region=pts(area.slice(0,8))
   a+='<polyline points="'+region+'" fill="none" stroke="'+stroke[sectors]+'" stroke-width="74" stroke-linejoin="round" stroke-linecap="round" opacity=".153"/>'
   a+='<polyline points="'+region+'" fill="none" stroke="url(#hatching)" stroke-width="65" stroke-linejoin="round" stroke-linecap="round"/>'
  }
  for(let e of A.edges){
   if(!e.pts.some(p=>p.z<=z1+33&&p.z>=z0-33))continue
   const route=pts(e.pts)
   const thick=['tar','town','bridge','alley'].includes(e.kind)?6:3
   a+='<polyline points="'+route+'" stroke="'+ink+'" stroke-width="'+thick+'" fill="none" stroke-linejoin="round" opacity=".73"/><polyline points="'+route+'" stroke="#e8d7ae" stroke-width="'+(thick*.55)+'" fill="none"/>'
  }
  if(path&&current)a+='<polyline fill="none" points="'+pts(path.route||[])+'" stroke="'+blue+'" stroke-linecap="round" stroke-width="4.5" stroke-dasharray="6 7"/>'
  for(let g of goals){
   if(g!==q&&!st.done[g.id]&&!st.seen[g.id]&&!st.scanned['street/'+g.id])continue
   const [x,y]=xy(g)
   a+=paint([x,y],g===q?15:12,g===q?'#99372b':st.done[g.id]?'#345744':ink,'#e1d5ad',2)
   a+='<text text-anchor="middle" x="'+x+'" y="'+(y+5)+'" fill="#fff9e0" font-family="monospace" font-weight="bold" font-size="14">'+N(g.order)+'</text>'
   if(g.room&&g!==q)a+='<path d="M'+(x+12)+' '+(y+13)+'h7v6h-7z" fill="'+ink+'"/>'
  }
  if(path&&current&&path.kind!=='story'){
   const [x,y]=xy(path.point)
   a+=paint([x,y],17,'none','#8f3a25',3)+paint([x,y],4,'#8f3a25')
  }
  if(current&&!report&&inChart(xy(unit))){
   const [x,y]=xy(unit)
   const deg=-(live?yaw:st.start.yaw)*180/Math.PI
   a+=paint([x,y],18,'#c9e4e1a6',blue,1.6)
   a+='<path d="M17 0L-11 -10L-6 0L-11 10Z" fill="#174a54" stroke="#edf8eb" stroke-width="1.62" transform="translate('+x+' '+y+') rotate('+deg+')"/>'
  }
  a+='<rect x="11" y="11" width="662" height="443" fill="none" stroke="#524e37" opacity=".7"/>'
  a+='<g transform="translate(619 56)" fill="'+ink+'"><circle fill="none" stroke="currentColor" r="22"/><path d="M-31 1L0-5L31 0L1 5ZM0-22L3 0L0 22L-3 0Z"/><text x="34" y="4" font-size="14" font-weight="bold" font-family="monospace">N</text></g><text x="28" y="45" font-size="16" font-weight="bold" fill="'+ink+'" font-family="monospace">P.H. — '+N(lane)+' / 42</text>'
  a+=line([33,422],[122,422],ink,3)+line([33,415],[33,426],ink,2)+line([122,415],[122,426],ink,2)
  a+='<text x="33" y="440" fill="'+ink+'" font-family="monospace" font-size="14">'+Math.round(89/scaleX)+' m</text></svg>'
  return a
 }
 function page(st,detail){
  const lane=Number.isInteger(detail)&&detail>=0&&detail<8?detail:st.lane
  const active=st.lane===lane,live=G.active&&!G.training.on
  let g=R.current(st),goal=G.training.on?G.training.locate().what:!g?l('احمِ انسحاب الأهالي','Protect the evacuation'):l(g.what,g.how)
  const tabs=A.stages.map((a,i)=>{
   const v=st.fronts[i]
   return '<button class="zone '+(i===lane?'now':'')+'" data-a="chart" data-v="'+i+'" style="--zone:'+color(v)+'"><span class="mono">'+N(i)+'</span><i></i><strong>'+stage(i)+'</strong><small>'+local(R.statuses[v])+'</small></button>'
  }).join('')
  let near=lane===st.lane&&live?G.story.locate(true):null
  const ev=st.direct.event
  const incident=ev&&live&&active?B.incidents.find(q=>q.id===ev.id):null
  const side=st.pin&&B.optional.find(q=>q.id===st.pin)
  let legend=R.statuses.map((o,i)=>'<span><i style="background:'+color(i)+'"></i>'+local(o)+'</span>').join('')
  let known=st.fronts[lane]!==0
  let visible=A.lanes[lane].filter(q=>q===g||st.done[q.id]||st.seen[q.id]||st.scanned['street/'+q.id])
  let list=visible.map(q=>'<span>'+N(q.order)+' '+l(q.name,q.english)+(st.done[q.id]?' ✓':'')+'</span>').join('')
  let reports=HavenWar.campaigns.map((a,i)=>'<div class="dataRow"><span>'+local(a)+'</span><strong style="color:'+color(st.scanned[i]||0)+'">'+local(R.statuses[st.scanned[i]||0])+'</strong></div>').join('')
  return '<div class="fieldChart"><div class="chartMain"><div class="mapPaper">'+draw(st,lane,st.over)+'</div><div class="legend">'+legend+'</div>'+
   '<h3>'+stage(lane)+'　·　'+(known?service(st.services[lane]):l('لا معلومات','Uncharted'))+'</h3><div class="legend">'+list+'</div>'+
   (active?'<p class="leadText">'+(st.over?l('اكتمل الانسحاب','Withdrawal complete'):goal)+'</p>':'')+
   (near?'<p class="inkGold">'+icon('way')+' '+esc(near.label)+'　'+Math.round(near.distance)+' '+l('م','m')+'</p>':'')+
   (incident?button('pin-event',local(incident.title),st.incidentPin?'checked':'radio'):'')+
   (live&&active&&(side||st.incidentPin)?button('unpin',l('ارجع للهدف الرئيسي','Track main objective'),'way'):'')+
   '</div><aside class="mapSelect"><div class="zoneList">'+tabs+'</div><h3>'+l('الجبهات البعيدة','Outer fronts')+'</h3>'+reports+'</aside></div>'
 }
 return {draw,page,service,color}
}

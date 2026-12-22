function dawnChart(q,n){
 let state=1937
 const roll=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 q.fillStyle='#c6b688';q.fillRect(0,0,n,n)
 for(let i=0;i<9000;i++){
  q.fillStyle=i%2?'#7c5a3218':'#ffffcb25'
  q.fillRect(n*roll(),n*roll(),1+3*roll(),2*roll())
 }
 q.strokeStyle='#7e633f55';q.lineWidth=1.34
 for(let [x,y] of [[36,66],[428,442],[97,408],[396,59],[293,244]]){
  for(let k=0;k<12;k++){
   q.beginPath()
   for(let j=0;j<100;j++){
    const a=6.283*j/100,r=(k+1)*(14+2*Math.sin(a*7+y)+3*Math.cos(3*a+x)+roll()*.83)
    q.lineTo(x+Math.sin(a)*r,y+Math.cos(a)*r*.68)
   }
   q.closePath();q.stroke()
  }
 }
 q.strokeStyle='#45575755';q.lineWidth=.76
 for(let i=0;i<n;i+=32){q.beginPath();q.moveTo(i,0);q.lineTo(i,n);q.moveTo(0,i);q.lineTo(n,i);q.stroke()}
 q.strokeStyle='#345967';q.lineWidth=16
 q.beginPath();q.moveTo(-5,126);q.bezierCurveTo(140,238,337,41,530,118);q.stroke()
 q.strokeStyle='#6e986f';q.lineWidth=8;q.stroke()
 for(let j=0;j<6;j++){
  const x=83+60*j,y=155+235*roll()
  for(let i=0;i<28;i++){
   q.fillStyle='#575437a1';q.fillRect(x+roll()*37,y+roll()*31,4+roll()*7,2+roll()*4)
  }
 }
 q.font='bold 17px monospace'
 q.save()
 for(let [j,x] of [77,259,418].entries()){
  q.strokeStyle='#862e1e';q.fillStyle='#822415';q.lineWidth=3.5;q.setLineDash([11,5])
  q.beginPath();q.moveTo(247,423);q.lineTo(x*.87+31,302);q.lineTo(x,236);q.lineTo(278,125);q.stroke()
  q.beginPath();q.arc(x,236,19,0,6.29);q.setLineDash([]);q.stroke()
  q.fillText('0'+(j+1),x-10,241)
 }
 q.restore()
 q.strokeStyle='#453f2e';q.lineWidth=3
 q.strokeRect(7,7,n-14,n-14);q.fillStyle='#463c26';q.fillText('47-N   /   05',19,39)
 for(let x of [128,256,384]){
  q.fillStyle='#fffadd30';q.fillRect(x,0,3,n);q.fillStyle='#311c112e';q.fillRect(x+3,0,3,n)
 }
}
// All small still objects are grouped by material. The aerial, receiver,
// lid, cloth and map roll remain part of the performer's animated set.
function dawnRefuge(G,set,radioSet,pack,lid,table){
 const dark=paint(0x353b35),caseGreen=paint(0x716d4f),trim=paint(0x9b8865)
 const fabric=new T.MeshLambertMaterial({map:grain,color:0x5a5947})
 const cord=new T.MeshPhongMaterial({color:0x241f19,specular:0x31302d})
 const stamp=tex((q,n)=>{
  q.fillStyle='#434b36';q.fillRect(0,0,n,n)
  q.strokeStyle='#d5c394';q.lineWidth=6;q.strokeRect(7,10,n-14,n-20)
  q.fillStyle='#e1d1a4';q.font='bold 58px monospace';q.fillText('R / 07',22,87)
  q.font='bold 36px monospace';q.fillText('SIGNAL',57,151)
  q.fillRect(24,184,n-48,12);q.fillRect(24,212,n-48,4)
 })
 const tag=new T.MeshLambertMaterial({map:stamp})
 const lamp=new T.MeshBasicMaterial({color:0xffcc80})
 const worn=wood.clone();worn.color.setHex(0xa49885)
 const sets=new Map(),tmp=new T.Object3D()
 function add(geo,m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  const key=geo.id+'/'+m.id
  if(!sets.has(key))sets.set(key,{geo,m,list:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.scale.set(w,h,d);tmp.updateMatrix();sets.get(key).list.push(tmp.matrix.clone())
 }
 const put=(...args)=>add(cube,...args)
 const pipe=(...args)=>add(round,...args)
 for(const side of [-1,1]){
  const X=4.28*side
  for(let k=0;k<3;k++){
   const z=918+k*1.42
   for(const a of [-1,1]){
    put(dark,X+a*.361,.46,z,.069,.968,1.015)
    put(dark,X,.45,z+.357*a,1.017,.963,.075)
    put(worn,X,.097,z+.511*a,1.038,.113,.044)
    put(worn,X,.84,z+.511*a,1.038,.124,.044)
    put(worn,X,.46,z+.508*a,1.12,.09,.038,0,0,.63)
    for(let y of [.14,.79])put(worn,X-side*.51,y,z,.041,.108,1.019)
   }
   put(tag,X-side*.531,.469,z,.013,.269,.456)
  }
  for(let i=0;i<4;i++){
   const x=side*(4.78-.16*Math.cos(i*2)),z=913+3.75*i
   put(worn,x,1.76,z,.25,3.68,.22,0,0,.076*side)
   put(worn,x-side*.57,2.97,z,.21,1.84,.21,0,0,side*.69)
   put(dark,x,1.69,z,.314,.13,.286)
   if(side<0)put(worn,0,3.56,z,9.65,.28,.24)
  }
 }
 for(let k=0;k<3;k++){
  const x=-3.4+k*.29,z=917.16+.17*k
  pipe(fabric,x,.23,z,.48,.93,.48,.3,1.54)
  for(let v of [-1,1])pipe(cord,x+v*.088,.231,z+v*.279,.516,.048,.516,.3,1.54)
 }
 for(let i=0;i<18;i++){
  const a=i*2.4,d=.9+.22*Math.cos(i*4)
  put(cord,-1.15+Math.sin(a)*d,.018,918.35+d*Math.cos(a),.14,.037,.091,a)
 }
 // Tin mug, stove, notes and two clipped rounds at the map table.
 for(let a of [-1,1]){
  pipe(dark,1.47+a*.078,1.06,918.531,.031,.109,.031,.34,1.49)
  pipe(trim,1.47+a*.078,1.061,918.538,.034,.036,.034,.34,1.49)
 }
 pipe(dark,3.188,1.068,918.548,.125,.14,.125)
 pipe(trim,3.188,1.14,918.548,.131,.014,.131)
 pipe(cord,3.188,1.149,918.548,.114,.01,.114)
 put(dark,3.269,1.072,918.548,.021,.071,.011)
 for(let y of [1.035,1.109])put(dark,3.254,y,918.548,.048,.016,.015)
 put(worn,2.215,.904,918.711,2.906,.147,.054)
 for(let i=0;i<9;i++)put(dark,.977+i*.299,.916,918.753,.029,.029,.025)
 pipe(dark,-2.13,.116,918.03,.33,.23,.33)
 pipe(trim,-2.13,.244,918.03,.357,.022,.357)
 pipe(dark,-2.13,.272,918.03,.083,.034,.083)
 for(let [x,y,z] of [[-3.49,1.12,918.2],[3.366,1.171,918.13],[-3.29,1.91,912.81]]){
  pipe(dark,x,y-.11,z,.165,.071,.165)
  pipe(lamp,x,y,z,.089,.156,.089)
  pipe(dark,x,y+.096,z,.146,.061,.146)
  for(let a of [-1,1])pipe(trim,x+a*.059,y,z,.011,.248,.011)
  const spark=new T.Sprite(new T.SpriteMaterial({map:flashTex,color:0xffab5a,blending:T.AdditiveBlending,opacity:.32,depthWrite:false}))
  spark.position.set(x,y,z);spark.scale.set(.73,.73,1);set.add(spark)
 }
 for(let t of [-.21,.21]){
  put(dark,1.39+t,1.185,918.2,.065,.359,.524)
  put(trim,1.39+t,1.244,918.474,.055,.086,.041)
  put(cord,1.39+t,1.263,918.498,.029,.049,.017)
  box(t,.036,.248,.057,.027,.521,dark,lid)
 }
 pack.material=caseGreen
 lid.children[0].material=caseGreen
 radioSet.children[0].material=dark
 put(tag,1.39,1.157,918.462,.255,.116,.009)
 for(let n=0;n<3;n++){
  pipe(trim,3.451+.061*n,1.176,918.427,.039,.036,.039,0,1.57)
  put(cord,3.452+.061*n,1.181,918.451,.005,.021,.004,0,0,n*.39)
 }
 for(let n=0;n<5;n++)put(dark,3.467+.014*n,1.286,918.418,.005,.026,.009)
 for(let k=0;k<2;k++){
  const wire=new T.CatmullRomCurve3([new V(3.42,1.196,918.416),new V(3.275,1.035,918.536),
   new V(3.04,1.028,918.641),new V(2.956,.812,918.798),new V(2.91,.582,918.652)])
  if(k)wire.points=[new V(-4.52,3.48,917.39),new V(-1.1,2.973,917.2),new V(2.45,2.74,917.4),new V(4.82,3.36,917.46)]
  set.add(new T.Mesh(new T.TubeGeometry(wire,19,.008,5),cord))
 }
 for(const {geo,m,list} of sets.values()){
  const batch=new T.InstancedMesh(geo,m,list.length)
  list.forEach((mat,i)=>batch.setMatrixAt(i,mat))
  batch.receiveShadow=true;set.add(batch)
 }
}

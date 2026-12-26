// Shared industrial fittings and hand-built district sets. Coordinates in
// metres. Local transforms are batched by surface by the resident tile.
function dawnIndustry(G,arch){
 const {sheet,tiles,linen,trim}=arch
 const enamel=paint(0x436066),faded=paint(0x864d36),rail=paint(0x403e3d),rubber=paint(0x262623)
 const safety=paint(0xbb8332),rim=paint(0x817968),ivory=paint(0xd2cbad)
 const led=new T.MeshBasicMaterial({color:0xffcf78})
 const hide=G.finish('denim_fabric_03',0xad9678,.86,0,1.7)
 const torus=new T.TorusGeometry(.43,.067,5,18),pipe=new T.CylinderGeometry(.48,.5,1,20)
 const vent=new T.CylinderGeometry(.314,.5,1,16)
 const cable=new T.CylinderGeometry(.5,.5,1,5)
 const patch=new T.PlaneGeometry()
 const fieldMat=(G.index===1||G.seasonMode)?G.finish('farm_furrows',0xad997b,.81,.02,3):null
 const shed=new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(.5,.18),new T.Vector2(-.5,1)]),{depth:1,bevelEnabled:false})
 shed.translate(0,0,-.5)
 function fraction(x,z,k){return EchoGround.hash(Math.round(x*41),Math.round(z*73),k)}
 function chimney(a,x,z,h=20){
  const {draw,put,obstacle,smoke}=a
  draw(vent,brick,x,h*.5,z,2.68,h,2.68)
  draw(pipe,panels,x,1.91,z,3.07,3.82,3.07)
  for(let k=0;k<4;k++){
   const w=1.82+.078*k
   draw(pipe,k%2?ivory:faded,x,h-.62-1.18*k,z,w,1.21,w)
  }
  for(let k=1;k<h;k+=2)draw(torus,rail,x,k,z,3.1-k*.047,3.1-k*.047,.71,0,Math.PI/2)
  for(let k=0;k<2;k++)put(x+.31*k,h*.46,z+1.24,.056,h*.92,.07,rail,0,-.024)
  for(let k=0;k<2.63*h;k++)put(x+.16,k*.344,z+1.35-.009*k,.471,.047,.068,rim)
  obstacle(x,h*.5,z,2.38,h,2.38,brick)
  smoke.push({x,y:h+.15,z,type:'smoke'})
 }
 function tank(a,x,z,s=1,paint=enamel){
  const {put,draw,obstacle}=a,h=5.5*s
  draw(pipe,paint,x,h*.5+.12,z,3.91*s,h,3.91*s)
  draw(vent,paint,x,h+.52*s,z,3.86*s,.81*s,3.86*s)
  draw(pipe,mortarBase(),x,.19,z,4.32*s,.38,4.32*s)
  for(let k=0;k<5;k++)draw(pipe,k===3?ivory:rail,x,h*(.12+k*.2),z,(4.03-.025*k)*s,k===3?.43:.087,4.03*s)
  for(let k of [-1,1])put(x+.292*k*s,h*.5+.23,z+1.98*s,.069,h+1.72,.072,rail)
  for(let n=0;n<18;n++)put(x,h*(n+.79)/17.2,z+2*s,.718*s,.051,.066,rim)
  for(let n=0;n<11;n++){
   const b=n*Math.PI*2/11
   draw(round,rail,x+1.91*s*Math.cos(b),h+.57,z+1.91*s*Math.sin(b),.077,1.05,.077)
  }
  draw(torus,rim,x,h+1.076,z,4.32*s,4.32*s,.54,0,Math.PI/2)
  draw(pipe,steelMat(),x,h+.93*s,z,.76*s,.36,.76*s)
  obstacle(x,h*.5,z,3.51*s,h,3.51*s,paint,'steel',true)
 }
 const mortarBase=()=>panels,steelMat=()=>rail
 function mains(a,x,z,length=16,tall=5.2){
  const {draw,put,obstacle}=a
  for(let k=0;k<3;k++){
   const h=tall+.54*k
   draw(pipe,k===2?safety:enamel,x,h,z,length*.019,length,length*.019,0,0,Math.PI*.5)
   for(let j=-length*.5;j<length*.5;j+=1.94){
    draw(pipe,rim,x+j,h,z,length*.024,.084,length*.024,0,0,Math.PI*.5)
   }
  }
  for(let t of [-.48,0,.48]){
   const xx=x+length*t
   for(let k of [-1,1])put(xx,tall*.59,z+k*.31,.147,tall*1.18,.097,rail)
   for(let k=0;k<3;k++)put(xx,tall-.25+.53*k,z,.28,.14,.93,rim)
   obstacle(xx,tall*.5,z,.19,tall,.73,rail,'steel')
  }
  a.smoke.push({x:x+1,y:tall+.58,z,type:'steam'})
 }
 function machine(a,x,z){
  const {put,draw,obstacle,props}=a
  put(x,.23,z,3.38,.46,1.37,panels)
  put(x,.67,z,3.1,.52,1.09,enamel)
  put(x-.54,1.42,z,1.61,1,1.06,rail)
  for(let i=0;i<13;i++)put(x-1.2+.105*i,1.53,z+.567,.047,.72,.087,rim)
  draw(pipe,enamel,x+.82,1.29,z,.99,1.11,.99,0,0,Math.PI/2)
  for(let k of [-1,1])draw(torus,safety,x+.86+k*.43,1.29,z,1.03,1.03,1,Math.PI*.5,Math.PI*.5)
  draw(round,rim,x+.86,1.13,z+.567,.129,.44,.129,0,1.57)
  draw(torus,faded,x+.86,1.13,z+.772,.79,.79,.83)
  for(let i=0;i<3;i++)put(x+.86,1.13,z+.772,.061,.686,.066,faded,0,0,1.047*i)
  obstacle(x,.869,z,3.13,1.738,1.14,enamel,'steel',true)
  props.push({type:'crate',x:x+2.318,y:.497,z:z+.22,w:1.025,h:.994,thick:.87})
 }
 function factory(a,x,z,title='المسبك'){
  const {put,draw,obstacle,blockAt,props,roofs,lights,label,shadow}=a
  shadow(x,z,23,19)
  put(x,.047,z,18,.092,12,panels)
  for(let side of [-1,1]){
   blockAt(x+side*9,3.21,z,.32,6.43,12.2,brick)
   blockAt(x+side*5.58,2.13,z+6,6.88,4.26,.37,brick)
   blockAt(x,5.35,z+side*6,18,2.2,.39,sheet,'steel')
   for(let n=0;n<3;n++){
    const u=x+(n-1)*5.87
    draw(shed,sheet,u,6.23,z+side*6,5.9,2.1,.28)
    for(let j of [-1,0,1]){
     put(u+j*1.49,5.38,z+side*6.24,1.19,1.34,.17,rail)
     put(u+j*1.49,5.38,z+side*6.35,1.091,1.18,.079,(n+j)%2?enamel:ivory)
     put(u+j*1.49,5.38,z+side*6.43,.054,1.175,.05,rail)
    }
   }
   for(let i=0;i<5;i++)put(x+side*8.75,3.153,z-5.8+i*2.93,.332,6.46,.41,rail)
   put(x+side*2.21,2.2,z+6.27,.25,4.4,.28,safety)
   for(let i=0;i<7;i++)put(x+side*2.21,i*.59+.27,z+6.431,.247,.32,.026,rail)
  }
  blockAt(x,2.16,z-6,18,4.32,.4,brick)
  for(let n=0;n<3;n++){
   const u=x-5.83+n*5.86
   put(u,7.51,z,6.33,.185,12.96,sheet,0,0,-.285)
   put(u-2.88,7.46,z,.11,1.82,12,trim)
   put(u,6.37,z,.27,.36,12.37,rail)
   for(let k of [-1,1])put(u,5.73,z+k*2.11,2.04,.112,.28,led)
   lights.push({x:u,y:5.36,z:z+.84,power:34,color:0xffce84})
  }
  for(let k=0;k<4;k++)put(x,6.063,z-5.72+k*3.83,17.83,.32,.32,safety)
  put(x,4.68,z+6.415,3.73,.84,.081,label(title))
  roofs.push({x,z,w:18,d:12,y:6.46})
  obstacle(x,6.42,z,17.94,.12,12,sheet,'steel')
  machine(a,x-4.63,z-.26);machine(a,x+4.31,z-1.36)
  for(let n of [-1,1])tank(a,x+12.64,z+n*3.24,.96,n<0?faded:enamel)
  chimney(a,x-11.67,z-4.41,21.61)
  mains(a,x,z-9.56,16.74,4.87)
  props.push({type:'crate',x:x-4.57,y:.53,z:z+4.113,w:1.06,h:1.06,thick:1})
 }
 function field(a,x,z){
  const {put,draw,props,obstacle,shadow,lights}=a
  arch.home(a,x-13,z-12,'house',false,{hideLabel:true})
  draw(patch,fieldMat,x,.021,z+8,44,21,1,0,-Math.PI*.5)
  const stalks=G.low?58:109
  for(let j=-9;j<=9;j++){
   const xx=x+j*2.18
   for(let n=0;n<stalks;n++){
    const t=fraction(j*211,n,2),v=z-.68+18.82*n/stalks
    const h=.23+.68*t
    draw(a.grass,a.reed,xx+t*.66,-.05,v,.87,h,.72,1.66*t,0,0,1.28+t*.56)
   }
  }
  for(let i=0;i<13;i++){
   const u=x-24+i*4
   put(u,.579,z+19,.154,1.31,.134,wood,0,0,Math.sin(i*14)*.027)
   if(i!==5&&i!==6&&i!==12){
    for(let h of [.36,.87])put(u+2,h,z+19,4.19,.132,.088,wood)
    obstacle(u+2,.52,z+19,4.05,.99,.136,wood,'wood')
   }
  }
  for(let n=0;n<6;n++){
   const u=x+10.81+n%3*2.39,v=z-7.1-(n>2?1.21:0),h=n>2?2.11:.76
   draw(pipe,hide,u,h,v,1.677,2.108,1.62,0,1.57)
   for(let b of [-1,1])draw(pipe,rail,u,h,v+b*.663,1.69,.043,1.666,0,1.57)
   if(n<=2)obstacle(u,1.5,v,1.59,3,2.06,wood,'wood',true)
   shadow(u,v,2.82,3.9)
  }
  const bx=x+2.5,bz=z-14.31
  draw(vent,panels,bx,3.18,bz,3.788,6.38,3.788)
  draw(vent,sheet,bx,6.77,bz,2.99,1.01,2.99)
  obstacle(bx,3.24,bz,2.88,6.48,2.88,brick)
  for(let i=0;i<9;i++)draw(pipe,rail,bx,.38+.72*i,bz,3.82-i*.172,.062,3.82-i*.172)
  for(let i=0;i<3;i++)put(bx+.778,4.143+i*.57,bz+1.25,.819,.05,.141,wood)
  put(bx,.94,bz+1.72,.966,1.88,.19,wood)
  props.push({type:'crate',x:x+6.93,y:.54,z:bz+3.21,w:1.14,h:1.08,thick:1})
  lights.push({x:bx,y:4.21,z:bz+2,power:4.63})
 }
 function market(a,x,z){
  const {put,draw,blockAt,roofs,lights,shadow,sack}=a
  for(let side of [-1,1]){
   const u=x+side*4.94,tone=side>0?enamel:faded
   shadow(u,z,7.19,7.75)
   for(let s of [-1,1])for(let k of [-1,1]){
    put(u+2.11*s,1.43,z+2.26*k,.109,2.86,.109,wood)
    put(u+1.89*s,2.46,z+2.26*k,.099,.973,.12,wood,0,0,s*-.64)
   }
   for(let i=-5;i<=5;i++){
    const base=u+i*.433,m=i%2?tone:hide,y=3.189-Math.abs(i)*.074
    put(base,y,z,.46,.067,5.61,m,0,0,-Math.sign(i)*.171)
    put(base,y-.127,z+2.819,.451,.287,.061,m)
    draw(round,m,base,y-.276,z+2.812,.444,.062,.187,0,Math.PI*.5)
   }
   put(u,2.699,z,4.526,.12,.119,wood)
   draw(round,led,u-.74,2.51,z+.64,.163,.258,.163)
   lights.push({x:u-.74,y:2.36,z:z+.66,power:4.342})
   blockAt(u,.468,z,4.45,.936,1.26,wood,'wood',true)
   for(let i=0;i<6;i++)put(u-1.97+i*.78,.449,z+.652,.055,.733,.036,rail)
   for(let i=-1;i<=1;i++){
    const v=u+1.34*i
    for(let j of [-1,1]){
     put(v,1.02,z+j*.54,1.27,.225,.058,wood)
     put(v+j*.611,1.016,z,.058,.23,1.08,wood)
    }
    for(let k=0;k<26;k++){
     const noise=fraction(v,z,k),scale=.142+.063*noise
     draw(sack,[0x6c6c21,0x973a1c,0x947338][i+1],v-.482+.187*(k%6),1.051+.039*noise+.113*Math.floor(k/24),z-.393+.204*(Math.floor(k/6)%4),scale,scale,scale,k,0,0,.81+.49*noise)
    }
   }
   for(let k=0;k<6;k++){
    const pos=u-1.36+k*.558,drop=.351+.46*fraction(pos,z,45)
    draw(verticalRoll(),k%2?hide:tone,pos,1.53,z-2.17,.387,1.721+drop,.389)
    put(pos,1.631,z-2.19,.508,1.566+drop,.08,k%3?tone:linen)
   }
   roofs.push({x:u,z,w:4.6,d:5.44,y:2.872})
  }
 }
 const verticalRoll=()=>pipe
 function street(a,x,z,i){
  const {put,draw,obstacle,lights,shadow,crag,flint,stone}=a
  const a1=fraction(x,z,5)
  draw(vent,rail,x,3,z,.2,6,.2);draw(pipe,rim,x,.526,z,.366,1.052,.366)
  obstacle(x,3,z,.25,6,.25,rail,'steel')
  put(x+.71,6.21,z,1.67,.092,.105,rail,0,0,.29)
  put(x+1.62,6.356,z,.789,.168,.39,rail)
  if(a1>.56){
   put(x+1.62,6.261,z,.701,.082,.327,led)
   lights.push({x:x+1.62,y:6.017,z,power:21.9,color:0xffbe71})
  }
  if(a1<.32){
   put(x-.39,1.81,z,.77,.791,.119,rail)
   put(x-.39,1.821,z+.063,.173,.639,.025,safety,0,0,.91)
  }
  if(a1<.68){
   const u=x+1.86,v=z-5
   shadow(u,v,7,3.92)
   for(let k=0;k<29;k++){
    const t=fraction(x,z,k),dir=2.4*k,r=(k/29)**.54
    draw(k<4?crag:flint,k%3?stone:brick,u+Math.cos(dir)*r*2.69,.107+.193*(1-r),v+Math.sin(dir)*r*1.82,1-.54*r,.66-.43*r,.64,dir,t*.74,0,.6+.5*t)
   }
   obstacle(u,.35,v,1.36,.72,1.06,stone)
   for(let k=0;k<3;k++)put(u+k*.191,.35,v,.029,1.6,.029,iron,0,0,.51+k*.43)
  }
 }
 return {factory,field,market,street,tank,mains,machine,chimney}
}

// Recycled sprites form a coherent column in world space. The wind turns
// the upper plume first while the outlet stays on its pipe.
function dawnPlumes(G,root){
 let outlets=[]
 const pool=[],count=G.low?4:7
 for(let i=0;i<(G.low?12:35);i++){
  const a=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false}))
  a.visible=false;root.add(a);pool.push(a)
 }
 function load(list){
  const d=b=>Math.hypot(c.position.x-b.x,c.position.z-b.z)
  outlets=list.filter(b=>d(b)<85).sort((a,b)=>d(a)-d(b))
 }
 function draw(t){
  for(let n=0;n<pool.length;n++){
   const e=outlets[Math.floor(n/count)],a=pool[n]
   a.visible=!!e
   if(!e)continue
   const cold=e.type==='steam',u=(t*(cold?.319:.103)+n/count)%1
   const x=u*G.weather.wind*(cold?1.98:7.05)+Math.sin(n+t*.8)*u
   a.position.set(e.x+x,e.y+u*(cold?3.21:12),e.z+.42*x)
   const w=(cold?.58:2.17)*(1+u*2.89)
   a.scale.set(w,w*1.17,1)
   a.material.color.setHex(cold?0xa4b1b6:0x373537)
   a.material.opacity=(.88-.79*u)*ease(u,0,.12)
   a.material.rotation=3.71*n+.121*t
  }
 }
 return {load,draw}
}

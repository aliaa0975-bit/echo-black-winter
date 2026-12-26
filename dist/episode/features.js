// Carved for Echo. Measurements in these sculpt profiles are millimetres
// relative to the head pivot. One cached mesh per face, two expression
// targets. No skin bitmaps, camera-facing planes or per-frame skin uploads.
function havenSculpt(){
 const cache=new Map()
 const solid=new T.MeshPhongMaterial({vertexColors:true,specular:0x131311,shininess:18,side:T.DoubleSide})
 const faceMat=new T.MeshPhongMaterial({vertexColors:true,specular:0x100f0e,shininess:15,side:T.DoubleSide})
 const step=(x,b,h)=>T.MathUtils.smoothstep(x,b,h),sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI
 const peak=(x,c,s)=>Math.exp(-((x-c)**2)/(s*s))
 const C=value=>value?.isColor?value:new T.Color(value)
 const scale=(c,a)=>C(c).clone().multiplyScalar(a)
 const blend=(a,b,t)=>C(a).clone().lerp(C(b),Math.max(0,Math.min(1,t)))
 function build(key,paint,flex=false){
  if(cache.has(key))return new T.Mesh(cache.get(key),flex?faceMat:solid)
  let pos=[],rgb=[],idx=[],blink=[],speak=[]
  function surface(w,h,point,reverse=false){
   const base=pos.length/3
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    let [x,y,z,col,lid=0,lip=0,jaw=0]=point(i/w,j/h,i,j)
    const k=base+j*(w+1)+i,m=k-w-1
    pos.push(x*.001,y*.001,z*.001)
    let code=C(col);rgb.push(code.r,code.g,code.b)
    if(flex){blink.push(0,lid*.001,lid*.00019);speak.push(0,lip*.001,jaw*.001)}
    if(i&&j){
     if(reverse)idx.push(m-1,k,m,m-1,k-1,k)
     else idx.push(m-1,m,k,m-1,k,k-1)
    }
   }
  }
  function bands(list,n=28,shade=null,reverse=false){
   surface(n,list.length-1,(u,t,i,j)=>{
    const [y,w,r,z,c,ripple=0]=list[j],a=2*PI*u,cs=cos(a),sx=sin(a)
    const out=shade?.(a,y,sx*w,z+cs*r,c,j)
    if(out)return out
    return [w*sx,y+ripple*cs,r*cs+z,c]
   },reverse)
  }
  function gem(x,y,z,w,h,d,a,c,segments=12,rows=7,bend=null){
   const ca=cos(a),sa=sin(a)
   surface(segments,rows,(u,t)=>{
    const v=PI*(t-.5),l=u*2*PI
    let q=w*sin(l)*cos(v),r=h*sin(v)
    const p=[x+ca*q-sa*r,y+sa*q+ca*r,z+d*cos(l)*cos(v),typeof c==='function'?c(u,t):c]
    return bend?bend(...p,u,t):p
   })
  }
  function strip(line,mat,n=9){
   const pts=line.map(([x,y,z])=>new V(x,y,z)),axis=new V(0,0,1)
   const frames=pts.map((p,i)=>{
    const forward=pts[Math.min(i+1,line.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
    const a=new V().crossVectors(forward,abs(forward.z)>.958?new V(0,1,0):axis).normalize()
    return [a,new V().crossVectors(forward,a).normalize()]
   })
   surface(n,pts.length-1,(u,t,i,j)=>{
    let w=line[j][3],h=line[j][4]??w
    const [a,b]=frames[j],p=pts[j].clone().addScaledVector(a,w*cos(2*PI*u)).addScaledVector(b,h*sin(2*PI*u))
    return [p.x,p.y,p.z,typeof mat==='function'?mat(j,u):mat]
   })
  }
  paint({surface,bands,gem,strip})
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  if(flex){geo.morphTargetsRelative=true;geo.morphAttributes.position=[blink,speak].map(p=>new T.Float32BufferAttribute(p,3))}
  cache.set(key,geo)
  return new T.Mesh(geo,flex?faceMat:solid)
 }
 function head(profile){
  return build('face'+profile,({surface,gem,bands,strip})=>{
   const [base,hair,iris,whisker,width,nose,arch]=[
    [0xda9972,0x5c3929,0x527076,.44,1.02,1.03,2],
    [0xba8061,0x31201a,0x5a4127,.16,.947,.97,-2],
    [0xebae83,0x694e36,0x45615f,.28,.98,1,0],
    [0xaa6c4c,0x2d2017,0x543722,.46,1.01,1.11,1],
    [0xe0a47f,0x47352c,0x575e48,.56,.96,1.04,3],
    [0xb67a5b,0x392823,0x604c28,.25,1.04,.93,-1],
    [0x925738,0x241c17,0x443021,.47,.98,1.08,1],
    [0xd7a078,0x534338,0x5d6850,.13,1.04,.92,-3],
    [0xb7846a,0x27201d,0x51362c,.45,1.025,1.14,2]
   ][profile%9]
   const skin=C(base),brow=scale(hair,.56),shade=scale(skin,.68)
   const rings=[[-84,4,7,51],[-82,22,21,49],[-77,36,31,47],[-71,46,41,43],[-64,55,48,39],[-52,62,61,25],[-43,66,70,14],[-36,68,78,9],[-22,71,87,0],[-14,73,91,-5],[-8,74,90,-7],[8,78,90,-6],[24,79,92,-7],[43,79,92,-7],[61,79,94,-7],[82,79,95,-9],[102,74,93,-10],[123,65,84,-10],[138,51,68,-9],[150,34,47,-8],[154,1,1,-9]]
   const contour=y=>{
    let j=rings.findIndex(k=>k[0]>=y)
    if(j<=0)return j===0?rings[0]:rings.at(-1)
    let b=rings[j],a=rings[j-1]
    return b.map((q,i)=>a[i]+(q-a[i])*(y-a[0])/(b[0]-a[0]))
   }
   function sculpt(x,y,z,front){
    const v=abs(x),l=x<0?-1:1
    const eye=peak(v,33,21)*peak(y,33,15)
    const brow=peak(v,31,29)*peak(y,48+.106*v,7)
    const cheek=peak(v,43,24)*peak(y,9,18)
    const tip=peak(v,0,11)*peak(y,-1,10)
    const noseFold=peak(v,14,6)*peak(y,-6,6)
    const bridge=peak(v,0,10+y*.036)*peak(y,14,31)
    const dent=peak(v,31,18)*peak(y,19,4)
    const hollow=peak(v,50,16)*peak(y,-23,21)
    const muzzle=peak(v,16,23)*peak(y,-29,16)
    const line=peak(v,17-.45*(y+12),2.6)*peak(y,-23,15)
    const lips=peak(v,3,20)*peak(y,-32,6.4)
    const mouth=peak(v,0,23)*peak(y,-33-.0049*v*v,1.91)
    const chin=peak(v,10,20)*peak(y,-60,12.3)
    const split=peak(v,0,3.1)*peak(y,-21,7)
    const hairline=step(y,96-24*(v/74)**2,107-23*(v/74)**2)
    const sideburn=step(v,64,73)*step(y,11,23)
    const beard=step(-y-5+v*.5,29,47)
    let h=-5.1*eye+3.5*brow+3.97*cheek+(15.5*tip+9*noseFold+18*bridge)*nose-1.5*dent-3.5*hollow+6.8*muzzle-1.21*line+1.29*lips-2.62*mouth+2.6*chin-1.7*split
    let tone=1-(profile>=3?.36:.48)*eye-.12*dent-.119*hollow-.15*line-.081*split+.059*chin
    const noise=.041*sin(x*14.32+y*15.11+sin(y*56))+.028*cos(x*.84-y*.37)+.017*sin(x*1.14+y*.82)
    tone=(tone+noise)*(.79+.21*front)*(1-(profile>=3?.12:.29)*step(y,29,76))
    let color=blend(skin,0xaf5844,.41*cheek+.34*tip+.29*noseFold)
    color.lerp(C(0x723527),lips*.617)
    color.lerp(C(0x200c07),Math.min(1,mouth))
    color.lerp(C(hair),whisker*beard*clamp(1.28-.94*lips-.86*mouth,0,1))
    color.lerp(C(hair),Math.max(hairline,sideburn,1-step(front,0,.58)*.995)*step(y,-53,-28))
    const drop=-7.4*step(-y,31,43)*peak(v,0,61)*front
    return [x*width,y+.48*sin(x*.058)+arch*.47*eye,z+h*front,color.multiplyScalar(tone),0,drop,drop*.32]
   }
   function sample(x,y){
    let [,w,d,zc]=contour(y),k=Math.sqrt(Math.max(0,1-(x/w)**2))
    return sculpt(x,y,zc+d*k,step(k,0,.64))
   }
   // Denser sampling at the front of the head than behind the ears.
   surface(64,59,(u,v)=>{
    const y=-84+238*(v*.72+.28*v**2),[,w,d,z]=contour(y)
    const t=(u*2-1),a=PI*(.51*t+.49*t**3),r=cos(a)
    return sculpt(w*sin(a),y,z+r*d,step(r,0,.64))
   })
   for(const j of [-1,1]){
    const sx=j*width
    // Brow ridge, iris, upper eyelid and catchlight are independent
    // surfaces to keep the eye recessed when viewed in profile.
    const lens=(t,u)=>Math.sin(Math.PI*u)**.73
    const eyePoint=(t,v)=>{
     const x=(17+t*31)*j,y=32.3+arch*.44-.7*t+1.37*sin(PI*t)
     let edge=lens(0,t),y2=y+(-3.38+7.88*v)*edge
     const z=sample(x,y2)[2]+1.14+3.2*edge*sin(PI*v)
     return [x*width,y2,z,y,edge]
    }
    surface(28,12,(u,v)=>{
     const [x,y,z,b,edge]=eyePoint(u,v)
     let radius=Math.hypot((u-.474)*31,y-b-.93)
     let color=blend(0x100f0c,iris,step(radius,2.25,3.1))
     color.lerp(C(0x1a1815),step(radius,4.43,5.5))
     color.lerp(C(0xb7aea4),step(radius,5.45,6.2))
     color.multiplyScalar((1-.53*v*v)*(.58+.26*edge))
     if(Math.hypot((u-.528)*31,y-b-2.52)<.83)color.setHex(0xa1b8b6)
     return [x,y,z,color,b-y]
    },j<0)
    for(let k of [0,1])surface(19,4,(u,v)=>{
     const [x,y,z,b,edge]=eyePoint(u,k),yp=y+(k?1:-1)*edge*(k?5.6:3.4)*v
     const f=(y-b)*(v-1)
     return [x,yp,z+1.2*sin(PI*v)+v*(sample(x/width,yp)[2]-z),blend(k?brow:shade,skin,.17+.747*step(v,0,.56)),f]
    },(j<0)===!!k)
    surface(18,5,(u,v,i)=>{
     const x=j*(11+45*u),y=46.7+6.9*sin(u*2.63)+.027*u+arch*1.063+(v-.47)*(5.29-3.1*u)+0.46*sin(i*4.06+v*.288)
     const [rx,ry,z]=sample(x,y)
     return [rx,ry,z+1.04+1.4*sin(PI*v),scale(brow,.7+.28*sin(i*.9))]
    },j<0)
    gem(9.86*sx,-8.32,sample(10,-8)[2]-.46,4.8,2.75,2.4,-j*.29,0x3e2118)
    gem(77*sx,7,-9,11.8,29,11.6,j*.17,blend(skin,0x97372a,.43))
    gem(84*sx,9,-5,6,17,6.96,j*.12,shade)
    gem(84*sx,7.6,-.57,5.2,13.3,4.5,j*.16,blend(skin,0x97372a,.53))
   }
   for(let k of [-1,0,1])surface(28,5,(u,v)=>{
    let x=46*u-23,crest=sin(PI*u)**.71,y=-33-1.83*(x/23)**2+.34*sin(PI*u*4)
    let delta=k===0?crest*(v-.5)*2:k*crest*(.79+v*4.13)
    const z=sample(x,y+delta)[2]+crest*(k?1.37+1.26*sin(v*PI):2.96)
    const col=k?blend(k>0?0x985443:0x743c2e,skin,v*.71):0x321311
    let lip=k===-1?-7:k===0?(v-1)*7:0
    return [x*width,y+delta,z,col,0,lip*crest,lip*crest*.072]
   },k<0)
   if(profile===0||profile===3||profile===8)for(let j of [-1,1]){
    surface(21,6,(u,v,i)=>{
     let x=j*(1+25*u),y=-21.4-7.2*u*u-(6.8+2.2*u)*v-1.14*sin(i*7+.26*v)
     let p=sample(x,y)
     return [p[0],p[1],p[2]+1.28+3.45*sin(PI*v),scale(hair,.57+.32*sin(i*2.474))]
    },j>0)
   }
  },true)
 }
 return {build,head,scale,blend}
}


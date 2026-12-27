// Run the original game controller on measured flat strips. Track the
// bottom of each loaded shoe independently of the contact flags. This can
// distinguish a long flight from a scheduled release with the toe still down.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const [dest,base=path.resolve(__dirname,'../..'),rates='100',speeds='1.84,2.12,2.36,2.61,2.84,3.02,3.22,3.54,3.84,4.12',ids='well-0,well-1']=process.argv.slice(2)
const probe=require(path.resolve(base,'tests/guard-driver.js'))
const gait=fs.readFileSync(path.join(__dirname,'gait.js'),'utf8')
assert(dest,'Specify a folder outside the shipped game')
const code=`
const rig=(${gait})()
const output=[],bone=new T.Matrix4()
for(const id of args.ids){
 const a=bots.find(actor=>actor.guardId===id)
 if(!a?.human)throw Error('Missing guard '+id)
 for(const hz of args.rates)for(const speed of args.speeds){
  const samples=[]
  const rows=rig.strip(a,speed,hz,5,(actor,t)=>{
   a.updateMatrixWorld(true)
   const item={jump:!!a.jump}
   for(let i=0;i<2;i++){
    const l=a.legs[i],name=i?'L':'R'
    const m=bone.multiplyMatrices(l.boot.matrixWorld,a.skin.skeleton.boneInverses[i?10:7]).elements
    let low=Infinity
    for(const p of a.human.soles[i])low=Math.min(low,m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])
    if(!Number.isFinite(low+l.knee.rotation.x+a.root.position.y))throw Error('Non-finite ankle')
    item[name+'Gap']=Math.round(low*1e6)/1e3
    item[name+'Pitch']=Math.round(l.step.angleX*180/Math.PI*1000)/1000
   }
   samples.push(item)
  })
  for(let i=0;i<samples.length;i++)Object.assign(rows[i],samples[i])
  output.push({id,hz,speed,boot:a.human.boot,rows})
 }
}
return output`
const args={pair:ids.includes('well-1'),rates:rates.split(',').map(Number),speeds:speeds.split(',').map(Number),ids:ids.split(',')}
probe(code,args).then(out=>{
 fs.mkdirSync(dest,{recursive:true})
 for(const row of out){
  const name=[row.id,row.speed,row.hz].join('-')
  fs.writeFileSync(path.join(dest,name+'.json'),JSON.stringify(row)+'\n')
 }
 console.log('Measured running paths',out.length)
}).catch(e=>{console.error(e);process.exitCode=1})

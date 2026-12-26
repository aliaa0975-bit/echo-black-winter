const fs=require('node:fs')
const probe=require('../../tests/guard-driver.js')
const script=fs.readFileSync(__dirname+'/gait.js','utf8')
const [dest,id='well-0',speed='1.23',hz='60',duration='5']=process.argv.slice(2)
const args={id,speed:+speed,hz:+hz,seconds:+duration}
probe('return ('+script+')().strip(bots.find(a=>a.guardId===args.id),args.speed,args.hz,args.seconds)',args).then(rows=>{
 fs.writeFileSync(dest,JSON.stringify({...args,rows})+'\n')
 const samples=rows.filter(r=>r.t>=1.28&&r.t<args.seconds)
 const span=key=>Math.max(...samples.map(r=>r[key]))-Math.min(...samples.map(r=>r[key]))
 const range=key=>[Math.min(...samples.map(r=>r[key])),Math.max(...samples.map(r=>r[key]))]
 console.log(id,speed,samples[0].clip,'R knee',range('RKnee'),'bend target',range('RRefKnee'),
  'hip',span('hip').toFixed(3),'head',span('head').toFixed(3),'sway',span('sway').toFixed(3),
  'ankle',span('RAnkle').toFixed(3),'free gap',range('RSole')[1],'yaw',span('chestYaw').toFixed(1))
}).catch(e=>{console.error(e);process.exitCode=1})

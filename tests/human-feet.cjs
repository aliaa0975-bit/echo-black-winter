const assert = require('node:assert/strict')
const probe = require('./guard-driver.js')
const run = require('node:fs').readFileSync(__dirname+'/../tools/npc/contacts.js','utf8')
probe('return ('+run+')(args)',{
 id:'well-0',rates:[30,120],routes:['rest','knee','side','switch','blend','pause','reverse','ramp','downstairs','stairs','rough'],full:true
}).then(rows=>{
 for(const row of rows){
  const key=row.hz+' Hz '+row.key
  assert(row.samples>100, key+' must measure the rendered sole')
  assert.equal(row.lost,0,key+' finite')
  assert(row.planted>5,key+' no repeated support')
  assert(row.maxSlip<1,key+' locked boot displaced '+row.maxSlip+' mm')
  assert(row.stanceMin>-.5&&row.stanceMax<3,key+' sole gap')
  assert(row.swingMin>-.5,key+' toe inside surface')
  assert(row.settled&&!row.late,key+' did not finish settling')
  if(row.tread95!==null)assert(row.tread95<3,key+' misaligned stair tread')
  if(row.hz===120)assert(row.headMax<47,key+' neck displacement')
 }
 console.log('Correctly planted soles with real weights at 30 and 120 Hz, '+rows.length+' isolated actor paths')
}).catch(error=>{console.error(error);process.exitCode=1})

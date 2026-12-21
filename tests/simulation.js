// Synchronous simulation fixtures dispatch a click with audio already available.
// The production loading gate, WebKit interruption and retry use the full
// unmodified source in netload.cjs and recovery.cjs.
const fs=require('fs')
module.exports=fs.readFileSync(__dirname+'/../dist/game.js','utf8')+'\nwhenReady=enter=>enter()\n'

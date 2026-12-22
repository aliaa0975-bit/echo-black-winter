const assert=require('node:assert/strict')
const E=require('../dist/dawn/controls.js')
const P=require('../dist/dawn/campaign.js')
const options=o=>P.options({getItem:()=>JSON.stringify(o)},{},true)
assert.deepEqual(E.stick(.05,-.04),[0,0])
assert.deepEqual(E.stick(null,.2),[0,0])
assert.deepEqual(E.stick(0,-1),[0,-1])
assert(Math.abs(1-Math.hypot(...E.stick(1,1)))<1e-6)
assert.deepEqual(E.motion(null,0,2,90,.01),[0,0])
const [a,b]=E.motion(24,1,2,90,.02),[u,v]=E.motion(24,1,2,270,.02)
assert(a>0&&b<0&&Math.abs(a+u)+Math.abs(b+v)<1e-6)
const shape=E.layout({fire:[.6,.5,1.4],pad:[-3,1.1,8],other:[0,1,1],grenade:[.4,0,'0'],zoom:[0,NaN,1],use:[1,0,0]})
assert.deepEqual(shape,{fire:[.6,.5,1.4],pad:[0,1,1.65],use:[1,0,.7]})
for(const [w,h] of [[568,320],[844,390],[390,844],[320,640],[1280,720],[1024,768]]){
 for(const key of Object.keys(E.buttons)){
  for(const x of [0,1])for(const y of [0,1]){
   const {x:u,y:v,w:dx,h:dy}=E.fit(key,[x,y,1.63],w,h,[29,19,21,11])
   assert(u>=29+dx/2&&v>=19+dy/2&&u+dx/2<=w-21&&v+dy/2<=h-11)
  }
 }
}
assert(E.overlap({x:2,y:4,w:70,h:80},{x:5,y:5,w:80,h:80}))
assert(!E.overlap({x:2,y:4,w:70,h:80},{x:85,y:5,w:80,h:80}))
const defaults=options({})
assert(!defaults.gyro&&!defaults.rumble&&defaults.gamepad&&defaults.textSize===1)
const damaged=options({gyro:'true',rumble:1,deadzone:42,textSize:8,padLook:-3})
assert(!damaged.gyro&&!damaged.rumble&&damaged.textSize===1.55&&damaged.padLook===.4&&damaged.deadzone===.38)
console.log('Forest controls, stick curves, touch bounds, opt-in motion and profile sanitisation passed')

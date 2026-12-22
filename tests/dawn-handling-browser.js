// The visible camera can lean, breathe and glance down, while the saved
// heading, hit ray, magazines, trigger and inventory remain untouched.
()=>{
 const G=expedition,H=G.motionRig
 const check=(ok,label)=>{if(!ok)throw Error('Handling: '+label)}
 function tick(n){for(let i=0;i<n;i++)simulate(.05);pose(.05)}
 const old=[sidearm,kit.rifle,rounds,stored]
 const info=[]
 try{
  for(const small of [true,false]){
   sidearm=small;kit.rifle=true;rounds=small?9:44
   const ammo=rounds
   H.reset()
   tick(109)
   check(H.name==='ground','look down')
   const view=c.quaternion.clone(),before=[pitch,yaw]
   H.view()
   check(view.angleTo(c.quaternion)>.12,'visible glance')
   H.restore()
   check(view.angleTo(c.quaternion)<.0001&&pitch===before[0]&&yaw===before[1],'restore sight ray')
   let n=120
   while(H.name!=='inspect'&&n-->0)tick(1)
   check(n>0,'spontaneous check')
   tick(33)
   const stroke=small?pistol.slide.position.z:ak.carrier.position.z
   check(stroke>(small?.01:.055),'slide / bolt')
   check(rounds===ammo&&!loading&&!zoom&&!held&&!queued&&!inAction()&&!swapping(),'no inputs or ammo changes')
   focusGun(true);tick(1)
   check(H.name!=='inspect'&&H.press()===0,'sight wins')
   focusGun(false);tick(13)
   H.request();tick(24)
   check(H.name==='inspect','direct check')
   keys.KeyD=true;tick(2);keys.KeyD=false
   check(H.name!=='inspect','movement wins')
   tick(18);H.request();tick(25)
   const muzzle=c.getWorldDirection(new V())
   queued=true;tick(1)
   check(H.name!=='inspect'&&rounds===ammo-1,'immediate fire')
   check(c.getWorldDirection(new V()).dot(muzzle)>.99,'stable line of fire')
   tick(106)
   const beforeCan=rounds
   check(!muted(),'unmodified gun at start')
   toggleCan();tick(28)
   check(muted()&&!inAction(),'attach suppressor')
   queued=true;tick(1)
   check(quietShot&&rounds===beforeCan-1,'suppressor on discharge')
   tick(18);toggleCan();tick(30)
   check(!muted(),'remove suppressor')
   info.push({gun:small?'P19':'AK',inspection:stroke.toFixed(3),rounds,can:true})
  }
  return info
 }finally{[sidearm,kit.rifle,rounds,stored]=old;H.reset()}
}

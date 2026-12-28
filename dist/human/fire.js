// Forest pilot fire presentation. The normal engine still authorizes every
// live shot, resolves collision and applies damage.
const EchoGuardFire=(()=>{
 const capacity=20, interval=.092, fallInterval=.085
 const sweep=a=>a.salvo>0?1+2*(a.salvo-1)/(capacity-1):a.salvo||3
 const recoilIndex=a=>a.salvo?Math.min(2,capacity-a.salvo):0
 function prepareFall(a){
  if(!a.salvo||clock<a.magTime||clock-a.report.at>.16)return
  a.fallingFire={left:Math.min(3,a.salvo,a.fieldRounds??capacity),at:clock}
 }
 function fall(a){
  const burst=a.fallingFire
  if(!burst)return
  a.flash.visible=clock<a.flashUntil
  if(a.landed||!a.drop||clock-a.down>a.drop.delay||!burst.left){
   if(!a.flash.visible||a.landed){a.flash.visible=false;a.fallingFire=null}
   return
  }
  if(clock<burst.at)return
  burst.left--;burst.at=clock+fallInterval
  const muzzle=a.flash.getWorldPosition(new V())
  const direction=new V(0,0,1).applyQuaternion(a.rifle.getWorldQuaternion(new T.Quaternion()))
  const meter=muzzle.distanceTo(c.position)
  enemyRound(a,muzzle,meter,0)
  reportGun(a,muzzle)
  // A brief tracer follows the falling barrel. It expires on contact and
  // never enters the damage or breakable-prop code path.
  ray.set(muzzle,direction)
  const terrain=woods?woodFloor:city?cityFloor:floor
  const hit=ray.intersectObjects([...solid,...dynamic,terrain],false)[0]
  const distance=Math.min(12,hit?.distance??12)
  if(distance<.08)return
  const tracer=mesh(oval,...muzzle.toArray(),.011,.011,Math.min(.49,distance),tracerMaterial)
  tracer.lookAt(muzzle.clone().add(direction))
  tracer.v=direction.multiplyScalar(39)
  tracer.allied=clock+distance/39
  bits.push(tracer)
 }
 return {capacity,interval,fallInterval,sweep,recoilIndex,prepareFall,fall}
})()

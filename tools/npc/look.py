"""Controlled photography of the actual well patrol. Never ships with ECHO."""
from field import options, game, HERE
cli=options()
cli.add_argument('--id',default='well-0')
cli.add_argument('--full',action='store_true')
cli.add_argument('--contact',action='store_true')
cli.add_argument('--live',action='store_true')
args=cli.parse_args()
with game(args) as g:
    print(g.eval("""id=>{
      G.travel(-31,680);clock+=.6;G.patrolTick(.016)
      window.actor=bots.find(b=>b.guardId===id)
      if(!actor)throw Error('missing patrol')
      window.viewGuard=(a,distance,angle,height,center)=>{
        const at=a.position,heading=a.rotation.y+angle
        c.position.set(at.x+Math.sin(heading)*distance,at.y+height,at.z+Math.cos(heading)*distance)
        c.lookAt(at.x,at.y+center,at.z)
        c.updateMatrixWorld(true)
      }
      window.advanceGuard=(a,t,dt=1/60)=>{
        for(let j=0;j<Math.round(t/dt);j++){clock+=dt;walk(a,dt);G.afterGuard(a,dt)}
        a.updateMatrixWorld(true)
        return [a.activityName,a.human?.clip,a.ready,a.gait,a.duck]
      }
      for(const a of bots){a.vector=[0,0];advanceGuard(a,.4)}
      return bots.map(b=>[b.guardId,b.human?.identity,b.human?.style,b.human?.boot,b.position.toArray()])
    }""",args.id),flush=True)
    def snap(name,d,angle,eye=1.42,target=.95):
        g.eval("a=>viewGuard(actor,...a)",[d,angle,eye,target])
        res=g.shoot(name)
        target=next(b for b in res['actors'] if b['id']==args.id)
        assert target['visible'],(name,target)
        print(name,res['render']['triangles'],target.get('clip'),target['visible'],flush=True)
    snap("pair",4.45,1.33,1.4,.94)
    snap("close",1.1,.32,1.57,1.53)
    snap("face",.60,.05,1.52,1.55)
    snap("front",2.38,-.53)
    snap("side",2.55,1.45)
    snap("back",2.61,3.61)
    if args.full:
        snap("boots",1.15,.71,.21,.21)
        snap("medium",8.5,.52,1.6,.94)
        snap("far",29,.72,1.68,.94)
        accuracy=g.eval("""()=>{const a=actor
          viewGuard(a,12,0,1.46,1.46)
          Object.assign(a,{takeKnee:false,warm:0,gesture:false,signal:0,reactAt:-10,canEngage:true,visibleTarget:true,alert:true,patrol:false,wait:.12,under:-4,fireAt:-8,activityName:'hold'})
          a.memory.copy(c.position);advanceGuard(a,1.1)
          const hands=a.hands.map(hand=>hand.position.distanceTo(hand.anchor.clone().applyQuaternion(a.rifle.quaternion).add(a.rifle.position)))
          const eye=a.rifle.worldToLocal(a.human.face.eyes[0].getWorldPosition(new V()))
          return {hands,eye:eye.toArray(),ready:a.ready}
        }""")
        print('grip',accuracy)
        assert accuracy['ready']>.98 and max(accuracy['hands'])<.001
        snap("aim",1.9,1.16,1.36,1.29)
        snap("aimLeft",1.46,-1.35,1.38,1.28)
        g.eval("()=>{refillGuard(actor);actor.canEngage=false;actor.takeKnee=true;advanceGuard(actor,.71)}")
        snap("reload",2.04,-.66,1.1,.68)
        g.eval("()=>{actor.takeKnee=false;actor.alert=actor.visibleTarget=false;actor.patrol=true;advanceGuard(actor,2.9);actor.vector=[Math.sin(actor.rotation.y)*1.5,Math.cos(actor.rotation.y)*1.5]}")
        for step in range(7):
            g.eval("()=>advanceGuard(actor,.12)")
            snap('stride'+str(step),2.5,1.4,1.1,.95)
    if args.contact:
        data=g.eval((HERE/'contacts.js').read_text(),dict(id=args.id,rates=[30,60],routes='run side switch blend turn ramp reverse stairs rough runSlope trail'.split(),details=True))
        g.save('contacts.json',data)
        print('contacts',[(x['key'],x['hz'],x['maxSlip'],x['stanceMin'],x['swingMin']) for x in data])


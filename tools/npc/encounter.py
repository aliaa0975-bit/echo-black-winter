"""Exercise the real patrol, including controlled sensing and free play."""
from field import options,game,HERE
cli=options()
cli.add_argument('--id',default='well-0')
cli.add_argument('--seconds',type=float,default=28)
cli.add_argument('--hz',type=float,default=30)
cli.add_argument('--snap',action='store_true')
cli.add_argument('--trace',action='store_true',help='Retain recent motion for a slipping support')
cli.add_argument('--feet',action='store_true',help='Inspect boot motion on actual patrol decisions')
args=cli.parse_args()
with game(args) as g:
    if args.trace:g.eval('window.logLiveSteps=true')
    if args.feet:g.eval((HERE/'livefeet.js').read_text())
    data=g.eval((HERE/'encounter.js').read_text(),dict(id=args.id,seconds=args.seconds,dt=1/args.hz))
    if args.feet:
        info=g.eval('window.liveSoleResults')
        g.save('livefeet.json',info)
        for key,r in info.items():
            print(key,r['pairs'],r['moving'],r['maxAnkle'],r['maxVertex'],r['minClearance'],r['maxClearance'])
            assert r['invalid']==0 and r['pairs']>0 and r['maxAnkle']<1 and r['minClearance']>-.5, key
    g.save('encounter.json',data)
    print({k:v for k,v in data.items() if k not in ('world','episodes')},flush=True)
    print('reactions',[(v['kind'],v['clip'],v['t']) for v in data['episodes']][:18],flush=True)
    if args.snap:
        g.eval('()=>{const a=bots[0];c.lookAt(a.head.getWorldPosition(new V()));c.updateMatrixWorld(true)}')
        g.shoot('patrol',gun=True)
    assert not data['fail'],data['fail']

"""Exercise the real patrol, including controlled sensing and free play."""
from field import options,game,HERE
cli=options()
cli.add_argument('--id',default='well-0')
cli.add_argument('--seconds',type=float,default=28)
cli.add_argument('--hz',type=float,default=30)
cli.add_argument('--snap',action='store_true')
args=cli.parse_args()
with game(args) as g:
    data=g.eval((HERE/'encounter.js').read_text(),dict(id=args.id,seconds=args.seconds,dt=1/args.hz))
    g.save('encounter.json',data)
    print({k:v for k,v in data.items() if k not in ('world','episodes')},flush=True)
    print('reactions',[(v['kind'],v['clip'],v['t']) for v in data['episodes']][:18],flush=True)
    if args.snap:
        g.eval('()=>{const a=bots[0];c.lookAt(a.head.getWorldPosition(new V()));c.updateMatrixWorld(true)}')
        g.shoot('patrol',gun=True)
    assert not data['fail'],data['fail']

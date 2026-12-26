"""Fall transitions from the existing forest patrol. See falls.js for surface controls."""
from field import options,game,HERE
cli=options()
cli.add_argument('--id',default='well-0')
cli.add_argument('--hz',type=float,default=30)
cli.add_argument('--snap',action='store_true')
args=cli.parse_args()
with game(args) as g:
    data=g.eval((HERE/'falls.js').read_text(),dict(id=args.id,dt=1/args.hz,grades=[None,None,.13,-.16,.24,'stairs',0,None]))
    g.save('falls.json',data)
    for v in data:
        print(v['kind'],v['style'],v['grade'],v['finite'],round(v['low'],1),round(v['maxJump'],3),
              {k:round(n,1) for k,n in (v['final'] or {}).items()})
    if args.snap:
        g.eval('()=>{const a=fallen.at(-1);c.position.set(a.position.x+1.6,a.position.y+1.55,a.position.z+1.81);c.lookAt(a.root.getWorldPosition(new V()));c.updateMatrixWorld(true)}')
        g.shoot('landed')
    assert all(r['finite'] and r['landed'] and r['unstable']<.001 for r in data)
    for r in data:
        m=min(r['final'][k] for k in ('body','face','pack'))
        assert -.5<m<7,(r['kind'],r['grade'],m)

"""Measure actual skinned boot motion in the loaded ECHO patrol.
Planted = successive support samples with heel/toe roll below .02 radians.
Path isolation avoids changes of route around the photographer. All figures
are in millimetres or degrees, except travel/stepMax (m) and angleMax (rad).
"""
from field import options,game,HERE
cli=options()
cli.add_argument('--ids',nargs='+',default=['well-0'])
cli.add_argument('--rates',type=int,nargs='+',default=[20,30,60,120])
cli.add_argument('--cases',nargs='+',default='rest stroll walk run dash back side sideRun diagonal turn turnRound hook reverse switch halt knee aim blend ramp downhill cross stairs downstairs rock rough runSlope trail'.split())
cli.add_argument('--details',action='store_true')
cli.add_argument('--full',action='store_true')
cli.add_argument('--roll',action='store_true',help='Measure contact at a common tread vertex through heel and toe roll.')
cli.add_argument('--distance',type=float,default=2.6)
args=cli.parse_args()
with game(args) as g:
    g.eval("""()=>{G.travel(-31,680);G.patrolTick(.016);clock+=.5;G.patrolTick(.016)}""")
    print(g.eval('bots.map(a=>[a.guardId,!!a.human,a.human?.style,a.position.toArray()])'))
    if args.roll:g.eval('globalThis.echoRollProbe=('+ (HERE/'roll.js').read_text()+');true')
    data=[]
    for ident in args.ids:
        for hz in args.rates:
            r=g.eval((HERE/'contacts.js').read_text(),dict(id=ident,rates=[hz],routes=args.cases,details=args.details,full=args.full,distance=args.distance,rolling=args.roll))
            data+=r
            g.save('contacts.json',data)
            print('path, planted p95/max, stance min/max, swing min, normal p95, head max, settled')
            for row in r:
                print(ident,hz,*(row[k] for k in 'key shift95 maxSlip stanceMin stanceMax swingMin slope95 headMax settled'.split()))
                assert row['lost']==0
    print('Total',len(data))

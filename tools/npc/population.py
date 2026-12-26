"""Benchmark independently spawned guards and a crowded patrol drill.
Time the controller, not the automated browser, and separate rendering.
"""
from field import options,game,HERE
from measure import summary
cli=options()
cli.add_argument('--samples',type=int,default=180)
cli.add_argument('--hz',type=float,default=60)
cli.add_argument('--render',type=int,default=0)
args=cli.parse_args()
with game(args) as g:
    heap=g.heap()
    data=g.eval((HERE/'population.js').read_text(),dict(sample=args.samples,dt=1/args.hz))
    data['before']=heap
    data['after']=g.heap()
    data['exercise']['patrolMs']=summary(data['exercise'].pop('ai'))
    print('Exercise',data['exercise'],flush=True)
    print('Reentry',data['first']==data['returned'],'Styles',sorted(set(r[2] for r in data['styles'] if r[2]!=None)),flush=True)
    for n,d in data['groups'].items():
        d['poseMs']=summary(d.pop('cpu'))
        print(n,d,flush=True)
    g.save('population.json',data)
    if args.render:
        for n,d in data['groups'].items():
            g.eval('n=>photoPatrol(n)',int(n))
            for i in range(2):g.shoot()
            snap=g.shoot('group'+n)
            d['visible']=sum(a['visible'] for a in snap['actors'])
            d['gpu']=snap['gpu']
            d['render']=snap['render']
            d['ms']=summary([g.shoot()['readback'] for _ in range(args.render)])
            print(n,'actors',d['visible'],'synchronous draw',d['ms'],flush=True)
            g.save('population.json',data)
    e=data['exercise']
    assert e['invalid']==0 and e['inside']==0 and e['gap']>=.675 and e['peakSpeed']>.5
    for n,row in data['groups'].items():
        assert row['invalid']==0 and row['inside']==0
        if int(n)>1:assert row['closest']>=.675

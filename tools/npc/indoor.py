from field import game,options,HERE
cli=options()
cli.add_argument('--id',default='well-0')
cli.add_argument('--hz',type=float,default=30)
args=cli.parse_args()
with game(args) as g:
    d=g.eval((HERE/'indoor.js').read_text(),dict(id=args.id,dt=1/args.hz))
    g.save('indoor.json',d)
    print(d)
    assert not d['err'],d['err']

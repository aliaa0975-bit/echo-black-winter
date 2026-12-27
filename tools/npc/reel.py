"""Capture only forest frames from a normal start with fixed-clock stimuli.
Observation placements never write a guard transform. The original camera is
restored before each decision. --step 12 is a fast framing check at 24 fps.
The output is a diagnostic sequence, not a hardware frame rate measurement.
"""
from field import game,options,HERE
cli=options()
cli.add_argument('--step',type=int,default=1)
cli.add_argument('--frames',type=int,default=336)
cli.add_argument('--shot',choices=['event','patrol','rifle','pair','rotation','coverRun'],default='event')
cli.add_argument('--skip',type=int,default=0)
cli.add_argument('--fps',type=int,default=24)
cli.add_argument('--period',type=int,default=3)
cli.add_argument('--side',type=float,default=1.832)
cli.add_argument('--follow',type=float,default=3.12)
cli.add_argument('--centre',type=float,default=.936,help='Height of the rotation camera target in metres')
cli.add_argument('--eye',type=float,default=1.091,help='Height of the rotation camera in metres')
cli.add_argument('--focus',type=int,choices=[0,1],default=0)
args=cli.parse_args()
assert args.step>0 and args.period>0 and args.frames>0 and args.fps>0 and args.skip>=0
with game(args) as g:
    initial=g.eval((HERE/'reel.js').read_text(),dict(mode=args.shot,fps=args.fps,
        period=args.period,side=args.side,distance=args.follow,focus=args.focus,centre=args.centre,eye=args.eye))
    report=dict(shot=args.shot,initial=initial,controlHz=args.fps*args.period,playbackHz=args.fps,step=args.step,skip=args.skip,frames=[])
    print(initial,flush=True)
    for j in range(args.frames+args.skip):
        take=j>=args.skip and (j-args.skip)%args.step==0
        row=g.eval('v=>window.fieldTake(...v)',[j,take])
        assert row['run'] and row['actors'] and row['valid'],row
        if not take:continue
        frame=j-args.skip
        tag='frame-%04d'%frame
        p=g.shoot(tag,gun=row['gun'],format='jpeg',quality=.954)
        row.update(img=tag+'.jpeg',visible=[a['id'] for a in p['actors'] if a['visible']])
        report['frames'].append(row)
        if frame%args.fps==0:
            print(j,row['visible'],[(v['id'],v['state'],v['clip'],v['xyz']) for v in row['actors']],flush=True)
            g.save('tracking.json',report)
    g.save('tracking.json',report)

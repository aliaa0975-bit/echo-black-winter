"""Compare like-for-like captures. No timing or pose data is fabricated."""
from pathlib import Path
import argparse
import json
from ridge import summary


def describe(folder):
    data, browser = (json.loads((folder / f'{name}.json').read_bytes()) for name in ['track','browser'])
    cfg={key:value for key,value in data.items() if key not in ('frames','scale','pointCounts','outfit','boot')}
    cfg.update({key:browser[key] for key in ('width','height','quality','engine','touchEmulation')})
    cfg['views']=[f['id'] for f in browser['frames']]
    assert not browser['errors'] and all(f['glError']==0 for f in browser['frames'])
    assert all(f['clear'] for f in data['frames']) and data['frames'][-1]['standing']
    out={'treadVertices':data['pointCounts'],'boot':data['boot'],'scale':data['scale'],
         'metres':round(data['frames'][-1]['p'][2]-data['z'],3)}
    for phase,r in summary(data).items():
        out[phase]={'clips':r['clips'],'lowestStance':r['support']['low'],'highestStance':r['support']['peak'],
            'highestSwing':r['swing']['peak'] if r['swing'] else None,'hipSpan':r['hipSpan'],
            'headSpan':r['headSpan'],'hipStep':r['hipDelta']['peak'],'headStep':r['headDelta']['peak'],
            'freeMs':r['unsupportedMs'],'freePct':r['inAirPct'],
            'flatPairs':r['slide']['n'],'flatPeak':r['slide']['peak'],
            'rollPairs':r['roll']['n'],'rollP95':r['roll']['p95'],'rollPeak':r['roll']['peak']}
    return cfg,out


def compare(inputs):
    out={'units':'Distances in mm except metres and world coordinates (m). Time in ms. See tools/npc/README.md.'}
    for label,folder in inputs:
        key,d=describe(Path(folder))
        assert key==out.setdefault('path',key),'Different sampling conditions'
        assert label not in out
        out[label]=d
    return out


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--sample',action='append',nargs=2,metavar=('LABEL','PATH'),required=True)
    cli.add_argument('--output',type=Path,required=True)
    args=cli.parse_args()
    result=compare(args.sample)
    args.output.write_text(json.dumps(result,indent=2)+'\n')
    for name,_ in args.sample:
        print(name,result[name]['run'])

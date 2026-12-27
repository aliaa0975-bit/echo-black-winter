"""Read actual field results. Fail on missing actors, frozen steps or bad contact.
This is an offline inspection command. It does not simulate, log in or publish.
All displacements in the contact JSON are in mm unless otherwise specified.
"""
import argparse, json
from pathlib import Path
from itertools import product

PATHS="""rest stroll walk run dash back side sideRun diagonal turn turnRound hook
reverse switch halt knee aim blend ramp downhill cross stairs downstairs rock
rough runSlope trail seated prone pause restart spinStart""".split()
IDS=['well-0','well-1']
RATES=[20,30,60,120]

def read(filename):
    return json.loads(filename.read_bytes())

def contacts(rows):
    expected=set(product(IDS, RATES, PATHS))
    actual={(row['id'],row['hz'],row['key']) for row in rows}
    assert expected==actual and len(rows)==len(expected), (expected-actual,actual-expected)
    assert len({row['boot'] for row in rows})==2
    for row in rows:
        key=(row['id'],row['hz'],row['key'])
        assert row['samples']>=100 and row['planted']>=5,key
        assert row['lost']==0 and row['settled'] and not row['late'],key
        assert 0<=row['maxSlip']<1 and -.5<row['stanceMin']<=row['stanceMax']<3, key
        assert row['swingMin']>-.5 and (row['tread95'] is None or row['tread95']<3),key
        if row['hz']==120:
            assert row['headMax']<47,key
        if row['key'] in ('walk','run','side','back','stairs','reverse','trail'):
            assert row['travel']>.5 and row['contacts']>1,key
    return dict(runs=len(rows),planted=sum(row['planted'] for row in rows),
        lost=sum(row['lost'] for row in rows),maxSlip=max(row['maxSlip'] for row in rows),
        stanceMin=min(row['stanceMin'] for row in rows),stanceMax=max(row['stanceMax'] for row in rows),
        swingMin=min(row['swingMin'] for row in rows),headMax120=max(row['headMax'] for row in rows if row['hz']==120),
        notes='Consecutive flat supports only. Rates are simulation steps per second. Only trail keeps the real terrain.')

def postures(data):
    checks=data['checks']
    expected=set(product(IDS,['kneel','crawl','sit']))
    assert expected=={(r['id'],r['posture']) for r in checks} and len(checks)==6
    assert len(data['scene']['seats'])>=2
    result=[]
    for d in checks:
        assert d['minGap']>-.0005
        if d['posture']=='crawl':assert d['travel']>.2
        samples=d['rows']
        gaps={k:round(1000*min(r[k] for r in samples),3) for k in ('body','face','pack','rifle')}
        assert min(gaps.values())>-.5
        result.append(dict(id=d['id'],pose=d['posture'],metres=d['travel'],samples=len(samples),
            clips=sorted(set(r['clip'] for r in samples)),minimumMm=gaps))
    return dict(locations=data['scene']['seats'][:2],checks=result)

def controls(folder):
    b=read(folder/'browser.json')
    u=read(folder/'controls.json')
    assert not b['errors'] and b['gl']==0
    start=u['start']
    assert start['quality']==b['quality']
    assert len({a['identity'] for a in start['actors']})>=2
    travel=sum((start[k]-u['moved'][k])**2 for k in ['x','z'])**.5
    aim=u['looked']['yaw']-u['moved']['yaw']
    ammo=[u[k]['rounds'] for k in ['start','fired','ready']]
    assert abs(aim)>.001 and travel>.15 and ammo[1]<ammo[0] and ammo[2]>ammo[1]
    assert u['reloading']['loading'] and u['aimed']['zoom'] and u['saved']['ok']
    reloadError=None
    if 'afterReload' in u:
        reloadError=sum(abs(u['afterReload'][k]-u['saved'][k]) for k in ('x','z'))
        assert reloadError<.05
    isolation=u.get('protectedSlots')
    if isolation:assert isolation['parent']==isolation['before'] and isolation['ok']
    return dict(quality=b['quality'],buffer=[b['width'],b['height']],touch=b['touchEmulation'],
        androidUA=b['androidUA'],browser=b['browser'],assets=len(b['assets']),
        travelM=round(travel,4),yawDelta=round(aim,4),rounds=ammo,aim=True,save=True,
        restoreErrorM=reloadError,parentSeparationVerified=bool(isolation),actors=start['actors'],
        afterStreaming=u.get('resumed',{}).get('actors'))

def performance(folder):
    b=read(folder/'browser.json')
    d=read(folder/'profile.json')
    live=d['live']
    assert not b['errors'] and not b['gl'] and not live['glError']
    assert live['run'] and len(live['visible'])==2 and live['intervals']>=40
    assert all(len(d[x]['visible'])==2 for x in ('pair','close','medium','far'))
    out={k:b[k] for k in ['browser','renderer','width','height','quality','startMs','characters','assets']}
    out['metrics']=d
    return out

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--contacts',type=Path)
    parser.add_argument('--postures',type=Path)
    parser.add_argument('--controls',type=Path,nargs='+')
    parser.add_argument('--profile',type=Path,nargs=2)
    parser.add_argument('--labels',nargs=2,default=['V87','V89'])
    parser.add_argument('--out',type=Path)
    a=parser.parse_args()
    report={}
    if a.contacts:report['contacts']=contacts(read(a.contacts))
    if a.postures:report['poses']=postures(read(a.postures))
    if a.controls:report['controls']=[controls(p) for p in a.controls]
    if a.profile:
        old,new=[performance(p) for p in a.profile]
        for k in ('browser','renderer','width','height','quality'):
            assert old[k]==new[k],k
        assert len(set(a.labels))==2
        report['profiles']=dict(zip(a.labels,(old,new)))
    assert report
    if a.out:a.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('Validated',list(report))
    if a.contacts:print(report['contacts'])

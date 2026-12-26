"""Validate the V88 integrity list and assemble the existing forest route.
Rebuild with --update. A release directory must be new. Publishing is a
separate step. Nothing else in the source tree is part of the web build.
"""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil

ROOT=Path(__file__).resolve().parents[2]/'dist'
LIST='forest-offline-manifest.json'
VERSION='V88'

def local(name):
    p=PurePosixPath(name)
    if p.is_absolute() or '..' in p.parts or '\\' in name or not name:
        raise ValueError('Invalid package name '+name)
    target=ROOT/p
    if not target.resolve().is_relative_to(ROOT):
        raise ValueError('File outside dist '+name)
    return target

def build(update=False):
    manifest=json.loads(local(LIST).read_bytes())
    entries={r['path']:r for r in manifest['entries']}
    assert len(entries)==len(manifest['entries'])
    original={s for s in entries if not s.startswith('human/')}
    assert len(original)==259
    assert 'audio/radio-squelch80.wav' in entries
    extra=sorted('human/'+p.name for p in (ROOT/'human').iterdir()
        if p.is_file() and p.suffix in ('.bin','.jpg','.js','.txt'))
    for name in extra:
        entries.setdefault(name,dict(path=name,download=name,desktop=False))
    assert set(entries)-original==set(extra)
    files={LIST,'forest-sw.js'}
    assert "VERSION='"+VERSION+"'" in local('forest-sw.js').read_text()
    data=[]
    html=local('index.html').read_text()
    assert 'غابة الصنوبر '+VERSION in html
    pins=local('human/people.js').read_text()
    for key in sorted(entries):
        item=entries[key]
        source=local(key)
        raw=source.read_bytes()
        n=len(raw)
        digest=hashlib.sha256(raw).hexdigest()
        if key.startswith('human/'):
            if key.endswith('.js'):
                assert key+'?v='+VERSION[1:] in html,key
            if key.endswith(('.bin','.jpg')):
                check='"'+source.name+'":['+str(n)+',"'+digest+'"]'
                if check not in pins:
                    raise ValueError('Verify asset and update receive() pins for '+key)
        if key=='audio/radio-squelch80.wav':
            assert digest==item['sha256'],'Owner recording differs from verified V87'
        package=item['download']
        if package!=key:
            assert package=='offline-raw/'+key+'.txt'
            if update:
                local(package).write_bytes(raw)
            assert raw==local(package).read_bytes()
        data.append(dict(path=key,download=package,bytes=n,sha256=digest,desktop=item['desktop']))
        files.update([key,package])
    for script in re.findall(r'<script src="([^"?]+)',html):
        assert script in files,script
    obj=dict(version=VERSION,bytes=sum(e['bytes'] for e in data),
        mobileBytes=sum(e['bytes'] for e in data if not e['desktop']),entries=data)
    if update:
        local(LIST).write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=False)+'\n')
    assert obj==json.loads(local(LIST).read_bytes()),'Regenerate the local offline pack with --update'
    print(VERSION,'checksums',len(data),'mobile',obj['mobileBytes'],'full',obj['bytes'],'publish',len(files))
    return sorted(files)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',type=Path)
    cli.add_argument('--update',action='store_true')
    args=cli.parse_args()
    names=build(args.update)
    if args.out:
        args.out.mkdir(parents=True,exist_ok=False)
        for name in names:
            dest=args.out/name
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(local(name),dest)
            assert dest.read_bytes()==local(name).read_bytes()
        print('Verified',len(names),'runtime files in',args.out)

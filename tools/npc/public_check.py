"""Verify a published ECHO package over anonymous HTTPS. No browser session,
credentials or site management. Only allow the canonical, same-origin HTML paths. Compare with the validated local files.
Without --full check the entry, all human files and the offline manifest.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from urllib.parse import urljoin, urlsplit
from pathlib import Path
import argparse, json, re, subprocess
from release import ROOT, LIST, build

def public(url,expected):
    raw=expected.read_bytes()
    sha=sha256(raw).hexdigest()
    address=url
    statusChain=[]
    for attempt in range(3):
        # -q disables local curl configuration. No redirects or cookies.
        p=subprocess.run(['curl','-q','--proto','=https','--silent','--show-error','--max-time','90',
           '--connect-timeout','20','--max-filesize',str(len(raw)+65536),'--output','-',
           '--write-out','\n%{http_code} %{redirect_url} %{content_type}',address],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
        body,_,meta=p.stdout.rpartition(b'\n')
        code,redirect,kind=meta.decode('ascii',errors='replace').split(' ',2)
        statusChain.append(code)
        if code in ('307','308') and address==url and url.endswith('.html'):
            expectedUrl=urljoin(url,'./') if url.endswith('/index.html') else url[:-5]
            if redirect==expectedUrl:
                address=expectedUrl
                continue
        actual=sha256(body).hexdigest()
        mime=True
        if expected.suffix=='.js':mime='javascript' in kind
        if expected.suffix=='.html':mime='text/html' in kind
        good=p.returncode==0 and code=='200' and sha==actual and mime
        if good:break
    return dict(path=urlsplit(url).path,query=urlsplit(url).query,ok=good,attempts=attempt+1,
        status=code,chain=statusChain,mime=kind,bytes=len(body),sha256=actual,match=sha==actual,curl=p.returncode)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('url',help='Exact forest play URL, including query')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--parent',type=Path,help='Previous root index.html, if keeping an older game on this origin')
    ap.add_argument('--full',action='store_true')
    args=ap.parse_args()
    u=urlsplit(args.url)
    assert u.scheme=='https' and u.hostname and not u.username and not u.password
    assert 'forest=1' in u.query and u.path.endswith('/')
    files=build()
    work={args.url:ROOT/'index.html',urljoin(args.url,LIST):ROOT/LIST}
    if args.parent:work[urljoin(args.url,'/')]=args.parent
    for n in files:
        if n.startswith('human/') or n in ('game.js','dawn/patrol.js','dawn/main.js','forest-sw.js'):
            version='' if n.endswith('.txt') or n=='forest-sw.js' else '?v=88'
            work[urljoin(args.url,n+version)]=ROOT/n
    if args.full:
        for n in files:work[urljoin(args.url,n)]=ROOT/n
        for src in re.findall(r'<script src="([^"]+)"', (ROOT/'index.html').read_text()):
            file=urlsplit(src).path
            assert file in files, file
            work[urljoin(args.url,src)]=ROOT/file
    rows=[]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(lambda x:public(*x),work.items()):
            rows.append(result)
            if not result['ok']:print('Mismatch',result,flush=True)
            if len(rows)%25==0:print('Checked',len(rows),'of',len(work),flush=True)
    bad=[r for r in rows if not r['ok']]
    report={'url':args.url,'checked':len(rows),'failures':len(bad),'responses':rows}
    args.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print('Anonymous HTTPS',len(rows),'checked',len(bad),'failed')
    if bad:raise SystemExit(1)

"""Install the original optional forest cache and reopen it without network.
Use --touch to verify the mobile-only set including the mobile grove mesh.
"""
from field import options,game,INFO
from urllib.parse import urljoin

cli=options()
cli.add_argument('--upgrade',action='store_true')
args=cli.parse_args()
with game(args,enter=False) as g:
    page=g.page
    start=urljoin(page.url,'./?forest=1&v=88')
    page.goto(urljoin(page.url,'forest-offline.html'))
    page.wait_for_function("!document.getElementById('prepare').disabled",timeout=65000)
    result=[]
    modes=['mobile','full'] if args.upgrade else (['mobile'] if args.touch else ['full'])
    for mode in modes:
        page.locator('#mode').select_option(mode)
        page.locator('#prepare').click()
        page.wait_for_function("""()=>document.querySelector('#status').textContent.includes('جاهزة')||
               !document.getElementById('prepare').disabled""",timeout=360000)
        msg=page.locator('#status').inner_text()
        print(msg,flush=True)
        assert 'جاهزة' in msg,msg
        info=g.eval("""async()=>{
         const cache=await caches.open('echo-forest-offline-V88')
         const marker=await (await cache.match(new URL('__forest_ready__',location.href))).json()
         const manifest=await (await fetch('forest-offline-manifest.json')).json()
         return {marker,count:(await cache.keys()).length,full:manifest.bytes,mobile:manifest.mobileBytes}
        }""")
        assert info['marker']['bytes']==info[mode] and info['marker']['mode']==mode
        assert info['marker']['files']+1==info['count']
        result.append(info)
    g.save('offline.json',result)
    page.context.set_offline(True)
    page.goto(start,wait_until='load')
    g.ready()
    g.eval('()=>{G.travel(-31,680);clock+=.54;G.patrolTick(.016);simulate(.016)}')
    assert g.eval('!!G.human&&bots.length>=2&&bots.every(a=>a.human)')
    g.shoot('offline',True)
    result.append(dict(started=g.eval(INFO),actors=g.eval('bots.map(a=>[a.guardId,a.human.identity,a.human.clip])')))
    g.save('offline.json',result)
    print('Offline start with two enhanced forest guards',result[-1]['actors'])

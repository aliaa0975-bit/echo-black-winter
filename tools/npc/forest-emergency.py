"""Exercise the live forest siren, save and relief states with mobile input."""
from field import game, options

TRACK_SIREN = """{
 window.sirenAudio={starts:0,stops:0}
 const node=AudioBufferSourceNode.prototype
 for(const [method,counter] of [['start','starts'],['stop','stops']]){
  const original=node[method]
  node[method]=function(...args){
   if(this.buffer?.length===Math.ceil(this.context.sampleRate*5.1))sirenAudio[counter]++
   return original.apply(this,args)
  }
 }
}"""


def walk_up(g):
    start = g.eval("""()=>{G.travel(-31,683.9165582703585);yaw=0;pitch=0;return c.position.toArray()}""")
    pad = g.page.locator('#pad').bounding_box()
    assert pad
    cdp = g.page.context.new_cdp_session(g.page)
    cdp.send('Input.dispatchTouchEvent', {'type':'touchStart', 'touchPoints':[{
        'x':pad['x']+pad['width']/2, 'y':pad['y']+pad['height']/2-33
    }]})
    assert g.eval('jy>.8')
    result = g.eval("""()=>{
      const phases=[]
      const observed={confirmed:false,siren:false}
      const start=c.position.clone()
      for(let i=0;i<380&&run;i++){
       simulate(1/60)
       const phase=G.data.forestEmergency.phase
       if(phases.at(-1)!==phase)phases.push(phase)
       observed.confirmed ||= bots.some(a=>a.station?.id==='well'&&a.visibleTarget&&a.announced)
       observed.siren ||= EchoForestEmergency.active(phase)
       if(phase==='combat')break
      }
      return {phases,observed,end:c.position.toArray(),distance:start.distanceTo(c.position),
       remainingHealth:hp,guards:bots.filter(a=>a.station?.id==='well').map(a=>a.guardId)}
    }""")
    cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    return {'start':start, **result}


if __name__ == '__main__':
    cli = options()
    cli.set_defaults(width=390,height=844,touch=True)
    args = cli.parse_args()
    with game(args,extra=TRACK_SIREN) as g:
        initial = g.eval("""()=>{
         for(let i=0;i<40;i++)simulate(1/60)
         const horn=G.world.root.getObjectByName('Forest post siren')
         return {phase:G.data.forestEmergency.phase,horn:!!horn,volume:G.prefs.siren,
          audio:ctx.state,save:EchoForestEmergency.valid(G.data.forestEmergency)}
        }""")
        assert initial == {'phase':'normal','horn':True,'volume':.65,'audio':'running','save':True}, initial
        approach = walk_up(g)
        print(approach,flush=True)
        assert approach['observed'] == {'confirmed':True,'siren':True}, approach
        assert approach['distance']>5 and approach['remainingHealth']>0, approach
        assert {'well-0','well-1'} <= set(approach['guards'])
        result = g.eval("""()=>{
         for(let i=0;i<260&&run&&G.data.forestEmergency.phase==='emergency';i++)simulate(1/60)
         const phase=G.data.forestEmergency.phase
         const soundBeforeMute=sirenAudio.starts
         G.prefs.siren=0
         simulate(1/60)
         const muted=sirenAudio.stops
         G.prefs.siren=.65
         simulate(1/60)
         const soundAfterUnmute=sirenAudio.starts
         const stored=G.save()
         const save=G.read()
         G.restore(save)
         const restored=G.data.forestEmergency.phase
         G.travel(-165,785)
         for(let i=0;i<840&&run;i++)simulate(1/60)
         return {phase,stored,restored,after:G.data.forestEmergency.phase,health:hp,
          gl:r.getContext().getError(),storedAfter:G.read().forestEmergency.phase,
          soundBeforeMute,muted,soundAfterUnmute,audio:sirenAudio}
        }""")
        print(result,flush=True)
        assert result['stored'] and result['phase']==result['restored']=='combat', result
        assert result['after']==result['storedAfter']=='post' and result['gl']==0, result
        assert result['soundBeforeMute']>0 and result['muted']>0, result
        assert result['soundAfterUnmute']>result['soundBeforeMute'] and result['audio']['stops']>=2, result
        g.save('forest-emergency.json',{'initial':initial,'approach':approach,'recovery':result})
        g.shoot('forest-emergency',gun=True)

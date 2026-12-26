"""Compare the same real forest and pair of soldiers in two ECHO checkouts.
Use identical seed, viewport, browser, backend, quality and scene. Simulation,
synchronous readback and asynchronous timer queries are separate measures.
"""
import statistics
from field import options, game

def summary(xs):
    values=sorted(xs)
    if not values:return None
    return dict(n=len(values),median=round(statistics.median(values),4),
        p95=round(values[int(.95*(len(values)-1))],4),mean=round(statistics.fmean(values),4))

def main():
    cli=options()
    cli.add_argument('--samples',type=int,default=16)
    cli.add_argument('--updates',type=int,default=600)
    args=cli.parse_args()
    with game(args) as g:
        result={}
        result['spawn']=g.eval("""()=>{
            const before=performance.now()
            G.travel(-31,680);clock+=.51;G.patrolTick(.016)
            return {ms:performance.now()-before,actors:bots.map(b=>b.guardId)}
        }""")
        assert 'well-0' in result['spawn']['actors']
        g.eval("""()=>{
          window.targetActor=bots.find(a=>a.guardId==='well-0')
          window.setView=(distance,angle,height)=>{
            const a=targetActor,at=a.position,heading=a.rotation.y+angle
            c.position.set(at.x+Math.sin(heading)*distance,at.y+height,at.z+Math.cos(heading)*distance)
            c.lookAt(at.x,at.y+(distance<1.7?1.53:.94),at.z)
            c.updateMatrixWorld(true)
          }
          for(const a of bots){a.vector=[0,0];for(let j=0;j<24;j++){clock+=1/60;walk(a,1/60);G.afterGuard(a,1/60)}}
          window.counterGL=r.getContext()
          window.timerGL=counterGL.getExtension('EXT_disjoint_timer_query_webgl2')
          window.timerList=[]
          return true
        }""")
        result['before']=g.heap()
        cases=[('pair',4.45,1.33,1.4),('close',1.1,.32,1.57),('medium',8.5,.52,1.6),('far',29,.72,1.68)]
        for name,distance,angle,height in cases:
            g.eval('v=>setView(...v)',[distance,angle,height])
            for i in range(3):g.shoot()
            pose=g.shoot(name)
            active=[a['id'] for a in pose['actors'] if a['visible']]
            draws=[];submission=[];times=[];elapsed=[]
            for i in range(args.samples):
                g.eval("""()=>{
                   const t=timerGL,gl=counterGL
                   if(t){let q=gl.createQuery();gl.beginQuery(t.TIME_ELAPSED_EXT,q);timerList.push(q)}
                   window.beginSync=performance.now()
                }""")
                d=g.shoot()
                stamp=g.eval("""()=>{
                  const t=timerGL,gl=counterGL
                  if(t)gl.endQuery(t.TIME_ELAPSED_EXT)
                  const done=performance.now()
                  return done-beginSync
                }""")
                elapsed.append(stamp)
                draws.append(d['render']['calls'])
                submission.append(d['submitted'])
                times.append(d['readback'])
            gpu=g.eval("""async()=>{
              if(!timerGL)return []
              const out=[],gl=counterGL
              for(let n=0;n<90&&timerList.length;n++){
                await new Promise(resolve=>setTimeout(resolve,9))
                if(gl.getParameter(timerGL.GPU_DISJOINT_EXT))break
                while(timerList.length&&gl.getQueryParameter(timerList[0],gl.QUERY_RESULT_AVAILABLE)){
                  const q=timerList.shift()
                  out.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
                  gl.deleteQuery(q)
                }
              }
              for(const q of timerList)gl.deleteQuery(q)
              timerList.length=0
              return out
            }""")
            result[name]=dict(distance=distance,visible=active,submittedMs=summary(submission),
                syncFrameMs=summary(times),queryMs=summary(gpu),calls=summary(draws),objects=pose['gpu'],
                tris=pose['render']['triangles'],harnessMs=summary(elapsed))
            print(name,result[name],flush=True)
            g.save('profile.json',result)
        g.eval('()=>{G.travel(-31,680);clock+=.6;G.patrolTick(.016);c.lookAt(targetActor.position)}')
        # This is the original simulation, including NPC AI. Damage/health are
        # reset during the benchmark to prevent the menu ending the trace.
        data=g.eval("""n=>{
           const result=[],characters={},activity={},frames=[]
           const dt=1/60
           for(let j=-120;j<n;j++){
             hp=100
             const start=performance.now()
             simulate(dt)
             const end=performance.now()
             if(j>=0){
               if(!run)throw Error('simulation stopped')
               result.push(end-start)
               characters[bots.length]=(characters[bots.length]||0)+1
               for(const a of bots)activity[a.activityName]=(activity[a.activityName]||0)+1
             }
           }
           return {result,characters,activity}
        }""",args.updates)
        result['simulationMs']=summary(data.pop('result'))
        result['patrol']=data
        result['after']=g.heap()
        # Cost of the same actor controller over 1..12 evaluations.
        # Time only the pose/IK + matrix update here, not AI or rendering.
        groups=g.eval("""()=>{
          const group=bots.slice(0,2),a=group[0],output={}
          if(group.length!==2)throw Error('benchmark requires the well patrol')
          const stamp=clock
          for(let n of [1,2,6,12]){
            let costs=[]
            for(let j=-50;j<180;j++){
              const start=performance.now()
              for(let i=0;i<n;i++){
                const q=group[i%2]
                q.vector=[.9*Math.sin(j*.04),.97*Math.cos(j*.046)]
                walk(q,1/60);q.updateMatrixWorld(true)
              }
              if(j>=0)costs.push(performance.now()-start)
              clock+=1/60
            }
            output[n]=costs
          }
          clock=stamp
          return output
        }""")
        result['poseBatchMs']={n:summary(v) for n,v in groups.items()}
        result['poseNote']='1/2/6/12 controller calls on the same two resident actors. No claim of 12 independent visible actors.'
        g.save('profile.json',result)
        print(result['simulationMs'],result['poseBatchMs'])
if __name__=='__main__':main()

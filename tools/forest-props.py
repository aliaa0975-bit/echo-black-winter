"""Build PBR and alpha maps in the staging directory of forest-import.mjs.
The source glTF and JPGs must match the corresponding Poly Haven metadata.
"""
from pathlib import Path
import hashlib,subprocess,json,sys
root=Path.cwd()
out=Path(sys.argv[1]).resolve()
def verified(path,spec):
    if not path.exists():
        subprocess.run(['curl','-fsSL','--retry','2','--max-time','60','-H','User-Agent: ECHO Game CC0 asset preparation',spec['url'],'-o',str(path)],check=True)
    if hashlib.md5(path.read_bytes()).hexdigest()!=spec['md5']:
        raise ValueError(path)
    return str(path)
def subject(key,name,alpha=False):
    folder=root/name
    meta=json.loads((root/(name+'.json')).read_text())
    gltf=meta['gltf']['1k']['gltf']
    source=lambda s:verified(folder/s,gltf['include'][s])
    coat=['convert',source('textures/'+name+'_diff_1k.jpg')]
    if alpha:
        opacity=verified(folder/'opacity.jpg',meta['Alpha']['1k']['jpg'])
        coat += [opacity,'-alpha','off','-compose','CopyOpacity','-composite']
    for small in [False,True]:
        path=out/('low' if small else '')
        subprocess.run(coat+['-resize','512x' if small else '1024x','-strip','-quality','88',str(path/(key+'.webp'))],check=True)
    if not alpha:
        normal=source('textures/'+name+'_nor_gl_1k.jpg')
        subprocess.run(['convert',normal,'-resize','768x','-quality','89',str(out/(key+'-n.webp'))],check=True)
        arm=source('textures/'+name+'_arm_1k.jpg')
        subprocess.run(['convert',arm,'-resize','512x','-quality','84',str(out/(key+'-r.webp'))],check=True)
    print('OK',key)
for k,s in [('supply','wooden_military_crate'),('stove','barrel_03'),('medic','medical_box'),('case','ammo_box')]:
    subject(k,s)
for k,s in [('dock','weed_plant_02'),('nettle','nettle_plant')]:
    subject(k,s,True)

"""Read the owner's alternate doctortex FBX in Blender, with no embedded scripts.
Only garment vertices, four influences, UV seams and rest pivots are exported.
All distances below use centimetres in an upright right-handed, Y-up frame.
"""
import bpy, hashlib, json, sys
from pathlib import Path

src,dst = map(Path,sys.argv[sys.argv.index('--')+1:])
expected = '9aabd72b9a36da355c32ef81ec03bfddc44be26b4c8e6867e59a3454774ac50e'
assert hashlib.sha256(src.read_bytes()).hexdigest()==expected
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=str(src),use_anim=False,use_image_search=False)
items=bpy.context.scene.objects
arm,=[o for o in items if o.type=='ARMATURE']
def xyz(p):
    return [round(v*100,6) for v in (p.x,p.z,-p.y)]
bones={bone.name:xyz(arm.matrix_world@bone.head_local) for bone in arm.data.bones}
assert len(bones)==68 and bones['LeftArm'][0]>bones['RightArm'][0]
names=list(bones)
result={'points':bones,'names':names,'parts':[],'source':expected}
for material in ['Topmat','Bottommat']:
    obj,=[o for o in items if o.type=='MESH' and o.data.materials[0].name==material]
    data=obj.data
    coords=data.uv_layers.active.data
    data.calc_loop_triangles()
    corners={}
    part={'POSITION':[],'TEXCOORD_0':[],'JOINTS_0':[],'WEIGHTS_0':[],'indices':[]}
    for triangle in data.loop_triangles:
        for loop in triangle.loops:
            k=data.loops[loop].vertex_index
            v=data.vertices[k]
            uv=tuple(round(x,7) for x in coords[loop].uv)
            key=(k,uv)
            if key not in corners:
                corners[key]=len(corners)
                part['POSITION'].append(xyz(obj.matrix_world@v.co))
                part['TEXCOORD_0'].append([uv[0],1-uv[1]])
                groups=sorted(((g.weight,names.index(obj.vertex_groups[g.group].name))
                               for g in v.groups if g.weight>0),reverse=True)[:4]
                total=sum(w for w,_ in groups)
                assert total>.80
                groups+=[(0,0)]*(4-len(groups))
                part['JOINTS_0'].append([j for _,j in groups])
                part['WEIGHTS_0'].append([w/total for w,_ in groups])
            part['indices'].append([corners[key]])
    result['parts'].append(part)
    print(material,len(corners),'vertices',len(part['indices'])//3,'triangles')
print({k:bones[k] for k in ('Hips','RightLeg','LeftArm','LeftForeArm','LeftHand','Neck')})
dst.write_text(json.dumps(result,separators=(',',':'))+'\n')

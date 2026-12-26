"""Read the CC0 artist file via Blender. No source scene or user script is run.

blender --background --factory-startup --disable-autoexec --python-exit-code 1 \
  --python tools/npc/kit-import.py -- military_character_kit_1.1.blend /tmp/kit.npz
"""
from pathlib import Path
import hashlib
import sys
import bpy
import numpy as np

source, result = [Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:]]
if hashlib.sha256(source.read_bytes()).hexdigest() != '4cc1ab185058ea4a253074d10a5b3e4e9ec7f111b0c02bcb47c20b964212c01a':
    raise SystemExit('Expected BlendSwap 27959, Military Character Kit 1.1')
bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
graph = bpy.context.evaluated_depsgraph_get()
pack = {}
for obj in bpy.data.objects:
    if obj.type != 'MESH':
        continue
    model = obj.evaluated_get(graph)
    mesh = model.to_mesh()
    if not mesh.polygons:
        model.to_mesh_clear()
        continue
    # Bake the artist's object hierarchy and scale. Face local +Z, up +Y.
    mesh.calc_loop_triangles()
    points = np.zeros(3*len(mesh.vertices), np.float32)
    tri = np.zeros(3*len(mesh.loop_triangles), np.int32)
    material = np.zeros(len(mesh.loop_triangles), np.int32)
    mesh.vertices.foreach_get('co', points)
    mesh.loop_triangles.foreach_get('vertices', tri)
    mesh.loop_triangles.foreach_get('material_index', material)
    matrix = np.array(model.matrix_world)
    world = (points.reshape(-1, 3) @ matrix[:3, :3].T + matrix[:3, 3])
    triangles = tri.reshape(-1, 3)
    if np.linalg.det(matrix[:3, :3]) < 0:
        triangles = triangles[:, [0, 2, 1]]
    pack[obj.name+'.p'] = np.column_stack((world[:, 0], world[:, 2], -world[:, 1]))*1000
    pack[obj.name+'.f'] = triangles
    slots = [s.name for s in obj.material_slots] or ['']
    pack[obj.name+'.m'] = np.array(slots)[material]
    model.to_mesh_clear()
np.savez(result, **pack)
print('Imported', len(pack)//3, 'nonempty meshes on Blender', bpy.app.version_string)

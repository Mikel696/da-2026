# Soldado animado: cuerpo MakeHuman (MPFB) + movimientos CC0 de Quaternius (Universal Animation Library 1 y 2) pasados a su
# esqueleto. Para cada hueso emparejado se copia la orientación en el mundo del hueso de la biblioteca, corregida por la
# diferencia que tienen los dos esqueletos en una pose común (la T de la biblioteca). La cadera además se traslada, escalada
# a la altura del soldado. Exporta .glb con malla, esqueleto y un clip por movimiento.
# Uso: blender.exe -b --python animar.py -- <variante.json> <salida.glb>
import bpy, sys, os, json
from mathutils import Matrix, Vector
from bl_ext.user_default.mpfb.services.humanservice import HumanService

D = r'F:\Herramientas\soldados\blender\blender-4.5.17-windows-x64\portable\extensions\.user\user_default\mpfb\data'
UAL = {1: r'F:\Herramientas\soldados\animaciones\ual1\Animation Library[Standard]\Godot\AnimationLibrary_Godot_Standard.glb',
       2: r'F:\Herramientas\soldados\animaciones\ual2\Universal Animation Library 2 [Standard]\Unreal-Godot\UAL2_Standard.glb'}
args = sys.argv[sys.argv.index('--') + 1:]
v, OUT = json.load(open(args[0], encoding='utf-8')), args[1]
ruta = lambda *p: os.path.join(D, *p)
CLIPS = v.get('clips', [[1, 'Idle_Loop'], [1, 'Walk_Loop']])

# Hueso MPFB → (nombre en UAL1, nombre en UAL2)
MAPA = [('root', 'DEF-hips', 'pelvis'), ('spine05', 'DEF-spine.001', 'spine_01'), ('spine03', 'DEF-spine.002', 'spine_02'), ('spine01', 'DEF-spine.003', 'spine_03'),
        ('neck01', 'DEF-neck', 'neck_01'), ('head', 'DEF-head', 'Head')]
for L, l in (('L', 'l'), ('R', 'r')):
    MAPA += [(f'clavicle.{L}', f'DEF-shoulder.{L}', f'clavicle_{l}'), (f'upperarm01.{L}', f'DEF-upper_arm.{L}', f'upperarm_{l}'), (f'lowerarm01.{L}', f'DEF-forearm.{L}', f'lowerarm_{l}'),
             (f'wrist.{L}', f'DEF-hand.{L}', f'hand_{l}'), (f'upperleg01.{L}', f'DEF-thigh.{L}', f'thigh_{l}'), (f'lowerleg01.{L}', f'DEF-shin.{L}', f'calf_{l}'), (f'foot.{L}', f'DEF-foot.{L}', f'foot_{l}')]
    for k, (u1, u2) in enumerate((('thumb', 'thumb'), ('f_index', 'index'), ('f_middle', 'middle'), ('f_ring', 'ring'), ('f_pinky', 'pinky')), 1):
        for s in (1, 2, 3):
            MAPA.append((f'finger{k}-{s}.{L}', f'DEF-{u1}.0{s}.{L}', f'{u2}_0{s}_{l}'))

# ───── El soldado (igual que la versión fija: cuerpo, piel, ropa teñida, casco) ─────
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
macro = {'gender': v.get('genero', 1.0), 'age': v.get('edad', 0.5), 'muscle': v.get('musculo', 0.65), 'weight': v.get('peso', 0.5), 'proportions': v.get('proporcion', 0.6),
         'height': v.get('alto', 0.55), 'cupsize': 0.5, 'firmness': 0.5, 'race': v.get('origen', {'asian': 0.0, 'caucasian': 1.0, 'african': 0.0})}
bm = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=macro)
piel = v.get('piel', 'young_caucasian_male')
HumanService.set_character_skin(ruta('skins', piel, piel + '.mhmat'), bm, skin_type='MAKESKIN')
B = HumanService.add_builtin_rig(bm, 'default')
for tipo, carpeta, nombre in [('Eyes', 'eyes', 'low-poly'), ('Eyebrows', 'eyebrows', v.get('cejas', 'eyebrow001')), ('Eyelashes', 'eyelashes', 'eyelashes01')] + \
        [('Clothes', 'clothes', c) for c in v.get('ropa', ['male_casualsuit01', 'shoes04', 'mrgreaterthan_m1_helmet'])]:
    HumanService.add_mhclo_asset(ruta(carpeta, nombre, nombre + '.mhclo'), bm, asset_type=tipo, subdiv_levels=0, material_type='MAKESKIN', interpolate_weights=True, import_weights=False)

import numpy as np
def tenir(mat, rgb, contraste=1.15):
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and 'normal' not in n.image.name.lower():
            img = n.image; px = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
            lum = px[:, 0] * 0.3 + px[:, 1] * 0.59 + px[:, 2] * 0.11; lum = np.clip((lum - lum.mean()) * contraste + 0.5, 0, 1)
            px[:, :3] = np.clip(lum[:, None] * np.array(rgb, dtype=np.float32) * 2.0, 0, 1); img.pixels[:] = px.ravel(); img.update()

mallas = [o for o in bpy.data.objects if o.type == 'MESH']
for o in mallas:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if o.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > 12000 and 'helmet' in o.name.lower():
        d = o.modifiers.new('aligerar', 'DECIMATE'); d.ratio = v.get('aligerar_casco', 20000) / n; d.use_collapse_triangulate = True
        bpy.ops.object.modifier_move_to_index(modifier=d.name, index=0); bpy.ops.object.modifier_apply(modifier=d.name)
    for m in [m for m in o.modifiers if m.type == 'MASK']: bpy.ops.object.modifier_apply(modifier=m.name)   # en reposo: el esqueleto queda
    if 'helmet' in o.name.lower():
        # Rígido, pero con el reparto promedio de la coronilla (cabeza y cuello): solo en «head» se adelantaba sobre la cara al
        # doblar el cuello, y con los pesos interpolados se rasgaba.
        huesos = {b.name for b in B.data.bones}; zs = [v.co.z for v in bm.data.vertices]; alto = max(zs); suma = {}; n = 0
        for vv in bm.data.vertices:
            if vv.co.z < alto - 0.12: continue
            n += 1
            for ge in vv.groups:
                nombre = bm.vertex_groups[ge.group].name
                if nombre in huesos: suma[nombre] = suma.get(nombre, 0) + ge.weight
        prom = {k: w / n for k, w in suma.items() if w / n > 0.02}; tot = sum(prom.values())
        for g in list(o.vertex_groups): o.vertex_groups.remove(g)
        todos = list(range(len(o.data.vertices)))
        for k, w in prom.items(): o.vertex_groups.new(name=k).add(todos, w / tot, 'REPLACE')
        print('CASCO', {k: round(w / tot, 2) for k, w in prom.items()})
    for mat in o.data.materials:
        if not mat or not mat.node_tree: continue
        if 'casualsuit' in mat.name or 'worksuit' in mat.name: tenir(mat, v.get('uniforme', [0.36, 0.39, 0.26]))
        if 'shoes' in mat.name: tenir(mat, [0.2, 0.19, 0.17], 1.0)
        if 'eyebrow' not in mat.name and 'eyelash' not in mat.name:
            for nd in mat.node_tree.nodes:
                if nd.type == 'BSDF_PRINCIPLED':
                    for l in list(nd.inputs['Alpha'].links): mat.node_tree.links.remove(l)
                    nd.inputs['Alpha'].default_value = 1.0
for img in bpy.data.images:
    w, h = img.size; tope = v.get('textura', 1024)
    if w > tope: img.scale(tope, max(1, round(h * tope / w)))

# ───── Pasar los movimientos ─────
def importar(ruta_glb):
    antes = set(bpy.data.objects); acciones = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=ruta_glb)
    nuevos = [o for o in bpy.data.objects if o not in antes]; A = [o for o in nuevos if o.type == 'ARMATURE'][0]
    for o in nuevos:
        if o.type == 'MESH': bpy.data.objects.remove(o, do_unlink=True)
    return A, [a for a in bpy.data.actions if a not in acciones]

orden = sorted(B.data.bones, key=lambda b: len(b.parent_recursive))
Rest = {b.name: b.matrix_local.copy() for b in B.data.bones}
for pb in B.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.matrix_basis = Matrix.Identity(4)
B.animation_data_create()
fps = bpy.context.scene.render.fps
hechos = []
for lib in sorted({c[0] for c in CLIPS}):
    A, acciones = importar(UAL[lib])
    mapa = {b: (u1 if lib == 1 else u2) for b, u1, u2 in MAPA if b in Rest and (u1 if lib == 1 else u2) in A.data.bones}
    WA = A.matrix_world
    restA = {a: (WA @ A.data.bones[a].matrix_local) for a in mapa.values()}
    # Pose común: los huesos emparejados del soldado se orientan como los de la biblioteca en su T.
    Mref = {}
    for b in orden:
        p = b.parent
        M = (Mref[p.name] @ Rest[p.name].inverted() @ Rest[b.name]) if p else Rest[b.name].copy()
        if b.name in mapa:
            a = A.data.bones[mapa[b.name]]; dA = ((WA @ a.tail_local) - (WA @ a.head_local)).normalized()
            dB = (M.to_3x3() @ Vector((0, 1, 0))).normalized(); q = dB.rotation_difference(dA)
            M = Matrix.Translation(M.to_translation()) @ (q.to_matrix() @ M.to_3x3()).to_4x4()
        Mref[b.name] = M
    O = {b: restA[a].to_quaternion().inverted() @ Mref[b].to_quaternion() for b, a in mapa.items()}
    cadA = restA[mapa['root']].to_translation(); escala = Rest['root'].to_translation().z / max(0.01, cadA.z)
    for _, nombre in [c for c in CLIPS if c[0] == lib]:
        act = next((a for a in acciones if a.name.split('|')[-1] == nombre or a.name == nombre), None)
        if not act: print('FALTA_CLIP', nombre); continue
        A.animation_data.action = act; f0, f1 = int(act.frame_range[0]), int(act.frame_range[1])
        muestras = []
        for f in range(f0, f1 + 1):
            bpy.context.scene.frame_set(f)
            muestras.append({b: (WA @ A.pose.bones[a].matrix) for b, a in mapa.items()})
        nueva = bpy.data.actions.new(nombre); nueva.use_fake_user = True; B.animation_data.action = nueva
        for i, mA in enumerate(muestras):
            M = {}
            for b in orden:
                p = b.parent; base = (M[p.name] @ Rest[p.name].inverted() @ Rest[b.name]) if p else Rest[b.name].copy()
                if b.name in mA:
                    loc = base.to_translation()
                    if b.name == 'root': loc = Rest['root'].to_translation() + (mA['root'].to_translation() - cadA) * escala
                    Mb = Matrix.Translation(loc) @ (mA[b.name].to_quaternion() @ O[b.name]).to_matrix().to_4x4()
                else: Mb = base
                M[b.name] = Mb
                if b.name in mA:
                    pb = B.pose.bones[b.name]
                    pb.matrix_basis = (Rest[b.name].inverted() @ Rest[p.name] @ M[p.name].inverted() @ Mb) if p else Rest[b.name].inverted() @ Mb
                    pb.keyframe_insert('rotation_quaternion', frame=i + 1, group=b.name)
                    if b.name == 'root': pb.keyframe_insert('location', frame=i + 1, group=b.name)
        tr = B.animation_data.nla_tracks.new(); tr.name = nombre; tr.strips.new(nombre, 1, nueva); tr.mute = True
        B.animation_data.action = None
        for pb in B.pose.bones: pb.matrix_basis = Matrix.Identity(4)
        hechos.append(f'{nombre}:{len(muestras)}')
    for a in acciones: bpy.data.actions.remove(a)
    bpy.data.objects.remove(A, do_unlink=True)
print('CLIPS', ' '.join(hechos), 'fps', fps)

bpy.ops.object.select_all(action='DESELECT')
for o in mallas: o.select_set(True)
B.select_set(True); bpy.context.view_layer.objects.active = B
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_skins=True, export_animations=True,
                          export_animation_mode='NLA_TRACKS', export_morph=False, export_image_format='WEBP', export_image_quality=82, export_yup=True,
                          export_cameras=False, export_lights=False, export_force_sampling=False, export_optimize_animation_size=True,
                          export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=14,
                          export_draco_normal_quantization=10, export_draco_texcoord_quantization=12, export_draco_generic_quantization=12)
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in mallas)
print('SOLDADO_OK', OUT, 'triangulos', tris, 'bytes', os.path.getsize(OUT))

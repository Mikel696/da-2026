# Arma un soldado con MPFB (MakeHuman en Blender) y lo exporta a .glb estático y liviano para la web.
# Uso: blender.exe -b --python soldado.py -- <variante.json> <salida.glb>   (variantes en variantes.json; ver LEEME.md)
import bpy, sys, os, json
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.animationservice import AnimationService

D = r'F:\Herramientas\soldados\blender\blender-4.5.17-windows-x64\portable\extensions\.user\user_default\mpfb\data'
args = sys.argv[sys.argv.index('--') + 1:]
v, OUT = json.load(open(args[0], encoding='utf-8')), args[1]   # la variante va en un .json (PowerShell se come las comillas)
ruta = lambda *p: os.path.join(D, *p)

for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)

macro = {'gender': v.get('genero', 1.0), 'age': v.get('edad', 0.5), 'muscle': v.get('musculo', 0.65), 'weight': v.get('peso', 0.5),
         'proportions': v.get('proporcion', 0.6), 'height': v.get('alto', 0.55), 'cupsize': 0.5, 'firmness': 0.5,
         'race': v.get('origen', {'asian': 0.0, 'caucasian': 1.0, 'african': 0.0})}
bm = HumanService.create_human(mask_helpers=True, detailed_helpers=True, extra_vertex_groups=True, feet_on_ground=True, scale=0.1, macro_detail_dict=macro)
piel = v.get('piel', 'young_caucasian_male')
HumanService.set_character_skin(ruta('skins', piel, piel + '.mhmat'), bm, skin_type='MAKESKIN')
rig = HumanService.add_builtin_rig(bm, 'default')   # primero el esqueleto: así la ropa se engancha a él y sigue la pose
for tipo, carpeta, nombre in [('Eyes', 'eyes', 'low-poly'), ('Eyebrows', 'eyebrows', v.get('cejas', 'eyebrow001')), ('Eyelashes', 'eyelashes', 'eyelashes01')] + \
        [('Clothes', 'clothes', c) for c in v.get('ropa', ['male_casualsuit01', 'shoes04', 'mrgreaterthan_m1_helmet'])]:
    # Pesos copiados del cuerpo (interpolados), no los que trae la prenda: con los suyos la manga subía cuando el brazo bajaba.
    HumanService.add_mhclo_asset(ruta(carpeta, nombre, nombre + '.mhclo'), bm, asset_type=tipo, subdiv_levels=0, material_type='MAKESKIN',
                                 interpolate_weights=True, import_weights=v.get('pesos_prenda', False))
if v.get('pose'):   # las poses .bvh de MakeHuman son para el esqueleto «default»
    AnimationService.import_bvh_file_as_pose(rig, ruta('poses', v['pose'], v['pose'] + '.bvh'))
    # La pose trae desplazamientos y escalas por hueso que estiran los dedos: solo se quedan las rotaciones (y la cadera).
    raiz = rig.pose.bones[0].name
    for pb in rig.pose.bones:
        if pb.name != raiz: pb.location = (0, 0, 0)
        pb.scale = (1, 1, 1)
        if any(k in pb.name.lower() for k in ('finger', 'thumb', 'metacarpal')) and v.get('manos_quietas', True): pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0)
    if rig.animation_data: rig.animation_data_clear()
# Pose propia: giros de huesos en el espacio del esqueleto (Z arriba, el soldado mira a -Y), alrededor de la cabeza del hueso.
import math
from mathutils import Matrix, Vector
bpy.context.view_layer.update()
for nombre, eje, grados in v.get('huesos', []):
    pb = rig.pose.bones[nombre]; h = pb.head.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(grados), 4, Vector(eje)) @ Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
bpy.context.scene.frame_set(1); bpy.context.view_layer.update()

import numpy as np
def tenir(mat, rgb, contraste=1.15):
    """Uniforme: la textura de la ropa pasa a gris (conserva costuras, pliegues y tela) y se tiñe del color pedido."""
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and 'normal' not in n.image.name.lower():
            img = n.image; px = np.array(img.pixels[:], dtype=np.float32).reshape(-1, 4)
            lum = px[:, 0] * 0.3 + px[:, 1] * 0.59 + px[:, 2] * 0.11; lum = np.clip((lum - lum.mean()) * contraste + 0.5, 0, 1)
            px[:, :3] = np.clip(lum[:, None] * np.array(rgb, dtype=np.float32) * 2.0, 0, 1); img.pixels[:] = px.ravel(); img.update()

# Hornea la pose y la forma en la malla: sin esqueleto ni formas, el navegador solo dibuja triángulos.
mallas = [o for o in bpy.data.objects if o.type == 'MESH']
for o in mallas:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if o.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    n = sum(len(p.vertices) - 2 for p in o.data.polygons)
    if n > 12000 and 'helmet' in o.name.lower() and v.get('aligerar_casco', 0):   # el casco venía con 72 mil triángulos
        d = o.modifiers.new('aligerar', 'DECIMATE'); d.ratio = v['aligerar_casco'] / n; d.use_collapse_triangulate = True
    for mat in o.data.materials:
        if not mat or not mat.node_tree: continue
        if 'casualsuit' in mat.name or 'worksuit' in mat.name: tenir(mat, v.get('uniforme', [0.36, 0.39, 0.26]))
        if 'shoes' in mat.name: tenir(mat, [0.2, 0.19, 0.17], 1.0)
        if 'eyebrow' not in mat.name and 'eyelash' not in mat.name:   # opaco: la transparencia solo en cejas y pestañas
            for nd in mat.node_tree.nodes:
                if nd.type == 'BSDF_PRINCIPLED':
                    for l in list(nd.inputs['Alpha'].links): mat.node_tree.links.remove(l)
                    nd.inputs['Alpha'].default_value = 1.0
    for m in list(o.modifiers):
        try: bpy.ops.object.modifier_apply(modifier=m.name)
        except Exception as e: print('modificador no aplicado', o.name, m.name, e)
    o.parent = None
bpy.data.objects.remove(rig, do_unlink=True)
for img in bpy.data.images:
    w, h = img.size
    tope = v.get('textura', 1024)
    if w > tope: img.scale(tope, max(1, round(h * tope / w)))

bpy.ops.object.select_all(action='DESELECT')
for o in mallas: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_skins=False, export_animations=False,
                          export_morph=False, export_image_format='WEBP', export_image_quality=82, export_yup=True, export_cameras=False, export_lights=False)
tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in mallas)
print('SOLDADO_OK', OUT, 'objetos', len(mallas), 'triangulos', tris, 'bytes', os.path.getsize(OUT))

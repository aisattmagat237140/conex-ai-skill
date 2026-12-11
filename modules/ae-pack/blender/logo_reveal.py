"""CONEX AE pack: Blender 3D logo reveal (renders headless, transparent PNG frames).

Usage:
  blender -b -P scripts/blender/logo_reveal.py -- <config.json>

config.json (all colours from the client's theme.ts, hex):
{
  "text": "BRAND",                 # or "svg": "path/to/logo.svg" (flat logo, extruded)
  "font": "C:/path/Font-Bold.ttf",  # optional, brand font (TTF/OTF); text mode only
  "primary": "#1A1D24", "accent": "#3D8BFF", "paper": "#FFFFFF",
  "style": "chrome",               # chrome | brand-metal | glass
  "frames": 90, "fps": 30, "width": 1080, "height": 1920,
  "samples": 32, "out": "C:/.../frames/",   # folder; frames written as 0001.png ...
  "preview_frames": [45, 89]        # optional: render only these frames (look check)
}
"""
import bpy, json, sys, math
from mathutils import Vector

cfg = json.load(open(sys.argv[sys.argv.index("--") + 1], encoding="utf8"))
FR, FPS = cfg.get("frames", 90), cfg.get("fps", 30)


def rgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE"
sc.render.resolution_x, sc.render.resolution_y = cfg.get("width", 1080), cfg.get("height", 1920)
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, FR
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.view_settings.view_transform = "Standard"
try:
    sc.eevee.taa_render_samples = cfg.get("samples", 32)
    sc.eevee.use_raytracing = True
except Exception:
    pass

# ---------- world: dark studio, reflections come from emissive cards ----------
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
# studio gradient for reflections (hidden by transparent film): dark floor, accent band, bright top
wn = w.node_tree.nodes; wl = w.node_tree.links
tc = wn.new("ShaderNodeTexCoord"); sep = wn.new("ShaderNodeSeparateXYZ"); ramp = wn.new("ShaderNodeValToRGB")
wl.new(tc.outputs["Generated"], sep.inputs[0]); wl.new(sep.outputs["Z"], ramp.inputs[0])
el = ramp.color_ramp.elements
el[0].position, el[0].color = 0.35, rgb(cfg["primary"])
el[1].position, el[1].color = 0.62, rgb(cfg["paper"])
e2 = el.new(0.5); e2.color = rgb(cfg["accent"])
e3 = el.new(0.8); e3.color = rgb(cfg["primary"])
wl.new(ramp.outputs[0], wn["Background"].inputs[0])
wn["Background"].inputs[1].default_value = 1.2


def card(name, loc, rot, size, color, strength):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1)
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = rgb(color); e.inputs[1].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], out.inputs[0])
    o.data.materials.append(m)
    return o


card("KeyTop", (0, -2, 6), (math.radians(20), 0, 0), (14, 3), cfg["paper"], 6)
card("RimL", (-7, 1, 1), (0, math.radians(90), math.radians(10)), (8, 4), cfg["accent"], 8)
card("RimR", (7, 1, 0), (0, math.radians(-90), 0), (8, 3), cfg["paper"], 3)
card("Floor", (0, -1, -10), (0, 0, 0), (16, 10), cfg["accent"], 1.5)
card("Front", (0, -22, 2), (math.radians(90), 0, 0), (18, 8), cfg["paper"], 2.5)
sweep = card("Sweep", (-12, -6, 0.5), (math.radians(90), 0, math.radians(-15)), (1.2, 10), cfg["paper"], 25)
sweep.visible_camera = False  # crosses in front of the logo: reflections only

# ---------- material ----------
style = cfg.get("style", "chrome")
mat = bpy.data.materials.new("Logo"); mat.use_nodes = True
b = mat.node_tree.nodes["Principled BSDF"]
if style == "glass":
    b.inputs["Base Color"].default_value = rgb(cfg["paper"])
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.05
    b.inputs["IOR"].default_value = 1.45
    b.inputs["Coat Weight"].default_value = 1.0
elif style == "brand-metal":
    b.inputs["Base Color"].default_value = rgb(cfg["accent"])
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.22
    b.inputs["Coat Weight"].default_value = 0.6
else:  # chrome
    b.inputs["Base Color"].default_value = rgb(cfg["paper"])
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.16
    b.inputs["Coat Weight"].default_value = 0.5
side = bpy.data.materials.new("Side"); side.use_nodes = True
sb = side.node_tree.nodes["Principled BSDF"]
sb.inputs["Base Color"].default_value = rgb(cfg["accent"]); sb.inputs["Metallic"].default_value = 1.0; sb.inputs["Roughness"].default_value = 0.3

# ---------- geometry: text or svg -> mesh, split into pieces ----------
if cfg.get("svg"):
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=cfg["svg"])
    curves = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]
    for c in curves:
        c.data.extrude = 0.004; c.data.bevel_depth = 0.0006
    bpy.ops.object.select_all(action="DESELECT")
    for c in curves: c.select_set(True)
    bpy.context.view_layer.objects.active = curves[0]
    bpy.ops.object.join()
    logo = bpy.context.object
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    logo.location = (0, 0, 0); logo.rotation_euler = (math.radians(90), 0, 0)
else:
    bpy.ops.object.text_add(location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    logo = bpy.context.object
    logo.data.body = cfg.get("text", "BRAND")
    if cfg.get("font"):
        logo.data.font = bpy.data.fonts.load(cfg["font"])
    logo.data.align_x = "CENTER"; logo.data.align_y = "CENTER"
    logo.data.extrude = 0.18; logo.data.bevel_depth = 0.025; logo.data.bevel_resolution = 4

logo.data.materials.clear(); logo.data.materials.append(mat); logo.data.materials.append(side)
try:
    logo.data.bevel_mode = logo.data.bevel_mode  # keep
except Exception:
    pass
bpy.ops.object.select_all(action="DESELECT"); logo.select_set(True); bpy.context.view_layer.objects.active = logo
bpy.ops.object.convert(target="MESH")
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.context.view_layer.update()
k = cfg.get("logo_width", 4.0) / max(logo.dimensions.x, 1e-6)
logo.scale = (k, k, k); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
# extrude sides get the accent material
for poly in logo.data.polygons:
    poly.material_index = 0 if abs(poly.normal.y) > 0.5 else 1
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.remove_doubles(threshold=0.0005); bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.mesh.separate(type="LOOSE")
# glue leftovers (holes, caps, dots) onto the glyph they sit in, by x-range overlap
parts = list(bpy.context.selected_objects)
def xr(o):
    xs = [(o.matrix_world @ Vector(v)).x for v in o.bound_box]; return min(xs), max(xs)
parts.sort(key=lambda o: -(xr(o)[1] - xr(o)[0]))
groups = []
for o in parts:
    a, b2 = xr(o)
    for g in groups:
        ga, gb = g[0]
        if min(b2, gb) - max(a, ga) > 0.5 * (b2 - a):
            g[1].append(o); break
    else:
        groups.append([(a, b2), [o]])
for g in groups:
    if len(g[1]) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for o in g[1]: o.select_set(True)
        bpy.context.view_layer.objects.active = g[1][0]; bpy.ops.object.join()
bpy.ops.object.select_all(action="DESELECT")
for g in groups: g[1][0].select_set(True)
pieces = sorted([o for o in bpy.context.selected_objects], key=lambda o: sum((o.matrix_world @ Vector(v)).x for v in o.bound_box) / 8)

# ---------- animation: pieces flip up with stagger, overshoot settle ----------
prefs = bpy.context.preferences.edit
prefs.keyframe_new_interpolation_type = "BACK"  # auto easing for BACK = ease out (overshoot then settle)
for i, o in enumerate(pieces):
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    rest_loc, start = o.location.copy(), 4 + i * 3
    o.location = rest_loc + Vector((0, 1.5, -2.2)); o.rotation_euler = (math.radians(-100), 0, math.radians(8)); o.scale = (0.2, 0.2, 0.2)
    for p in ("location", "rotation_euler", "scale"): o.keyframe_insert(p, frame=start)
    o.location = rest_loc; o.rotation_euler = (0, 0, 0); o.scale = (1, 1, 1)
    for p in ("location", "rotation_euler", "scale"): o.keyframe_insert(p, frame=start + 22)

prefs.keyframe_new_interpolation_type = "BEZIER"
# whole logo slowly turns during the hold (parented to an empty)
bpy.ops.object.empty_add(location=(0, 0, 0)); rig = bpy.context.object
for o in pieces: o.parent = rig
rig.rotation_euler = (0, 0, math.radians(-14)); rig.keyframe_insert("rotation_euler", frame=1)
rig.rotation_euler = (0, 0, math.radians(6)); rig.keyframe_insert("rotation_euler", frame=FR)

# light sweep crosses after the build -> specular streak
sweep.location.x = -12; sweep.keyframe_insert("location", frame=int(FR * 0.4))
sweep.location.x = 12; sweep.keyframe_insert("location", frame=int(FR * 0.85))

# real area lights: highlights on the metal faces
def area(loc, rot, size, color, power):
    bpy.ops.object.light_add(type="AREA", location=loc, rotation=rot)
    l = bpy.context.object; l.data.shape = "RECTANGLE"; l.data.size, l.data.size_y = size
    l.data.color = rgb(color)[:3]; l.data.energy = power; return l
area((0, -8, 5), (math.radians(60), 0, 0), (10, 2), cfg["paper"], 1500)
area((-6, -4, -2), (math.radians(100), 0, math.radians(-50)), (4, 4), cfg["accent"], 1200)
area((6, -3, 1), (math.radians(90), 0, math.radians(55)), (3, 6), cfg["paper"], 600)
# reflection probe: lets EEVEE reflect the off-screen light cards
bpy.ops.object.lightprobe_add(type="SPHERE", location=(0, 0, 0))
pr = bpy.context.object; pr.data.influence_distance = 12
# ---------- camera: slow push-in ----------
bpy.ops.object.camera_add(location=(0, -15, 0.6), rotation=(math.radians(88), 0, 0))
cam = bpy.context.object; sc.camera = cam; cam.data.lens = 35; cam.data.sensor_fit = "VERTICAL"
cam.keyframe_insert("location", frame=1); cam.location.y = -12; cam.keyframe_insert("location", frame=FR)
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 12.5; cam.data.dof.aperture_fstop = 4.0

# ---------- render ----------
out = cfg["out"].rstrip("/\\") + "/"
pf = cfg.get("preview_frames")
if pf:
    for f in pf:
        sc.frame_set(f); sc.render.filepath = f"{out}{f:04d}.png"; bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath = out
    bpy.ops.render.render(animation=True)

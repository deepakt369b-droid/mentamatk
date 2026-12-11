# Single-shot Blender build of mentamark-globe.glb (v3).
# Text arc-wrapping is computed manually (no SimpleDeform): after the curve is
# converted to a mesh, each vertex is mapped from flat upright text space onto
# a cylinder (x -> angle, z -> height, y -> depth), which is exact and deterministic.
import bpy
import math
import os
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")

BASE = r"C:/Users/DK/Desktop/Template 2"
SCRIPTS = BASE + "/scripts/globe"
TEX = SCRIPTS + "/textures"
OUT_DIR = BASE + "/src/assets/models"
OUT_GLB = OUT_DIR + "/mentamark-globe.glb"

GLOBE_R = 1.0


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def load_tex(path):
    img = bpy.data.images.load(path)
    img.name = os.path.basename(path).replace(".png", "")
    return img


def make_material(name, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        if "Metallic" in bsdf.inputs:
            bsdf.inputs["Metallic"].default_value = kw.get("metallic", 0.9)
        if "Roughness" in bsdf.inputs:
            bsdf.inputs["Roughness"].default_value = kw.get("roughness", 0.26)
    return m, bsdf


def setup_globe_textures(mat, bsdf):
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links

    nColor = nodes.new("ShaderNodeTexImage")
    nColor.image = load_tex(TEX + "/grid.png")
    nColor.name = "nColor"

    nRelief = nodes.new("ShaderNodeTexImage")
    nRelief.image = load_tex(TEX + "/relief.png")
    nRelief.name = "nRelief"
    nRelief.image.colorspace_settings.name = "Non-Color"

    nBump = nodes.new("ShaderNodeBump")
    nBump.name = "nBump"
    nBump.inputs["Strength"].default_value = 0.28
    nBump.inputs["Distance"].default_value = 0.012

    links.new(nColor.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(nRelief.outputs["Color"], nBump.inputs["Height"])
    links.new(nBump.outputs["Normal"], bsdf.inputs["Normal"])


def shade_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def build_globe():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=64, radius=GLOBE_R, location=(0, 0, 0))
    globe = bpy.context.active_object
    globe.name = "Globe"
    mat, bsdf = make_material("GlobeBrushedSilver", metallic=0.90, roughness=0.26)
    setup_globe_textures(mat, bsdf)
    globe.data.materials.append(mat)
    if not globe.data.uv_layers:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.uv.sphere_project()
        bpy.ops.object.mode_set(mode="OBJECT")
    shade_smooth(globe)
    return globe



def join_all(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    obj.data.name = name + "Data"
    return obj


def import_svg_flat(path, name, target_w, extrude, bevel):
    """Import SVG glyphs, join, stand upright facing +Y, scale to target width,
    then set extrude/bevel in SCALED units so depth stays constant regardless
    of the SVG's import scale. Returns a centered MESH with transforms applied."""
    import mathutils
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=path)
    new_objs = [o for o in bpy.data.objects if o not in before]
    assert new_objs, f"SVG import failed for {path}"
    obj = join_all(new_objs, name)

    # SVG lies in XY plane: stand it upright so text width spans X and faces +Y.
    obj.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.update()

    # Convert to a thin flat mesh first (no extrude yet)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Scale + center in object space
    w = max(v.co.x for v in obj.data.vertices) - min(v.co.x for v in obj.data.vertices)
    s = target_w / w
    obj.scale = (s, s, s)
    bpy.context.view_layer.update()
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    for v in obj.data.vertices:
        v.co = mathutils.Vector((v.co.x - (min(xs) + max(xs)) / 2, v.co.y - (min(ys) + max(ys)) / 2, v.co.z - (min(zs) + max(zs)) / 2))

    # Now add depth: solidify in scaled units (constant because scale is applied)
    solid = obj.modifiers.new("Solid", "SOLIDIFY")
    solid.thickness = extrude
    solid.offset = 1.0  # grow toward +y (behind the letter faces)
    bev = obj.modifiers.new("Bevel", "BEVEL")
    bev.width = bevel
    bev.segments = 2
    bev.limit_method = "ANGLE"
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier="Solid")
    bpy.ops.object.modifier_apply(modifier="Bevel")
    bpy.ops.object.shade_smooth()
    return obj


def wrap_on_cylinder(obj, radius, z_center):
    """Exact cylindrical arc wrap: flat upright text (x = width, z = height,
    y = extrude depth) maps onto a Y-axis cylinder of `radius` centered at origin.
    glTF yup export maps Blender -Y -> glTF +Z (the default camera direction), so
    the arc wraps around -Y: the wordmark center faces -Y in Blender, which faces
    the viewer after export with left-to-right reading order preserved."""
    import mathutils
    mw = obj.matrix_world
    mesh = obj.data
    for v in mesh.vertices:
        w = mw @ v.co
        ang = -w.x / radius
        # Solidify grew +y (behind faces). Front face y ~ 0 -> r = radius;
        # back wall y ~ extrude -> r = radius - extrude (carved inward).
        r = radius - w.y
        v.co = mathutils.Vector((math.sin(ang) * r, -math.cos(ang) * r, w.z + z_center))
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    mesh.validate(); mesh.update()



def main():
    clear_scene()
    build_globe()

    os.makedirs(OUT_DIR, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_jpeg_quality=85,
        export_extras=False,
    )
    size = os.path.getsize(OUT_GLB) / 1024
    print("GLB written:", OUT_GLB, f"{size:.0f} KB")
    for o in bpy.data.objects:
        print("obj:", o.name, o.type, "polys:", (len(o.data.polygons) if hasattr(o.data, "polygons") else "n/a"))


if __name__ == "__main__":
    main()

"""Build a fan of three teaching slides. Pass a destination GLB path after --."""

from math import cos, sin, tau, copysign
from pathlib import Path
import sys

import bpy

MEDIA = Path(__file__).resolve().parents[2] / "media"


def finish(name, color, roughness, opacity=1.0, metal=0.0):
    mat = bpy.data.materials.new(name)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    mat.use_backface_culling = True
    inputs = mat.node_tree.nodes.get("Principled BSDF").inputs
    inputs["Base Color"].default_value = (*color, 1.0)
    inputs["Roughness"].default_value = roughness
    inputs["Metallic"].default_value = metal
    inputs["Alpha"].default_value = opacity
    return mat


def slab(parent, title, center, dimensions, rounding, material):
    bpy.ops.mesh.primitive_cube_add(size=1)
    piece = bpy.context.object
    piece.name = title
    piece.parent = parent
    piece.location = center
    piece.scale = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    piece.data.materials.append(material)
    if not rounding:
        return
    bevel = piece.modifiers.new("Polished edge", "BEVEL")
    bevel.width = rounding
    bevel.segments = 5
    bevel.harden_normals = True
    bpy.ops.object.modifier_apply(modifier=bevel.name)


def section(parent, stain, index):
    # Rounded, slightly undulating sections. UVs sample three windows of one public field.
    points = [(0.6, 0, 0.081)]
    for i in range(160):
        t = tau * i / 160
        x = copysign(abs(cos(t)) ** 0.6, cos(t))
        y = copysign(abs(sin(t)) ** 0.73, sin(t))
        x += 0.021 * sin(9 * t + index) + 0.015 * cos(17 * t)
        y += 0.075 * sin(12 * t + index) + 0.044 * sin(29 * t) + 0.06 * cos(6 * t)
        points.append((0.60 + 1.86 * x, 0.69 * y, 0.081))
    mesh = bpy.data.meshes.new("Tissue section")
    mesh.from_pydata(points, [], [(0, i + 1, (i + 1) % 160 + 1) for i in range(160)])
    uvs = mesh.uv_layers.new()
    for loop in mesh.loops:
        x, y, _ = points[loop.vertex_index]
        uvs.data[loop.index].uv = ((x + 1.47) / 4.12, (y + 0.94 + index * 0.77) / 3.44)
    mesh.materials.append(stain)
    obj = bpy.data.objects.new("H&E", mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent


def build():
    glass = finish("Soda lime", (0.81, 0.94, 0.99), 0.13, 0.26, 0.07)
    cover = finish("Coverslip", (0.95, 0.89, 1.0), 0.08, 0.12)
    rim = finish("Cut glass", (0.48, 0.70, 0.75), 0.15, 0.84, 0.48)
    frost = finish("Frosted tab", (0.91, 0.86, 0.87), 0.52)
    ink = finish("Ink", (0.08, 0.025, 0.08), 0.43)
    stain = finish("H&E section", (1, 1, 1), 0.62)
    stain.use_backface_culling = False
    texture = stain.node_tree.nodes.new("ShaderNodeTexImage")
    texture.image = bpy.data.images.load(str(MEDIA / "he2.webp"))
    stain.node_tree.links.new(texture.outputs["Color"],
                              stain.node_tree.nodes.get("Principled BSDF").inputs["Base Color"])

    for i, angle in enumerate((-0.15, 0.03, 0.21)):
        parent = bpy.data.objects.new(f"Slide {i + 1}", None)
        bpy.context.collection.objects.link(parent)
        parent.rotation_euler.z = angle
        parent.location = (0, (i - 1) * 1.02, (i - 1) * 0.205)
        slab(parent, "Slide", (0, 0, 0), (6, 2.14, 0.15), 0.063, glass)
        for sign in (-1, 1):
            slab(parent, "Rim", (0, sign * 1.059, 0), (5.91, 0.024, 0.053), 0.011, rim)
            slab(parent, "End", (sign * 2.989, 0, 0), (0.024, 2.055, 0.053), 0.011, rim)
        slab(parent, "Frost", (-2.28, 0, 0.072), (1.29, 2.025, 0.028), 0.013, frost)
        tab = finish("Tab", [(0.38, 0.03, 0.16), (0.68, 0.08, 0.32), (0.85, 0.16, 0.34)][i], 0.39)
        slab(parent, "Stripe", (-2.82, 0, 0.089), (0.14, 2.0, 0.005), 0.002, tab)
        # A decorative hatch pattern, without any case identifier.
        for j in range(16):
            slab(parent, "Hatch", (-2.15, (j - 7.5) * 0.085, 0.089),
                 (0.48, (0.024, 0.054, 0.036)[j % 3], 0.005), 0, ink)
        section(parent, stain, i)
        slab(parent, "Cover", (0.60, 0, 0.119), (4.26, 1.94, 0.056), 0.025, cover)


if __name__ == "__main__":
    path = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.ops.export_scene.gltf(
        filepath=str(path), export_format="GLB", export_yup=True,
        export_image_format="JPEG", export_jpeg_quality=80, export_extras=False,
        export_animations=False, export_lights=False, export_cameras=False,
    )

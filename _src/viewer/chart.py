"""Build the illustrative ClinicoPath chart with Blender in background mode."""

import json
from math import cos, pi, sin
from pathlib import Path
import struct
import sys

import bpy


HEIGHTS = (.72, 1.38, 2.02, 2.62, 1.75, .86)
TINTS = ("48c2c5", "149fdc", "246ad0", "1039b5", "297fdc", "28b8c2")
BASE = -1.53


def linear(rgb):
    return tuple(((c / 255 + .055) / 1.055) ** 2.4 for c in bytes.fromhex(rgb))


def polish(name, color, roughness):
    material = bpy.data.materials.new(name)
    bsdf = material.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = .18
    return material


def build():
    # An opaque blue gradient with bright cut edges reads like polished glass
    # from either side, without intersecting transparent faces in WebGL.
    vertices, faces, colors = [], [], []
    points = []
    for index, (height, tint) in enumerate(zip(HEIGHTS, TINTS)):
        x = (index - 2.5) * 1.08
        rgb = linear(tint)
        top = BASE + height

        def add(dx, dy, z, weight, light):
            vertices.append((x + dx, dy, z))
            colors.append(tuple(min(1, value * weight + light) for value in rgb) + (1,))

        def join_rings(count):
            offset = len(vertices) - 2 * count
            for i in range(count):
                a, b = offset + i, offset + (i + 1) % count
                faces.append((a, b, b + count, a + count))

        # Four rounded corners per ring, with narrow reflective bevels at
        # both ends and a strip of cool color just above the lower edge.
        start = len(vertices)
        for z, inset, shade, light in (
            (BASE, .05, .54, 0), (BASE + .012, .017, 1, .19),
            (BASE + .047, 0, .58, .03), (BASE + .065, 0, .56, 0),
            (BASE + .105, 0, 1, .26), (BASE + height * .38, 0, 1, .085),
            (top - .065, 0, .81, 0), (top - .047, 0, .58, 0),
            (top - .012, .017, 1, .25), (top, .05, .87, .06),
        ):
            radius = .071 - inset
            for corner, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
                for k in range(5):
                    angle = (corner + k / 4) * pi / 2
                    add(.329 * sx + radius * cos(angle),
                        .229 * sy + radius * sin(angle), z,
                        shade * (.6, .52, .85, .48, 1)[k], light)
            if z != BASE:
                join_rings(20)
        faces.append(tuple(reversed(range(start, start + 20))))
        faces.append(tuple(range(len(vertices) - 20, len(vertices))))

        # Colored markers are centered on the curve at each sample.
        center = top + .30
        points.append((x, 0, center))
        for latitude in range(-6, 7):
            angle = latitude * pi / 13
            r = .148 * cos(angle)
            for k in range(20):
                azimuth = k * pi / 10
                add(r * cos(azimuth), r * sin(azimuth), center + .148 * sin(angle),
                    .70 - .30 * sin(angle), .16 * max(0, -sin(angle)))
            if latitude == -6:
                faces.append(tuple(reversed(range(len(vertices) - 20, len(vertices)))))
            else:
                join_rings(20)
        faces.append(tuple(range(len(vertices) - 20, len(vertices))))

    mesh = bpy.data.meshes.new("Columns and markers")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    color = mesh.color_attributes.new(name="Tint", type="BYTE_COLOR", domain="POINT")
    for entry, value in zip(color.data, colors):
        entry.color = value
    mesh.materials.append(polish("Polished sapphire", (1, 1, 1), .18))
    bpy.context.collection.objects.link(bpy.data.objects.new(mesh.name, mesh))

    arc = bpy.data.curves.new("Trend", "CURVE")
    arc.dimensions = "3D"
    arc.resolution_u = 12
    arc.bevel_depth = .018
    arc.bevel_resolution = 2
    spline = arc.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for node, coords in zip(spline.bezier_points, points):
        node.co = coords
        node.handle_left_type = node.handle_right_type = "AUTO"
    arc.materials.append(polish("Indigo", linear("10175e"), .25))
    line = bpy.data.objects.new(arc.name, arc)
    bpy.context.collection.objects.link(line)
    bpy.context.view_layer.objects.active = line
    line.select_set(True)
    bpy.ops.object.convert(target="MESH")


if __name__ == "__main__":
    target = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.ops.export_scene.gltf(
        filepath=str(target), export_format="GLB", export_yup=True,
        export_vertex_color="ACTIVE", export_normals=True, export_texcoords=False,
        export_animations=False, export_lights=False, export_cameras=False,
    )
    data = target.read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    asset = json.loads(data[20:20 + size])
    assert any("COLOR_0" in m["primitives"][0]["attributes"] for m in asset["meshes"])
    print(f"{len(asset['meshes'])} meshes, {len(asset['materials'])} materials, {len(data)} bytes")

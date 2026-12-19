"""Build a microscope objective in Blender. Supply the output GLB path after --."""

import json
from math import cos, sin, tau
from pathlib import Path
import struct
import sys

import bpy


def finish(name, color, metallic, roughness):
    """Use core glTF metallic-roughness materials. Colors are linear RGB."""
    material = bpy.data.materials.new(name)
    if bpy.app.version < (5, 0, 0):
        material.use_nodes = True
    material.use_backface_culling = True
    sockets = material.node_tree.nodes.get("Principled BSDF").inputs
    sockets["Base Color"].default_value = (*color, 1.0)
    sockets["Metallic"].default_value = metallic
    sockets["Roughness"].default_value = roughness
    return material


def part(name, material, points, faces):
    geometry = bpy.data.meshes.new(name)
    geometry.from_pydata(points, [], faces)
    geometry.materials.append(material)
    for polygon in geometry.polygons:
        polygon.use_smooth = True
    geometry.update()
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, geometry))


def lathe(name, material, profile, flutes=None):
    """Turn a section from the front pupil outwards and back along X.

    Each profile entry gives axial position and radius. An optional third
    coordinate sets the height of the grip flutes at that position.
    """
    n = len(flutes) if flutes else 96
    points, faces, previous = [], [], None
    for x, radius, *height in profile:
        start = len(points)
        if radius == 0:
            points.append((x, 0, 0))
            ring = [start] * n
        else:
            ring = range(start, start + n)
            for i in range(n):
                r = radius + (flutes[i] * height[0] if height else 0)
                a = tau * i / n
                points.append((x, r * cos(a), r * sin(a)))
        if previous is not None:
            for i in range(n):
                corners = (previous[i - 1], previous[i], ring[i], ring[i - 1])
                faces.append(tuple(dict.fromkeys(corners)))  # triangles at the poles
        previous = ring
    part(name, material, points, faces)


def mount_thread(material):
    """Sweep a rounded crest along a continuous helix, easing in at both ends."""
    turns, resolution, pitch = 7, 80, 0.064
    section = [
        (0, .737), (.008, .741), (.021, .768), (.025, .772),
        (.033, .772), (.037, .768), (.051, .741), (.057, .737),
    ]
    points, faces = [], []
    for i in range(turns * resolution + 1):
        a = tau * i / resolution
        fade = min(1, i / 18, (turns * resolution - i) / 18)
        for j, (dx, radius) in enumerate(section):
            r = .737 + (radius - .737) * fade
            k, m = len(points), len(section)
            points.append((1.448 + pitch * i / resolution + dx, r * cos(a), r * sin(a)))
            if i and j:
                faces.append((k - m - 1, k - 1, k, k - m))
    part("Mount thread", material, points, faces)


def build():
    silver = finish("Satin nickel", (.72, .73, .73), .89, .285)
    chrome = finish("Burnished edge", (.84, .85, .83), .94, .17)
    grip = finish("Machined alloy", (.69, .695, .66), .86, .23)
    mount = finish("Nickel brass", (.57, .51, .405), .92, .25)
    black = finish("Anodized graphite", (.052, .056, .061), .69, .31)
    seal = finish("Nonreflecting baffle", (.008, .011, .014), .12, .48)
    enamel = finish("Turquoise lacquer", (.004, .51, .49), .24, .2)
    coating = finish("Coated bevel", (.008, .34, .276), .64, .135)
    glass = finish("OpticalGlass", (.008, .164, .146), .51, .085)

    # The front optic is recessed. Dark concentric steps separate the spherical
    # glass from a polished inner bevel and the tapered front housing.
    lathe("Front element", glass, [
        (-1.939 + .128 * (i / 14) ** 2, .586 * i / 14) for i in range(15)
    ])
    lathe("Front optical rim", coating, [
        (-1.814, .576), (-1.812, .581), (-1.812, .593),
        (-1.827, .602), (-1.842, .606), (-1.848, .614),
    ])
    lathe("Aperture", seal, [
        (-1.839, .611), (-1.85, .614), (-1.854, .617), (-1.854, .631),
        (-1.863, .632), (-1.868, .638), (-1.868, .645), (-1.96, .65),
        (-1.989, .674), (-1.991, .68), (-1.991, .74), (-1.976, .746),
        (-1.976, .76),
    ])
    lathe("Lens retainer", black, [
        (-1.94, .648), (-1.957, .648), (-1.965, .65), (-1.993, .677),
        (-1.995, .683), (-1.995, .729), (-1.991, .734), (-1.982, .736),
    ])
    lathe("Nose", black, [
        (-1.975, .755), (-1.993, .755), (-2, .762), (-2, .816),
        (-1.998, .823), (-1.99, .829), (-1.686, .972), (-1.658, .98),
    ])
    lathe("Front chamfer", chrome, [
        (-1.68, .968), (-1.68, .974), (-1.676, .982),
        (-1.613, 1.02), (-1.607, 1.022), (-1.596, 1.022),
    ])
    lathe("Front sleeve", silver, [
        (-1.596, 1.022), (-1.59, 1.022), (-.989, 1.022),
        (-.98, 1.022), (-.976, 1.018), (-.976, 1.005),
    ])
    lathe("Identification band", enamel, [
        (-.977, 1.004), (-.977, 1.017), (-.973, 1.021),
        (-.969, 1.022), (-.838, 1.022), (-.833, 1.021),
        (-.83, 1.017), (-.83, 1.004),
    ])
    lathe("Sliding sleeve", silver, [
        (-.831, 1.005), (-.831, 1.018), (-.827, 1.022), (-.819, 1.022),
        (-.298, 1.022), (-.289, 1.022), (-.282, 1.017), (-.28, 1.01),
    ])
    lathe("Grip undercut", black, [(-.284, 1.011), (-.258, 1.011)])

    # The radiused lead-ins taper the ends of all 108 axial grip ridges.
    lathe("Fluted focusing grip", grip, [
        (-.271, 1.006, 0), (-.271, 1.018, 0), (-.255, 1.038, .002),
        (-.24, 1.045, .022), (-.226, 1.045, .031), (-.209, 1.045, .031),
        (.739, 1.045, .031), (.756, 1.045, .031), (.77, 1.045, .022),
        (.785, 1.038, .002), (.801, 1.018, 0), (.801, 1.005, 0),
    ], [0, .17, .9, 1, .9, .17] * 108)
    lathe("Rear collar", chrome, [
        (.799, .963), (.799, 1.006), (.804, 1.015), (.812, 1.017),
        (.888, 1.017), (.896, 1.014), (.902, 1.005), (.902, .96),
    ])
    lathe("Spacer", seal, [(.898, .968), (.92, .968)])
    lathe("Back barrel", silver, [
        (.913, .962), (.913, .978), (.919, .985), (.934, .987),
        (1.317, .987), (1.326, .986), (1.332, .982), (1.332, .954),
    ])
    lathe("Mount gasket", seal, [(1.33, .961), (1.352, .961)])
    lathe("Mount shoulder", silver, [
        (1.349, .955), (1.349, .982), (1.354, .987), (1.365, .988),
        (1.407, .988), (1.416, .984), (1.443, .956), (1.446, .946),
        (1.446, .747), (1.442, .733),
    ])
    lathe("Thread base", mount, [
        (1.44, .741), (1.955, .741), (1.96, .74), (1.993, .715),
        (2, .705), (2, .651), (1.995, .644), (1.979, .637), (1.96, .637),
    ])
    mount_thread(mount)
    lathe("Rear baffle", black, [
        (1.973, .639), (1.973, .603), (1.968, .596), (1.892, .596),
        (1.888, .593), (1.888, .532), (1.882, .526), (1.84, .526),
        (1.836, .52), (1.836, .456), (1.83, .45), (1.797, .45),
    ])
    lathe("Rear element", glass, [
        (1.864 - .057 * (i / 10) ** 2, .454 * i / 10) for i in range(10, -1, -1)
    ])


if __name__ == "__main__":
    target = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    bpy.ops.export_scene.gltf(
        filepath=str(target), export_format="GLB", export_yup=True,
        export_normals=True, export_texcoords=False, export_extras=False,
        export_animations=False, export_lights=False, export_cameras=False,
    )
    data = target.read_bytes()
    size = struct.unpack_from("<I", data, 12)[0]
    asset = json.loads(data[20:20 + size])
    assert not any(asset.get(key) for key in ("extensionsUsed", "images", "cameras", "animations"))
    assert any(m["name"] == "OpticalGlass" for m in asset["materials"])
    print(f"{len(asset['meshes'])} meshes, {len(asset['materials'])} materials, {len(data)} bytes")

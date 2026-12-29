#!/usr/bin/env blender --python
"""Render a bright gallery-white studio plate with a seamless light drift."""

from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy

OUT = Path("/tmp/gallery-blender")
FRAMES = 24
WIDTH = 1920
HEIGHT = 1080


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name: str, color: tuple[float, float, float], roughness: float) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


def add_mesh(name: str, primitive: str, location, scale, mat) -> bpy.types.Object:
    if primitive == "plane":
        bpy.ops.mesh.primitive_plane_add(size=1, location=location)
    elif primitive == "cube":
        bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    else:
        raise ValueError(primitive)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    return obj


def setup() -> None:
    clear_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 32
    scene.render.resolution_x = WIDTH
    scene.render.resolution_y = HEIGHT
    scene.render.fps = 24
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(OUT / "f")
    scene.frame_start = 1
    scene.frame_end = FRAMES
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.35

    world = bpy.data.worlds.new("GalleryWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.96, 0.97, 0.98, 1.0)
    bg.inputs["Strength"].default_value = 0.85

    wall = material("Wall", (0.94, 0.95, 0.96), 0.62)
    floor = material("Floor", (0.86, 0.88, 0.90), 0.38)
    tile = material("Tile", (0.90, 0.91, 0.93), 0.34)

    back = add_mesh("BackWall", "plane", (0, 6.2, 2.4), (14, 1, 5.2), wall)
    back.rotation_euler = (math.radians(90), 0, 0)
    left = add_mesh("LeftWall", "plane", (-6.4, 1.2, 2.4), (8, 1, 5.2), wall)
    left.rotation_euler = (math.radians(90), 0, math.radians(90))
    ground = add_mesh("Floor", "plane", (0, 1.2, 0), (14, 12, 1), floor)

    for i in range(-8, 9):
        seam = add_mesh(f"SeamX{i}", "cube", (i * 0.72, 1.2, 0.004), (0.012, 12, 0.004), tile)
        seam.hide_render = False
    for j in range(0, 14):
        add_mesh(f"SeamZ{j}", "cube", (0, -3.4 + j * 0.72, 0.004), (14, 0.012, 0.004), tile)

    bpy.ops.object.light_add(type="AREA", location=(-2.4, -1.6, 4.6))
    key = bpy.context.active_object
    key.name = "Key"
    key.data.energy = 850
    key.data.size = 4.8
    key.data.color = (1.0, 0.99, 0.97)
    key.rotation_euler = (math.radians(58), 0, math.radians(-18))

    bpy.ops.object.light_add(type="AREA", location=(3.6, 0.4, 3.2))
    fill = bpy.context.active_object
    fill.name = "Fill"
    fill.data.energy = 280
    fill.data.size = 3.6
    fill.data.color = (0.95, 0.97, 1.0)
    fill.rotation_euler = (math.radians(70), 0, math.radians(28))

    bpy.ops.object.light_add(type="AREA", location=(5.4, 5.6, 2.8))
    slit = bpy.context.active_object
    slit.name = "Slit"
    slit.data.energy = 1400
    slit.data.shape = "RECTANGLE"
    slit.data.size = 0.18
    slit.data.size_y = 4.6
    slit.data.color = (1.0, 1.0, 1.0)
    slit.rotation_euler = (math.radians(90), 0, math.radians(-8))

    bpy.ops.object.camera_add(location=(0.15, -5.4, 1.55))
    cam = bpy.context.active_object
    cam.rotation_euler = (math.radians(82), 0, 0)
    cam.data.lens = 35
    scene.camera = cam

    for frame in range(1, FRAMES + 1):
        t = (frame - 1) / FRAMES
        drift = math.sin(t * math.pi * 2)
        key.location.x = -2.4 + drift * 0.18
        key.keyframe_insert(data_path="location", frame=frame)
        slit.data.energy = 1400 + drift * 80
        slit.data.keyframe_insert(data_path="energy", frame=frame)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    setup()
    bpy.ops.render.render(animation=True)
    print("rendered", FRAMES, "gallery frames", file=sys.stderr)


if __name__ == "__main__":
    main()

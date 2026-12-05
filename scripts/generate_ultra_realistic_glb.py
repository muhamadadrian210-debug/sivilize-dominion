import bpy
import math
import os
from mathutils import Vector

OUT_DIR = r"C:\Users\AXIOO\Desktop\Sivilize Dominion\public\models"
DESKTOP_3D_DIR = r"D:\Sivilize_Dominion_3D\assets\models"
os.makedirs(OUT_DIR, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, base_color, metallic=0.0, roughness=0.5, emission=None, emission_strength=0.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (base_color[0], base_color[1], base_color[2], 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission is not None and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def get_palette():
    return {
        "walnut": make_mat("DarkWalnut", (0.042, 0.022, 0.012), metallic=0.0, roughness=0.35),
        "obsidian": make_mat("PolishedObsidian", (0.015, 0.019, 0.032), metallic=0.14, roughness=0.10),
        "charcoal": make_mat("CharcoalStone", (0.040, 0.050, 0.078), metallic=0.08, roughness=0.38),
        "suede": make_mat("NavySuede", (0.020, 0.036, 0.078), metallic=0.0, roughness=0.92),
        "gold": make_mat("MetallicGold", (0.83, 0.65, 0.16), metallic=0.95, roughness=0.18),
        "champagne": make_mat("ChampagneGold", (0.95, 0.86, 0.56), metallic=0.92, roughness=0.16),
        "bronze": make_mat("AgedBronze", (0.45, 0.30, 0.14), metallic=0.88, roughness=0.30),
        "platinum": make_mat("BrushedPlatinum", (0.76, 0.80, 0.86), metallic=0.94, roughness=0.20),
        "ivory": make_mat("LimestoneIvory", (0.60, 0.56, 0.49), metallic=0.0, roughness=0.65),
        "parchment": make_mat("CreamParchment", (0.82, 0.76, 0.62), metallic=0.0, roughness=0.72),
        "glass": make_mat("TintedGlass", (0.08, 0.18, 0.28), metallic=0.25, roughness=0.06, emission=(0.15, 0.35, 0.55), emission_strength=0.25),
        "warm_win": make_mat("WarmWindowGlow", (1.0, 0.78, 0.42), metallic=0.0, roughness=0.20, emission=(1.0, 0.75, 0.38), emission_strength=1.8),
        "gold_glow": make_mat("GoldGlow", (0.95, 0.78, 0.25), metallic=0.80, roughness=0.14, emission=(0.95, 0.74, 0.20), emission_strength=1.4),
        "ocean": make_mat("CoastalOcean", (0.015, 0.20, 0.28), metallic=0.12, roughness=0.06),
        "surf": make_mat("OceanSurf", (0.72, 0.84, 0.90), metallic=0.0, roughness=0.45),
        "savanna": make_mat("SavannaGrass", (0.24, 0.21, 0.07), metallic=0.0, roughness=0.88),
        "cliff": make_mat("LimestoneCliff", (0.15, 0.13, 0.10), metallic=0.0, roughness=0.90),
        "thatch": make_mat("MbaruThatch", (0.16, 0.085, 0.035), metallic=0.0, roughness=0.92),
        "pine": make_mat("AlpinePine", (0.04, 0.16, 0.07), metallic=0.0, roughness=0.80),
        "snow": make_mat("AlpineSnow", (0.85, 0.89, 0.94), metallic=0.0, roughness=0.55),
        "leather": make_mat("BlackLeather", (0.025, 0.025, 0.034), metallic=0.05, roughness=0.50),
        "wax_red": make_mat("SovereignCrimsonSeal", (0.58, 0.08, 0.09), metallic=0.10, roughness=0.35),
    }


def add_bevel(obj, width=0.02, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(30.0)


def finalize_obj(obj, mat=None, smooth=True, bevel_w=0.0, bevel_seg=2, name=None):
    if name:
        obj.name = name
    if mat is not None:
        if len(obj.data.materials) == 0:
            obj.data.materials.append(mat)
        else:
            obj.data.materials[0] = mat
    if bevel_w > 0.0:
        add_bevel(obj, width=bevel_w, segments=bevel_seg)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    for mod in list(obj.modifiers):
        try:
            bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception:
            pass
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    if obj.type == "MESH" and len(obj.data.polygons) > 0:
        if not obj.data.uv_layers:
            obj.data.uv_layers.new(name="UVMap")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.cube_project(cube_size=1.0)
        bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)
    return obj


def make_box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel_w=0.015, smooth=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.scale = (size[0], size[1], size[2])
    return finalize_obj(obj, mat=mat, smooth=smooth, bevel_w=bevel_w, name=name)


def make_cyl(name, radius, depth, loc=(0, 0, 0), rot=(0, 0, 0), verts=32, mat=None, bevel_w=0.01):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    return finalize_obj(bpy.context.active_object, mat=mat, smooth=True, bevel_w=bevel_w, name=name)


def make_cone(name, r1, r2, depth, loc=(0, 0, 0), rot=(0, 0, 0), verts=32, mat=None, bevel_w=0.008):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    return finalize_obj(bpy.context.active_object, mat=mat, smooth=True, bevel_w=bevel_w, name=name)


def make_sphere(name, radius, loc=(0, 0, 0), scale=(1, 1, 1), segs=24, rings=16, mat=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.scale = scale
    return finalize_obj(obj, mat=mat, smooth=True, bevel_w=0.0, name=name)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"EXPORTED: {path} ({os.path.getsize(path)} bytes)")
    if os.path.isdir(DESKTOP_3D_DIR):
        import shutil
        shutil.copy2(path, os.path.join(DESKTOP_3D_DIR, filename))


# 1. LUXURY BOARD TABLE
def tile_pose_blender(idx):
    if idx == 0:
        return (5.5, -5.5, 0.0, True)
    elif idx < 10:
        return (5.0 - idx * 1.0, -5.5, 0.0, False)
    elif idx == 10:
        return (-5.5, -5.5, math.pi * 0.5, True)
    elif idx < 20:
        return (-5.5, -5.0 + (idx - 10) * 1.0, math.pi * 0.5, False)
    elif idx == 20:
        return (-5.5, 5.5, math.pi, True)
    elif idx < 30:
        return (-5.0 + (idx - 20) * 1.0, 5.5, math.pi, False)
    elif idx == 30:
        return (5.5, 5.5, -math.pi * 0.5, True)
    else:
        return (5.5, 5.0 - (idx - 30) * 1.0, -math.pi * 0.5, False)


GROUP_COLORS = {
    1: (0.48, 0.28, 0.78), 3: (0.48, 0.28, 0.78),
    6: (0.04, 0.65, 0.78), 8: (0.04, 0.65, 0.78), 9: (0.04, 0.65, 0.78),
    11: (0.85, 0.25, 0.56), 13: (0.85, 0.25, 0.56), 14: (0.85, 0.25, 0.56),
    16: (0.90, 0.42, 0.08), 18: (0.90, 0.42, 0.08), 19: (0.90, 0.42, 0.08),
    21: (0.85, 0.68, 0.08), 23: (0.85, 0.68, 0.08), 24: (0.85, 0.68, 0.08),
    26: (0.08, 0.68, 0.45), 27: (0.08, 0.68, 0.45), 29: (0.08, 0.68, 0.45),
    31: (0.18, 0.48, 0.90), 32: (0.18, 0.48, 0.90), 34: (0.18, 0.48, 0.90),
    37: (0.83, 0.65, 0.16), 39: (0.83, 0.65, 0.16),
}


def build_luxury_board_table():
    reset_scene()
    p = get_palette()
    make_box("ExecutiveTabletop", (26.0, 26.0, 0.60), loc=(0, 0, -0.48), mat=p["walnut"], bevel_w=0.07)
    make_box("TableGoldSkirt", (25.6, 25.6, 0.08), loc=(0, 0, -0.17), mat=p["bronze"], bevel_w=0.02)
    make_box("BoardWalnutFrame", (13.75, 13.75, 0.30), loc=(0, 0, -0.02), mat=p["walnut"], bevel_w=0.045)
    make_box("BoardOuterGoldRim", (13.22, 13.22, 0.10), loc=(0, 0, 0.095), mat=p["gold"], bevel_w=0.02)
    make_box("BoardInnerObsidianBase", (13.02, 13.02, 0.12), loc=(0, 0, 0.10), mat=p["obsidian"], bevel_w=0.015)
    make_box("CenterGoldFrame", (8.88, 8.88, 0.11), loc=(0, 0, 0.115), mat=p["gold"], bevel_w=0.02)
    make_box("CenterSuedeMat", (8.66, 8.66, 0.10), loc=(0, 0, 0.125), mat=p["suede"], bevel_w=0.01)

    make_cyl("CenterEmblemRing", 1.58, 0.025, loc=(0, 0, 0.178), verts=48, mat=p["gold"], bevel_w=0.005)
    make_cyl("CenterEmblemDisc", 1.40, 0.032, loc=(0, 0, 0.180), verts=48, mat=p["obsidian"], bevel_w=0.005)
    make_box("CenterEmblemDiamond", (0.72, 0.72, 0.04), loc=(0, 0, 0.185), rot=(0, 0, math.pi * 0.25), mat=p["gold"], bevel_w=0.01)

    make_box("ChancePedestal", (1.65, 1.15, 0.08), loc=(-2.35, -2.35, 0.20), rot=(0, 0, math.pi * 0.25), mat=p["bronze"], bevel_w=0.02)
    make_box("VaultPedestal", (1.75, 1.75, 0.08), loc=(2.35, 2.35, 0.20), rot=(0, 0, math.pi * 0.25), mat=p["gold"], bevel_w=0.02)

    for i in range(40):
        x, y, rz, is_corner = tile_pose_blender(i)
        if is_corner:
            make_box(f"CornerTile_{i}", (1.94, 1.94, 0.07), loc=(x, y, 0.175), rot=(0, 0, rz), mat=p["bronze"], bevel_w=0.02)
            make_box(f"CornerTop_{i}", (1.72, 1.72, 0.03), loc=(x, y, 0.205), rot=(0, 0, rz), mat=p["obsidian"], bevel_w=0.01)
        else:
            make_box(f"Tile_{i}", (0.94, 1.94, 0.055), loc=(x, y, 0.168), rot=(0, 0, rz), mat=p["charcoal"], bevel_w=0.015)
            if i in GROUP_COLORS:
                gmat = make_mat(f"GroupBar_{i}", GROUP_COLORS[i], metallic=0.35, roughness=0.25)
            elif i in (5, 15, 25, 35):
                gmat = p["platinum"]
            elif i in (12, 28):
                gmat = p["champagne"]
            else:
                gmat = p["gold"]
            dx = -math.sin(rz) * 0.72
            dy = math.cos(rz) * 0.72
            make_box(f"TileHeader_{i}", (0.88, 0.32, 0.025), loc=(x + dx, y + dy, 0.195), rot=(0, 0, rz), mat=gmat, bevel_w=0.008)
    export_glb("luxury_board_table.glb")


# 2. LUXURY DICE
def build_luxury_dice():
    reset_scene()
    p = get_palette()
    make_box("DieBody", (0.92, 0.92, 0.92), loc=(0, 0, 0), mat=p["obsidian"], bevel_w=0.095, smooth=True)
    make_box("DieFrameX", (0.935, 0.78, 0.78), loc=(0, 0, 0), mat=p["gold"], bevel_w=0.03)
    make_box("DieInnerCore", (0.94, 0.74, 0.74), loc=(0, 0, 0), mat=p["obsidian"], bevel_w=0.02)

    pip_r = 0.078
    off = 0.24
    face_d = 0.455

    def place_pip(px, py, pz):
        sc = (1, 1, 0.45) if abs(pz) > 0.4 else ((0.45, 1, 1) if abs(px) > 0.4 else (1, 0.45, 1))
        make_sphere("Pip", pip_r, loc=(px, py, pz), scale=sc, segs=16, rings=10, mat=p["gold_glow"])

    place_pip(0, 0, face_d)
    for sx in (-off, off):
        for sy in (-off, 0, off):
            place_pip(sx, sy, -face_d)
    for d in (-off, 0, off):
        place_pip(face_d, d, d)
    for sy in (-off, off):
        for sz in (-off, off):
            place_pip(-face_d, sy, sz)
    place_pip(-off, -face_d, -off)
    place_pip(off, -face_d, off)
    place_pip(0, face_d, 0)
    for sx in (-off, off):
        for sz in (-off, off):
            place_pip(sx, face_d, sz)
    export_glb("dice_luxury.glb")


# 3. 4 SCULPTED PAWNS (Upward V-swept soaring Golden Eagle!)
def build_pawn_base(p, mat_accent):
    make_cyl("BaseDisc1", 0.36, 0.08, loc=(0, 0, 0.04), verts=36, mat=p["obsidian"], bevel_w=0.015)
    make_cyl("BaseRing", 0.32, 0.05, loc=(0, 0, 0.095), verts=36, mat=mat_accent, bevel_w=0.01)
    make_cyl("BasePedestal", 0.25, 0.14, loc=(0, 0, 0.18), verts=36, mat=mat_accent, bevel_w=0.015)


def build_pawns():
    # Pawn 1: Soaring Golden Eagle on Globe Orb with V-swept layered wings
    reset_scene()
    p = get_palette()
    build_pawn_base(p, p["gold"])
    make_sphere("EagleOrb", 0.15, loc=(0, 0, 0.32), mat=p["obsidian"])
    make_cone("EagleTorso", 0.17, 0.10, 0.48, loc=(0, 0.02, 0.56), rot=(math.radians(-14), 0, 0), verts=24, mat=p["gold"])
    make_cone("EagleTail", 0.13, 0.04, 0.34, loc=(0, 0.18, 0.39), rot=(math.radians(42), 0, 0), verts=10, mat=p["bronze"])
    make_sphere("EagleBreast", 0.135, loc=(0, -0.05, 0.65), scale=(0.90, 1.05, 1.25), mat=p["champagne"])
    make_sphere("EagleHead", 0.10, loc=(0, -0.07, 0.89), scale=(0.85, 1.22, 0.95), mat=p["champagne"])
    make_cone("EagleCrest", 0.055, 0.006, 0.18, loc=(0, 0.02, 0.95), rot=(math.radians(-50), 0, 0), verts=8, mat=p["gold"])
    make_cone("EagleBeak", 0.040, 0.005, 0.14, loc=(0, -0.17, 0.87), rot=(math.radians(110), 0, 0), verts=10, mat=p["gold"])
    for side in (-1, 1):
        for f in range(6):
            t = f / 5.0
            span = 0.52 - t * 0.20
            wx = side * (0.14 + (1.0 - t * 0.35) * 0.26)
            wy = 0.06 + t * 0.09
            wz = 0.86 - t * 0.13
            pitch = math.radians(-12 + t * 18)
            roll = side * math.radians(-46 - t * 14)
            yaw = side * math.radians(-20 - t * 6)
            make_cone(f"Feather_{side}_{f}", 0.052, 0.008, span, loc=(wx, wy, wz), rot=(pitch, roll, yaw), verts=8, mat=p["gold"] if f % 2 == 0 else p["champagne"], bevel_w=0.004)
    export_glb("pawn_eagle.glb")

    # Pawn 2: Maritime Trade Vessel
    reset_scene()
    p = get_palette()
    build_pawn_base(p, p["platinum"])
    make_box("HullCore", (0.26, 0.68, 0.16), loc=(0, 0, 0.34), mat=p["bronze"], bevel_w=0.03)
    make_cone("BowProw", 0.14, 0.01, 0.28, loc=(0, -0.44, 0.37), rot=(math.radians(90), 0, 0), verts=12, mat=p["gold"])
    make_box("SternDeck", (0.22, 0.20, 0.12), loc=(0, 0.22, 0.46), mat=p["gold"], bevel_w=0.015)
    for my, mh in [(-0.18, 0.48), (0.04, 0.58), (0.22, 0.42)]:
        make_cyl("Mast", 0.018, mh, loc=(0, my, 0.38 + mh * 0.5), verts=12, mat=p["platinum"], bevel_w=0.0)
        make_box("Sail", (0.26, 0.02, mh * 0.55), loc=(0, my - 0.03, 0.44 + mh * 0.48), rot=(math.radians(8), 0, 0), mat=p["champagne"], bevel_w=0.006)
    export_glb("pawn_vessel.glb")

    # Pawn 3: Global Financial Obelisk
    reset_scene()
    p = get_palette()
    build_pawn_base(p, p["gold"])
    make_box("ObeliskTier1", (0.34, 0.34, 0.18), loc=(0, 0, 0.34), mat=p["obsidian"], bevel_w=0.02)
    make_box("ObeliskGoldCollar", (0.37, 0.37, 0.05), loc=(0, 0, 0.44), mat=p["gold"], bevel_w=0.01)
    make_cone("ObeliskShaft", 0.18, 0.09, 0.68, loc=(0, 0, 0.80), rot=(0, 0, math.pi * 0.25), verts=4, mat=p["obsidian"], bevel_w=0.012)
    make_cone("ObeliskPyramidion", 0.095, 0.005, 0.18, loc=(0, 0, 1.22), rot=(0, 0, math.pi * 0.25), verts=4, mat=p["gold_glow"], bevel_w=0.005)
    export_glb("pawn_obelisk.glb")

    # Pawn 4: High-Speed Locomotive
    reset_scene()
    p = get_palette()
    build_pawn_base(p, p["bronze"])
    make_box("RailTrack", (0.26, 0.72, 0.04), loc=(0, 0, 0.26), mat=p["platinum"], bevel_w=0.008)
    make_box("LocoBody", (0.24, 0.52, 0.22), loc=(0, 0.08, 0.40), mat=p["gold"], bevel_w=0.025)
    make_cone("LocoNose", 0.14, 0.03, 0.26, loc=(0, -0.28, 0.37), rot=(math.radians(82), 0, 0), verts=16, mat=p["champagne"], bevel_w=0.01)
    make_box("LocoWindshield", (0.19, 0.12, 0.08), loc=(0, -0.18, 0.47), rot=(math.radians(-22), 0, 0), mat=p["glass"], bevel_w=0.008)
    make_box("LocoStripe", (0.25, 0.50, 0.04), loc=(0, 0.08, 0.36), mat=p["obsidian"], bevel_w=0.005)
    export_glb("pawn_locomotive.glb")


# 4. CARDS, VAULT, GAVEL, LOAN LEDGER & CHAMPIONSHIP TROPHY
def build_hero_props():
    # Chance deck & flip card
    reset_scene()
    p = get_palette()
    for k in range(6):
        make_box(f"DeckCard_{k}", (1.15, 0.76, 0.035), loc=(0, 0, 0.02 + k * 0.038), mat=p["leather"], bevel_w=0.008)
    make_box("DeckTopGoldBorder", (1.02, 0.64, 0.012), loc=(0, 0, 0.242), mat=p["gold"], bevel_w=0.004)
    make_box("DeckTopDiamond", (0.24, 0.24, 0.016), loc=(0, 0, 0.246), rot=(0, 0, math.pi * 0.25), mat=p["gold_glow"], bevel_w=0.004)
    export_glb("chance_deck_3d.glb")

    reset_scene()
    p = get_palette()
    make_box("CardCore", (1.35, 0.88, 0.04), loc=(0, 0, 0), mat=p["leather"], bevel_w=0.012)
    make_box("CardFoilTrim", (1.24, 0.78, 0.044), loc=(0, 0, 0), mat=p["gold"], bevel_w=0.008)
    make_box("CardFaceInset", (1.16, 0.70, 0.048), loc=(0, 0, 0), mat=p["obsidian"], bevel_w=0.006)
    make_box("CardCrest", (0.28, 0.28, 0.056), loc=(0, 0, 0), rot=(0, 0, math.pi * 0.25), mat=p["gold_glow"], bevel_w=0.005)
    export_glb("chance_card_3d.glb")

    # Community Vault
    reset_scene()
    p = get_palette()
    make_box("VaultBack", (1.15, 0.16, 1.05), loc=(0, 0.48, 0.54), mat=p["obsidian"], bevel_w=0.02)
    make_box("VaultLeft", (0.14, 1.08, 1.05), loc=(-0.505, 0.0, 0.54), mat=p["obsidian"], bevel_w=0.02)
    make_box("VaultRight", (0.14, 1.08, 1.05), loc=(0.505, 0.0, 0.54), mat=p["obsidian"], bevel_w=0.02)
    make_box("VaultTop", (1.18, 1.12, 0.14), loc=(0, 0.0, 1.02), mat=p["gold"], bevel_w=0.025)
    make_box("VaultBottom", (1.18, 1.12, 0.12), loc=(0, 0.0, 0.06), mat=p["bronze"], bevel_w=0.02)
    for bx in (-0.22, 0.0, 0.22):
        for bz in (0.18, 0.30):
            make_box("GoldBullion", (0.17, 0.42, 0.09), loc=(bx, 0.08, bz), mat=p["champagne"], bevel_w=0.015)
    door_empty = bpy.data.objects.new("VaultDoorPivot", None)
    bpy.context.collection.objects.link(door_empty)
    door_empty.location = (-0.48, -0.50, 0.54)
    door_slab = make_box("VaultDoorSlab", (0.96, 0.10, 0.88), loc=(0.0, -0.50, 0.54), mat=p["charcoal"], bevel_w=0.02)
    door_wheel = make_cyl("VaultLockWheel", 0.20, 0.06, loc=(0.0, -0.57, 0.54), rot=(math.pi * 0.5, 0, 0), verts=24, mat=p["gold"], bevel_w=0.01)
    for part in (door_slab, door_wheel):
        part.parent = door_empty
        part.matrix_parent_inverse = door_empty.matrix_world.inverted()
    export_glb("community_vault_3d.glb")

    # Auction Ceremonial Gavel + Soundblock
    reset_scene()
    p = get_palette()
    make_cyl("SoundblockBase", 0.62, 0.16, loc=(0, 0, 0.08), verts=36, mat=p["walnut"], bevel_w=0.02)
    make_cyl("SoundblockGoldRing", 0.56, 0.04, loc=(0, 0, 0.17), verts=36, mat=p["gold"], bevel_w=0.008)
    gavel_pivot = bpy.data.objects.new("GavelPivot", None)
    bpy.context.collection.objects.link(gavel_pivot)
    gavel_pivot.location = (0.85, 0.0, 0.38)
    g_handle = make_cyl("GavelHandle", 0.042, 1.05, loc=(0.38, 0.0, 0.42), rot=(0, math.radians(82), 0), verts=16, mat=p["walnut"], bevel_w=0.008)
    g_head = make_cyl("GavelHead", 0.16, 0.52, loc=(-0.08, 0.0, 0.48), rot=(math.radians(90), 0, 0), verts=24, mat=p["walnut"], bevel_w=0.02)
    g_band1 = make_cyl("GavelBand1", 0.17, 0.07, loc=(-0.08, 0.19, 0.48), rot=(math.radians(90), 0, 0), verts=24, mat=p["gold"], bevel_w=0.006)
    g_band2 = make_cyl("GavelBand2", 0.17, 0.07, loc=(-0.08, -0.19, 0.48), rot=(math.radians(90), 0, 0), verts=24, mat=p["gold"], bevel_w=0.006)
    for part in (g_handle, g_head, g_band1, g_band2):
        part.parent = gavel_pivot
        part.matrix_parent_inverse = gavel_pivot.matrix_world.inverted()
    export_glb("auction_gavel_3d.glb")

    # Loan Contract Ledger + Gold Bullion + Wax Seal (Screen 6)
    reset_scene()
    p = get_palette()
    make_box("LedgerDesk", (3.6, 2.2, 0.08), loc=(0, 0, -0.04), mat=p["leather"], bevel_w=0.02)
    make_box("LoanBookCover", (1.15, 1.50, 0.12), loc=(-0.72, 0.05, 0.08), rot=(0, 0, math.radians(10)), mat=p["leather"], bevel_w=0.02)
    make_box("LoanBookTrim", (0.98, 1.32, 0.125), loc=(-0.72, 0.05, 0.085), rot=(0, 0, math.radians(10)), mat=p["gold"], bevel_w=0.006)
    make_box("LoanBookSpine", (0.86, 1.20, 0.13), loc=(-0.72, 0.05, 0.09), rot=(0, 0, math.radians(10)), mat=p["obsidian"], bevel_w=0.005)
    make_box("ContractSheet", (1.25, 1.56, 0.03), loc=(0.56, 0.02, 0.04), rot=(0, 0, math.radians(-8)), mat=p["parchment"], bevel_w=0.006)
    make_cyl("WaxSeal", 0.16, 0.04, loc=(0.84, -0.45, 0.06), verts=20, mat=p["wax_red"], bevel_w=0.006)
    make_cyl("PenBody", 0.025, 0.92, loc=(1.15, -0.05, 0.06), rot=(math.radians(90), 0, math.radians(-32)), verts=12, mat=p["obsidian"], bevel_w=0.004)
    make_cone("PenNib", 0.024, 0.003, 0.12, loc=(0.90, -0.46, 0.06), rot=(math.radians(-90), 0, math.radians(-32)), verts=8, mat=p["gold"])
    for bx, by, bz in [(-0.08, -0.78, 0.08), (0.24, -0.78, 0.08), (0.08, -0.78, 0.21)]:
        make_box("TradeGoldBar", (0.28, 0.56, 0.12), loc=(bx, by, bz), rot=(0, 0, math.radians(14)), mat=p["champagne"], bevel_w=0.02)
    export_glb("loan_ledger_3d.glb")

    # Championship Dominion Trophy (Screen 8)
    reset_scene()
    p = get_palette()
    make_cyl("TrophyBase", 0.78, 0.36, loc=(0, 0, 0.18), verts=36, mat=p["obsidian"], bevel_w=0.025)
    make_cyl("TrophyGoldBand", 0.72, 0.08, loc=(0, 0, 0.38), verts=36, mat=p["gold"], bevel_w=0.01)
    make_cone("TrophyStem", 0.28, 0.14, 0.52, loc=(0, 0, 0.66), verts=24, mat=p["gold"])
    make_cone("TrophyBowl", 0.18, 0.62, 0.96, loc=(0, 0, 1.32), verts=32, mat=p["champagne"], bevel_w=0.02)
    make_cyl("TrophyInnerRim", 0.56, 0.08, loc=(0, 0, 1.78), verts=32, mat=p["gold_glow"], bevel_w=0.01)
    for side in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.045, major_segments=28, minor_segments=10, location=(side * 0.58, 0, 1.42), rotation=(0, math.radians(90), 0))
        finalize_obj(bpy.context.active_object, mat=p["gold"], name=f"TrophyHandle_{side}")
    export_glb("trophy_dominion_3d.glb")


# 5. PROPERTY UPGRADE MINIATURES (Stages 1..4)
def build_property_stages():
    reset_scene()
    p = get_palette()
    make_box("S1Base", (0.70, 0.70, 0.06), loc=(0, 0, 0.03), mat=p["charcoal"], bevel_w=0.01)
    make_box("S1Body", (0.48, 0.44, 0.34), loc=(0, 0, 0.23), mat=p["ivory"], bevel_w=0.015)
    make_box("S1Roof", (0.56, 0.52, 0.07), loc=(0, 0, 0.43), mat=p["walnut"], bevel_w=0.012)
    make_box("S1Window", (0.36, 0.46, 0.14), loc=(0, 0, 0.24), mat=p["warm_win"], bevel_w=0.005)
    export_glb("prop_stage1_villa.glb")

    reset_scene()
    p = get_palette()
    make_box("S2Base", (0.76, 0.76, 0.08), loc=(0, 0, 0.04), mat=p["obsidian"], bevel_w=0.015)
    make_box("S2TowerA", (0.48, 0.48, 0.68), loc=(-0.06, 0.04, 0.42), mat=p["charcoal"], bevel_w=0.018)
    make_box("S2GlassBand", (0.50, 0.50, 0.16), loc=(-0.06, 0.04, 0.54), mat=p["warm_win"], bevel_w=0.005)
    make_box("S2Wing", (0.32, 0.34, 0.42), loc=(0.14, -0.10, 0.29), mat=p["glass"], bevel_w=0.015)
    make_box("S2Crown", (0.52, 0.52, 0.05), loc=(-0.06, 0.04, 0.78), mat=p["gold"], bevel_w=0.01)
    export_glb("prop_stage2_estate.glb")

    reset_scene()
    p = get_palette()
    make_box("S3Podium", (0.82, 0.82, 0.14), loc=(0, 0, 0.07), mat=p["obsidian"], bevel_w=0.02)
    make_box("S3Core", (0.52, 0.52, 1.10), loc=(0, 0, 0.68), mat=p["glass"], bevel_w=0.02)
    for hz in (0.38, 0.62, 0.86, 1.08):
        make_box(f"S3Frame_{hz}", (0.56, 0.56, 0.035), loc=(0, 0, hz), mat=p["gold"], bevel_w=0.005)
    make_box("S3GlowCore", (0.38, 0.38, 0.96), loc=(0, 0, 0.66), mat=p["warm_win"], bevel_w=0.0)
    make_cyl("S3Spire", 0.022, 0.36, loc=(0, 0, 1.40), verts=12, mat=p["champagne"], bevel_w=0.0)
    export_glb("prop_stage3_complex.glb")

    reset_scene()
    p = get_palette()
    make_cyl("T4Base", 0.44, 0.10, loc=(0, 0, 0.05), verts=32, mat=p["obsidian"], bevel_w=0.015)
    make_cyl("T4Platform", 0.38, 0.12, loc=(0, 0, 0.14), verts=24, mat=p["ivory"], bevel_w=0.012)
    make_cone("T4MainRoof", 0.36, 0.02, 0.85, loc=(0, 0, 0.62), verts=24, mat=p["thatch"], bevel_w=0.01)
    make_cyl("T4WarmCore", 0.20, 0.24, loc=(0, 0, 0.24), verts=16, mat=p["warm_win"], bevel_w=0.0)
    make_cone("T4SidePavilion", 0.18, 0.015, 0.44, loc=(0.24, -0.18, 0.38), verts=16, mat=p["thatch"], bevel_w=0.008)
    make_cone("T4GoldFinial", 0.05, 0.005, 0.22, loc=(0, 0, 1.10), verts=12, mat=p["gold_glow"], bevel_w=0.004)
    export_glb("prop_stage4_tropical.glb")

    reset_scene()
    p = get_palette()
    make_box("M4Base", (0.84, 0.84, 0.16), loc=(0, 0, 0.08), mat=p["obsidian"], bevel_w=0.02)
    make_box("M4Tier1", (0.58, 0.58, 0.72), loc=(0, 0, 0.52), mat=p["glass"], bevel_w=0.02)
    make_box("M4Tier2", (0.44, 0.44, 0.64), loc=(0, 0, 1.18), mat=p["glass"], bevel_w=0.02)
    make_box("M4Tier3", (0.30, 0.30, 0.48), loc=(0, 0, 1.72), mat=p["warm_win"], bevel_w=0.015)
    for rx in (-0.29, 0.29):
        make_box(f"M4FinX_{rx}", (0.04, 0.54, 1.30), loc=(rx, 0, 0.82), mat=p["gold"], bevel_w=0.008)
    make_cyl("M4Spire", 0.025, 0.52, loc=(0, 0, 2.20), verts=12, mat=p["gold_glow"], bevel_w=0.0)
    export_glb("prop_stage4_megacity.glb")

    reset_scene()
    p = get_palette()
    make_box("E4Base", (0.82, 0.82, 0.14), loc=(0, 0, 0.07), mat=p["obsidian"], bevel_w=0.02)
    make_box("E4Hall", (0.64, 0.58, 0.44), loc=(0, 0, 0.36), mat=p["ivory"], bevel_w=0.02)
    for cx in (-0.24, -0.08, 0.08, 0.24):
        make_cyl(f"Col_{cx}", 0.032, 0.42, loc=(cx, -0.30, 0.36), verts=12, mat=p["champagne"], bevel_w=0.0)
    make_cyl("E4Drum", 0.24, 0.24, loc=(0, 0.04, 0.68), verts=24, mat=p["ivory"], bevel_w=0.01)
    make_sphere("E4Dome", 0.24, loc=(0, 0.04, 0.78), scale=(1, 1, 0.9), segs=24, rings=12, mat=p["gold"])
    make_cyl("E4Lantern", 0.04, 0.22, loc=(0, 0.04, 1.06), verts=12, mat=p["gold_glow"], bevel_w=0.0)
    export_glb("prop_stage4_europe.glb")


# 6. REGIONAL 3D DIORAMAS
def build_diorama_plinth(p):
    make_cyl("DioramaBase", 3.4, 0.32, loc=(0, 0, 0.16), verts=48, mat=p["obsidian"], bevel_w=0.03)
    make_cyl("DioramaGoldRing", 3.48, 0.12, loc=(0, 0, 0.30), verts=48, mat=p["gold"], bevel_w=0.015)


def build_dioramas():
    reset_scene()
    p = get_palette()
    build_diorama_plinth(p)
    make_cyl("OceanDisc", 3.25, 0.08, loc=(0, 0, 0.34), verts=48, mat=p["ocean"], bevel_w=0.01)
    make_cyl("SurfEdge", 2.38, 0.09, loc=(0.35, 0.35, 0.35), verts=28, mat=p["surf"], bevel_w=0.01)
    for cx, cy, sx, sz in [(0.35, 0.35, 2.20, 0.44), (0.85, 0.70, 1.45, 0.68), (-0.45, 0.85, 1.10, 0.56)]:
        make_cone("RockOutcrop", sx, sx * 0.82, sz, loc=(cx, cy, 0.35 + sz * 0.5), rot=(0, 0, cx * 0.6), verts=11, mat=p["cliff"], bevel_w=0.03)
        make_cone("SavannaSlope", sx * 0.86, sx * 0.65, 0.26, loc=(cx, cy, 0.35 + sz + 0.09), rot=(0, 0, cy * 0.5), verts=13, mat=p["savanna"], bevel_w=0.03)
    for rx, ry, r in [(-1.35, 0.35, 0.26), (-1.15, -0.95, 0.22), (1.75, -0.85, 0.28), (1.55, 1.25, 0.24)]:
        make_cone("ShoreBoulder", r, r * 0.4, r * 1.1, loc=(rx, ry, 0.42), rot=(0.2, -0.15, rx), verts=7, mat=p["cliff"], bevel_w=0.02)
    for mx, my, mz, sc in [(0.75, 0.80, 1.14, 1.0), (1.25, 0.25, 1.06, 0.82), (0.15, 1.20, 1.04, 0.78), (1.45, 1.05, 1.00, 0.72), (-0.25, 1.55, 0.96, 0.70)]:
        make_cyl("MbaruStilt", 0.26 * sc, 0.16 * sc, loc=(mx, my, mz), verts=14, mat=p["ivory"], bevel_w=0.01)
        make_cone("MbaruRoof", 0.36 * sc, 0.02, 0.76 * sc, loc=(mx, my, mz + 0.40 * sc), verts=14, mat=p["thatch"], bevel_w=0.01)
        make_cone("MbaruTrim", 0.38 * sc, 0.34 * sc, 0.06 * sc, loc=(mx, my, mz + 0.06 * sc), verts=14, mat=p["walnut"], bevel_w=0.005)
        make_cyl("MbaruGlow", 0.14 * sc, 0.10 * sc, loc=(mx, my, mz + 0.04 * sc), verts=12, mat=p["warm_win"], bevel_w=0.0)
        make_cone("MbaruFinial", 0.04 * sc, 0.005, 0.16 * sc, loc=(mx, my, mz + 0.82 * sc), verts=8, mat=p["gold"], bevel_w=0.0)
    for px, py, pz in [(-0.85, 0.55, 0.92), (0.05, 0.10, 0.95), (1.55, 0.85, 0.98), (-0.15, -0.75, 0.82)]:
        make_cyl("PalmTrunk", 0.032, 0.44, loc=(px, py, pz + 0.20), rot=(0.14, -0.10, px), verts=8, mat=p["walnut"], bevel_w=0.0)
        for ang in range(5):
            a = ang * (math.pi * 2.0 / 5.0)
            make_cone("PalmFrond", 0.06, 0.005, 0.34, loc=(px + math.cos(a) * 0.14, py + math.sin(a) * 0.14, pz + 0.42), rot=(math.radians(108), 0, a + math.pi * 0.5), verts=5, mat=p["pine"], bevel_w=0.0)
    make_box("ResortWing", (0.98, 0.54, 0.28), loc=(-0.55, -0.35, 0.96), rot=(0, 0, math.radians(-28)), mat=p["ivory"], bevel_w=0.02)
    make_box("ResortGlass", (0.85, 0.58, 0.12), loc=(-0.55, -0.35, 0.98), rot=(0, 0, math.radians(-28)), mat=p["warm_win"], bevel_w=0.005)
    make_box("InfinityPool", (0.58, 0.34, 0.06), loc=(-0.92, -0.76, 0.86), rot=(0, 0, math.radians(-28)), mat=p["ocean"], bevel_w=0.01)
    make_box("WoodenPier", (0.22, 0.82, 0.05), loc=(-1.25, -1.25, 0.42), rot=(0, 0, math.radians(-42)), mat=p["walnut"], bevel_w=0.008)
    make_box("BoatHull", (0.14, 0.40, 0.08), loc=(-1.85, -1.35, 0.40), rot=(0, 0, math.radians(35)), mat=p["ivory"], bevel_w=0.01)
    make_cone("BoatSail", 0.13, 0.01, 0.40, loc=(-1.85, -1.35, 0.62), verts=6, mat=p["champagne"], bevel_w=0.0)
    export_glb("diorama_coastal_savanna.glb")

    reset_scene()
    p = get_palette()
    build_diorama_plinth(p)
    make_cyl("CitySlab", 3.25, 0.12, loc=(0, 0, 0.38), verts=48, mat=p["charcoal"], bevel_w=0.02)
    make_box("HarborCut", (2.6, 1.3, 0.13), loc=(0, -1.35, 0.385), mat=p["ocean"], bevel_w=0.01)
    make_box("Expressway", (5.4, 0.42, 0.08), loc=(0, -0.45, 0.48), mat=p["obsidian"], bevel_w=0.01)
    make_box("TrafficLightStrip", (5.2, 0.06, 0.09), loc=(0, -0.45, 0.49), mat=p["warm_win"], bevel_w=0.0)
    for tx, ty, sx, sy, sz, hero in [
        (0.0, 0.65, 0.72, 0.72, 2.35, True),
        (-1.10, 0.45, 0.62, 0.56, 1.75, False),
        (1.08, 0.42, 0.58, 0.62, 1.92, False),
        (-0.68, 1.35, 0.52, 0.52, 1.48, False),
        (0.78, 1.30, 0.55, 0.48, 1.55, False),
    ]:
        make_box("CityTower", (sx, sy, sz), loc=(tx, ty, 0.44 + sz * 0.5), mat=p["glass"], bevel_w=0.02)
        make_box("TowerCore", (sx * 0.72, sy * 0.72, sz * 0.88), loc=(tx, ty, 0.44 + sz * 0.48), mat=p["warm_win"], bevel_w=0.0)
        make_box("TowerCrown", (sx * 1.04, sy * 1.04, 0.05), loc=(tx, ty, 0.44 + sz), mat=p["gold"] if hero else p["platinum"], bevel_w=0.01)
        if hero:
            make_cyl("HeroSpire", 0.03, 0.65, loc=(tx, ty, 0.44 + sz + 0.32), verts=12, mat=p["gold_glow"], bevel_w=0.0)
    export_glb("diorama_megacity.glb")

    reset_scene()
    p = get_palette()
    build_diorama_plinth(p)
    make_cyl("AlpineBase", 3.25, 0.12, loc=(0, 0, 0.38), verts=48, mat=p["cliff"], bevel_w=0.02)
    make_box("AlpineRiver", (5.4, 0.92, 0.13), loc=(0, -0.95, 0.385), mat=p["ocean"], bevel_w=0.01)
    for px, py, r, h in [(-1.2, 1.35, 1.15, 1.75), (0.15, 1.55, 1.35, 2.15), (1.35, 1.25, 1.05, 1.60)]:
        make_cone("AlpinePeak", r, 0.06, h, loc=(px, py, 0.44 + h * 0.5), verts=9, mat=p["cliff"], bevel_w=0.03)
        make_cone("AlpineSnowCap", r * 0.46, 0.04, h * 0.42, loc=(px, py, 0.44 + h * 0.79), verts=9, mat=p["snow"], bevel_w=0.02)
    make_box("Guildhall", (1.20, 0.72, 0.48), loc=(-0.15, 0.05, 0.68), mat=p["ivory"], bevel_w=0.02)
    make_box("Clocktower", (0.36, 0.36, 1.10), loc=(0.55, 0.05, 0.99), mat=p["ivory"], bevel_w=0.015)
    make_cone("ClockSpire", 0.24, 0.01, 0.44, loc=(0.55, 0.05, 1.76), verts=8, mat=p["gold"], bevel_w=0.008)
    make_cyl("ClockFace", 0.12, 0.04, loc=(0.55, -0.15, 1.32), rot=(math.pi * 0.5, 0, 0), verts=16, mat=p["gold_glow"], bevel_w=0.0)
    make_box("StoneBridge", (0.48, 1.20, 0.12), loc=(-0.85, -0.95, 0.50), mat=p["ivory"], bevel_w=0.015)
    for tx, ty in [(-1.85, 0.15), (-1.45, -0.25), (1.45, -0.15), (1.75, 0.35), (1.15, -0.35)]:
        make_cone("PineCone", 0.18, 0.02, 0.56, loc=(tx, ty, 0.74), verts=10, mat=p["pine"], bevel_w=0.0)
    export_glb("diorama_alpine.glb")


if __name__ == "__main__":
    build_luxury_board_table()
    build_luxury_dice()
    build_pawns()
    build_hero_props()
    build_property_stages()
    build_dioramas()
    print("ALL_WEB_AND_DESKTOP_3D_ASSETS_COMPLETE")

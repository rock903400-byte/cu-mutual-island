"""
儲互社互助島 — Blender 5.3 手作建築微縮（黏土溫潤感）模型建置＋Draco GLB 匯出
=====================================================================
階段一（樣板）：tile_hub／tile_senior／tile_cancer／tile_game4／anim_hsr_train／anim_mascot／4 個道具。
執行（背景、不用開 Blender 視窗）：
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --background --factory-startup --python tools\\build_blender_island.py

座標：Blender (X, Y, Z) → glTF (X, Z, -Y)。每個頂層節點的原點在 (0,0,0)，底面貼齊 Z=0；
正面（朝鏡頭）是 -Y。Three.js 會把 tile_* 放在對應六角格的頂面。
材質命名：Mat_Window／Mat_Lantern 會被 Three.js 接上 24H 日夜亮燈；glow_* 空節點＝夜景柔光暈位置。
頂點色 Col＝牆角陰影（AO），匯出為 COLOR_0（glTF 與底色相乘）。
"""
import math
import os
import sys
import struct
import json
import bpy
import bmesh
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

THIS_DIR = os.path.dirname(os.path.abspath(__file__))
if THIS_DIR not in sys.path:
    sys.path.insert(0, THIS_DIR)
from blender_island_stage2 import build_stage2_all

ROOT_DIR = os.path.dirname(THIS_DIR)
EXPORT_PATH = os.path.join(ROOT_DIR, "assets", "models", "mutual_island.glb")

# ---------------------------------------------------------------- 材質 --
def s2l(h):
    v = int(h, 16)
    out = []
    for sh in (16, 8, 0):
        c = ((v >> sh) & 255) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)

# key: (hex, roughness, metallic, emission_hex)
TABLE = {
    "Ivory": ("f7f1e3", .82, 0), "Cream": ("f0e6d2", .82, 0), "Sand": ("e3d3b6", .84, 0),
    "Stone": ("d8cfc0", .84, 0), "Concrete": ("d6d3cc", .84, 0), "White": ("fdfbf7", .62, 0),
    "Wood": ("c29972", .78, 0), "WoodDark": ("8a6445", .78, 0), "DarkRoof": ("534d49", .76, 0),
    "Coral": ("d86b52", .78, 0), "CoralSoft": ("e38b74", .78, 0), "Sage": ("95b47c", .84, 0),
    "SageLight": ("b7cc9d", .84, 0), "Moss": ("7fa16a", .84, 0), "PineDark": ("5c8559", .84, 0),
    "PineMid": ("769f6c", .84, 0), "Sakura": ("e8b0be", .80, 0), "SakuraLight": ("f4cdd6", .80, 0),
    "Teal": ("4f9082", .78, 0), "SlateBlue": ("5e7d9a", .78, 0), "Plum": ("86688c", .78, 0),
    "Ochre": ("de9e44", .78, 0), "Gold": ("e0b24a", .30, .65), "HsrOrange": ("e3762b", .6, 0),
    "HsrNavy": ("2c3e55", .55, 0), "Skin": ("f5c6a5", .80, 0), "Blush": ("e88c7d", .85, 0),
    "Hair": ("3b2c24", .85, 0), "Vest": ("c95d3e", .85, 0), "Straw": ("e6c27a", .88, 0),
    "Pants": ("465362", .85, 0), "Red": ("d14b3e", .7, 0), "Green": ("3a8762", .7, 0),
    "Window": ("b8d4e0", .22, .12, "ffcf70"), "Lantern": ("ffe28a", .30, 0, "ffd86b"),
    "WaterPool": ("78c7d4", .18, .05),
}
MATS = {}


def input_named(node, *names):
    for n in names:
        if n in node.inputs:
            return node.inputs[n]
    return None


def make_materials():
    for key, spec in TABLE.items():
        m = bpy.data.materials.new("Mat_" + key)
        m.use_nodes = True
        bsdf = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        input_named(bsdf, "Base Color").default_value = s2l(spec[0])
        input_named(bsdf, "Roughness").default_value = spec[1]
        input_named(bsdf, "Metallic").default_value = spec[2]
        em = input_named(bsdf, "Emission Color", "Emission")
        st = input_named(bsdf, "Emission Strength")
        if len(spec) > 3:
            em.default_value = s2l(spec[3])
            if st is not None:
                st.default_value = 1.0
        elif st is not None:
            st.default_value = 0.0
        MATS[key] = m


# ------------------------------------------------------------ 幾何累積器 --
def bmop(fn, *a, **kw):
    """Blender 版本之間參數名稱不同（radius / diameter）時自動換。"""
    try:
        return fn(*a, **kw)
    except TypeError:
        kw2 = dict(kw)
        for k in ("radius", "radius1", "radius2"):
            if k in kw2:
                kw2[k.replace("radius", "diameter")] = kw2.pop(k) * 2
        return fn(*a, **kw2)


def rotm(rot):
    return Euler(rot or (0, 0, 0)).to_matrix().to_4x4()


class Acc:
    """依材質累積 bmesh；finalize 時每種材質一個 Object（＝一個 draw call）。"""

    def __init__(self):
        self.d = {}

    def bm(self, m):
        if m not in self.d:
            self.d[m] = bmesh.new()
        return self.d[m]

    @staticmethod
    def _bevel(bm, verts, w, seg):
        if w <= 0:
            return
        edges = list({e for v in verts for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=list(verts) + edges, offset=w, offset_type='OFFSET',
                        profile=0.5, segments=seg, affect='EDGES', clamp_overlap=True)

    def box(self, m, w, d, h, x, y, z, rz=0.0, bevel=0.015, base=True, rot=None, seg=1):
        bm = self.bm(m)
        zc = z + h / 2 if base else z
        M = Matrix.Translation((x, y, zc)) @ Euler((0, 0, rz)).to_matrix().to_4x4() @ rotm(rot) @ \
            Matrix.Diagonal((w, d, h, 1.0))
        ret = bmesh.ops.create_cube(bm, size=1.0, matrix=M)
        self._bevel(bm, ret["verts"], min(bevel, min(w, d, h) * 0.3), seg)

    def cyl(self, m, r, h, x, y, z, seg=16, r2=None, base=True, rot=None, bevel=0.0, scale=(1, 1), cap=True):
        bm = self.bm(m)
        zc = z + h / 2 if base else z
        M = Matrix.Translation((x, y, zc)) @ rotm(rot) @ Matrix.Diagonal((scale[0], scale[1], 1.0, 1.0))
        ret = bmop(bmesh.ops.create_cone, bm, cap_ends=cap, cap_tris=False, segments=seg,
                   radius1=r, radius2=(r if r2 is None else r2), depth=h, matrix=M, calc_uvs=False)
        self._bevel(bm, ret["verts"], bevel, 1)

    def sph(self, m, r, x, y, z, sx=1.0, sy=1.0, sz=1.0, u=12, v=8, rot=None):
        bm = self.bm(m)
        M = Matrix.Translation((x, y, z)) @ rotm(rot) @ Matrix.Diagonal((sx, sy, sz, 1.0))
        bmop(bmesh.ops.create_uvsphere, bm, u_segments=u, v_segments=v, radius=r, matrix=M, calc_uvs=False)

    def rod(self, m, p0, p1, r, seg=6):
        p0, p1 = Vector(p0), Vector(p1)
        dvec = p1 - p0
        length = dvec.length
        q = Vector((0, 0, 1)).rotation_difference(dvec.normalized())
        M = Matrix.Translation((p0 + p1) / 2) @ q.to_matrix().to_4x4()
        bm = self.bm(m)
        bmop(bmesh.ops.create_cone, bm, cap_ends=True, cap_tris=False, segments=seg,
             radius1=r, radius2=r, depth=length, matrix=M, calc_uvs=False)

    def gable(self, m, w, d, h, x, y, z, rz=0.0, bevel=0.012):
        """山形屋頂：脊線沿 X、寬 w、進深 d、高 h，底面在 z。"""
        bm = self.bm(m)
        hw, hd = w / 2, d / 2
        pts = [(-hw, -hd, 0), (hw, -hd, 0), (hw, hd, 0), (-hw, hd, 0), (-hw, 0, h), (hw, 0, h)]
        M = Matrix.Translation((x, y, z)) @ Euler((0, 0, rz)).to_matrix().to_4x4()
        vs = [bm.verts.new(M @ Vector(p)) for p in pts]
        A, B, C, D, E, F = vs
        for f in ((A, D, C, B), (A, B, F, E), (C, D, E, F), (A, E, D), (B, C, F)):
            bm.faces.new(f)
        self._bevel(bm, vs, bevel, 1)

    def torus(self, m, R, r, x, y, z, rot=None, segR=32, segr=8):
        bm = self.bm(m)
        M = Matrix.Translation((x, y, z)) @ rotm(rot)
        rows = []
        for i in range(segR):
            a = 2 * math.pi * i / segR
            row = []
            for j in range(segr):
                b = 2 * math.pi * j / segr
                rr = R + r * math.cos(b)
                row.append(bm.verts.new(M @ Vector((rr * math.cos(a), rr * math.sin(a), r * math.sin(b)))))
            rows.append(row)
        for i in range(segR):
            for j in range(segr):
                bm.faces.new((rows[i][j], rows[(i + 1) % segR][j], rows[(i + 1) % segR][(j + 1) % segr], rows[i][(j + 1) % segr]))


COLL = None


def new_empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'
    e.empty_display_size = 0.1
    COLL.objects.link(e)
    e.location = loc
    if parent is not None:
        e.parent = parent
    return e


def finalize(acc, parent, base_name, loc=(0, 0, 0)):
    """把累積的 bmesh 變成 Object（每種材質一個）。邊角夾角 > 51° 保持銳利，其餘平滑。"""
    objs = []
    for key, bm in acc.d.items():
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0004)
        for f in bm.faces:
            f.smooth = True
        for e in bm.edges:
            if len(e.link_faces) == 2:
                e.smooth = e.calc_face_angle(0.0) < 0.9
        me = bpy.data.meshes.new(f"{base_name}__{key}")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(MATS[key])
        ob = bpy.data.objects.new(f"{base_name}__{key}", me)
        COLL.objects.link(ob)
        ob.location = loc
        ob.parent = parent
        objs.append(ob)
    acc.d = {}
    return objs


# ---------------------------------------------------------------- AO 頂點色 --
def fib_hemisphere(n):
    out = []
    for k in range(n):
        u = (k + 0.5) / n
        r = math.sqrt(u)
        phi = k * 2.399963
        out.append((r * math.cos(phi), r * math.sin(phi), math.sqrt(max(0.0, 1 - u))))
    return out


DIRS = fib_hemisphere(18)


def bake_ao(root, maxd=0.5, strength=1.15):
    meshes = [o for o in root.children_recursive if o.type == 'MESH']
    verts, polys = [], []
    for ob in meshes:
        mw = ob.matrix_world
        base = len(verts)
        verts += [mw @ v.co for v in ob.data.vertices]
        for p in ob.data.polygons:
            polys.append([base + i for i in p.vertices])
    g = 5.0
    b0 = len(verts)
    verts += [Vector((-g, -g, -0.004)), Vector((g, -g, -0.004)), Vector((g, g, -0.004)), Vector((-g, g, -0.004))]
    polys.append([b0, b0 + 1, b0 + 2, b0 + 3])
    bvh = BVHTree.FromPolygons(verts, polys)
    for ob in meshes:
        me = ob.data
        mw = ob.matrix_world
        nmat = mw.to_3x3().inverted_safe().transposed()
        attr = me.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
        cn = me.corner_normals
        cache = {}
        for li, loop in enumerate(me.loops):
            n = (nmat @ Vector(cn[li].vector)).normalized()
            vi = loop.vertex_index
            key = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1))
            ao = cache.get(key)
            if ao is None:
                pos = mw @ me.vertices[vi].co
                up = Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))
                t = n.cross(up).normalized()
                bt = n.cross(t)
                start = pos + n * 0.004
                occ = 0.0
                for dx, dy, dz in DIRS:
                    d = (t * dx + bt * dy + n * dz)
                    hit = bvh.ray_cast(start, d, maxd)
                    if hit[0] is not None:
                        occ += 1.0 - hit[3] / maxd
                occ = occ / len(DIRS)
                ao = max(0.0, min(1.0, 1.0 - occ * strength))
                cache[key] = ao
            attr.data[li].color = (0.58 + 0.42 * ao, 0.56 + 0.44 * ao, 0.53 + 0.47 * ao, 1.0)
        me.color_attributes.active_color = attr
        try:
            me.color_attributes.render_color_index = list(me.color_attributes).index(attr)
        except Exception:
            pass


# ============================================================= 各節點建模 ==
def build_hub():
    root = new_empty("tile_hub")
    a = Acc()
    a.cyl('Stone', 1.46, 0.04, 0, 0, 0, seg=40)
    a.cyl('Ivory', 1.38, 0.05, 0, 0, 0.04, seg=40)
    # 主館（新古典：柱廊、簷口、凹陷窗）
    a.box('Ivory', 0.96, 0.72, 0.60, 0, 0.15, 0.09, bevel=0.02, seg=2)
    a.box('Cream', 1.04, 0.80, 0.05, 0, 0.15, 0.69)
    a.box('Coral', 1.00, 0.76, 0.03, 0, 0.15, 0.74)
    for x in (-0.4, -0.2, 0.0, 0.2, 0.4):
        a.cyl('Cream', 0.03, 0.55, x, -0.26, 0.09, seg=10)
        a.box('Cream', 0.09, 0.09, 0.025, x, -0.26, 0.64, bevel=0.006)
    a.box('Cream', 1.02, 0.26, 0.045, 0, -0.27, 0.645, bevel=0.012)
    a.box('Stone', 0.74, 0.16, 0.035, 0, -0.34, 0.09)
    a.box('Wood', 0.16, 0.02, 0.26, 0, -0.215, 0.09, bevel=0.006)
    a.cyl('Wood', 0.08, 0.02, 0, -0.215, 0.35, seg=14, base=False, rot=(math.pi / 2, 0, 0))
    for x in (-0.3, 0.3):
        a.box('Window', 0.13, 0.016, 0.2, x, -0.218, 0.2, bevel=0.004)
    for x in (-0.48, 0.48):
        a.box('Window', 0.016, 0.16, 0.2, x, 0.15, 0.2, bevel=0.004)
    # 鐘樓
    a.box('Cream', 0.42, 0.42, 0.80, 0, 0.15, 0.77, bevel=0.02, seg=2)
    a.box('Cream', 0.48, 0.48, 0.04, 0, 0.15, 1.54, bevel=0.01)
    a.cyl('Coral', 0.34, 0.42, 0, 0.15, 1.58, seg=4, r2=0.004, rot=(0, 0, math.pi / 4))
    a.cyl('Gold', 0.012, 0.28, 0, 0.15, 1.98, seg=8)
    a.sph('Gold', 0.03, 0, 0.15, 2.0, u=8, v=6)
    P2 = math.pi / 2
    for cx_, cy_, rr, dx, dy in ((0, -0.066, (P2, 0, 0), 0, -1), (0, 0.366, (P2, 0, 0), 0, 1),
                                 (-0.216, 0.15, (0, P2, 0), -1, 0), (0.216, 0.15, (0, P2, 0), 1, 0)):
        a.cyl('Window', 0.125, 0.012, cx_, cy_, 1.30, seg=20, base=False, rot=rr)
        a.cyl('Gold', 0.145, 0.008, cx_ - dx * 0.006, cy_ - dy * 0.006, 1.30, seg=20, base=False, rot=rr)
    a.box('Gold', 0.014, 0.008, 0.09, 0, -0.076, 1.345, bevel=0.002, base=False)
    a.box('Gold', 0.07, 0.008, 0.014, 0.03, -0.076, 1.30, bevel=0.002, base=False)
    # 左右副館
    a.box('Cream', 0.46, 0.42, 0.40, -1.0, -0.45, 0.04, bevel=0.02)
    a.cyl('Teal', 0.42, 0.28, -1.0, -0.45, 0.44, seg=4, r2=0.004, rot=(0, 0, math.pi / 4))
    a.box('Window', 0.14, 0.016, 0.14, -1.0, -0.665, 0.17, bevel=0.004)
    a.box('Ivory', 0.48, 0.40, 0.36, 1.0, -0.42, 0.04, bevel=0.02)
    a.box('Ochre', 0.54, 0.46, 0.04, 1.0, -0.42, 0.40, bevel=0.01)
    a.box('Coral', 0.5, 0.16, 0.03, 1.0, -0.66, 0.30, rot=(-0.35, 0, 0), bevel=0.006)
    a.box('Window', 0.14, 0.016, 0.14, 1.0, -0.62, 0.12, bevel=0.004)
    # 花台
    for sx in (-0.58, 0.58):
        a.cyl('Stone', 0.2, 0.06, sx, -0.86, 0.04, seg=16)
        a.cyl('Moss', 0.17, 0.02, sx, -0.86, 0.10, seg=16)
        for k in range(3):
            ang = k * 2.1 + sx
            a.sph('Sakura', 0.055, sx + math.cos(ang) * 0.07, -0.86 + math.sin(ang) * 0.07, 0.15, u=8, v=6)
    finalize(a, root, "tile_hub")
    for i, (gx, gy, gz) in enumerate(((0, -0.12, 1.30), (-0.65, -0.95, 0.40), (0.65, -0.95, 0.40))):
        new_empty(f"glow_hub_{i}", root, (gx, gy, gz))
    return root


def stone_lantern(a, x, y):
    a.cyl('Stone', 0.04, 0.03, x, y, 0.0, seg=8)
    a.cyl('Stone', 0.022, 0.10, x, y, 0.03, seg=8)
    a.box('Stone', 0.10, 0.10, 0.025, x, y, 0.13, bevel=0.006)
    a.box('Lantern', 0.06, 0.06, 0.06, x, y, 0.155, bevel=0.004)
    a.cyl('Stone', 0.075, 0.05, x, y, 0.215, seg=4, r2=0.006, rot=(0, 0, math.pi / 4))


def build_senior():
    root = new_empty("tile_senior")
    a = Acc()
    # 主屋移到西南側（避開斜貫東北半部的高鐵高架橋，格子抬高 0.32 也不穿模）
    hx, hy = -0.52, -0.35
    a.box('Stone', 0.92, 0.74, 0.06, hx, hy, 0.0, bevel=0.01)
    a.box('Cream', 0.78, 0.56, 0.28, hx, hy, 0.06, bevel=0.012)
    a.box('Wood', 0.86, 0.18, 0.03, hx, hy - 0.36, 0.05, bevel=0.006)  # 緣側
    for k in range(5):
        x = hx - 0.34 + k * 0.17
        a.cyl('WoodDark', 0.018, 0.28, x, hy - 0.31, 0.06, seg=6)
    a.box('WoodDark', 0.82, 0.015, 0.025, hx, hy - 0.43, 0.15, bevel=0.004)
    for k in range(5):
        x = hx - 0.30 + k * 0.15
        if k == 2:
            a.box('Wood', 0.14, 0.012, 0.19, x, hy - 0.282, 0.06, bevel=0.004)
            a.box('Vest', 0.12, 0.012, 0.07, x, hy - 0.335, 0.21, bevel=0.004)
        else:
            a.box('Window', 0.11, 0.012, 0.14, x, hy - 0.282, 0.12, bevel=0.004)
    a.gable('PineDark', 1.08, 0.88, 0.15, hx, hy, 0.34)
    a.box('DarkRoof', 1.10, 0.045, 0.028, hx, hy, 0.49, bevel=0.005)
    a.box('Cream', 0.48, 0.36, 0.18, hx, hy + 0.02, 0.42, bevel=0.01)
    for dx in (-0.12, 0.12):
        a.box('Window', 0.10, 0.012, 0.10, hx + dx, hy - 0.165, 0.47, bevel=0.004)
    a.gable('PineDark', 0.70, 0.56, 0.16, hx, hy + 0.02, 0.60)
    a.box('DarkRoof', 0.72, 0.04, 0.025, hx, hy + 0.02, 0.76, bevel=0.005)
    # 茶室（高架橋東北側空地）
    tx, ty = 0.44, 0.68
    a.box('Wood', 0.44, 0.40, 0.26, tx, ty, 0.0, bevel=0.01)
    a.cyl('PineDark', 0.42, 0.22, tx, ty, 0.26, seg=4, r2=0.004, rot=(0, 0, math.pi / 4))
    a.box('Window', 0.13, 0.012, 0.13, tx - 0.09, ty - 0.205, 0.08, bevel=0.004)
    a.box('WoodDark', 0.11, 0.012, 0.18, tx + 0.11, ty - 0.205, 0.0, bevel=0.004)
    # 露天溫泉池（東南前庭）
    px, py = 0.58, -0.45
    a.cyl('Stone', 0.54, 0.065, px, py, 0.0, seg=18)
    a.cyl('WaterPool', 0.46, 0.062, px, py, 0.01, seg=18)
    for k in range(8):
        ang = k * 2 * math.pi / 8
        a.sph('Stone', 0.072, px + math.cos(ang) * 0.54, py + math.sin(ang) * 0.54, 0.045, sz=0.7, u=7, v=5)
    a.cyl('Wood', 0.065, 0.09, px - 0.14, py - 0.56, 0.0, seg=8)
    a.rod('Sage', (px + 0.24, py + 0.52, 0.18), (px + 0.44, py + 0.40, 0.11), 0.015)
    stone_lantern(a, -1.02, -0.78)
    stone_lantern(a, 0.06, -0.62)
    finalize(a, root, "tile_senior")
    new_empty("glow_senior_0", root, (-1.02, -0.78, 0.17))
    new_empty("glow_senior_1", root, (0.06, -0.62, 0.17))
    return root


def build_cancer():
    root = new_empty("tile_cancer")
    a = Acc()
    cx, cy = -0.1, 0.1
    a.cyl('Stone', 0.86, 0.04, cx, cy, 0.0, seg=32)
    a.cyl('Stone', 0.74, 0.06, cx, cy, 0.04, seg=32)
    a.cyl('Ivory', 0.60, 0.58, cx, cy, 0.10, seg=32)
    for k in range(8):
        ang = k * math.pi / 4 + math.pi / 8
        a.box('Window', 0.15, 0.016, 0.3, cx + 0.605 * math.cos(ang), cy + 0.605 * math.sin(ang), 0.16,
              rz=ang - math.pi / 2, bevel=0.004)
    for k in range(12):
        ang = k * math.pi / 6
        a.cyl('Cream', 0.035, 0.56, cx + 0.69 * math.cos(ang), cy + 0.69 * math.sin(ang), 0.10, seg=10)
    a.cyl('Cream', 0.76, 0.04, cx, cy, 0.66, seg=32)
    a.sph('Sakura', 0.66, cx, cy, 0.70, sz=0.78, u=24, v=12)
    for k in range(8):  # 穹頂肋
        ang = k * math.pi / 4
        a.sph('SakuraLight', 0.05, cx + math.cos(ang) * 0.5, cy + math.sin(ang) * 0.5, 0.94, sz=0.8, u=6, v=4)
    a.cyl('Gold', 0.012, 0.16, cx, cy, 1.18, seg=8)
    a.sph('SakuraLight', 0.07, cx, cy, 1.36, u=8, v=6)
    # 照護館
    a.box('Ivory', 0.5, 0.46, 0.42, 0.85, -0.42, 0.04, bevel=0.03, seg=2)
    a.box('Sakura', 0.56, 0.52, 0.05, 0.85, -0.42, 0.46, bevel=0.015)
    a.box('Window', 0.34, 0.014, 0.16, 0.85, -0.655, 0.2, bevel=0.004)
    a.box('Window', 0.014, 0.3, 0.16, 0.6, -0.42, 0.2, bevel=0.004)
    # 步道與長椅
    a.box('Sand', 0.34, 0.6, 0.012, -0.1, -0.95, 0.0, bevel=0.004)
    for bx, by, brz in ((0.45, -0.78, 0.5), (-0.62, -0.82, -0.4)):
        a.box('Wood', 0.32, 0.09, 0.03, bx, by, 0.08, rz=brz, bevel=0.006)
        a.box('Wood', 0.32, 0.02, 0.1, bx, by + 0.045, 0.1, rz=brz, bevel=0.006)
        for s in (-0.12, 0.12):
            a.box('WoodDark', 0.025, 0.07, 0.08, bx + s * math.cos(brz), by + s * math.sin(brz), 0.0, rz=brz, bevel=0.004)
    finalize(a, root, "tile_cancer")
    return root


def build_game4():
    root = new_empty("tile_game4")
    a = Acc()
    wy = 0.15
    a.box('Wood', 1.7, 0.78, 0.06, 0, wy, 0.0, bevel=0.012)
    a.box('WoodDark', 1.5, 0.64, 0.025, 0, wy, 0.06, bevel=0.006)
    for yy in (wy - 0.2, wy + 0.2):
        for sx in (-1, 1):
            a.rod('WoodDark', (sx * 0.62, yy, 0.07), (0, yy, 1.62), 0.034, seg=6)
        a.rod('WoodDark', (-0.30, yy, 0.62), (0.30, yy, 0.62), 0.018, seg=5)
    a.rod('Gold', (0, wy - 0.24, 1.62), (0, wy + 0.24, 1.62), 0.045, seg=10)
    for sx, sy in ((-0.95, -0.55), (0.95, -0.52)):
        a.box('Cream', 0.4, 0.34, 0.28, sx, sy, 0.06, bevel=0.015)
        a.box('Window', 0.12, 0.014, 0.1, sx, sy - 0.175, 0.2, bevel=0.004)
        for k in range(4):
            a.box('Coral' if k % 2 == 0 else 'Ivory', 0.1, 0.2, 0.02, sx - 0.15 + k * 0.1, sy - 0.2, 0.32,
                  rot=(-0.3, 0, 0), bevel=0.004)
    finalize(a, root, "tile_game4")

    wheel = new_empty("anim_wheel", root, (0, wy, 1.62))
    w = Acc()
    R = 0.98
    for yy in (-0.12, 0.12):
        w.torus('Ochre', R, 0.032, 0, yy, 0, rot=(math.pi / 2, 0, 0), segR=40, segr=8)
        for k in range(8):
            ang = k * math.pi / 4
            w.rod('Ivory', (0, yy, 0), (math.cos(ang) * R, yy, math.sin(ang) * R), 0.012, seg=4)
    w.cyl('Gold', 0.1, 0.34, 0, 0, 0, seg=14, base=False, rot=(math.pi / 2, 0, 0))
    for k in range(8):
        ang = k * math.pi / 4
        w.sph('Lantern', 0.042, math.cos(ang) * (R + 0.02), -0.17, math.sin(ang) * (R + 0.02), u=8, v=6)
        w.rod('Ochre', (math.cos(ang) * R, -0.12, math.sin(ang) * R), (math.cos(ang) * R, 0.12, math.sin(ang) * R), 0.014, seg=4)
    finalize(w, wheel, "anim_wheel")
    cols = ['Coral', 'Ochre', 'Teal', 'SlateBlue', 'CoralSoft', 'Plum', 'Sage', 'Sakura']
    for k in range(8):
        ang = k * math.pi / 4
        g = new_empty(f"anim_gondola_{k}", wheel, (math.cos(ang) * R, 0, math.sin(ang) * R))
        ga = Acc()
        c = cols[k]
        ga.box(c, 0.22, 0.24, 0.2, 0, 0, 0, base=False, bevel=0.02, seg=2)
        ga.sph(c, 0.125, 0, 0, 0.11, sx=1.0, sy=1.0, sz=0.42, u=10, v=6)
        ga.box('Window', 0.11, 0.012, 0.09, 0, -0.123, 0.01, bevel=0.003, base=False)
        ga.box('Window', 0.11, 0.012, 0.09, 0, 0.123, 0.01, bevel=0.003, base=False)
        ga.box('Window', 0.012, 0.12, 0.09, 0.113, 0, 0.01, bevel=0.003, base=False)
        ga.box('Window', 0.012, 0.12, 0.09, -0.113, 0, 0.01, bevel=0.003, base=False)
        ga.rod('Gold', (0, 0, 0.13), (0, 0, 0.2), 0.01, seg=5)
        finalize(ga, g, f"anim_gondola_{k}")
    return root


def build_hsr():
    root = new_empty("anim_hsr_train")
    a = Acc()
    bz = 0.04
    bh = 0.205
    L = 1.75

    def car(y0, y1):
        ln = abs(y1 - y0)
        ym = (y0 + y1) / 2
        a.box('White', 0.22, ln, bh, 0, ym, bz, bevel=0.03, seg=2)
        a.box('HsrOrange', 0.226, ln, 0.032, 0, ym, bz + 0.07, bevel=0.004)
        a.box('HsrNavy', 0.226, ln, 0.022, 0, ym, bz + 0.035, bevel=0.004)
        a.box('Window', 0.228, max(0.05, ln - 0.12), 0.05, 0, ym, bz + 0.125, bevel=0.006)
        a.box('HsrNavy', 0.19, ln - 0.02, 0.04, 0, ym, 0.0, bevel=0.005)
        a.box('Concrete', 0.1, 0.1, 0.015, 0, ym, bz + bh, bevel=0.004)

    car(-0.255, 0.255)
    a.box('HsrNavy', 0.14, 0.05, 0.12, 0, -0.28, 0.06)
    a.box('HsrNavy', 0.14, 0.05, 0.12, 0, 0.28, 0.06)
    for s in (-1, 1):
        y_in = s * 0.30
        y_nose_start = s * (L / 2 - 0.20)
        car(y_in, y_nose_start)
        a.sph('White', 0.11, 0, y_nose_start, bz + 0.1, sx=1.0, sy=1.85, sz=0.95, u=14, v=10)
        a.sph('HsrNavy', 0.075, 0, y_nose_start + s * 0.07, bz + 0.15, sx=1.0, sy=1.25, sz=0.5, u=10, v=6)
        a.sph('HsrOrange', 0.05, 0, y_nose_start + s * 0.15, bz + 0.04, sx=1.1, sy=1.2, sz=0.5, u=8, v=6)
    finalize(a, root, "anim_hsr_train")
    return root


def build_mascot():
    root = new_empty("anim_mascot")
    a = Acc()
    a.sph('Hair', 0.04, 0.045, -0.012, 0.025, sy=1.4, sz=0.65, u=8, v=6)
    a.sph('Hair', 0.04, -0.045, -0.012, 0.025, sy=1.4, sz=0.65, u=8, v=6)
    a.cyl('Pants', 0.034, 0.12, 0.045, 0, 0.04, seg=10)
    a.cyl('Pants', 0.034, 0.12, -0.045, 0, 0.04, seg=10)
    a.cyl('Pants', 0.075, 0.07, 0, 0, 0.13, seg=14)
    a.cyl('Vest', 0.082, 0.17, 0, 0, 0.16, seg=16, r2=0.068)
    a.cyl('Cream', 0.07, 0.05, 0, 0, 0.30, seg=14, r2=0.05)
    a.sph('Skin', 0.098, 0, 0, 0.385, sz=0.96, u=18, v=12)
    for sx in (-1, 1):
        a.sph('Hair', 0.013, sx * 0.036, -0.088, 0.40, sy=0.5, u=8, v=6)
        a.box('Hair', 0.034, 0.008, 0.007, sx * 0.037, -0.09, 0.43, rz=sx * 0.18, bevel=0.002, base=False)
        a.sph('Blush', 0.02, sx * 0.062, -0.078, 0.362, sy=0.4, sz=0.75, u=8, v=6)
    a.sph('Blush', 0.011, 0, -0.098, 0.378, u=6, v=5)
    a.box('Coral', 0.036, 0.008, 0.012, 0, -0.092, 0.34, bevel=0.003, base=False)
    a.sph('Hair', 0.100, 0, 0.006, 0.425, sy=0.98, sz=0.5, u=14, v=8)
    a.cyl('Straw', 0.175, 0.016, 0, 0, 0.43, seg=24, r2=0.16)
    a.sph('Straw', 0.10, 0, 0, 0.445, sz=0.7, u=16, v=8)
    a.cyl('Coral', 0.103, 0.014, 0, 0, 0.448, seg=16)
    flag_cols = ['Coral', 'Ochre', 'Sage', 'SlateBlue', 'Sakura']
    for k in range(10):
        ang = k * 2 * math.pi / 10
        a.cyl(flag_cols[k % 5], 0.002, 0.05, math.cos(ang) * 0.165, math.sin(ang) * 0.165, 0.382, seg=3, r2=0.026)
    a.cyl('Cream', 0.026, 0.1, 0.092, 0, 0.19, seg=10)
    a.sph('Skin', 0.03, 0.092, 0, 0.185, u=8, v=6)
    finalize(a, root, "anim_mascot")
    arm = new_empty("anim_mascot_arm", root, (-0.092, 0, 0.285))
    b = Acc()
    b.cyl('Cream', 0.026, 0.1, 0, 0, -0.10, seg=10)
    b.sph('Skin', 0.03, 0, 0, -0.115, u=8, v=6)
    b.cyl('WoodDark', 0.013, 0.07, 0, 0, -0.18, seg=8)
    b.box('Wood', 0.06, 0.036, 0.022, 0, 0, -0.205, bevel=0.005)
    b.box('Coral', 0.05, 0.026, 0.008, 0, 0, -0.218, bevel=0.002)
    finalize(b, arm, "anim_mascot_arm")
    return root


def build_props():
    roots = []
    # 低面數但平滑著色的微縮樹（全島上百棵 InstancedMesh，減面省手機 3 萬多三角面！）
    r = new_empty("prop_tree_round")
    a = Acc()
    a.cyl('WoodDark', 0.045, 0.24, 0, 0, 0, seg=5, r2=0.03)
    a.sph('Sage', 0.19, 0, 0, 0.36, u=7, v=5)
    a.sph('SageLight', 0.12, 0.11, 0.03, 0.30, u=6, v=4)
    a.sph('Sage', 0.11, -0.10, -0.04, 0.30, u=6, v=4)
    finalize(a, r, "prop_tree_round")
    roots.append(r)

    r = new_empty("prop_tree_pine")
    a = Acc()
    a.cyl('WoodDark', 0.03, 0.2, 0, 0, 0, seg=5)
    a.cyl('PineDark', 0.20, 0.26, 0, 0, 0.14, seg=6, r2=0.02)
    a.cyl('PineMid', 0.15, 0.24, 0, 0, 0.28, seg=6, r2=0.02)
    a.cyl('PineDark', 0.10, 0.2, 0, 0, 0.42, seg=6, r2=0.01)
    finalize(a, r, "prop_tree_pine")
    roots.append(r)

    r = new_empty("prop_tree_sakura")
    a = Acc()
    a.cyl('WoodDark', 0.03, 0.26, 0, 0, 0, seg=5, r2=0.025)
    a.sph('Sakura', 0.19, 0, 0, 0.38, u=7, v=5)
    a.sph('SakuraLight', 0.13, 0.12, 0.02, 0.32, u=6, v=4)
    a.sph('Sakura', 0.12, -0.11, -0.05, 0.33, u=6, v=4)
    a.sph('SakuraLight', 0.09, 0.0, 0.1, 0.5, u=6, v=4)
    finalize(a, r, "prop_tree_sakura")
    roots.append(r)

    r = new_empty("prop_lamp")
    a = Acc()
    a.cyl('DarkRoof', 0.04, 0.03, 0, 0, 0, seg=6)
    a.cyl('DarkRoof', 0.014, 0.36, 0, 0, 0.03, seg=5)
    a.sph('Lantern', 0.048, 0, 0, 0.385, u=6, v=5)
    a.cyl('DarkRoof', 0.07, 0.04, 0, 0, 0.42, seg=6, r2=0.012)
    finalize(a, r, "prop_lamp")
    roots.append(r)
    return roots


# ===================================================================== 主流程 ==
def clear_scene():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials):
        for item in list(coll):
            coll.remove(item)


def export_glb():
    os.makedirs(os.path.dirname(EXPORT_PATH), exist_ok=True)
    props = bpy.ops.export_scene.gltf.get_rna_type().properties
    vc_enum = [i.identifier for i in props['export_vertex_color'].enum_items] if 'export_vertex_color' in props else []
    kw = dict(filepath=EXPORT_PATH, export_format='GLB', export_yup=True, export_apply=True,
              export_materials='EXPORT',
              export_draco_mesh_compression_enable=True,
              export_draco_mesh_compression_level=6,
              export_draco_position_quantization=14,
              export_draco_normal_quantization=10,
              export_draco_color_quantization=8)
    if 'ACTIVE' in vc_enum:
        kw['export_vertex_color'] = 'ACTIVE'
    for opt in ('export_animations', 'export_cameras', 'export_lights'):
        if opt in props:
            kw[opt] = False
    bpy.ops.export_scene.gltf(**kw)
    print("vertex_color enum:", vc_enum)


def check_glb():
    with open(EXPORT_PATH, 'rb') as f:
        data = f.read()
    jlen, jtype = struct.unpack('<II', data[12:20])
    j = json.loads(data[20:20 + jlen].decode('utf-8'))
    names = {n.get('name') for n in j['nodes']}
    need = [
        'tile_hub', 'tile_lp', 'tile_ls', 'tile_group', 'tile_accident', 'tile_senior', 'tile_cancer', 'tile_ci', 'tile_officer',
        'tile_game1', 'tile_game2', 'tile_game3', 'tile_game4', 'tile_game5',
        'tile_scenic_hsr', 'tile_scenic_forest', 'tile_scenic_oldtown', 'tile_scenic_park', 'tile_scenic_pier',
        'islet_lighthouse', 'islet_tea', 'islet_beach', 'islet_sand',
        'prop_windmill_pole', 'anim_windmill_blades',
        'anim_hsr_train', 'anim_mascot', 'anim_mascot_arm', 'anim_wheel',
        'anim_stamp', 'anim_cross', 'anim_glass', 'anim_orb_lp', 'anim_orb_ci',
        'anim_boat_sail', 'anim_boat_ferry', 'anim_plane', 'anim_balloon', 'anim_road_car',
        'prop_tree_round', 'prop_tree_pine', 'prop_tree_sakura', 'prop_lamp'
    ] + [f'anim_gondola_{i}' for i in range(8)] + [f'anim_orb_ls_{i}' for i in range(3)]
    missing = [n for n in need if n not in names]
    has_draco = 'KHR_draco_mesh_compression' in (j.get('extensionsUsed') or [])
    has_col = False
    for me in j['meshes']:
        for p in me['primitives']:
            ext = p.get('extensions', {}).get('KHR_draco_mesh_compression', {})
            if 'COLOR_0' in p.get('attributes', {}) or 'COLOR_0' in ext.get('attributes', {}):
                has_col = True
    print("GLB_SIZE_KB:", round(len(data) / 1024, 1))
    print("GLB_MISSING_NODES:", missing)
    print("GLB_DRACO:", has_draco, " COLOR_0:", has_col, " meshes:", len(j['meshes']), " materials:", len(j['materials']))
    print("GLB_EXTENSIONS:", j.get('extensionsUsed'))
    return not missing and has_draco and has_col


def main():
    global COLL
    clear_scene()
    COLL = bpy.context.scene.collection
    make_materials()
    roots = [build_hub(), build_senior(), build_cancer(), build_game4(), build_hsr(), build_mascot()] + build_props()
    roots += build_stage2_all(Acc, new_empty, finalize, stone_lantern)
    bpy.context.view_layer.update()
    for r in roots:
        bake_ao(r)
    n_tris = 0
    for ob in bpy.data.objects:
        if ob.type == 'MESH':
            n_tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print("OBJECTS:", len(bpy.data.objects), " TRIS:", n_tris)
    export_glb()
    ok = check_glb()
    print("BUILD_OK" if ok else "BUILD_FAIL")


if __name__ == "__main__":
    main()

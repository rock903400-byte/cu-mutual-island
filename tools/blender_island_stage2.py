"""
儲互社互助島 — 階段二全島模型建置（其餘 6 基金站、4 遊戲攤、5 風景格、離島與載具）
由 tools/build_blender_island.py 匯入執行，共用 Acc、new_empty、finalize、stone_lantern。
"""
import math


def build_stage2_all(Acc, new_empty, finalize, stone_lantern):
    roots = []

    # ===================================================== 6 個互助基金主角站 ==
    # 1) 貸款安全 LP — 新古典圓柱金庫銀行＋旋轉金色錢幣徽章
    def build_lp():
        root = new_empty("tile_lp")
        a = Acc()
        # 主金庫（階梯＋四柱門廊＋三角山花）
        a.box('Stone', 1.18, 0.88, 0.08, 0, 0.22, 0.0, bevel=0.012)
        a.box('Stone', 1.06, 0.78, 0.05, 0, 0.22, 0.08, bevel=0.01)
        a.box('Ivory', 0.96, 0.66, 0.56, 0, 0.26, 0.13, bevel=0.018, seg=2)
        a.box('Cream', 1.04, 0.74, 0.05, 0, 0.26, 0.69, bevel=0.01)
        a.gable('SlateBlue', 1.06, 0.78, 0.26, 0, 0.26, 0.74, bevel=0.012)
        a.box('Gold', 1.08, 0.045, 0.03, 0, 0.26, 0.99, bevel=0.006)
        # 四柱門廊＋三角山花
        for x in (-0.36, -0.14, 0.14, 0.36):
            a.cyl('Cream', 0.032, 0.52, x, -0.12, 0.13, seg=10)
            a.box('Cream', 0.09, 0.09, 0.025, x, -0.12, 0.65, bevel=0.005)
        a.box('Cream', 0.92, 0.18, 0.045, 0, -0.12, 0.675, bevel=0.01)
        a.gable('Cream', 0.90, 0.16, 0.18, 0, -0.12, 0.72, bevel=0.008)
        a.box('WoodDark', 0.18, 0.02, 0.28, 0, -0.075, 0.13, bevel=0.005)
        a.cyl('Gold', 0.04, 0.02, 0, -0.09, 0.27, seg=12, base=False, rot=(math.pi / 2, 0, 0))
        for x in (-0.28, 0.28):
            a.box('Window', 0.14, 0.016, 0.24, x, -0.075, 0.24, bevel=0.004)
        for sx in (-0.485, 0.485):
            a.box('Window', 0.016, 0.32, 0.22, sx, 0.26, 0.26, bevel=0.004)
        # 左右帳務配角館
        a.box('Cream', 0.46, 0.44, 0.48, -0.94, -0.35, 0.0, bevel=0.016)
        a.box('Concrete', 0.52, 0.50, 0.04, -0.94, -0.35, 0.48, bevel=0.008)
        a.box('Window', 0.28, 0.014, 0.14, -0.94, -0.575, 0.24, bevel=0.004)
        a.box('Ivory', 0.46, 0.42, 0.38, 0.92, -0.35, 0.0, bevel=0.016)
        a.box('Ochre', 0.52, 0.48, 0.04, 0.92, -0.35, 0.38, bevel=0.008)
        a.box('Coral', 0.46, 0.14, 0.025, 0.92, -0.58, 0.28, rot=(-0.3, 0, 0), bevel=0.005)
        a.box('Window', 0.26, 0.014, 0.14, 0.92, -0.565, 0.12, bevel=0.004)
        # 迎賓石道
        a.box('Stone', 0.46, 0.72, 0.018, 0, -0.68, 0.0, bevel=0.004)
        finalize(a, root, "tile_lp")
        # 浮動旋轉金幣徽章
        orb = new_empty("anim_orb_lp", root, (0, 0.26, 1.32))
        oa = Acc()
        oa.cyl('Gold', 0.22, 0.065, 0, 0, 0, seg=18, base=False, rot=(math.pi / 2, 0, 0), bevel=0.012)
        oa.cyl('Lantern', 0.15, 0.075, 0, 0, 0, seg=14, base=False, rot=(math.pi / 2, 0, 0))
        finalize(oa, orb, "anim_orb_lp")
        new_empty("glow_lp_0", root, (0, 0.26, 1.32))
        return root

    # 2) 人壽儲蓄 LS — 儲蓄生命大樹＋金色果實＋溫馨斜頂莊園
    def build_ls():
        root = new_empty("tile_ls")
        a = Acc()
        # 主角儲蓄大樹（東北側）
        tx, ty = 0.48, 0.36
        a.cyl('Stone', 0.42, 0.06, tx, ty, 0.0, seg=16)
        a.cyl('WoodDark', 0.14, 0.62, tx, ty, 0.04, seg=8, r2=0.08)
        a.rod('WoodDark', (tx, ty, 0.42), (tx - 0.24, ty - 0.10, 0.68), 0.045, seg=6)
        a.rod('WoodDark', (tx, ty, 0.46), (tx + 0.22, ty + 0.12, 0.72), 0.045, seg=6)
        a.sph('Sage', 0.42, tx, ty, 0.86, sz=0.88, u=10, v=7)
        a.sph('SageLight', 0.28, tx - 0.26, ty - 0.14, 0.78, u=8, v=6)
        a.sph('PineMid', 0.26, tx + 0.24, ty + 0.14, 0.80, u=8, v=6)
        a.sph('SageLight', 0.22, tx + 0.06, ty - 0.18, 1.08, u=8, v=6)
        # 西側溫馨雙層主宅
        a.box('Ivory', 0.68, 0.58, 0.48, -0.52, -0.18, 0.0, bevel=0.018, seg=2)
        a.gable('CoralSoft', 0.78, 0.68, 0.28, -0.52, -0.18, 0.48, bevel=0.012)
        a.box('Coral', 0.10, 0.10, 0.22, -0.32, -0.02, 0.62, bevel=0.008)
        a.box('Wood', 0.15, 0.018, 0.22, -0.52, -0.475, 0.0, bevel=0.005)
        a.box('Window', 0.14, 0.016, 0.14, -0.72, -0.475, 0.22, bevel=0.004)
        a.box('Window', 0.14, 0.016, 0.14, -0.32, -0.475, 0.22, bevel=0.004)
        a.box('Window', 0.26, 0.016, 0.14, -0.52, -0.475, 0.34, bevel=0.004)
        # 東南側橘頂小屋＋西北青綠小屋
        a.box('Cream', 0.46, 0.42, 0.36, 0.74, -0.48, 0.0, bevel=0.015)
        a.gable('Ochre', 0.54, 0.48, 0.22, 0.74, -0.48, 0.36, rz=-0.2)
        a.box('Window', 0.20, 0.014, 0.13, 0.74, -0.695, 0.14, bevel=0.004)
        a.box('Ivory', 0.44, 0.40, 0.34, -0.74, 0.56, 0.0, bevel=0.015)
        a.cyl('Teal', 0.38, 0.24, -0.74, 0.56, 0.34, seg=4, r2=0.004, rot=(0, 0, math.pi / 4))
        a.box('Window', 0.18, 0.014, 0.12, -0.74, 0.355, 0.12, bevel=0.004)
        # 庭院石板路
        a.box('Sand', 0.26, 0.75, 0.015, 0.05, -0.72, 0.0, bevel=0.004)
        finalize(a, root, "tile_ls")
        # 3 顆環繞金色儲蓄果實
        for i in range(3):
            ang = i * 2 * math.pi / 3
            ox = tx + math.cos(ang) * 0.48
            oy = ty + math.sin(ang) * 0.48
            oz = 0.78 + i * 0.10
            o = new_empty(f"anim_orb_ls_{i}", root, (ox, oy, oz))
            oa = Acc()
            oa.sph('Gold', 0.09, 0, 0, 0, u=8, v=6)
            oa.cyl('Sage', 0.015, 0.05, 0, 0, 0.08, seg=5)
            finalize(oa, o, f"anim_orb_ls_{i}")
        return root

    # 3) 社員團體 A~F — 台灣溫馨社區聚落（5 棟多彩小宅＋中央鄰里小公園）
    def build_group():
        root = new_empty("tile_group")
        a = Acc()
        # 中央圓形鄰里小公園＋木長椅
        a.cyl('Stone', 0.50, 0.03, 0, -0.14, 0.0, seg=20)
        a.cyl('SageLight', 0.44, 0.025, 0, -0.14, 0.03, seg=20)
        a.box('Wood', 0.24, 0.08, 0.025, 0, -0.34, 0.09, bevel=0.005)
        a.box('WoodDark', 0.24, 0.02, 0.07, 0, -0.30, 0.11, bevel=0.004)
        # 5 棟錯落台灣小宅（正面留白給小管家）
        houses = [
            (-0.78, 0.54, 0.48, 0.44, 0.42, 'Ivory', 'Coral', 0.18, False),
            (0.05, 0.70, 0.50, 0.42, 0.50, 'Cream', 'Teal', 0.0, False),
            (0.84, 0.36, 0.46, 0.44, 0.38, 'Ivory', 'Ochre', -0.22, False),
            (-0.88, -0.40, 0.46, 0.42, 0.48, 'Cream', 'SlateBlue', 0.15, True),
            (0.80, -0.44, 0.48, 0.42, 0.38, 'Ivory', 'CoralSoft', -0.18, False),
        ]
        for hx, hy, w, d, h, wc, rc, rz, flat in houses:
            a.box(wc, w, d, h, hx, hy, 0.0, rz=rz, bevel=0.016)
            if flat:
                a.box(rc, w + 0.05, d + 0.05, 0.045, hx, hy, h, rz=rz, bevel=0.008)
                a.box('Concrete', 0.12, 0.10, 0.07, hx + 0.08, hy + 0.06, h + 0.045, rz=rz, bevel=0.005)
            else:
                a.gable(rc, w + 0.08, d + 0.08, 0.22, hx, hy, h, rz=rz, bevel=0.01)
            # 窗戶＋可愛遮雨棚
            cx, cy = hx + math.sin(rz) * (d / 2 + 0.008), hy - math.cos(rz) * (d / 2 + 0.008)
            a.box('Window', w * 0.58, 0.014, 0.12, cx, cy, h * 0.55, rz=rz, bevel=0.004)
            if h >= 0.46:
                a.box('Window', w * 0.58, 0.014, 0.11, cx, cy, h * 0.24, rz=rz, bevel=0.004)
            else:
                a.box('Wood', 0.11, 0.014, 0.16, cx, cy, 0.0, rz=rz, bevel=0.004)
        finalize(a, root, "tile_group")
        return root

    # 4) 團體意外 — 海灣交通轉運站＋木質碼頭＋迷你接駁巴士
    def build_accident():
        root = new_empty("tile_accident")
        a = Acc()
        # 弧頂客運轉運站
        a.box('Stone', 1.12, 0.72, 0.05, -0.30, 0.26, 0.0, bevel=0.01)
        a.box('Ivory', 0.94, 0.56, 0.46, -0.30, 0.26, 0.05, bevel=0.018, seg=2)
        a.box('Coral', 1.06, 0.68, 0.07, -0.30, 0.26, 0.51, bevel=0.018)
        a.cyl('Coral', 0.28, 1.04, -0.30, 0.26, 0.56, seg=12, base=False, rot=(0, math.pi / 2, 0), scale=(0.45, 1.0))
        a.box('Window', 0.74, 0.016, 0.24, -0.30, -0.025, 0.18, bevel=0.005)
        a.box('Window', 0.016, 0.38, 0.22, -0.775, 0.26, 0.20, bevel=0.004)
        # 右側港灣指揮塔
        a.box('Cream', 0.48, 0.46, 0.64, 0.78, 0.34, 0.0, bevel=0.016)
        a.box('SlateBlue', 0.54, 0.52, 0.05, 0.78, 0.34, 0.64, bevel=0.01)
        a.box('Window', 0.36, 0.36, 0.15, 0.78, 0.34, 0.46, bevel=0.005)
        a.cyl('Gold', 0.015, 0.22, 0.78, 0.34, 0.69, seg=6)
        a.sph('Lantern', 0.038, 0.78, 0.34, 0.92, u=7, v=5)
        # 南側木質碼頭＋安全護柱＋停靠接駁巴士
        a.box('Wood', 1.24, 0.54, 0.07, 0.14, -0.64, 0.0, bevel=0.01)
        for bx in (-0.42, 0.0, 0.42, 0.72):
            a.cyl('Coral', 0.032, 0.14, bx, -0.88, 0.06, seg=8)
            a.cyl('Ivory', 0.034, 0.04, bx, -0.88, 0.14, seg=8)
        # 可愛迷你橘白接駁公車
        a.box('Ochre', 0.42, 0.20, 0.18, -0.45, -0.36, 0.04, rz=0.08, bevel=0.025)
        a.box('Window', 0.32, 0.21, 0.07, -0.45, -0.36, 0.13, rz=0.08, bevel=0.006)
        for wx in (-0.57, -0.33):
            for wy in (-0.45, -0.27):
                a.cyl('DarkRoof', 0.04, 0.03, wx, wy, 0.04, seg=8, base=False, rot=(math.pi / 2, 0, 0))
        finalize(a, root, "tile_accident")
        new_empty("glow_accident_0", root, (0.78, 0.34, 0.92))
        return root

    # 5) 重大疾病 CI — 現代雙子醫療塔＋空橋＋紫晶守護燈標
    def build_ci():
        root = new_empty("tile_ci")
        a = Acc()
        # 主醫療白塔
        a.box('Stone', 0.76, 0.72, 0.06, -0.18, 0.20, 0.0, bevel=0.01)
        a.box('Ivory', 0.64, 0.60, 1.04, -0.18, 0.20, 0.06, bevel=0.024, seg=2)
        a.box('Plum', 0.70, 0.66, 0.06, -0.18, 0.20, 1.10, bevel=0.014)
        for f in range(3):
            wz = 0.24 + f * 0.28
            a.box('Window', 0.50, 0.615, 0.12, -0.18, 0.20, wz, bevel=0.005)
            a.box('Window', 0.655, 0.42, 0.12, -0.18, 0.20, wz, bevel=0.005)
        # 副醫療塔＋空中連通廊道
        a.box('Cream', 0.52, 0.50, 0.70, 0.68, -0.16, 0.0, bevel=0.02, seg=2)
        a.box('SlateBlue', 0.58, 0.56, 0.055, 0.68, -0.16, 0.70, bevel=0.012)
        for f in range(2):
            wz = 0.18 + f * 0.26
            a.box('Window', 0.38, 0.515, 0.11, 0.68, -0.16, wz, bevel=0.005)
        a.box('Window', 0.48, 0.18, 0.16, 0.26, 0.02, 0.42, rz=-0.38, bevel=0.01)
        a.box('Ivory', 0.48, 0.20, 0.03, 0.26, 0.02, 0.58, rz=-0.38, bevel=0.006)
        # 西南門診低樓
        a.box('Ivory', 0.46, 0.44, 0.40, -0.88, -0.44, 0.0, bevel=0.018)
        a.box('Plum', 0.52, 0.50, 0.045, -0.88, -0.44, 0.40, bevel=0.01)
        a.box('Window', 0.30, 0.014, 0.16, -0.88, -0.665, 0.16, bevel=0.004)
        finalize(a, root, "tile_ci")
        # 塔頂旋轉紫晶守護燈標
        orb = new_empty("anim_orb_ci", root, (-0.18, 0.20, 1.44))
        oa = Acc()
        oa.cyl('Sakura', 0.16, 0.20, 0, 0, 0.0, seg=4, r2=0.004)
        oa.cyl('Plum', 0.16, 0.20, 0, 0, -0.20, seg=4, r2=0.004, rot=(math.pi, 0, 0))
        oa.torus('Gold', 0.21, 0.016, 0, 0, 0, segR=20, segr=6)
        finalize(oa, orb, "anim_orb_ci")
        new_empty("glow_ci_0", root, (-0.18, 0.20, 1.44))
        return root

    # 6) 各級幹部 — 金色圓頂議事堂＋迎賓柱廊＋旗桿廣場
    def build_officer():
        root = new_empty("tile_officer")
        a = Acc()
        # 雙階石板迎賓台
        a.box('Stone', 1.32, 0.88, 0.06, 0, 0.26, 0.0, bevel=0.012)
        a.box('Stone', 1.20, 0.78, 0.05, 0, 0.26, 0.06, bevel=0.01)
        a.box('Ivory', 1.12, 0.68, 0.54, 0, 0.28, 0.11, bevel=0.018, seg=2)
        a.box('Cream', 1.20, 0.76, 0.05, 0, 0.28, 0.65, bevel=0.01)
        # 6 柱正面柱廊＋暖光高窗
        for x in (-0.45, -0.27, -0.09, 0.09, 0.27, 0.45):
            a.cyl('Cream', 0.026, 0.52, x, -0.09, 0.11, seg=8)
        for x in (-0.36, 0.0, 0.36):
            a.box('Window', 0.14, 0.016, 0.24, x, -0.065, 0.24, bevel=0.004)
        # 暖金羅紋圓頂＋塔尖
        a.cyl('Cream', 0.44, 0.14, 0, 0.28, 0.70, seg=20)
        a.sph('Ochre', 0.43, 0, 0.28, 0.84, sz=0.86, u=18, v=10)
        a.cyl('Gold', 0.014, 0.20, 0, 0.28, 1.20, seg=8)
        a.sph('Gold', 0.04, 0, 0.28, 1.38, u=8, v=6)
        # 左右側翼會館
        a.box('Cream', 0.44, 0.40, 0.38, -0.92, -0.42, 0.0, rz=0.18, bevel=0.015)
        a.gable('SlateBlue', 0.50, 0.46, 0.20, -0.92, -0.42, 0.38, rz=0.18)
        a.box('Window', 0.22, 0.014, 0.13, -0.92, -0.625, 0.16, rz=0.18, bevel=0.004)
        a.box('Cream', 0.44, 0.40, 0.38, 0.92, -0.42, 0.0, rz=-0.18, bevel=0.015)
        a.gable('Coral', 0.50, 0.46, 0.20, 0.92, -0.42, 0.38, rz=-0.18)
        a.box('Window', 0.22, 0.014, 0.13, 0.92, -0.625, 0.16, rz=-0.18, bevel=0.004)
        # 廣場雙儀仗旗桿
        for sx, fc in ((-0.46, 'Coral'), (0.46, 'Teal')):
            a.cyl('Stone', 0.06, 0.05, sx, -0.56, 0.0, seg=10)
            a.cyl('Gold', 0.012, 0.52, sx, -0.56, 0.05, seg=6)
            a.box(fc, 0.15, 0.014, 0.09, sx + 0.08, -0.56, 0.46, bevel=0.003)
        finalize(a, root, "tile_officer")
        return root

    # ===================================================== 4 座挑戰區遊戲攤 ==
    # 7) 核保快刷亭 — 8 片條紋馬戲帳篷＋彈跳橡皮印章
    def build_game1():
        root = new_empty("tile_game1")
        a = Acc()
        tx, ty = -0.22, 0.12
        a.cyl('Stone', 0.84, 0.05, tx, ty, 0.0, seg=16)
        a.cyl('Ivory', 0.72, 0.44, tx, ty, 0.05, seg=16)
        a.box('Wood', 0.46, 0.14, 0.22, tx, ty - 0.68, 0.05, bevel=0.01)  # 接待櫃檯
        # 8 片紅白相間帳篷頂（圓滑 16 角尖頂＋8 片交錯三角蓬面）
        for i in range(8):
            a1 = i * math.pi / 4
            a2 = (i + 1) * math.pi / 4
            am = (a1 + a2) / 2
            bm = a.bm('Coral' if i % 2 == 0 else 'Ivory')
            v0 = bm.verts.new((tx, ty, 1.02))
            v1 = bm.verts.new((tx + math.cos(a1) * 0.88, ty + math.sin(a1) * 0.88, 0.45))
            vm = bm.verts.new((tx + math.cos(am) * 0.90, ty + math.sin(am) * 0.90, 0.44))
            v2 = bm.verts.new((tx + math.cos(a2) * 0.88, ty + math.sin(a2) * 0.88, 0.45))
            bm.faces.new((v0, v1, vm))
            bm.faces.new((v0, vm, v2))
            # 荷葉垂簾邊
            v1b = bm.verts.new((tx + math.cos(a1) * 0.88, ty + math.sin(a1) * 0.88, 0.37))
            vmb = bm.verts.new((tx + math.cos(am) * 0.90, ty + math.sin(am) * 0.90, 0.35))
            v2b = bm.verts.new((tx + math.cos(a2) * 0.88, ty + math.sin(a2) * 0.88, 0.37))
            bm.faces.new((v1, v1b, vmb, vm))
            bm.faces.new((vm, vmb, v2b, v2))
        a.sph('Gold', 0.075, tx, ty, 1.04, u=8, v=6)
        # 兩座園遊小攤
        a.box('Ivory', 0.46, 0.42, 0.40, 0.85, -0.35, 0.0, rz=-0.2, bevel=0.015)
        a.gable('Ochre', 0.52, 0.48, 0.20, 0.85, -0.35, 0.40, rz=-0.2)
        a.box('Window', 0.22, 0.014, 0.14, 0.85, -0.565, 0.16, rz=-0.2, bevel=0.004)
        a.box('Cream', 0.42, 0.36, 0.32, 0.72, 0.66, 0.0, rz=0.35, bevel=0.015)
        a.box('CoralSoft', 0.48, 0.42, 0.045, 0.72, 0.66, 0.32, rz=0.35, bevel=0.008)
        finalize(a, root, "tile_game1")
        # 彈跳橡皮印章
        st = new_empty("anim_stamp", root, (tx, ty, 1.24))
        sa = Acc()
        sa.box('Teal', 0.36, 0.24, 0.11, 0, 0, 0, base=False, bevel=0.018)
        sa.box('Coral', 0.30, 0.18, 0.03, 0, 0, -0.06, base=False, bevel=0.006)
        sa.cyl('WoodDark', 0.055, 0.24, 0, 0, 0.05, seg=10, r2=0.085)
        sa.sph('WoodDark', 0.09, 0, 0, 0.30, u=10, v=7)
        finalize(sa, st, "anim_stamp")
        return root

    # 8) 互助配對診所 — 多翼社區診所（南移避開北側高架橋）＋旋轉立體紅十字
    def build_game2():
        root = new_empty("tile_game2")
        a = Acc()
        cx, cy = -0.15, -0.05  # 遠離北側高架橋
        a.box('Stone', 1.04, 0.72, 0.05, cx, cy, 0.0, bevel=0.01)
        a.box('Ivory', 0.94, 0.62, 0.54, cx, cy, 0.05, bevel=0.018, seg=2)
        a.gable('Teal', 1.04, 0.72, 0.26, cx, cy, 0.59, bevel=0.012)
        a.box('CoralSoft', 0.44, 0.18, 0.03, cx, cy - 0.38, 0.32, rot=(-0.25, 0, 0), bevel=0.006)
        a.box('Window', 0.20, 0.014, 0.16, cx - 0.26, cy - 0.315, 0.26, bevel=0.004)
        a.box('Window', 0.20, 0.014, 0.16, cx + 0.26, cy - 0.315, 0.26, bevel=0.004)
        a.box('Wood', 0.16, 0.016, 0.24, cx, cy - 0.315, 0.05, bevel=0.004)
        # 東側藥局配翼＋西側小屋
        a.box('Cream', 0.52, 0.48, 0.42, 0.72, -0.34, 0.0, rz=0.14, bevel=0.015)
        a.box('Teal', 0.58, 0.54, 0.05, 0.72, -0.34, 0.42, rz=0.14, bevel=0.008)
        a.box('Window', 0.28, 0.014, 0.14, 0.72, -0.585, 0.18, rz=0.14, bevel=0.004)
        a.box('Ivory', 0.40, 0.38, 0.34, -0.96, -0.38, 0.0, rz=-0.18, bevel=0.015)
        a.gable('Wood', 0.46, 0.44, 0.18, -0.96, -0.38, 0.34, rz=-0.18)
        finalize(a, root, "tile_game2")
        cr = new_empty("anim_cross", root, (cx, cy, 1.12))
        ca = Acc()
        ca.box('Coral', 0.36, 0.09, 0.11, 0, 0, 0, base=False, bevel=0.018)
        ca.box('Coral', 0.11, 0.09, 0.36, 0, 0, 0, base=False, bevel=0.018)
        finalize(ca, cr, "anim_cross")
        return root

    # 9) 理賠神探塔 — 復古霧藍鐘塔檔案館＋擺動金色放大鏡
    def build_game3():
        root = new_empty("tile_game3")
        a = Acc()
        a.box('Stone', 0.84, 0.82, 0.06, 0, 0.08, 0.0, bevel=0.01)
        a.box('Cream', 0.70, 0.68, 0.88, 0, 0.08, 0.06, rz=0.18, bevel=0.02, seg=2)
        a.box('Cream', 0.78, 0.76, 0.05, 0, 0.08, 0.94, rz=0.18, bevel=0.01)
        a.cyl('SlateBlue', 0.56, 0.42, 0, 0.08, 0.99, seg=4, r2=0.005, rot=(0, 0, math.pi / 4 + 0.18))
        for wz in (0.28, 0.62):
            a.box('Window', 0.42, 0.70, 0.14, 0, 0.08, wz, rz=0.18, bevel=0.005)
            a.box('Window', 0.72, 0.42, 0.14, 0, 0.08, wz, rz=0.18, bevel=0.005)
        # 左右檔案副館
        a.box('Ivory', 0.48, 0.44, 0.48, -0.84, -0.38, 0.0, bevel=0.015)
        a.box('Stone', 0.54, 0.50, 0.045, -0.84, -0.38, 0.48, bevel=0.008)
        a.box('Window', 0.26, 0.014, 0.14, -0.84, -0.605, 0.24, bevel=0.004)
        a.box('Ivory', 0.46, 0.44, 0.40, 0.84, -0.42, 0.0, rz=-0.22, bevel=0.015)
        a.gable('CoralSoft', 0.52, 0.50, 0.20, 0.84, -0.42, 0.40, rz=-0.22)
        finalize(a, root, "tile_game3")
        gl = new_empty("anim_glass", root, (0, 0.08, 1.66))
        ga = Acc()
        ga.torus('Gold', 0.23, 0.042, 0, 0, 0, rot=(math.pi / 2, 0, 0), segR=22, segr=8)
        ga.cyl('Window', 0.20, 0.018, 0, 0, 0, seg=16, base=False, rot=(math.pi / 2, 0, 0))
        ga.rod('WoodDark', (0.16, 0, -0.16), (0.38, 0, -0.38), 0.04, seg=8)
        finalize(ga, gl, "anim_glass")
        return root

    # 10) 25 號郵政站 — 台灣老郵局＋招牌紅綠歪腰雙郵筒
    def build_game5():
        root = new_empty("tile_game5")
        a = Acc()
        a.box('Stone', 1.12, 0.76, 0.06, -0.10, 0.28, 0.0, bevel=0.01)
        a.box('Ivory', 1.02, 0.66, 0.60, -0.10, 0.28, 0.06, bevel=0.018, seg=2)
        a.gable('Plum', 1.12, 0.76, 0.28, -0.10, 0.28, 0.66, bevel=0.012)
        a.box('Ochre', 0.72, 0.16, 0.04, -0.10, -0.12, 0.42, rot=(-0.25, 0, 0), bevel=0.008)
        a.box('Window', 0.66, 0.016, 0.18, -0.10, -0.055, 0.22, bevel=0.004)
        # 郵務側館
        a.box('Cream', 0.46, 0.42, 0.40, 0.90, -0.34, 0.0, rz=-0.25, bevel=0.015)
        a.box('Ochre', 0.52, 0.48, 0.045, 0.90, -0.34, 0.40, rz=-0.25, bevel=0.008)
        a.box('Window', 0.24, 0.014, 0.14, 0.90, -0.555, 0.18, rz=-0.25, bevel=0.004)
        # 招牌紅綠台灣歪腰雙郵筒（可愛圓頭＋投信口）
        for mx, mc in ((-0.34, 'Red'), (0.04, 'Green')):
            a.box('Stone', 0.30, 0.26, 0.05, mx, -0.66, 0.0, bevel=0.008)
            a.box(mc, 0.24, 0.20, 0.44, mx + 0.02, -0.66, 0.05, rot=(0, 0.11, 0), bevel=0.022)
            a.cyl(mc, 0.10, 0.24, mx + 0.05, -0.66, 0.49, seg=12, base=False, rot=(0, math.pi / 2 + 0.11, 0))
            a.box('DarkRoof', 0.13, 0.02, 0.032, mx + 0.03, -0.765, 0.36, rot=(0, 0.11, 0), bevel=0.004)
        finalize(a, root, "tile_game5")
        return root

    # ===================================================== 5 個風景微縮格 ==
    def build_scenic_hsr():
        root = new_empty("tile_scenic_hsr")
        a = Acc()
        a.box('Stone', 1.30, 0.72, 0.05, 0, 0.12, 0.0, bevel=0.01)
        a.box('White', 1.12, 0.52, 0.42, 0, 0.12, 0.05, rz=0.18, bevel=0.02, seg=2)
        a.cyl('Concrete', 0.30, 1.20, 0, 0.12, 0.48, seg=12, base=False, rot=(0, math.pi / 2, 0.18), scale=(0.42, 1.0))
        a.box('Window', 0.88, 0.54, 0.16, 0, 0.12, 0.22, rz=0.18, bevel=0.006)
        a.box('HsrOrange', 0.96, 0.54, 0.035, 0, 0.12, 0.40, rz=0.18, bevel=0.004)
        finalize(a, root, "tile_scenic_hsr")
        return root

    def build_scenic_forest():
        root = new_empty("tile_scenic_forest")
        a = Acc()
        a.box('Stone', 0.62, 0.54, 0.04, 0, 0, 0.0, rz=0.25, bevel=0.008)
        a.box('Wood', 0.50, 0.44, 0.34, 0, 0, 0.04, rz=0.25, bevel=0.015)
        a.gable('Coral', 0.60, 0.54, 0.24, 0, 0, 0.38, rz=0.25, bevel=0.01)
        a.box('Stone', 0.09, 0.09, 0.18, 0.14, 0.10, 0.50, rz=0.25, bevel=0.006)
        a.box('Window', 0.20, 0.016, 0.13, 0.06, -0.22, 0.18, rz=0.25, bevel=0.004)
        finalize(a, root, "tile_scenic_forest")
        return root

    def build_scenic_oldtown():
        root = new_empty("tile_scenic_oldtown")
        a = Acc()
        # 集中在中南側（y ≤ 0.02），完全避開北側高鐵高架橋
        specs = [
            (-0.58, -0.18, 0.52, 0.46, 0.52, 'Ivory', 'Coral', 0.08),
            (0.10, -0.34, 0.50, 0.44, 0.44, 'Cream', 'Ochre', -0.05),
            (0.72, -0.16, 0.48, 0.42, 0.40, 'Ivory', 'Teal', 0.14),
        ]
        for x, y, w, d, h, wc, rc, rz in specs:
            a.box(wc, w, d, h, x, y, 0.0, rz=rz, bevel=0.016)
            a.gable(rc, w + 0.08, d + 0.08, 0.20, x, y, h, rz=rz, bevel=0.01)
            a.box('Window', w * 0.58, 0.014, 0.13, x, y - d / 2 - 0.006, h * 0.56, rz=rz, bevel=0.004)
            a.box('WoodDark', w * 0.66, 0.08, 0.16, x, y - d / 2 - 0.02, 0.0, rz=rz, bevel=0.006)
        finalize(a, root, "tile_scenic_oldtown")
        return root

    def build_scenic_park():
        root = new_empty("tile_scenic_park")
        a = Acc()
        a.cyl('Stone', 0.74, 0.045, 0, 0, 0.0, seg=22)
        a.cyl('WaterPool', 0.66, 0.042, 0, 0, 0.01, seg=22)
        # 紅色小拱橋跨過湖面
        for k in range(5):
            t = (k - 2) / 2.0
            a.box('Coral', 0.24, 0.24, 0.03, t * 0.34, 0, 0.12 - t * t * 0.05, rot=(0, t * 0.22, 0), bevel=0.006)
        for sy in (-0.11, 0.11):
            a.rod('Coral', (-0.68, sy, 0.14), (0, sy, 0.22), 0.015, seg=5)
            a.rod('Coral', (0, sy, 0.22), (0.68, sy, 0.14), 0.015, seg=5)
        a.box('Wood', 0.28, 0.09, 0.025, 0, -0.92, 0.08, bevel=0.005)
        finalize(a, root, "tile_scenic_park")
        return root

    def build_scenic_pier():
        root = new_empty("tile_scenic_pier")
        a = Acc()
        a.box('Wood', 1.48, 0.76, 0.06, 0, -0.10, 0.0, bevel=0.01)
        # 海景小涼亭
        a.box('Ivory', 0.56, 0.48, 0.34, -0.36, 0.28, 0.06, bevel=0.015)
        a.gable('CoralSoft', 0.66, 0.56, 0.22, -0.36, 0.28, 0.40, bevel=0.01)
        a.box('Window', 0.30, 0.014, 0.15, -0.36, 0.035, 0.18, bevel=0.004)
        # 繫船柱與木涼棚
        for bx in (-0.58, 0.0, 0.58):
            a.cyl('WoodDark', 0.035, 0.14, bx, -0.44, 0.06, seg=8)
        for sx in (0.20, 0.62):
            for sy in (-0.32, 0.06):
                a.cyl('WoodDark', 0.02, 0.34, sx, sy, 0.06, seg=6)
        a.box('Ivory', 0.50, 0.46, 0.03, 0.41, -0.13, 0.40, bevel=0.008)
        finalize(a, root, "tile_scenic_pier")
        return root

    # ===================================================== 衛星離島與動態載具 ==
    def build_islet_lighthouse():
        root = new_empty("islet_lighthouse")
        a = Acc()
        # 紅白條紋塔身（漸縮圓柱＋觀景陽台＋發光燈室）
        for i in range(5):
            r1 = 0.34 - i * 0.032
            r2 = 0.34 - (i + 1) * 0.032
            a.cyl('Ivory' if i % 2 == 0 else 'Coral', r1, 0.34, 0, 0, i * 0.34, seg=16, r2=r2)
        a.cyl('DarkRoof', 0.25, 0.04, 0, 0, 1.70, seg=16)
        a.cyl('Lantern', 0.16, 0.26, 0, 0, 1.74, seg=14)
        a.cyl('Coral', 0.22, 0.24, 0, 0, 2.00, seg=14, r2=0.01)
        a.sph('Gold', 0.035, 0, 0, 2.26, u=8, v=6)
        # 守塔小屋
        a.box('Ivory', 0.42, 0.34, 0.26, -0.46, -0.18, 0.0, rz=0.25, bevel=0.014)
        a.gable('Coral', 0.48, 0.40, 0.16, -0.46, -0.18, 0.26, rz=0.25)
        a.box('Window', 0.16, 0.014, 0.10, -0.46, -0.355, 0.10, rz=0.25, bevel=0.003)
        finalize(a, root, "islet_lighthouse")
        new_empty("glow_lighthouse_0", root, (0, 0, 1.87))
        return root

    def build_windmill():
        pole = new_empty("prop_windmill_pole")
        a = Acc()
        a.cyl('Stone', 0.12, 0.08, 0, 0, 0.0, seg=12)
        a.cyl('White', 0.062, 1.78, 0, 0, 0.06, seg=10, r2=0.035)
        a.sph('White', 0.08, 0, 0.04, 1.84, sy=1.6, u=10, v=7)
        finalize(a, pole, "prop_windmill_pole")

        blades = new_empty("anim_windmill_blades")
        b = Acc()
        b.sph('Coral', 0.055, 0, -0.04, 0, sy=1.4, u=8, v=6)
        for k in range(3):
            ang = k * 2 * math.pi / 3
            # 葉片在 XZ 平面（對應 Three.js XY 平面，繞 Z 軸轉）
            b.box('White', 0.065, 0.018, 0.78, math.sin(ang) * 0.40, -0.02, math.cos(ang) * 0.40,
                  rot=(0, ang, 0), bevel=0.008, base=False)
        finalize(b, blades, "anim_windmill_blades")
        return [pole, blades]

    def build_islet_tea():
        root = new_empty("islet_tea")
        a = Acc()
        for lvl in range(4):
            r = 1.42 - lvl * 0.28
            a.cyl('Sage' if lvl % 2 == 0 else 'SageLight', r, 0.22, 0, 0, lvl * 0.20, seg=18, r2=r * 0.92, bevel=0.015)
        # 山頂茶園涼亭
        a.cyl('WoodDark', 0.018, 0.24, -0.16, -0.16, 0.80, seg=6)
        a.cyl('WoodDark', 0.018, 0.24, 0.16, -0.16, 0.80, seg=6)
        a.cyl('WoodDark', 0.018, 0.24, -0.16, 0.16, 0.80, seg=6)
        a.cyl('WoodDark', 0.018, 0.24, 0.16, 0.16, 0.80, seg=6)
        a.cyl('Wood', 0.34, 0.18, 0, 0, 1.02, seg=6, r2=0.01)
        finalize(a, root, "islet_tea")
        return root

    def build_islet_beach():
        root = new_empty("islet_beach")
        a = Acc()
        for ux, uy, uc in ((-0.38, -0.15, 'Coral'), (0.36, 0.14, 'Ochre'), (0.02, -0.46, 'Teal')):
            a.cyl('WoodDark', 0.018, 0.46, ux, uy, 0.0, seg=6)
            a.cyl(uc, 0.28, 0.14, ux, uy, 0.44, seg=8, r2=0.015)
            a.box('Ivory', 0.24, 0.11, 0.03, ux + 0.18, uy - 0.12, 0.02, rz=0.4, bevel=0.006)
        a.torus('Coral', 0.09, 0.026, -0.06, 0.34, 0.03, segR=14, segr=6)
        finalize(a, root, "islet_beach")
        return root

    def build_islet_sand():
        root = new_empty("islet_sand")
        a = Acc()
        for rx, ry, rr, sz in ((-0.44, -0.18, 0.32, 0.72), (0.50, 0.28, 0.24, 0.8), (0.08, -0.52, 0.20, 0.65), (-0.12, 0.38, 0.22, 0.7)):
            a.sph('Stone', rr, rx, ry, rr * sz * 0.45, sx=1.15, sy=0.92, sz=sz, u=8, v=6)
        a.rod('Wood', (-0.30, 0.05, 0.03), (0.35, -0.10, 0.03), 0.035, seg=6)
        finalize(a, root, "islet_sand")
        return root

    def build_vehicles():
        vs = []
        # 帆船（朝 +Y = Three.js -Z？與 Three.js boat.rotation.y 對齊，船身沿 Y 軸）
        r = new_empty("anim_boat_sail")
        a = Acc()
        a.sph('Coral', 0.16, 0, 0, 0.06, sx=0.85, sy=2.0, sz=0.55, u=12, v=8)
        a.box('Ivory', 0.20, 0.42, 0.035, 0, 0, 0.11, bevel=0.01)
        a.cyl('WoodDark', 0.014, 0.66, 0, 0.02, 0.12, seg=6)
        a.gable('White', 0.05, 0.42, 0.56, 0, 0.02, 0.18, bevel=0.008)
        a.box('Ochre', 0.02, 0.12, 0.05, 0, -0.04, 0.74, bevel=0.003)
        finalize(a, r, "anim_boat_sail")
        vs.append(r)

        # 小渡輪
        r = new_empty("anim_boat_ferry")
        a = Acc()
        a.sph('Teal', 0.18, 0, 0, 0.07, sx=0.95, sy=2.1, sz=0.58, u=12, v=8)
        a.box('Ivory', 0.24, 0.42, 0.16, 0, 0.02, 0.12, bevel=0.018)
        a.box('Window', 0.25, 0.30, 0.06, 0, 0.02, 0.19, bevel=0.004)
        a.box('Ochre', 0.18, 0.22, 0.08, 0, 0.04, 0.28, bevel=0.012)
        a.cyl('Coral', 0.032, 0.12, 0, 0.08, 0.34, seg=8)
        finalize(a, r, "anim_boat_ferry")
        vs.append(r)

        # 可愛小飛機（機頭朝 -Y → Three.js +Z）
        r = new_empty("anim_plane")
        a = Acc()
        a.sph('White', 0.09, 0, 0, 0, sx=0.95, sy=3.6, sz=0.95, u=12, v=8)
        a.box('SlateBlue', 0.78, 0.16, 0.032, 0, -0.02, 0.0, bevel=0.012, base=False)
        a.box('Coral', 0.032, 0.15, 0.18, 0, 0.24, 0.09, bevel=0.008, base=False)
        a.box('SlateBlue', 0.28, 0.10, 0.025, 0, 0.26, 0.02, bevel=0.006, base=False)
        a.sph('Window', 0.06, 0, -0.16, 0.03, sx=0.85, sy=1.3, sz=0.6, u=8, v=6)
        finalize(a, r, "anim_plane")
        vs.append(r)

        # 全通關熱氣球
        r = new_empty("anim_balloon")
        a = Acc()
        a.sph('Coral', 0.68, 0, 0, 0.88, sz=1.18, u=16, v=12)
        a.torus('Ochre', 0.66, 0.08, 0, 0, 0.88, segR=22, segr=6)
        a.torus('Ivory', 0.56, 0.055, 0, 0, 1.24, segR=20, segr=6)
        a.cyl('CoralSoft', 0.22, 0.14, 0, 0, 0.10, seg=12, r2=0.34)
        for sx in (-0.11, 0.11):
            for sy in (-0.11, 0.11):
                a.rod('WoodDark', (sx, sy, -0.02), (sx * 1.4, sy * 1.4, 0.18), 0.009, seg=4)
        a.box('Wood', 0.28, 0.28, 0.22, 0, 0, -0.14, base=False, bevel=0.018)
        a.box('WoodDark', 0.30, 0.30, 0.035, 0, 0, -0.03, base=False, bevel=0.008)
        finalize(a, r, "anim_balloon")
        vs.append(r)

        # 可愛圓潤迷你巴士（沿高架對向行駛，車頭朝 -Y → Three.js +Z）
        r = new_empty("anim_road_car")
        a = Acc()
        a.box('Coral', 0.17, 0.30, 0.14, 0, 0, 0.02, bevel=0.025)
        a.box('Window', 0.178, 0.20, 0.055, 0, -0.01, 0.09, bevel=0.005)
        for wx in (-0.085, 0.085):
            for wy in (-0.09, 0.09):
                a.cyl('DarkRoof', 0.032, 0.025, wx, wy, 0.03, seg=8, base=False, rot=(0, math.pi / 2, 0))
        finalize(a, r, "anim_road_car")
        vs.append(r)
        return vs

    roots += [
        build_lp(), build_ls(), build_group(), build_accident(), build_ci(), build_officer(),
        build_game1(), build_game2(), build_game3(), build_game5(),
        build_scenic_hsr(), build_scenic_forest(), build_scenic_oldtown(), build_scenic_park(), build_scenic_pier(),
        build_islet_lighthouse(), build_islet_tea(), build_islet_beach(), build_islet_sand(),
    ]
    roots += build_windmill()
    roots += build_vehicles()
    return roots

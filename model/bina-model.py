"""Model Blender untuk Mi'yar El 'Ilm. Jalankan: blender -b -P bina-model.py  (atau python dengan modul bpy)
Hasil: model.glb (dibaca oleh permainan) dan model.blend (untuk disunting dalam Blender).
Nama bahan = bahan permainan (kayu, kain, logam, lampu, daun, dedaun, plaster); akhiran _w = warna diberi oleh permainan."""
import bpy, bmesh, math, os, random
from mathutils import Vector as V, Matrix, noise
from mathutils.bvhtree import BVHTree
sin, cos, pi, tau = math.sin, math.cos, math.pi, math.tau
SINI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f((h >> s & 255) / 255) for s in (16, 8, 0))
KAYU, KAYUT, TERANG, EMAS, KRIM, TALI = map(lin, (0x7a4b34, 0x4c2d26, 0xa87850, 0xd9bd7a, 0xf3e8d4, 0xb89b72))

class Model:
    """Kumpul bahagian mengikut bahan; setiap bahagian ada warna sendiri."""
    def __init__(s, nama): s.nama, s.b = nama, []
    def tambah(s, bahan, bm, warna=(1, 1, 1), serong=0, seg=2, licin=True, halus=0):
        me = bpy.data.meshes.new(s.nama); bmesh.ops.recalc_face_normals(bm, faces=bm.faces) if licin != 'biar' else None
        bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(s.nama, me); bpy.context.scene.collection.objects.link(o)
        if halus: m = o.modifiers.new('halus', 'SUBSURF'); m.levels = halus
        if serong: m = o.modifiers.new('serong', 'BEVEL'); m.width = serong; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = .6; m.harden_normals = False
        dg = bpy.context.evaluated_depsgraph_get(); e = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        n = len(e.polygons); e.polygons.foreach_set('use_smooth', [bool(licin)] * n)
        if licin and licin != 'biar': e.set_sharp_from_angle(angle=.7)
        s.b.append((bahan, e, warna)); return e
    def siap(s, sinar=56, jauh=1.2, kuat=.8, lantai=False):
        """Bakar oklusi ambien ke warna bucu, kemudian cantum menjadi satu objek"""
        P, F = [], []
        for bh, e, _ in s.b:
            if bh == 'lampu': continue
            k = len(P); P += [v.co.copy() for v in e.vertices]; F += [tuple(k + i for i in p.vertices) for p in e.polygons]
        if lantai: k = len(P); P += [V((x, y, 0)) for x, y in ((-9, -9), (9, -9), (9, 9), (-9, 9))]; F.append((k, k + 1, k + 2, k + 3))
        pokok = BVHTree.FromPolygons(P, F); R = random.Random(3); arah = []
        for i in range(sinar): z = (i + .5) / sinar; q = i * 2.39996; r = math.sqrt(1 - z * z); arah.append(V((r * cos(q), r * sin(q), z)))
        obs = []
        for bh, e, w in s.b:
            at = e.color_attributes.new('Warna', 'FLOAT_COLOR', 'CORNER'); N = [c.vector.copy() for c in e.corner_normals]; simpan = {}
            for p in e.polygons:
                for li in p.loop_indices:
                    vi = e.loops[li].vertex_index; n = N[li]; kunci = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1))
                    if kunci not in simpan:
                        a = 0
                        if bh != 'lampu':
                            m = n.to_track_quat('Z', 'Y').to_matrix(); o = e.vertices[vi].co + n * .012
                            for d in arah:
                                h = pokok.ray_cast(o, m @ d, jauh)
                                if h[0] is not None: a += (1 - h[3] / jauh) * d.z * 2
                        simpan[kunci] = max(.22, 1 - kuat * a / sinar)
                    k = simpan[kunci]; c = w(e.vertices[vi].co, n) if callable(w) else w; at.data[li].color = (c[0] * k, c[1] * k, c[2] * k, 1)
            e.color_attributes.active_color = at; mt = bpy.data.materials.get(bh) or bpy.data.materials.new(bh); e.materials.clear(); e.materials.append(mt)
            o = bpy.data.objects.new(s.nama, e); bpy.context.scene.collection.objects.link(o); obs.append(o)
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = s.nama
        o.data.calc_loop_triangles(); print(s.nama, len(o.data.loop_triangles), 'segi tiga'); return o

# ---- Bentuk asas ----
def kotak(x, y, z, w, d, h, rz=0, rx=0, ry=0):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); b.transform(Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((w, d, h, 1))); return b
def tiub(titik, jejari, n=8, tutup=True):
    b = bmesh.new(); T = [V(p) for p in titik]; g = []; f = jejari if callable(jejari) else lambda t: jejari; u = V((0, 0, 1)); m = len(T)
    for i, p in enumerate(T):
        d = (T[min(i + 1, m - 1)] - T[max(i - 1, 0)]).normalized(); a = d.cross(u if abs(d.dot(u)) < .95 else V((1, 0, 0))).normalized()
        if g: a = (g[-1][1] - d * g[-1][1].dot(d)).normalized()
        c = d.cross(a); r = f(i / (m - 1)); g.append(([b.verts.new(p + (a * cos(k / n * tau) + c * sin(k / n * tau)) * r) for k in range(n)], a))
    for i in range(m - 1):
        for k in range(n): b.faces.new((g[i][0][k], g[i][0][(k + 1) % n], g[i + 1][0][(k + 1) % n], g[i + 1][0][k]))
    if tutup: b.faces.new(g[0][0][::-1]); b.faces.new(g[-1][0])
    return b
def larik(prof, n=24, fasa=0):
    b = bmesh.new(); G = [[b.verts.new((r * cos(k / n * tau + fasa), r * sin(k / n * tau + fasa), z)) for k in range(n)] for r, z in prof]
    for a, c in zip(G, G[1:]):
        for k in range(n): b.faces.new((a[k], a[(k + 1) % n], c[(k + 1) % n], c[k]))
    b.faces.new(G[0][::-1]); b.faces.new(G[-1]); return b
def helaian(nu, nv, f, tebal=0):
    b = bmesh.new(); G = [[b.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv): b.faces.new((G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]))
    if tebal: bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.solidify(b, geom=b.faces[:], thickness=tebal)
    return b
campur = lambda a, b, t: a + (b - a) * t

# ---- Kapal: 15 m, papan bertindih, tiang, layar, dayung ----
def kapal():
    m = Model('kapal'); L = 7.5
    lebar = lambda u: max(0, 1 - abs(u) ** 2.6) ** .7 * 1.72 + .05
    atas = lambda u: 1.5 + abs(u) ** 3 * 1.9; bawah = lambda u: .1 + abs(u) ** 4 * 1.5
    def kulit(u, q, luar=0): l = lebar(u) * (1 + .1 * sin(q * pi / 2)) + luar; return V((l * sin(q * pi / 2) ** .8, u * L, campur(bawah(u), atas(u), 1 - cos(q * pi / 2) ** .85 if q < 1 else 1)))
    n = 7
    for s in (1, -1):
        for j in range(n):  # setiap jalur papan menindih jalur di bawahnya
            def f(i, k, j=j, s=s): u = i * 1.96 - .98; p = kulit(u, (j + k * 1.08) / n if j < n - 1 else (j + k) / n, .075 - k * .055); return V((p.x * s, p.y, p.z))
            t = .86 + (j * 37 % 11) / 11 * .28; m.tambah('kayu', helaian(22, 1, f, .05), tuple(c * t for c in KAYU))
        m.tambah('kayu', tiub([(s * (lebar(u) * 1.1 + .03), u * L, atas(u) + .05) for u in [i / 14 - 1 for i in range(29)]], .095, 6), EMAS)
        m.tambah('kayu', tiub([(s * (kulit(u, .72).x + .06), u * L, kulit(u, .72).z) for u in [i / 12 * .95 - .95 for i in range(25)]], .055, 5), KAYUT)
        for i in range(-3, 4):  # rusuk dalam dan dayung
            y = i * 1.45; u = y / L; m.tambah('kayu', kotak(s * (lebar(u) - .06), y, 1.52, .14, .12, .5), KAYUT, .02, 1)
            a = V((s * 1.45, y + .3, 1.78)); b = V((s * 3.5, y + .3, .28)); m.tambah('kayu', tiub([a, b], .038, 5), TERANG)
            d = (b - a).normalized(); bl = kotak(0, 0, 0, .8, .2, .035); bl.transform(Matrix.Translation(b + d * .25) @ Matrix.Rotation(s * math.atan2(1.5, 2.05), 4, 'Y')); m.tambah('kayu', bl, KAYU, .015, 1)
    m.tambah('kayu', tiub([(0, u * L, bawah(u) - .03) for u in [i / 10 - 1 for i in range(21)]], .11, 6), KAYUT)
    for s in (1, -1):  # tiang haluan dan buritan melengkung
        T = [(0, s * (L * .98 + .1 * sin(t * 2)), 1.5 + t * 2.1) for t in (0, .3, .6, .85)] + [(0, s * (L * .98 + .1 - .55 * (1 - cos(q)) + .05), 3.3 + .55 * sin(q)) for q in (.5, 1, 1.6, 2.3, 3, 3.7)]
        m.tambah('kayu', tiub(T, lambda t: .16 - .09 * t, 8), KAYUT); m.tambah('logam', tiub([(0, s * (L * .98 + .06), z) for z in (2.35, 2.5)], .2, 10), EMAS, .02, 1)
    for i in range(-5, 6):  # papan geladak
        x = i * .27; y = L * .8 * max(0, 1 - abs(x / 1.62) ** 3) ** .4; t = .88 + (i * 5 % 7) / 7 * .22; m.tambah('kayu', kotak(x, 0, 1.33, .25, y * 2, .07), tuple(c * t for c in TERANG), .012, 1)
    for y in (-3.6, -1.9, 1.7, 3.4): m.tambah('kayu', kotak(0, y, 1.62, 2.7, .34, .09), KAYU, .02, 1)
    ty = -.4; m.tambah('kayu', tiub([(0, ty, z) for z in (1.3, 3.5, 6, 8.75)], lambda t: .15 - .07 * t, 10), KAYU); m.tambah('kayu', larik([(.24, 1.36), (.26, 1.5), (.2, 1.66), (.16, 1.7)], 10), KAYUT).transform(Matrix.Translation((0, ty, 0)))
    m.tambah('logam', larik([(.02, 8.7), (.1, 8.8), (.12, 8.9), (.06, 9), (.02, 9.15)], 10), EMAS).transform(Matrix.Translation((0, ty, 0)))
    m.tambah('kayu', tiub([(x, ty - .1, 7.6 + .1 * (1 - (x / 3.1) ** 2)) for x in (-3.1, -1.6, 0, 1.6, 3.1)], lambda t: .06 + .035 * sin(t * pi), 7), KAYU)
    # Layar menggelembung; jalur tengah mengikut warna tempat
    lay = lambda u, v: V(((u - .5) * 5.7 * (1 - .05 * sin(v * pi)), ty - .16 - sin(u * pi) * sin(min(1, v * 1.12) * pi * .82) * 1.15 - .1 * sin(u * 6 * pi) * .25 * v, campur(7.55, 2.9 + .28 * sin(u * pi), v)))
    for a, b, bh, w in ((0, .4, 'kain', KRIM), (.4, .58, 'kain_w', (1, 1, 1)), (.58, 1, 'kain', KRIM)): m.tambah(bh, helaian(14, max(2, round((b - a) * 10)), lambda u, v, a=a, b=b: lay(u, campur(a, b, v))), w)
    for k in range(1, 6): m.tambah('kain', tiub([lay(k / 6, v / 8) + V((0, -.02, 0)) for v in range(9)], .018, 4), TALI)
    for a, b in [((0, ty, 8.6), (0, L * .96, 3.1)), ((0, ty, 8.6), (0, -L * .96, 3.1))] + [((0, ty, 7.9), (s * 1.75, ty + d, 1.65)) for s in (1, -1) for d in (-1.1, 0, 1.1)] + [((s * 2.8, ty - .2, 2.95), (s * 1.6, 2.6, 1.7)) for s in (1, -1)]: m.tambah('kain', tiub([a, b], .02, 4), TALI)
    # Muatan: tong, peti dan gulungan tali
    for x, y in ((.6, 2.5), (-.35, 2.75)):
        m.tambah('kayu', larik([(.2, 1.38), (.27, 1.55), (.29, 1.72), (.27, 1.9), (.2, 2.06)], 12), TERANG).transform(Matrix.Translation((x, y, 0)))
        for z in (1.52, 1.9): m.tambah('logam', larik([(.272, z), (.29, z + .01), (.29, z + .05), (.272, z + .06)], 12), KAYUT).transform(Matrix.Translation((x, y, 0)))
    m.tambah('kayu', kotak(-.6, -2.7, 1.62, .62, .5, .5, .25), TERANG, .03, 1); m.tambah('kayu', kotak(-.6, -2.7, 1.89, .68, .56, .07, .25), KAYU, .02, 1)
    for k in range(3): m.tambah('kain', tiub([(.6 + .24 * cos(q / 12 * tau), -2.8 + .24 * sin(q / 12 * tau), 1.41 + k * .07) for q in range(13)], .038, 5), TALI)
    return m.siap(jauh=1.6, kuat=.85)

# ---- Kurma: batang bersisik, pelepah berdaun halus. Tinggi batang 6 m ----
def kurma():
    m = Model('kurma'); R = random.Random(11); H = 6; paksi = lambda t: V((.55 * t * t, 0, t * H))
    n = 20
    for i in range(n):
        t = i / n; p = paksi(t); r = campur(.27, .17, t) * (1.25 if i == 0 else 1); b = larik([(r * .95, -.02), (r * 1.1, H / n * .8), (r * .97, H / n * 1.04)], 9, i * .35); b.transform(Matrix.Translation(p) @ Matrix.Rotation(.18 * t, 4, 'Y')); k = R.uniform(.82, 1.1); m.tambah('kayu', b, tuple(c * k for c in lin(0xb08a68)))
    P = paksi(1); m.tambah('kayu', larik([(.16, -.1), (.3, .08), (.24, .3), (.08, .45)], 10), lin(0x8a6a48)).transform(Matrix.Translation(P))
    def pelepah(q, naik, L, hij):
        d = V((cos(q), sin(q), 0)); sp = V((-sin(q), cos(q), 0)); c = lambda t: P + V((0, 0, .22)) + d * (L * t * (1 - .1 * t)) + V((0, 0, naik * sin(t * 2.1) * 1.35 - t * t * 1.7))
        m.tambah('daun', tiub([c(i / 7) for i in range(8)], lambda t: .035 * (1 - t) + .007, 4), lin(0x8d9a55)); b = bmesh.new(); k = 17
        for i in range(k):
            t = .12 + .88 * i / k; p = c(t); a = (c(min(1, t + .03)) - c(t - .03)).normalized(); l = .74 * sin(min(1, t * 1.05 + .13) * pi) ** .55 + .1
            for s in (1, -1): hj = p + (sp * s * .82 + a * .62 + V((0, 0, -.34 - .2 * t))).normalized() * l; tg = p + (hj - p) * .45 + V((0, 0, .06)); w = a * .055; b.faces.new([b.verts.new(x) for x in (p, tg - w, hj, tg + w)])
        m.tambah('daun', b, lambda co, nn, p0=P: tuple(x * hij * campur(.62, 1.2, min(1, (co - p0).length / 2.2)) for x in lin(0x4f9a5c)), licin='biar')
    for i in range(20): pelepah(i * 2.39996, campur(1.05, .02, i / 20) + R.uniform(-.06, .06), R.uniform(2.15, 2.75), R.uniform(.85, 1.15))
    for q in (.6, 2.7, 4.6):  # tandan kurma
        a = P + V((cos(q) * .25, sin(q) * .25, .1)); b = a + V((cos(q) * .42, sin(q) * .42, -.4)); m.tambah('daun', tiub([a, (a + b) / 2 + V((0, 0, .16)), b], .025, 4), lin(0xc98a3c))
        for j in range(9): o = bmesh.new(); bmesh.ops.create_icosphere(o, subdivisions=1, radius=.062); o.transform(Matrix.Translation(b + V((R.uniform(-.12, .12), R.uniform(-.12, .12), R.uniform(-.3, .05))))); m.tambah('licin', o, lin(0x9a4a22))
    return m.siap(jauh=.9, kuat=.6)

# ---- Pokok fraktal: setiap dahan bercabang menjadi salinan kecil dirinya. Daun ialah kad bertopeng alfa (bahan dedaun) ----
def kad(b, uv, p, d, s, l, w, jenis):
    """Satu kad daun: pangkal di p, tumbuh ke arah d. jenis 0 = ranting berdaun, 1 = dahan pain"""
    f = b.faces.new([b.verts.new(x) for x in (p - s * w / 2, p + s * w / 2, p + s * w / 2 + d * l, p - s * w / 2 + d * l)]); u = jenis * .5
    for lp, t in zip(f.loops, ((u + .005, .005), (u + .495, .005), (u + .495, .995), (u + .005, .995))): lp[uv].uv = t
def fraktal(m, R, p, d, l, r, had, warna, hujung, k=0):
    """had: senarai (bilangan cabang, sudut) bagi setiap peringkat"""
    n = 4 if k < 2 else 3; T = [p]; e = d.copy(); lk = V((R.gauss(0, 1), R.gauss(0, 1), 0)) * .16
    for i in range(n): e = (e + lk / n * (1 if i % 2 else -.7) + V((0, 0, .05))).normalized(); T.append(T[-1] + e * l / n)
    akhir = k == len(had); b = tiub(T, lambda t: r * (1 - t * (.75 if akhir else .32)), (10, 7, 5, 4, 3, 3)[k], False)
    if k == 0:
        for v in b.verts: q = math.atan2(v.co.y, v.co.x) + v.co.z * 1.7; h = max(0, 1 - v.co.z / .5); g = 1 + .12 * sin(q * 5) + h * h * .55; v.co.x *= g; v.co.y *= g
    m.tambah('kayu', b, tuple(c * R.uniform(.88, 1.08) for c in warna))
    if k >= len(had) - 1: hujung += [(T[-1], e)] + ([(T[2], e)] if akhir else [])
    if akhir: return
    c, sudut = had[k]; q0 = R.uniform(0, tau); a = e.cross(V((1, 0, 0)) if abs(e.x) < .8 else V((0, 1, 0))).normalized(); z = e.cross(a)
    for i in range(c):
        q = q0 + i / c * tau + R.uniform(-.25, .25); s = sudut * R.uniform(.8, 1.2); fraktal(m, R, T[-1] - e * r * .3, (e * cos(s) + (a * cos(q) + z * sin(q)) * sin(s)).normalized(), l * R.uniform(.66, .8), r * .62, had, warna, hujung, k + 1)
def rimbun(m, R, hujung, tengah, tinggi, banyak, saiz, gepeng=1):
    b = bmesh.new(); uv = b.loops.layers.uv.new('UVMap')
    for p, e in hujung:
        for i in range(banyak):
            luar = (p - tengah).normalized(); d = (luar * .7 + e * .35 + V((R.gauss(0, .65), R.gauss(0, .65), R.gauss(.12, .5)))).normalized(); s = d.cross(V((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized(); l = saiz * R.uniform(.8, 1.2); kad(b, uv, p + V((R.gauss(0, .1), R.gauss(0, .1), R.gauss(0, .08))) - d * l * .25, d, s, l, l * .82, 0)
    lo, hi = tinggi; e = m.tambah('dedaun_w', b, lambda co, n: (lambda k: (k, k, k * .95))(campur(.6, 1.15, max(0, min(1, (co.z - lo) / (hi - lo)))) * campur(.72, 1.08, min(1, (co - tengah).length / 1.25))), licin='biar')
    e.normals_split_custom_set_from_vertices([(v.co - tengah + V((0, 0, .35))).normalized() for v in e.vertices])
def zaitun():
    m = Model('zaitun'); R = random.Random(5); H = []; fraktal(m, R, V((0, 0, -.05)), V((.06, 0, 1)).normalized(), 1.2, .2, [(3, .72), (3, .62), (2, .55)], lin(0x8a7564), H)
    rimbun(m, R, H, V((0, 0, 2.15)), (1.5, 3.2), 7, .62); return m.siap(sinar=40, jauh=.7, kuat=.5)
def ek():
    m = Model('ek'); R = random.Random(21); H = []; fraktal(m, R, V((0, 0, -.05)), V((0, .03, 1)).normalized(), 1.35, .17, [(4, .7), (3, .6), (2, .5)], lin(0x6a5546), H)
    rimbun(m, R, H, V((0, 0, 2.4)), (1.5, 3.7), 6, .7); return m.siap(sinar=40, jauh=.7, kuat=.5)
def pain():
    m = Model('pain'); R = random.Random(8); m.tambah('kayu', tiub([(0, 0, z) for z in (-.05, .4, 1.5, 3, 4.6, 5.5)], lambda t: .19 * (1 - t) + .015, 7), lin(0x5f4636)); b = bmesh.new(); uv = b.loops.layers.uv.new('UVMap'); n = 13
    for i in range(n):
        t = i / (n - 1); z = campur(.95, 5.2, t ** .92); L = campur(1.62, .34, t); c = 9 if t < .5 else 7 if t < .85 else 5
        for k in range(c):
            q = k / c * tau + i * 1.1 + R.uniform(-.2, .2); d = V((cos(q), sin(q), campur(-.42, .35, t) + R.uniform(-.1, .1))).normalized(); s = d.cross(V((0, 0, 1))).normalized(); g = R.uniform(-.35, .35); s = (s * cos(g) + d.cross(s) * sin(g)).normalized(); l = L * R.uniform(.88, 1.1); kad(b, uv, V((0, 0, z)) + d * .04, d, s, l, l * .72, 1)
    kad(b, uv, V((0, 0, 5)), V((0, 0, 1)), V((1, 0, 0)), .75, .3, 1); kad(b, uv, V((0, 0, 5)), V((0, 0, 1)), V((0, 1, 0)), .75, .3, 1)
    e = m.tambah('dedaun_w', b, lambda co, n: (lambda k: (k, k, k))(campur(.5, 1.12, min(1, math.hypot(co.x, co.y) / (1.65 * max(.15, 1 - co.z / 6.4)))) * campur(.85, 1.1, co.z / 5.5)), licin='biar')
    e.normals_split_custom_set_from_vertices([V((v.co.x, v.co.y, .55)).normalized() for v in e.vertices]); return m.siap(sinar=32, jauh=.6, kuat=.4)

# ---- Tanglung enam segi berkubah ----
def tanglung():
    m = Model('tanglung'); m.tambah('lampu', larik([(.075, -.075), (.1, -.03), (.1, .16), (.085, .2)], 6), (1, 1, 1))
    m.tambah('logam', larik([(.05, -.17), (.1, -.13), (.135, -.12), (.135, -.085), (.11, -.075)], 6), KAYUT, .006, 1)
    m.tambah('logam', larik([(.12, .2), (.165, .2), (.165, .225), (.12, .25), (.105, .3), (.06, .355), (.022, .38), (.03, .4), (.012, .425)], 6), KAYUT)
    for k in range(6): q = k / 6 * tau; m.tambah('logam', kotak(.118 * cos(q), .118 * sin(q), .06, .018, .018, .3, q), EMAS)
    m.tambah('logam', tiub([(.032 * cos(q / 8 * tau), 0, .455 + .032 * sin(q / 8 * tau)) for q in range(9)], .008, 4), EMAS); m.tambah('logam', larik([(.008, -.215), (.022, -.195), (.014, -.165)], 6), EMAS)
    return m.siap(jauh=.18, kuat=.6)

# ---- Tembikar bertelinga ----
def tembikar():
    m = Model('tembikar'); prof = [(.13, 0), (.16, .015), (.15, .05), (.24, .16), (.315, .32), (.325, .42), (.29, .54), (.2, .655), (.135, .71), (.125, .75), (.17, .8), (.185, .82), (.175, .84), (.14, .83), (.1, .74)]
    m.tambah('plaster_w', larik(prof, 24), lambda co, n: (.72, .72, .72) if .36 < co.z < .45 or .57 < co.z < .67 else (1, 1, 1))
    for s in (1, -1): m.tambah('plaster_w', tiub([(s * .15, 0, .77), (s * .27, 0, .8), (s * .33, 0, .7), (s * .29, 0, .53)], .026, 6), (.95, .95, .95))
    for z in (.45, .57): m.tambah('plaster_w', tiub([((.332 if z < .5 else .285) * cos(k / 24 * tau), (.332 if z < .5 else .285) * sin(k / 24 * tau), z) for k in range(25)], .012, 4), (1.15, 1.15, 1.15))
    return m.siap(jauh=.35, kuat=.7, lantai=True)

obs = [kapal(), kurma(), zaitun(), ek(), pain(), tanglung(), tembikar()]
for o in obs: o.location = (0, 0, 0)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(SINI, 'model.glb'), export_format='GLB', export_yup=True, export_texcoords=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_animations=False, export_materials='EXPORT', use_selection=True)
# Fail untuk disunting: model disusun sebelah-menyebelah, warna bucu dipaparkan
for o, x in zip(obs, (0, 9, 15, 20, 25, 29, 31)): o.location.x = x
for mt in bpy.data.materials:
    mt.use_nodes = True; nt = mt.node_tree; bs = nt.nodes.get('Principled BSDF')
    if bs: a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Warna'; nt.links.new(a.outputs[0], bs.inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SINI, 'model.blend'), compress=True)

/* Bahan dunia 3D: tekstur, batu bata bentuk, watak dan haiwan. Semuanya dijana oleh kod; tiada fail model atau gambar. */
{
const T = THREE, { PI, sin, cos, abs, min, max, floor, hypot, sqrt } = Math, had = (v, a = 0, b = 1) => min(b, max(a, v)), campur = (a, b, t) => a + (b - a) * t, licin = (a, b, x) => { x = had((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Hingar nilai yang boleh dijubin
const acak = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const hingar = (x, y, p, s = 0) => { const a = floor(x), b = floor(y), u = x - a, v = y - b, m = n => ((n % p) + p) % p, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return campur(campur(acak(m(a), m(b), s), acak(m(a + 1), m(b), s), U), campur(acak(m(a), m(b + 1), s), acak(m(a + 1), m(b + 1), s), U), V); };
const fbm = (u, v, p, o = 4, s = 0) => { let r = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { r += a * hingar(u * p, v * p, p, s + i); n += a; a *= .5; p *= 2; } return r / n; };
// Rawak tetap supaya kota sama pada setiap peranti
const Rawak = b => { let s = b; return (a = 0, z = 1) => { s = (s * 1664525 + 1013904223) >>> 0; return a + (z - a) * s / 4294967296; }; };
const kanvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const petaT = (c, srgb = true) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// Tekstur daripada fungsi (u,v) → [r,g,b,tinggi]; peta normal dikira daripada tinggi
const jubin = (n, f, kuat = 2) => {
  const c = kanvas(n), g = c.getContext('2d'), d = g.createImageData(n, n), H = new Float32Array(n * n), m = kanvas(n), k = m.getContext('2d'), q = k.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = f(x / n, y / n), i = y * n + x; d.data[i * 4] = r[0] * 255; d.data[i * 4 + 1] = r[1] * 255; d.data[i * 4 + 2] = r[2] * 255; d.data[i * 4 + 3] = 255; H[i] = r[3]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * kuat * n / 256, b = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * kuat * n / 256, l = 1 / hypot(a, b, 1); q.data[i * 4] = (.5 - a * l * .5) * 255; q.data[i * 4 + 1] = (.5 + b * l * .5) * 255; q.data[i * 4 + 2] = (.5 + l * .5) * 255; q.data[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0); k.putImageData(q, 0, 0); return { map: petaT(c), normalMap: petaT(m, false) };
};
const kelabu = (v, h, hangat = 0) => [had(v + hangat), had(v), had(v - hangat), h];
// Bintang lapan khatam, dilukis pada kanvas 2D
const bintang = (g, x, y, r, w, t = 0) => { g.strokeStyle = w; g.lineWidth = t || r * .09; for (const a of [0, PI / 4]) { g.save(); g.translate(x, y); g.rotate(a); g.strokeRect(-r * .7, -r * .7, r * 1.4, r * 1.4); g.restore(); } g.beginPath(); g.arc(x, y, r * .34, 0, 7); g.stroke(); };
const lukisT = (w, h, f) => { const c = kanvas(w, h); f(c.getContext('2d'), w, h); return petaT(c); };

const bahan = () => {
  const S = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, ...o }), V = (a, b) => new T.Vector2(a, b ?? a);
  const plaster = jubin(256, (u, v) => { const a = fbm(u, v, 5, 5), b = fbm(u, v, 24, 2, 9), r = licin(.62, .74, fbm(u, v, 7, 3, 4)); return kelabu(.9 + a * .1 - r * .03 + (b - .5) * .03, a * .6 + b * .5 - r * .3, .012); }, 3);
  const pasir = jubin(512, (u, v) => { const a = fbm(u, v, 4, 5), rp = sin((v * 26 + fbm(u, v, 5, 3, 2) * 5) * PI * 2) * .5 + .5, b = acak(floor(u * 512), floor(v * 512), 3), krikil = b > .994 ? .35 : 0; return kelabu(.86 + a * .14 + (b - .5) * .03 - krikil * .2, a * .7 + rp * .11 + b * .05 + krikil, .02); }, 3);
  const lantai = jubin(512, (u, v) => { const br = floor(v * 6), of = (br % 2) * .5 + acak(br, 1) * .2, nx = 4, x = (u * nx + of) % nx, cx = floor(x), fx = x - cx, fy = v * 6 - br, w = .035 + fbm(u, v, 16, 2) * .03, t = min(min(fx, 1 - fx) * 1.5, min(fy, 1 - fy)), e = licin(w * .5, w * 1.8, t), a = fbm(u, v, 9, 4, 5), k = acak(cx, br, 7); return kelabu(campur(.6, .8 + k * .14 + a * .08, e), e * .8 + a * .3 + k * .12, .02); }, 4);
  const bata = jubin(256, (u, v) => { const br = floor(v * 8), x = (u * 4 + (br % 2) * .5) % 4, cx = floor(x), t = min(min(x - cx, 1 - x + cx) * 2, min(v * 8 - br, 1 - v * 8 + br)), e = licin(.03, .13, t), a = fbm(u, v, 12, 3), k = acak(cx, br, 5); return kelabu(campur(.6, .76 + k * .16 + a * .12, e), e * .7 + a * .3, .015); }, 3);
  const kayu = jubin(256, (u, v) => { const p = floor(u * 4), e = licin(0, .035, min(u * 4 - p, 1 - u * 4 + p)), s = fbm(u + p * .37, v * .12, 32, 3, p), k = acak(p, 2); return kelabu((.55 + s * .42 + k * .12) * campur(.35, 1, e), e * .5 + s * .4, .02); }, 2.4);
  const kain = jubin(128, (u, v) => { const a = sin(u * 64 * PI * 2) * .5 + .5, b = sin(v * 64 * PI * 2) * .5 + .5; return kelabu(.86 + (a * b) * .12 + fbm(u, v, 8, 2) * .04, (a + b) * .25); }, 1);
  const batu = jubin(256, (u, v) => { const a = fbm(u, v, 5, 6), b = abs(fbm(u, v, 6, 4, 8) - .5) * 2; return kelabu(.8 + a * .2 - (b < .06 ? .05 : 0), a + (b < .06 ? -.3 : 0), .01); }, 4);
  const air = jubin(256, (u, v) => { const a = fbm(u, v, 6, 4) + fbm(v, u, 9, 3, 4) * .6; return [1, 1, 1, a]; }, 2.6);
  const permaidani = lukisT(512, 512, (g, w) => { g.fillStyle = '#1d3f3a'; g.fillRect(0, 0, w, w); g.fillStyle = '#3a2a6b'; g.fillRect(0, 0, 60, w); g.fillRect(w - 60, 0, 60, w); for (let i = 0; i < 8; i++) for (const x of [30, w - 30]) bintang(g, x, 32 + i * 64, 20, '#c9b9f2', 3); g.fillStyle = '#c8b98a'; for (const x of [62, 72, w - 66, w - 76]) g.fillRect(x, 0, 4, w); for (const [x, y] of [[256, 128], [256, 384]]) { bintang(g, x, y, 74, '#c8b98a', 5); bintang(g, x, y, 46, '#8fd0ba', 4); } for (const [x, y] of [[140, 0], [372, 0], [140, 256], [372, 256], [140, 512], [372, 512]]) { bintang(g, x, y, 42, '#7fae9f', 4); } g.fillStyle = '#5f9487'; for (let y = 16; y < w; y += 32) for (let x = 96; x < w - 90; x += 32) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } });
  const zelij = lukisT(256, 256, (g, w) => { g.fillStyle = '#ece6fa'; g.fillRect(0, 0, w, w); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const X = 64 + x * 128, Y = 64 + y * 128; g.fillStyle = (x + y) % 2 ? '#3f8f7c' : '#5a49a8'; for (const a of [0, PI / 4]) { g.save(); g.translate(X, Y); g.rotate(a); g.fillRect(-36, -36, 72, 72); g.restore(); } bintang(g, X, Y, 30, '#ece6fa', 5); } g.fillStyle = '#7ba6d9'; for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128], [256, 0], [0, 256], [256, 256], [128, 256], [256, 128]]) { g.save(); g.translate(x, y); g.rotate(PI / 4); g.fillRect(-15, -15, 30, 30); g.restore(); } });
  const kisi = lukisT(128, 128, (g, w) => { g.fillStyle = '#15102a'; g.fillRect(0, 0, w, w); bintang(g, 64, 64, 44, '#8b7a68', 7); g.strokeStyle = '#8b7a68'; g.lineWidth = 6; g.strokeRect(0, 0, w, w); });
  return { plaster: S({ ...plaster, normalScale: V(.3) }), pasir: S({ ...pasir, normalScale: V(.4), roughness: 1 }), lantai: S({ ...lantai, normalScale: V(.6), roughness: .82 }), bata: S({ ...bata, normalScale: V(1) }), kayu: S({ ...kayu, normalScale: V(.9), roughness: .72 }), kain: S({ ...kain, normalScale: V(.5), side: T.DoubleSide, roughness: .95 }), batu: S({ ...batu, normalScale: V(.55) }),
    zelij: S({ map: zelij, roughness: .28 }), permaidani: S({ map: permaidani, roughness: 1 }), kisi: S({ map: kisi }), logam: S({ metalness: .85, roughness: .34 }), licin: S({ roughness: .34 }), polos: S({}), kulit: S({ roughness: .58 }), daun: S({ side: T.DoubleSide, roughness: .75 }), gelap: S({ color: 0x120d20, roughness: 1 }),
    tingkap: new T.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffa550, emissiveIntensity: .42, roughness: .5 }), lampu: new T.MeshStandardMaterial({ color: 0xfff2d8, emissive: 0xffd9a0, emissiveIntensity: 1 }), air: new T.MeshStandardMaterial({ color: 0x3d7f96, roughness: .08, metalness: .1, normalMap: air.normalMap, normalScale: V(.35), transparent: true, opacity: .9 }) };
};
const SKALA = { plaster: .28, pasir: .16, lantai: .25, bata: .4, kayu: .8, kain: 2, batu: .3, zelij: .8, permaidani: .25, kisi: 1.1 };

// Adunan: kumpul semua bentuk statik, cantum mengikut bahan supaya kad grafik telefon mampu
class Adun {
  constructor() { this.k = {}; this.m = [new T.Matrix4()]; this.halang = []; }
  di(x, y, z, ry, f, s = 1) { const p = this.m.at(-1), q = p.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))); this.m.push(q); f(this); this.m.pop(); return this; }
  // uv: true = kekalkan uv asal bentuk; gelap = bayang lembut di kaki dinding
  isi(bh, geo, x = 0, y = 0, z = 0, w = 0xffffff, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, uv = false, kaki = 0 } = {}) {
    const m = this.m.at(-1).clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count, C = new Float32Array(n * 3), W = new Float32Array(n * 2), c = new T.Color(w), s = SKALA[bh] || 1, asal = geo.attributes.color ? g.attributes.color : null;
    for (let i = 0; i < n; i++) {
      const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), nx = abs(N.getX(i)), ny = abs(N.getY(i)), nz = abs(N.getZ(i)), k = kaki ? campur(1 - kaki, 1, licin(0, 3.4, py)) : 1;
      C[i * 3] = c.r * k * (asal ? asal.getX(i) : 1); C[i * 3 + 1] = c.g * k * (asal ? asal.getY(i) : 1); C[i * 3 + 2] = c.b * k * (asal ? asal.getZ(i) : 1);
      if (uv && U) { W[i * 2] = U.getX(i); W[i * 2 + 1] = U.getY(i); } else if (ny > .7) { W[i * 2] = px * s; W[i * 2 + 1] = pz * s; } else if (nx > nz) { W[i * 2] = pz * s; W[i * 2 + 1] = py * s; } else { W[i * 2] = px * s; W[i * 2 + 1] = py * s; }
    }
    (this.k[bh] ||= []).push([P.array, N.array, C, W]); return this;
  }
  kotak(bh, x, y, z, w, h, d, c, o = {}) { return this.isi(bh, new T.BoxGeometry(w, h, d), x, y + h / 2, z, c, { kaki: y < .1 && h > 1.5 ? .3 : 0, ...o }); }
  silinder(bh, x, y, z, r1, r2, h, c, o = {}) { return this.isi(bh, new T.CylinderGeometry(r2, r1, h, o.n || 16, 1), x, y + h / 2, z, c, o); }
  bola(bh, x, y, z, r, c, o = {}) { return this.isi(bh, new T.SphereGeometry(r, o.n || 14, o.n ? max(6, o.n >> 1) : 10), x, y, z, c, o); }
  putar(bh, titik, x, y, z, c, o = {}) { return this.isi(bh, new T.LatheGeometry(titik.map(p => new T.Vector2(p[0], p[1])), o.n || 28), x, y, z, c, o); }
  // Kubah berusuk dengan hujung bulan sabit
  kubah(x, y, z, r, c, { rusuk = 16, dasar = true } = {}) {
    if (dasar) { this.silinder('plaster', x, y, z, r * 1.02, r * 1.02, r * .34, 0xf0e6dc, { n: 32 }); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; this.kotak('kisi', x + cos(a) * r * 1.0, y + r * .07, z + sin(a) * r * 1.0, r * .16, r * .2, .12, 0xffffff, { ry: -a + PI / 2 }); } y += r * .34; }
    const g = new T.LatheGeometry([...Array(15)].map((_, i) => { const t = i / 14, a = t * PI / 2; return new T.Vector2(max(.001, r * (cos(a) ** .82) * (1 + .05 * sin(t * PI))), r * 1.12 * sin(a) + r * .1 * t ** 4); }), rusuk * 3), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), k = 1 - .028 * (abs(cos(a * rusuk / 2)) ** 6); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); this.isi('licin', g, x, y, z, c);
    const t = y + r * 1.2; this.silinder('logam', x, t, z, r * .03, r * .02, r * .3, 0xd9c48a, { n: 8 }).bola('logam', x, t + r * .1, z, r * .06, 0xd9c48a).isi('logam', new T.TorusGeometry(r * .09, r * .02, 6, 18, PI * 1.55), x, t + r * .4, z, 0xd9c48a, { rz: -PI * .28 + PI }); return this;
  }
  // Lengkung tapal kuda: batu lengkung berselang warna. w = lebar bukaan
  lengkung(bh, x, y, z, w, tebal, d, c1, c2, { n = 13, lajak = .12 } = {}) {
    const r = w / 2, a0 = -lajak * PI, a1 = PI + lajak * PI; for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n - .012, s = new T.Shape(); s.moveTo(cos(p) * r, sin(p) * r); s.lineTo(cos(p) * (r + tebal), sin(p) * (r + tebal)); s.lineTo(cos(q) * (r + tebal), sin(q) * (r + tebal)); s.lineTo(cos(q) * r, sin(q) * r); this.isi(bh, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), x, y, z - d / 2, i % 2 ? c1 : c2); } return this;
  }
  // Dinding dengan bukaan berlengkung di tengahnya
  dindingPintu(bh, x, y, z, W, H, d, w, h, c) {
    const s = new T.Shape(), r = w / 2, k = h - r; s.moveTo(-W / 2, 0); s.lineTo(-W / 2, H); s.lineTo(W / 2, H); s.lineTo(W / 2, 0); s.lineTo(r, 0); s.lineTo(r, k); s.absarc(0, k, r, 0, PI, false); s.lineTo(-r, 0); s.lineTo(-W / 2, 0); return this.isi(bh, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }), x, y, z - d / 2, c, { kaki: .25 });
  }
  tiang(x, y, z, r, h, c = 0xf1ebe6) { this.kotak('batu', x, y, z, r * 3, r * .8, r * 3, c).silinder('batu', x, y + r * .8, z, r * 1.3, r * 1.1, r * .5, c).silinder('plaster', x, y + r * 1.3, z, r, r * .86, h - r * 3, c, { n: 18 }).silinder('batu', x, y + h - r * 1.7, z, r * .86, r * 1.4, r * .9, c).kotak('batu', x, y + h - r * .8, z, r * 3, r * .8, r * 3, c); return this; }
  // Halangan (kotak berputar) untuk perlanggaran pemain dan kamera
  tegah(x, z, w, d, h = 4, ry = 0, tag) { const m = this.m.at(-1), p = new T.Vector3(x, 0, z).applyMatrix4(m), e = new T.Euler().setFromRotationMatrix(m, 'YXZ'), o = { x: p.x, z: p.z, w: w / 2, d: d / 2, h, c: cos(e.y + ry), s: sin(e.y + ry), tag }; this.halang.push(o); return o; }
  siap(M, bayang = { lampu: 0, air: 0, permaidani: 0 }) {
    const g = new T.Group(); for (const [k, L] of Object.entries(this.k)) { const n = L.reduce((s, a) => s + a[0].length / 3, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let i = 0; for (const [p, q, c, u] of L) { P.set(p, i * 3); N.set(q, i * 3); C.set(c, i * 3); U.set(u, i * 2); i += p.length / 3; }
      const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(P, 3)); b.setAttribute('normal', new T.BufferAttribute(N, 3)); b.setAttribute('color', new T.BufferAttribute(C, 3)); b.setAttribute('uv', new T.BufferAttribute(U, 2)); const m = new T.Mesh(b, M[k]); m.castShadow = !(k in bayang); m.receiveShadow = k !== 'lampu'; m.name = k; g.add(m); } this.k = {}; return g;
  }
}

// ---- Bentuk organik: medan jarak dicantum licin, kemudian dijaring (surface nets) ----
const kap = (ax, ay, az, bx, by, bz, ra, rb = ra) => (x, y, z) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = had(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - campur(ra, rb, t); };
const elip = (cx, cy, cz, a, b, c) => (x, y, z) => { const p = (x - cx) / a, q = (y - cy) / b, r = (z - cz) / c, k = hypot(p, q, r); return (k - 1) * min(a, b, c); };
const cermin = f => (x, y, z) => f(abs(x), y, z);
const cantum = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) { const e = f[i](x, y, z), h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * .25; } return d; };
const jaring = (f, [x0, y0, z0, x1, y1, z1], s, warna) => {
  const nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, nz = Math.ceil((z1 - z0) / s) + 1, D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), V = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[id(i, j, k)] = f(x0 + i * s, y0 + j * s, z0 + k * s);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const d = []; for (let q = 0; q < 8; q++) d.push(D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]); let a = 0, b = 0, c = 0, n = 0; for (const [p, q] of E) if (d[p] < 0 !== d[q] < 0) { const t = d[p] / (d[p] - d[q]); a += campur(p & 1, q & 1, t); b += campur(p >> 1 & 1, q >> 1 & 1, t); c += campur(p >> 2, q >> 2, t); n++; } if (n) { V[id(i, j, k)] = P.length / 3; P.push(x0 + (i + a / n) * s, y0 + (j + b / n) * s, z0 + (k + c / n) * s); } }
  const kuad = (a, b, c, d, r) => { if (min(a, b, c, d) < 0) return; r ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[id(i, j, k)] < 0; if (a !== D[id(i + 1, j, k)] < 0) kuad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a); if (a !== D[id(i, j + 1, k)] < 0) kuad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], a); if (a !== D[id(i, j, k + 1)] < 0) kuad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a); }
  const n = P.length / 3, N = new Float32Array(n * 3), C = new Float32Array(n * 3), c = new T.Color(), e = s * .6;
  for (let i = 0; i < n; i++) { const [x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e), l = 1 / (hypot(a, b, d) || 1); N[i * 3] = a * l; N[i * 3 + 1] = b * l; N[i * 3 + 2] = d * l; c.set(warna ? warna(x, y, z) : 0xffffff); C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(I); return g;
};
const helai = (t, r, w, n = 5) => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(t.map(p => new T.Vector3(...p))), 7, r, n, false), P = g.attributes.position, m = 8; for (let i = 0; i <= 7; i++) { const c = new T.Vector3(); for (let j = 0; j < n; j++) c.add(new T.Vector3().fromBufferAttribute(P, i * (n + 1) + j)); c.multiplyScalar(1 / n); const k = (1 - i / m) ** .7; for (let j = 0; j <= n; j++) { const q = i * (n + 1) + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * k, c.y + (P.getY(q) - c.y) * k, c.z + (P.getZ(q) - c.z) * k); } } return g; };

// ---- Haiwan berkaki empat ----
const HAIWAN = {
  kuda: { w: 0xf3efe9, kaki: 0xe9e2da, kuku: 0x4d4146, bulu: 0xffffff, mata: 0x17111c, s: 1, telinga: .16, surai: 1 },
  coklat: { w: 0x7a4a2e, kaki: 0x4a2c1f, kuku: 0x2a1c18, bulu: 0x2b1a16, mata: 0x120c10, s: .97, telinga: .16, surai: 1 },
  keldai: { w: 0x8b8791, kaki: 0xa5a1a8, kuku: 0x3c353c, bulu: 0x47424c, mata: 0x141016, s: .74, telinga: .34, surai: .35, muncung: 0xe9e4e2 },
  unta: { w: 0xc79a68, kaki: 0xbf9262, kuku: 0x6b5138, bulu: 0x8a6440, mata: 0x1a120c, s: 1.18, telinga: .11, surai: 0, bonggol: 1 }
};
const haiwan = (jenis, M) => {
  const o = HAIWAN[jenis], R = new T.Group(), B = new T.Group(), mesh = (g, m = M.polos) => { const q = new T.Mesh(g, m); q.castShadow = true; q.receiveShadow = true; return q; }, h = o.bonggol, a = new Adun(), r = Rawak(jenis.length * 77 + 5);
  const badan = cantum(.2, kap(0, 1.13, -.45, 0, 1.12, .42, .29, .27), elip(0, 1.18, -.62, .27, .3, .3), elip(0, 1.13, .56, .22, .29, .25), elip(0, 1.02, 0, .27, .27, .52), cermin(kap(.15, 1.16, -.66, .16, .92, -.62, .19, .12)), cermin(kap(.13, 1.16, .56, .14, .92, .56, .17, .11)), ...(h ? [elip(0, 1.5, -.08, .2, .34, .36)] : [kap(0, 1.26, .34, 0, 1.4, .62, .2, .19)]));
  B.add(mesh(jaring(badan, [-.55, .55, -1.05, .55, h ? 1.95 : 1.65, 1], .052, (x, y) => new T.Color(o.w).multiplyScalar(campur(.8, 1, licin(.8, 1.15, y))))));
  // Leher dan kepala berengsel di pangkal leher
  const L = new T.Group(); L.position.set(0, 1.26, .58); const lh = h ? [[0, -.12, -.02], [0, -.05, .42], [0, .62, .62]] : [[0, -.02, -.02], [0, .38, .22], [0, .72, .4]], [p, q, u] = lh, kz = u[2], ky = u[1];
  const kepala = cantum(.13, kap(...p, ...q, h ? .2 : .25, h ? .13 : .17), kap(...q, ...u, h ? .13 : .17, .115), kap(0, ky + .02, kz + .02, 0, ky - .27, kz + .42, .125, .072), elip(0, ky - .09, kz + .13, .1, .15, .15), cermin(elip(.04, ky - .28, kz + .43, .04, .05, .055)));
  L.add(mesh(jaring(kepala, [-.4, -.5, -.42, .4, ky + .3, kz + .65], .036, (x, y, z) => o.muncung && z > kz + .27 ? o.muncung : new T.Color(o.w).multiplyScalar(z > kz + .4 ? .72 : 1))));
  for (const s of [1, -1]) { const t = mesh(jaring(cantum(.02, kap(0, 0, 0, 0, o.telinga * .5, 0, .028, .042), kap(0, o.telinga * .5, 0, 0, o.telinga, 0, .042, .006)), [-.08, -.05, -.08, .08, o.telinga + .04, .08], .016, (x, y, z) => z > .016 ? 0xc99a96 : o.w)); t.position.set(s * .062, ky + .09, kz - .01); t.rotation.set(-.12, 0, -s * .22); L.add(t); (L.telinga ||= []).push(t); const mt = MATA(), e = new T.Group(); { const ex = .86, ez = .5; let d = .4; while (d > 0 && kepala(s * ex * d, ky + .005, kz + .1 + ez * d) > .004) d -= .004; e.position.set(s * ex * d, ky + .005, kz + .1 + ez * d); e.rotation.y = s * 1.05; e.scale.setScalar(1.12); } for (const [m, x, y, z, a, b, c] of [[mt.putih, 0, 0, 0, .044, .05, .02], [mt.iris, 0, -.002, .009, .034, .04, .016], [mt.hitam, 0, 0, .014, .023, .03, .013], [mt.kilau, .009, .015, .025, .0095, .011, .005]]) { const q = new T.Mesh(BOLA, m); q.position.set(x, y, z); q.scale.set(a, b, c); e.add(q); } L.add(e); }
  const Lb = new Adun(); if (o.surai) for (let i = 0; i < 46; i++) { const t = i / 45, b = t < .5 ? [0, campur(p[1], q[1], t * 2), campur(p[2], q[2], t * 2)] : [0, campur(q[1], u[1], t * 2 - 1), campur(q[2], u[2], t * 2 - 1)], y = b[1] + .15 - t * .02, z = b[2] - .13 + t * .04, s = i % 3 ? 1 : -1, n = o.surai * r(.24, .4); o.surai < .5 ? Lb.isi('polos', helai([[0, y - .06, z], [0, y + .02, z - .05], [r(-.02, .02), y + .05, z - .1]], .022), 0, 0, 0, o.bulu) : Lb.isi('polos', helai([[0, y - .05, z], [s * .07, y + .03, z - .02], [s * .17, y - n * .4, z + r(-.05, .05)], [s * r(.16, .21), y - n, z + r(-.08, .06)]], .021), 0, 0, 0, new T.Color(o.bulu).multiplyScalar(r(.82, 1))); }
  if (o.surai === 1) for (let i = 0; i < 9; i++) Lb.isi('polos', helai([[r(-.03, .03), ky + .12, kz], [r(-.05, .05), ky + .1, kz + .1], [r(-.06, .06), ky - .08, kz + .2]], .018), 0, 0, 0, o.bulu);
  L.surai = Lb.siap(M); L.add(L.surai); B.add(L);
  const E = new T.Group(); E.position.set(0, 1.3, -.88); const Eb = new Adun(); if (o.surai === 1) for (let i = 0; i < 60; i++) { const s = r(-1, 1), l = r(.7, 1); Eb.isi('polos', helai([[s * .03, 0, .06], [s * .05, .02, -.1], [s * .09, -.35 * l, -.2 + r(-.05, .05)], [s * .11, -.95 * l, -.14 + r(-.09, .09)]], .02), 0, 0, 0, new T.Color(o.bulu).multiplyScalar(r(.78, 1))); } else { Eb.isi('polos', helai([[0, 0, .06], [0, -.05, -.08], [0, -.4, -.1], [0, -.62, -.08]], .03), 0, 0, 0, o.w); for (let i = 0; i < 12; i++) Eb.isi('polos', helai([[0, -.5, -.09], [r(-.05, .05), -.65, -.1], [r(-.07, .07), -.85, -.09]], .018), 0, 0, 0, o.bulu); } E.add(Eb.siap(M)); B.add(E);
  // Kaki: peha + betis, engsel di lutut
  const K = []; for (const dp of [1, 0]) for (const s of [1, -1]) {
    const g = new T.Group(), lb = new T.Group(); g.position.set(s * .15, 1, dp ? .57 : -.64); const kz2 = dp ? .02 : -.12, ly = -.46;
    g.add(mesh(jaring(cantum(.08, kap(0, .06, 0, 0, ly, kz2, dp ? .115 : .15, .056), elip(0, ly, kz2, .048, .06, .052)), [-.2, -.6, -.36, .2, .26, .22], .034, () => o.w)));
    lb.position.set(0, ly, kz2); lb.add(mesh(jaring(cantum(.05, kap(0, 0, 0, 0, -.4, dp ? 0 : .06, .05, .036), elip(0, -.42, dp ? .01 : .07, .045, .05, .052)), [-.1, -.52, -.12, .1, .1, .18], .024, () => o.kaki))); const k = mesh(new T.CylinderGeometry(.047, .066, .09, 12), M.licin.clone()); k.material.vertexColors = false; k.material.color.set(o.kuku); k.position.set(0, -.495, dp ? .025 : .085); lb.add(k); g.add(lb); B.add(g); K.push({ g, lb, dp, s });
  }
  R.add(B); R.scale.setScalar(o.s);
  const A = { R, B, L, E, K, jenis, fasa: r(0, 6), angkat: 0, laju: 0 };
  // laju m/s; t masa; angkat 0..1 = berdiri dua kaki
  A.gerak = (dt, laju, t) => {
    A.laju += (laju - A.laju) * min(1, dt * 6); const v = A.laju / o.s, lari = licin(3.5, 7, v), j = licin(.05, 1.2, v); A.fasa += dt * campur(2.4 * v + .001, 1.25 * v + 3, lari); const f = A.fasa, up = A.angkat;
    K.forEach(({ g, lb, dp, s }) => { const w = campur(f + (dp ? 0 : PI * .5) + (s > 0 ? 0 : PI), f + (dp ? .9 : PI + .2) + (s > 0 ? .5 : 0), lari), a = j * campur(.42, .78, lari); g.rotation.x = sin(w) * -a; lb.rotation.x = (dp ? 1 : 1) * max(0, cos(w)) * j * campur(.7, 1.35, lari) * (dp ? 1 : .8); if (up) { if (dp) { g.rotation.x = campur(g.rotation.x, -1.05 + sin(t * 7 + s) * .25, up); lb.rotation.x = campur(lb.rotation.x, 1.5 + sin(t * 7 + s) * .3, up); } else { g.rotation.x = campur(g.rotation.x, .62 + s * .08, up); lb.rotation.x = campur(lb.rotation.x, .1, up); } } });
    B.rotation.x = -.62 * up + sin(f * 2) * .012 * j + sin(f) * .05 * lari; B.position.set(0, abs(sin(f)) * .035 * j + lari * abs(sin(f)) * .09 + up * .5, up * -.2); L.rotation.x = sin(t * .8 + A.fasa * .01) * .05 * (1 - j) + sin(f * 2) * .05 * j + lari * .22 - up * .1 + (A.tunduk || 0); L.rotation.y = sin(t * .43 + 2) * .14 * (1 - j); E.rotation.set(-lari * .7 - up * .3 + sin(f) * .1 * j, 0, sin(t * 1.7) * .1); L.telinga.forEach((e, i) => e.rotation.x = -.12 + sin(t * 1.3 + i * 2) * .1 * (sin(t * .5) > .6));
  };
  // Sifat yang salah: badan tetap keldai, tetapi leher memanjang, surai liar dan warnanya berubah
  A.pelik = ya => { A.pelikKini = ya; L.scale.set(1, ya ? 1.9 : 1, ya ? 1.1 : 1); B.children[0].material = ya ? A.mP : M.polos; L.children[0].material = ya ? A.mP : M.polos; L.telinga.forEach(e => e.scale.set(ya ? 2.2 : 1, ya ? .7 : 1, 1)); L.surai.scale.set(ya ? 2.6 : 1, ya ? 1.25 : 1, 1); }; A.mP = M.polos.clone(); A.mP.color.set(0xb79cff); A.mP.emissive.set(0x3a1f7a);
  return A;
};
// Pelana: tikar bersulam, kulit, tali kekang
const pelana = (A, M) => { const a = new Adun(), k = 0x5a2f22, jalur = (y0, r, z0, z1, w, bh) => { const n = 18, s = new T.BufferGeometry(), P = [], I = []; for (let i = 0; i <= n; i++) { const q = campur(-1.75, 1.75, i / n); for (const z of [z0, z1]) P.push(sin(q) * r * 1.02, y0 + cos(q) * r, z); if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } s.setAttribute('position', new T.Float32BufferAttribute(P, 3)); s.setIndex(I); s.computeVertexNormals(); a.isi(bh, s, 0, 0, 0, w); };
  jalur(1.12, .33, -.38, .3, 0x2f6b5b, 'kain'); jalur(1.12, .335, -.38, -.33, 0xd9c48a, 'kain'); jalur(1.12, .335, .25, .3, 0xd9c48a, 'kain'); jalur(1.13, .345, -.24, .2, 0x4b3a93, 'kain'); a.isi('polos', jaring(cantum(.06, elip(0, 1.46, -.02, .17, .045, .23), elip(0, 1.53, -.23, .15, .08, .035), elip(0, 1.55, .19, .05, .08, .035)), [-.24, 1.36, -.32, .24, 1.68, .28], .024, () => k), 0, 0, 0, 0xffffff); jalur(1.1, .32, .02, .08, k, 'polos'); a.isi('polos', new T.TorusGeometry(.235, .014, 6, 24), 0, 1.12, .82, k, { rx: .1, sy: 1.1 }); const g = a.siap(M); A.B.add(g);
  const b = new Adun(), t = (...p) => b.isi('polos', new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 14, .009, 5, false), 0, 0, 0, k); for (const s of [1, -1]) { t([s * .075, .46, .8], [s * .108, .62, .56], [s * .09, .8, .4]); t([s * .078, .47, .79], [s * .2, .5, .35], [s * .12, .42, -.3]); } t([-.075, .47, .8], [0, .54, .83], [.075, .47, .8]); t([-.09, .8, .42], [0, .82, .48], [.09, .8, .42]); A.L.add(b.siap(M)); };

// Pelana unta: tikar bersulam menutup bonggol, tempat duduk berbucu dan jambul
const pelanaUnta = (A, M) => { const a = new Adun(), g = new T.SphereGeometry(1, 28, 12, 0, 2 * PI, 0, PI * .62), P = g.attributes.position, C = new Float32Array(P.count * 3), c = [0x7a3f9a, 0xd9c48a, 0x2f8f78, 0xb8503f].map(x => new T.Color(x)); for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = c[y > .55 ? 3 : y > .3 ? 1 : y > -.1 ? 0 : 2]; C.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); a.isi('kain', g, 0, 1.46, -.08, 0xffffff, { sx: .3, sy: .43, sz: .5 });
  a.isi('polos', jaring(cantum(.06, elip(0, 1.87, -.08, .19, .05, .25), elip(0, 1.99, -.32, .13, .12, .04), elip(0, 1.99, .16, .05, .14, .04)), [-.26, 1.76, -.4, .26, 2.18, .26], .024, () => 0x5a2f22), 0, 0, 0, 0xffffff); for (const s of [1, -1]) for (let i = 0; i < 5; i++) a.isi('kain', new T.ConeGeometry(.03, .12, 7), s * .3, 1.24, -.38 + i * .15, 0xd9c48a); A.B.add(a.siap(M)); A.duduk = [.86, -.1];
  const b = new Adun(), t = (...p) => b.isi('polos', new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), 14, .011, 5, false), 0, 0, 0, 0xb8503f); for (const s of [1, -1]) t([s * .08, .42, .92], [s * .2, .5, .3], [s * .12, .7, -.35]); A.L.add(b.siap(M)); };

// ---- Manusia: gaya animasi 3D, badan langsing, mata besar yang hidup ----
const KULIT = [0xdf9f6b, 0xc98755, 0xa36a45, 0xebb487];
const RAMBUT = 0x2e1d1c;
const orang = (o, M) => {
  const { jubah = 0xe9d9b4, tali = 0x7a4bb0, kulit = KULIT[0], kepala = 'kopiah', warnaK = 0xf6f1ea, janggut = 0, s = 1, hias = 0xe2b95c } = o, pr = kepala === 'tudung', labuh = o.labuh ?? (pr || kepala === 'serban'), seluar = o.seluar || 0x4a3a6b, kasut = o.kasut || 0x6b3f2c, rompi = o.rompi ?? (pr ? 0 : tali);
  const R = new T.Group(), B = new T.Group(), kl = (g, m) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; }, wr = (c, k = 1) => new T.Color(c).multiplyScalar(k);
  // Garis badan: pinggang ramping, bahu kecil
  const kaki0 = labuh ? .1 : .5, prof = [[.1, .176], [.3, .156], [.5, labuh ? .138 : .152], [.66, .12], [.78, .108], [.92, .118], [1.02, .13], [1.08, .131], [1.13, .112], [1.17, .074], [1.2, .05], [1.22, .046]], TB = .8;
  const jr = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const [a, b] = [prof[i - 1], prof[i]]; return campur(a[1], b[1], licin(a[0], b[0], y)); } return .046; };
  const nA = 48, Y = [kaki0, kaki0 + .034, kaki0 + .035]; for (let j = 1; j <= 24; j++) Y.push(campur(kaki0 + .035, 1.22, j / 24));
  const P = [], C = [], UVs = [], I = [], cj = wr(jubah), ch = wr(hias);
  Y.forEach((y, j) => { for (let i = 0; i <= nA; i++) { const a = i / nA * PI * 2, lw = licin(.85, .1, y), lp = sin(a * 7 + sin(a * 2)) * .5, r = jr(y) + lp * .015 * lw; P.push(sin(a) * r, y, cos(a) * r * TB); const c = j < 2 ? ch : cj, k = .94 + lp * .1 * lw; C.push(c.r * k, c.g * k, c.b * k); UVs.push(i / nA * 1.2, y); if (j < Y.length - 1 && i < nA) { const q = j * (nA + 1) + i; I.push(q, q + 1, q + nA + 1, q + 1, q + nA + 2, q + nA + 1); } } });
  const jg = new T.BufferGeometry(); jg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); jg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); jg.setAttribute('uv', new T.Float32BufferAttribute(UVs, 2)); jg.setIndex(I); jg.computeVertexNormals(); B.add(kl(jg, M.kain));
  // Lapisan yang mengikut bentuk badan: rompi, selempang, tali beg
  const kulitBadan = (x, y, z) => hypot(x, z / TB) - jr(y), lapis = (f, w, y0 = .6, y1 = 1.2) => B.add(kl(jaring(f, [-.2, y0 - .03, -.17, .2, y1 + .03, .17], .0135, w), M.kain));
  if (rompi) lapis((x, y, z) => max(kulitBadan(x, y, z) - .017, .7 - y, y - 1.165, z > 0 ? .036 + max(0, y - .95) * .16 - abs(x) : -1), () => rompi);
  if (o.himation) { const f = (x, y) => abs(y - .93 - x * .95) * .72; lapis((x, y, z) => max(kulitBadan(x, y, z) - .026 - sin((y - x) * 60) * .003, f(x, y) - .085, .62 - y, y - 1.17), () => o.himation); }
  const tb = new Adun(), jalur = (t, j = .006) => tb.isi('kain', new T.TubeGeometry(new T.CatmullRomCurve3(t.map(p => new T.Vector3(...p))), t.length * 2, j, 6), 0, 0, 0, hias), depan = (x, y, l) => [x, y, sqrt(max(.0001, (jr(y) + l) ** 2 - x * x)) * TB];
  if (rompi) for (const s of [1, -1]) jalur([...Array(12)].map((_, i) => { const y = .7 + i * .0415; return depan(s * (.038 + max(0, y - .95) * .16), y, .017); }));
  if (rompi) { const e = []; for (let i = 0; i <= 26; i++) { const a = campur(.32, PI * 2 - .32, i / 26), l = jr(.704) + .017; e.push([sin(a) * l, .704, cos(a) * l * TB]); } jalur(e); }
  if (o.himation) for (const b of [-1, 1]) for (const d of [1, -1]) { const e = []; for (let x = -.15; x <= .15; x += .02) { const y = .93 + x * .95 + b * .112; if (y > .64 && y < 1.15 && abs(x) < jr(y) + .024) e.push([depan(x, y, .026)[0], y, d * depan(x, y, .026)[2]]); } if (e.length > 2) jalur(e, .0055); }
  if (!o.himation) { for (let i = 0; i < 3; i++) tb.isi('kain', new T.TorusGeometry(.111, .013, 8, 36), 0, .77 + i * .021, 0, wr(pr ? tali : hias, .92 + i % 2 * .1), { rx: PI / 2 + (i % 2 ? .04 : -.03), sx: 1.06, sy: .86 + (rompi ? .06 : 0) }); }
  tb.isi('kain', new T.TorusGeometry(.05, .011, 8, 28), 0, 1.198, 0, hias, { rx: PI / 2, sy: .9 });
  if (o.beg) { lapis((x, y, z) => max(kulitBadan(x, y, z) - .029, abs(y - .92 + x * 1.02) * .7 - .014, .6 - y, y - 1.17), () => 0x8a5334); tb.isi('kayu', jaring((x, y, z) => hypot(max(abs(x) - .028, 0), max(abs(y) - .06, 0), max(abs(z) - .075, 0)) - .018, [-.08, -.12, -.13, .08, .12, .13], .014, (x, y, z) => y > .012 ? 0xa3663f : 0x8a5334), .172, .68, -.055, 0xffffff, { rz: .08 }); tb.isi('licin', new T.SphereGeometry(.013, 10, 8), .222, .685, -.055, hias); tb.isi('kain', new T.CylinderGeometry(.021, .021, .17, 14), .168, .775, -.06, 0xfaeccb, { rx: PI / 2 }); }
  B.add(tb.siap(M));

  // Kepala
  const H = new T.Group(); H.position.y = 1.225; const rb = o.uban ? 0xd9d3dc : o.rambut || RAMBUT;
  const muka = cantum(.032, elip(0, .208, -.008, .166, .176, .162), elip(0, .112, .018, .132, .112, .13), kap(0, -.07, -.005, 0, .06, 0, .04), pr ? elip(0, .15, .158, .02, .017, .023) : elip(0, .148, .162, .024, .02, .029), cermin(elip(pr ? .015 : .019, .143, .15, .011, .01, .014)), ...(pr ? [] : [cermin(elip(.176, .168, -.012, .03, .05, .026))]));
  const muk = (x, y) => { let z = .26; for (let i = 0; i < 40; i++) { const d = muka(x, y, z); if (d < .0006) break; z -= max(.0008, d * .7); } return z; };
  const kw = wr(kulit), pipi = wr(kulit).lerp(wr(0xf0686a), .2);
  H.add(kl(jaring(muka, [-.21, -.13, -.2, .21, .41, .215], .0145, (x, y, z) => { const c = kw.clone(); if (z > .05) c.lerp(pipi, licin(.05, .012, hypot(abs(x) - .1, (y - .125) * 1.15))); return y < .03 ? c.multiplyScalar(.88) : c; }), M.kulit));
  // Mata: putih, iris, anak mata dan kilau; kumpulan boleh berkelip
  const bola = (g, m, x, y, z, a, b, c) => { const q = new T.Mesh(BOLA, m); q.position.set(x, y, z); q.scale.set(a, b, c); g.add(q); return q; }, E = [], mt = MATA(), iris = o.iris ? mt.biru : mt.iris;
  for (const s of [1, -1]) {
    const g = new T.Group(), x = s * .06, y = .193; g.position.set(x, y, muk(x, y) - .013); g.rotation.set(-.04, s * .3, 0);
    bola(g, mt.putih, 0, 0, 0, .038, .0385, .022); bola(g, iris, -s * .003, -.001, .0128, .0272, .0292, .0125); bola(g, mt.hitam, -s * .003, -.001, .0182, .0145, .016, .0095); bola(g, mt.kilau, .007, .0105, .0264, .0062, .0066, .0035); bola(g, mt.kilau, -.008, -.009, .0258, .003, .003, .002);
    const kl2 = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3((pr ? [[-.04, .008, .006], [-.024, .034, .015], [0, .043, .018], [.026, .037, .014], [.05, .026, .002]] : [[-.04, .01, .006], [-.024, .034, .015], [0, .042, .018], [.024, .035, .014], [.04, .012, .004]]).map(p => new T.Vector3(p[0] * s, p[1], p[2]))), 14, pr ? .0056 : .0036, 6), mt.garis); g.add(kl2); H.add(g); E.push(g);
    const kn = (pr ? [[.028, .255], [.048, .263], [.069, .266], [.089, .26], [.106, .248]] : [[.024, .25], [.045, .26], [.068, .264], [.091, .257], [.11, .241]]).map(([a, b]) => new T.Vector3(a * s, b, muk(a * s, b) + .003)), k = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(kn), 10, pr ? .0074 : .0115, 7), new T.MeshStandardMaterial({ color: rb, roughness: 1 })); H.add(k);
  }
  const senyum = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.048, .1], [-.026, .087], [0, .082], [.026, .087], [.048, .103]].map(([x, y]) => new T.Vector3(x, y, muk(x, y) + .001))), 16, .0046, 6), mt.bibir); H.add(senyum);
  // Senyuman terbuka: gigi atas, rongga dan lidah mengikut lengkung muka
  const mulut = new T.Group(); mulut.position.set(0, .104, 0); { const L = pr ? .046 : .056, D = pr ? .034 : .044, nu = 24, nv = 14, p = [], c = [], ix = [], gi = wr(0xfffaf0), ro = wr(0x5a1720), li = wr(0xe0736f), bb = wr(0xa8483f), q = new T.Color(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, x = u * L, y = .104 + .013 * u * u - v * D * Math.pow(max(0, 1 - u * u), .62); p.push(x, y - .104, muk(x, y) + .0022); q.copy(v < .02 || v > .97 ? bb : v < .4 && abs(u) < .86 ? gi : v > .66 && abs(u) < .5 ? li : ro); c.push(q.r, q.g, q.b); if (i < nu && j < nv) { const k = j * (nu + 1) + i; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); mulut.add(new T.Mesh(g, mt.senyum)); } H.add(mulut); const ria = o.ria ?? (!pr && !janggut); mulut.visible = ria; senyum.visible = !ria;
  const hk = new Adun(), bh = (f, b, w, st = .015) => hk.isi('polos', jaring(f, b, st, w), 0, 0, 0, 0xffffff);
  // Rambut lembut di bawah kopiah, topi atau serban
  if (!pr) bh((x, y, z) => { const g = .272 + .012 * sin(x * 42), l = z > .055 ? g - y : z > -.03 ? campur(.15, .2, licin(-.03, .055, z)) - y : .045 - y; return max(elip(0, .214, -.018, .18, .186, .176)(x, y, z), l * .8); }, [-.21, .02, -.22, .21, .43, .19], () => rb);
  if (!pr && !janggut) { const n = Rawak((o.seed || 0) * 31 + 7), jm = kepala === 'topi' ? 9 : 13; for (let i = 0; i < jm; i++) { const a = campur(-1.75, 1.75, i / (jm - 1)) + n(-.07, .07), t = abs(a) > 1.05, R1 = .168, y0 = .276, ay = n(-.4, .4), pj = t ? n(.05, .085) : n(.018, .036), kl3 = q => [sin(a + ay * q * .5) * (R1 + .028 * sin(q * 2.4)), y0 - pj * q, cos(a + ay * q * .5) * (R1 + .024 * sin(q * 2.4)) - .012]; hk.isi('polos', helai([kl3(0), kl3(.35), kl3(.7), kl3(1)], t ? .026 : .024), 0, 0, 0, wr(rb, n(.85, 1.35))); } for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * .3; hk.isi('polos', helai([[sin(a) * .16, .16, cos(a) * .16 - .012], [sin(a) * .178, .115, cos(a) * .172 - .012], [sin(a) * .166, .078 + n(-.012, .012), cos(a) * .17 - .016]], .03), 0, 0, 0, wr(rb, n(.85, 1.2))); } }
  if (janggut) bh((x, y, z) => { const d = min(max(cantum(.03, elip(0, .05, .062, .098, .066, .09), cermin(kap(.142, .15, .035, .094, .062, .062, .022, .036)))(x, y, z), -elip(0, .09, .16, .054, .021, .06)(x, y, z)), cermin(cantum(.01, kap(.006, .122, .172, .034, .114, .163, .0155, .0135), kap(.034, .114, .163, .064, .118, .142, .0135, .006)))(x, y, z)); return d; }, [-.2, -.05, -.05, .2, .2, .2], () => rb, .012);
  if (kepala === 'kopiah') { hk.isi('kain', new T.LatheGeometry([[.168, .278], [.177, .284], [.176, .34], [.168, .378], [.146, .398], [.08, .405], [.001, .406]].map(p => new T.Vector2(...p)), 36), 0, 0, -.012, warnaK, { sz: .98 }); for (const y of [.292, .306]) hk.isi('kain', new T.TorusGeometry(.176, .0045, 6, 40), 0, y, -.012, hias, { rx: PI / 2, sy: .98 }); }
  else if (kepala === 'serban') { for (let i = 0; i < 5; i++) hk.isi('kain', new T.TorusGeometry(.142 - i * i * .005, .039, 10, 36), 0, .3 + i * .03, -.014, wr(warnaK, .92 + i % 2 * .1), { rx: PI / 2 + (i % 2 ? .13 : -.1), ry: i % 2 ? .08 : -.08 }); hk.isi('kain', new T.SphereGeometry(.09, 18, 12), 0, .39, -.014, warnaK, { sy: .75 }); hk.isi('licin', new T.SphereGeometry(.021, 14, 10), 0, .325, .166, hias, { sz: .6 }); hk.isi('kain', helai([[-.06, .3, -.15], [-.075, .16, -.19], [-.07, -.02, -.165]], .034), 0, 0, 0, warnaK); }
  else if (kepala === 'topi') { hk.isi('kain', new T.LatheGeometry([[.17, .272], [.178, .282], [.18, .305], [.226, .328], [.228, .35], [.18, .386], [.08, .402], [.001, .405]].map(p => new T.Vector2(...p)), 36), 0, 0, -.018, warnaK, { rz: -.07 }); hk.isi('kain', new T.TorusGeometry(.18, .008, 6, 40), 0, .292, -.018, hias, { rx: PI / 2 }); }
  else if (kepala === 'daun') { for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; hk.isi('daun', new T.SphereGeometry(.03, 8, 6), sin(a) * .178, .288 + (i % 2) * .014, cos(a) * .172 - .014, i % 3 ? 0x6fae6a : 0xd9bd5a, { ry: a + .5, rz: i % 2 ? .5 : -.4, sx: .42, sy: 1, sz: .5 }); } }
  else if (pr) { // Tudung licin dan kemas, jatuh lembut di bahu
    const f = cantum(.035, elip(0, .206, -.022, .189, .197, .184), elip(0, .1, -.004, .15, .112, .143), kap(0, .02, -.008, 0, -.05, -.004, .088, .096), elip(0, -.088, 0, .142, .062, .112)), lb = cantum(.03, elip(0, .185, .18, .125, .112, .13), elip(0, .118, .18, .1, .082, .12));
    hk.isi('kain', jaring((x, y, z) => max(f(x, y, z) - sin(y * 95 + x * 26 + z * 10) * .0055 * licin(.075, .02, y) * licin(-.13, -.07, y), z > 0 ? -lb(x, y, z) : -1), [-.24, -.21, -.24, .24, .44, .22], .0115), 0, 0, 0, warnaK);
    const tepi = []; for (let i = 0; i < 36; i++) { const q = i / 36 * PI * 2; let v = null; for (let R2 = .05; R2 < .17; R2 += .002) { const x = sin(q) * R2, y = .16 + cos(q) * R2; let z = .24; for (let k = 0; k < 30; k++) { const d = f(x, y, z); if (d < .001) break; z -= max(.0008, d * .7); } v = [x, y, z]; if (lb(...v) > 0) break; } tepi.push(new T.Vector3(...v)); }
    hk.isi('kain', new T.TubeGeometry(new T.CatmullRomCurve3(tepi, true), 72, .0085, 7, true), 0, 0, 0, warnaK);
    hk.isi('kain', jaring(max3(elip(0, .206, -.01, .176, .188, .172), (x, y, z) => .29 + abs(x) * -.25 - y, (x, y, z) => -z), [-.2, .2, -.02, .2, .42, .2], .013), 0, 0, 0, wr(warnaK, .72)); hk.isi('licin', new T.SphereGeometry(.011, 10, 8), .062, -.005, .086, hias); }
  H.add(hk.siap(M)); B.add(H);

  // Lengan dan tangan
  const tg = [], lw = labuh ? 0xffffff : 0; for (const s of [1, -1]) {
    const g = new T.Group(), lb = new T.Group(); g.position.set(s * .128, 1.1, 0);
    g.add(kl(jaring(cantum(.025, elip(0, -.012, 0, .044, .046, .046), kap(0, -.02, 0, s * .012, -.2, 0, .039, .035)), [-.08, -.26, -.08, .08, .06, .08], .015, () => jubah), M.kain)); lb.position.set(s * .012, -.2, 0);
    lb.add(kl(jaring(kap(0, 0, 0, 0, -.16, .008, .035, lw ? .05 : .042), [-.08, -.23, -.08, .08, .06, .08], .015, (x, y) => y < -.168 ? hias : jubah), M.kain));
    lb.add(kl(jaring(cantum(.014, elip(0, -.235, .012, .021, .032, .028), kap(-.002 * s, -.25, .028, -.002 * s, -.286, .034, .0115, .009), kap(0, -.252, .012, 0, -.294, .016, .0115, .009), kap(0, -.25, -.004, 0, -.284, -.003, .011, .0085), kap(-s * .006, -.225, .032, -s * .014, -.255, .05, .011, .009), kap(0, -.15, .008, 0, -.22, .012, .019)), [-.06, -.33, -.06, .06, -.13, .08], .0095, () => kulit), M.kulit)); g.add(lb); B.add(g); tg.push({ g, lb, s }); }
  // Kaki, seluar dan kasut
  const kk = [], kst = (x, y, z) => (px, py, pz) => max(elip(x, y, z, .046, .05, .092)(px, py, pz), y - .036 - py), ksw = () => () => kasut;
  for (const s of [1, -1]) { const g = new T.Group(); g.position.set(s * .06, .6, 0); g.add(kl(jaring(kap(0, 0, 0, 0, -.49, 0, .058, .043), [-.09, -.56, -.09, .09, .08, .09], .02, () => seluar), M.kain), kl(jaring(kst(0, -.55, .028), [-.07, -.62, -.09, .07, -.47, .15], .013, ksw(-.572)), M.polos)); B.add(g); kk.push({ g, s }); }
  // Kaki ketika menunggang
  const dk = new T.Group(); for (const s of [1, -1]) dk.add(kl(jaring(cantum(.08, elip(0, .66, -.02, .118, .09, .1), kap(s * .06, .64, .02, s * .24, .53, .2, .072, .06), kap(s * .24, .53, .2, s * .29, .18, .1, .058, .043)), [min(-.15, s * .38), .1, -.15, max(.15, s * .38), .78, .3], .026, () => labuh ? jubah : seluar), M.kain), kl(jaring(kst(s * .295, .11, .13), [s * .295 - .07, .04, .01, s * .295 + .07, .19, .25], .014, ksw(.088)), M.polos)); dk.visible = false; B.add(dk);

  R.add(B); R.scale.setScalar(s * 1.06); const as = Float32Array.from(P), pa = jg.attributes.position, A = { R, B, H, E, tg, kk, fasa: 0, laju: 0, tunggang: false, seed: (o.seed || 0) * 1.7 };
  A.naik = y => { A.tunggang = y; dk.visible = y; kk.forEach(k => k.g.visible = !y); if (y) { for (let i = 0; i < pa.count; i++) { const h = as[i * 3 + 1], k = h < .68 ? .4 : 1; pa.setXYZ(i, as[i * 3] * k, max(h, .68), as[i * 3 + 2] * k); } pa.needsUpdate = true; } else A.lekuk(0, 0); };
  A.lekuk = (f, j) => { for (let i = 0; i < pa.count; i++) { const x = as[i * 3], y = as[i * 3 + 1], z = as[i * 3 + 2], k = licin(.68, .08, y) * j, s = had(x / .1, -1, 1), g = sin(f) * s; pa.setXYZ(i, x * (1 + .05 * k), y + max(0, abs(g) - .5) * .03 * k, z + g * .15 * k + (z < 0 ? -.05 : .04) * k); } pa.needsUpdate = true; };
  A.gerak = (dt, laju, t) => {
    A.laju += (laju - A.laju) * min(1, dt * 9); const v = A.laju, lari = licin(2.6, 5, v), j = licin(.05, 1.3, v); A.fasa += dt * campur(3.6 * v / 1.7, 2.3 * v + 1, lari); const f = A.fasa, q = t + A.seed;
    const kd = (q * .27) % 1, kelip = kd < .035 ? abs(kd / .0175 - 1) : 1; E.forEach(e => { e.scale.y = max(.08, kelip); });
    const bc = A.cakap ? .35 + .65 * abs(sin(q * 9) * sin(q * 3.1)) : 0; mulut.visible = A.cakap ? bc > .4 : ria; senyum.visible = !mulut.visible; mulut.scale.y = A.cakap ? max(.35, bc * 1.1) : 1;
    if (A.tunggang) { B.position.y = .33; tg.forEach(({ g, lb, s }) => { g.rotation.set(-.72 + sin(q * 2) * .02, 0, s * .1); lb.rotation.x = -.62; }); B.rotation.x = A.condong || 0; H.rotation.x = -(A.condong || 0) * .5; return; }
    if (j > .01 || A._j > .01) A.lekuk(f, j * campur(.8, 1.2, lari)); A._j = j;
    kk.forEach(({ g, s }) => { g.rotation.x = -sin(f) * s * campur(.5, .85, lari) * j; g.position.y = .6 + max(0, cos(f) * s) * .055 * j; });
    tg.forEach(({ g, lb, s }) => { const c = A.cakap ? max(0, sin(q * 2.4 + s)) * .6 : 0; g.rotation.set(sin(f) * s * campur(.45, .9, lari) * j - c, 0, s * (.17 + .03 * sin(q * 1.5))); lb.rotation.x = -.16 - lari * 1.05 * j - c * 1.5 - .1 * j; });
    B.position.y = abs(cos(f)) * .035 * j + sin(q * 1.8) * .004; B.rotation.set(.03 * j + lari * .1, sin(f) * .06 * j, sin(q * .9) * .008 * (1 - j)); H.rotation.set(-.02 * j + (A.cakap ? sin(q * 3) * .03 : 0), (A.toleh || 0) + sin(q * .5) * .12 * (1 - j), sin(q * .7) * .035);
  };
  return A;
};
const BOLA = new T.SphereGeometry(1, 20, 14), max3 = (...f) => (x, y, z) => max(...f.map(g => g(x, y, z)));
let _mt; const MATA = () => _mt ||= { putih: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .35, emissive: 0xfff4ea, emissiveIntensity: .12 }), iris: new T.MeshStandardMaterial({ color: 0x5c3218, roughness: .2, emissive: 0x5c3218, emissiveIntensity: .12 }), biru: new T.MeshStandardMaterial({ color: 0x4f7fa8, roughness: .2 }), hitam: new T.MeshStandardMaterial({ color: 0x160d14, roughness: .15 }), kilau: new T.MeshBasicMaterial({ color: 0xffffff }), garis: new T.MeshStandardMaterial({ color: 0x2a1820, roughness: 1 }), bibir: new T.MeshStandardMaterial({ color: 0x9a3f42, roughness: .8 }), mulut: new T.MeshStandardMaterial({ color: 0x5a1c28, roughness: .8 }), senyum: new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide }) };
window.Seni3 = { bahan, Adun, haiwan, pelana, pelanaUnta, orang, KULIT, Rawak, fbm, hingar, jaring, cantum, elip, kap, helai, kanvas, petaT, lukisT, bintang, had, campur, licin };
}

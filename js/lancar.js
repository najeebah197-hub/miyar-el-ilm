/* Kelancaran dunia 3D: orang yang jauh dilukis dengan bentuk ringkas, bahan dimuat awal,
   dan kualiti dilaras sedikit demi sedikit supaya berjalan tidak tersekat. */
{
const T = THREE, { round, max, min } = Math;
// Bentuk ringkas: titik yang berdekatan digabungkan. Data titik dikongsi dengan bentuk asal, jadi hampir tiada memori tambahan.
const ringkas = (g, sel, muka, skala, peta) => {
  const p = g.attributes.position, n = muka && g.attributes.normal, u = peta && g.attributes.uv, ix = g.index, jum = ix ? ix.count : p.count; if (jum < 600 || g.groups.length > 1 || g.morphAttributes.position) return g;
  g.boundingBox || g.computeBoundingBox(); g.boundingSphere || g.computeBoundingSphere(); const s = g.boundingBox.getSize(new T.Vector3()), e = max(s.x, s.y, s.z), c = min(max(sel / skala, e / 50), e / (muka ? 12 : 7)); if (!(c > 0)) return g; const b = g.boundingBox.min, P = p.array, N = n && n.array, Q = u && u.array, biasa = !p.isInterleavedBufferAttribute && !(n && n.isInterleavedBufferAttribute) && !(u && u.isInterleavedBufferAttribute); if (!biasa) return g;
  const wakil = new Map(), ke = new Uint32Array(p.count); for (let i = 0, a = 0; i < p.count; i++, a += 3) { let k = round((P[a] - b.x) / c) + 64 * (round((P[a + 1] - b.y) / c) + 64 * round((P[a + 2] - b.z) / c)); if (N) k = k * 27 + round(N[a]) + 1 + 3 * (round(N[a + 1]) + 1) + 9 * (round(N[a + 2]) + 1); if (Q) k = k * 4096 + (round(Q[i * 2] * 8) & 63) * 64 + (round(Q[i * 2 + 1] * 8) & 63); const w = wakil.get(k); if (w === undefined) { wakil.set(k, i); ke[i] = i; } else ke[i] = w; }
  const q = [], I = ix && ix.array; for (let i = 0; i < jum; i += 3) { const x = ke[I ? I[i] : i], y = ke[I ? I[i + 1] : i + 1], z = ke[I ? I[i + 2] : i + 2]; if (x !== y && y !== z && x !== z) q.push(x, y, z); } if (q.length < 3 || q.length > jum * .85) return g;
  const h = new T.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(q); h.boundingBox = g.boundingBox; h.boundingSphere = g.boundingSphere; g.addEventListener('dispose', () => h.dispose()); return h;
};
const simpan = new WeakMap(), V = new T.Vector3(), bentuk = m => { const g = m.geometry; let a = simpan.get(g); if (!a) { const s = m.getWorldScale(V).y || 1; simpan.set(g, a = [g, ringkas(g, .014, true, s, m.material.map), ringkas(g, .042, false, s, m.material.map)]); } return a; };
const jejari = [5.5, 9.5]; // meter: penuh, sederhana, ringkas
window.Lancar = {
  daftar(A) { const a = A._lc = []; A.R.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position) a.push([m, bentuk(m), m.castShadow, (m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).radius * m.getWorldScale(V).x < .02]); }); A._ar = 0; return a; },
  set(A, k) { if (A._ar === k) return; const a = A._lc || this.daftar(A); if (A._ar === k) return; for (const [m, g, , halus] of a) { if (g.includes(m.geometry)) m.geometry = g[k]; if (halus) k === 2 ? m.layers.disable(0) : m.layers.enable(0); } /* kilat mata yang halus tidak dilukis dari jauh */ A._ar = k; },
  // Dipanggil setiap bingkai bagi orang dan haiwan yang kelihatan
  jarak(A, d) { const f = A._lcA || 0, k = d > jejari[1] + (f === 2 ? -1 : 1) ? 2 : d > jejari[0] + (f ? -.6 : .6) ? 1 : 0; A._lcA = k; this.set(A, k); const b = d < 19; if (A._by !== b) { A._by = b; for (const [m, , c] of A._lc || this.daftar(A)) m.castShadow = c && b; } },
  semua: J => [...(J.st || []).map(q => q.guru), ...(J.orang || []), ...(J.hiasan || []), J.keldai, J.kuda, J.P].filter(Boolean),
  // Pantulan pada lantai dan air kabur, jadi bentuk ringkas sudah memadai; orang yang jauh tidak dipantulkan
  cermin(J, S) { const a = this.semua(J), c = J.C.position, v = new T.Vector3(), l = a.map(A => A._ar || 0); a.forEach(A => { if (A.R.visible && A !== J.P && A !== J.kuda && A.R.getWorldPosition(v).distanceTo(c) > 17) S.push(A.R); else this.set(A, 2); }); return () => a.forEach((A, i) => this.set(A, l[i])); },
  // Lukis semuanya sekali semasa skrin memuat, supaya tidak tersekat apabila sesuatu muncul kali pertama ketika berjalan
  panas(J) {
    const G = J.D[J.kini].G, b = [], R = J.R, sm = R.shadowMap; J.masa(true); for (const A of this.semua(J)) { if (!A._lc) this.daftar(A); }
    J.S.traverse(o => { b.push([o, o.visible, o.frustumCulled]); }); const luar = new Set(Object.values(J.D).map(d => d.G).filter(g => g !== G)); for (const [o] of b) { o.frustumCulled = false; o.visible = !luar.has(o); }
    const ke = J.K?.adegan || null, w = !ke && R.getSize(new T.Vector2()); if (w) R.setSize(4, 4, false); try { for (const k of [2, 1, 0]) { this.semua(J).forEach(A => this.set(A, k)); sm.needsUpdate = k === 0; R.setRenderTarget(ke); R.render(J.S, J.C); } } catch (e) { console.warn(e); }
    for (const [o, v, f] of b) { o.visible = v; o.frustumCulled = f; } R.setRenderTarget(null); if (w) { R.setSize(w.x, w.y, false); J._w = 0; } sm.needsUpdate = true;
  },
  /* Tangga kualiti [aras, skala piksel]. Turun satu langkah kecil apabila perlahan, naik hanya ketika pemain berhenti. */
  TANGGA: [[0, .85], [0, 1], [1, .85], [1, 1], [2, .8], [2, .9], [2, 1], [3, 1]],
  mula(J) { let t = Simpan.baca('tangga', null); const lama = Simpan.baca('mutu', null); if (lama !== null) { Simpan.buang('mutu'); t ??= [1, 3, 5, 6][lama] ?? null; } return t !== null && this.TANGGA[t] ? t : J.sentuh ? 5 : 6; },
  tukar(J, i) { const [a, s] = this.TANGGA[i]; J._tg = i; J.skala = s; if (a !== J.aras) J.ubahAras(a); else { J.R.setPixelRatio(J.tajam()); J._w = 0; J._sukat = []; J._tunggu = performance.now() + 700; } Simpan.tulis('tangga', i); },
  sukat(J, ms) {
    const kini = performance.now(); if (Tetapan.v.mutu !== 'auto' || kini < (J._tunggu ||= kini + 1500)) return; if (ms > 400) { J._sukat = []; J._tunggu = kini + 1000; return; }
    const q = J._sukat ||= []; q.push(ms); if (q.length < 40) return; const m = q.sort((a, b) => a - b)[20]; J._sukat = []; J._tg ??= this.TANGGA.findIndex(x => x[0] === J.aras && x[1] === (J.skala || 1));
    // Sesetengah telefon mengehadkan 30 bingkai sesaat (mod jimat bateri): menurunkan kualiti tidak membantu, jadi kembalikan
    if (J._cuba && m > 23) { const c = J._cuba; if (m > c.m * .93) { if (++c.n >= 2 && c.m < 38) { J._cuba = null; J._had = c.m; J._laju = 0; return this.tukar(J, c.dari); } } else J._cuba = { m, n: 0, dari: J._tg }; }
    if (m > 23 && J._tg > 0 && !(J._had && m < J._had * 1.12)) { J._cuba ||= { m, n: 0, dari: J._tg }; J._atas = J._tg - 1; Simpan.tulis('tanggaHad', J._atas); J._laju = 0; return this.tukar(J, J._tg - 1); }
    if (m <= 23) J._cuba = null; J._laju = m < 17.8 ? (J._laju || 0) + 1 : 0; const atas = J._atas ?? Simpan.baca('tanggaHad', 7); if (J._laju >= 8 && J._tg < atas && J.laju < .1) { J._laju = 0; this.tukar(J, J._tg + 1); }
  }
};
}

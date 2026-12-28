/* Tiga tokoh Yunani: سقراط (bertanya), أفلاطون (mengukur), أرسطو (menyusun kaedah).
   Badan daripada Seni3.orang; kepala, prop dan ekspresi dibina di sini. Tiada huruf pada prop. */
{
const { sin, cos, max, min, abs, PI, exp, floor } = Math, H = Seni3, { jaring, cantum, elip, kap } = H;
const cermin = f => (x, y, z) => f(abs(x), y, z), gel = (x, y, z, f = 1) => sin(x * 46 * f + sin(y * 31) * 1.6) * .5 + sin(y * 52 * f + x * 20 + z * 26) * .5;
const BADAN = { kepala: 'tokoh', janggut: 1, rompi: 0, labuh: 1 };
const DATA = {
  sokrates: { o: { ...BADAN, jubah: 0xf5ead6, himation: 0xc8623a, kulit: H.KULIT[0], rambut: 0xe4dde2, seed: 1 }, w: 0xe6dfe4, s: 1, ms: .017,
    rb: (x, y, z) => max(elip(0, .205, -.02, .184, .182, .178)(x, y, z) - gel(x, y, z) * .006, y - .262 + abs(z + .06) * .12, .03 - y, z - .035),
    jg: (x, y, z) => cantum(.035, elip(0, .036, .074, .106, .092, .088), cermin(kap(.146, .17, .02, .1, .06, .066, .024, .044)))(x, y, z) - gel(x, y, z) * .006 },
  plato: { o: { ...BADAN, jubah: 0xf3ecfa, himation: 0x6a46b5, hias: 0xf0c468, kulit: H.KULIT[1], rambut: 0x4b3a46, seed: 2 }, w: 0x54424f, s: 1.05, ms: .019,
    rb: (x, y, z) => max(cantum(.05, elip(0, .222, -.02, .191, .188, .186), cermin(kap(.142, .2, -.05, .13, -.03, -.066, .058, .036)), kap(0, .1, -.12, 0, -.05, -.1, .09, .06))(x, y, z) - gel(x, y, z, .8) * .009, z > .03 ? .274 + abs(x) * .1 - y : z > -.02 ? .2 - abs(x) * .9 - y : -1, abs(x) < .12 && z > 0 && y < .25 ? .03 : -1),
    jg: (x, y, z) => cantum(.04, elip(0, .03, .08, .1, .09, .08), kap(0, .02, .085, 0, -.12, .075, .074, .024), cermin(kap(.146, .17, .02, .1, .06, .066, .024, .04)))(x, y, z) - gel(x, y, z, .8) * .007 },
  aristo: { o: { ...BADAN, jubah: 0xf6f1e6, himation: 0x2f62b0, hias: 0xf0c468, kulit: H.KULIT[3], rambut: 0x5e3724, seed: 3 }, w: 0x6a4029, s: 1.02, ms: .014,
    rb: (x, y, z) => max(elip(0, .226, -.018, .188, .188, .184)(x, y, z) - gel(x, y, z, .9) * .01, z > .045 ? .262 + .014 * sin(x * 30 + 1) + x * .12 - y : z > -.03 ? .17 - y : .05 - y),
    jg: (x, y, z) => cantum(.02, elip(0, .05, .064, .099, .066, .09), cermin(kap(.142, .16, .032, .096, .066, .062, .017, .032)))(x, y, z) - gel(x, y, z) * .003 }
};
// Muka: a, a2 = alis [naik, condong]; p = pandangan mata; t = kepala; m = mulut
const EK = {
  yakin: { a: [.01, .13], m: 'buka', t: [0, 0, 0], p: [0, 0], mt: 1 }, fikir: { a: [.022, .24], a2: [.004, .06], m: 'rata', t: [-.07, .16, .09], p: [.007, .007], mt: .92 },
  ragu: { a: [.018, .34], m: 'lengkung', t: [.03, -.14, -.11], p: [-.006, .001], mt: 1.04 }, terang: { a: [.016, .16], m: 'cakap', t: [.02, .1, -.03], p: [.002, 0], mt: 1 }
};
// Lengan: [bahu depan, bahu sisi, siku]; tangan bebas dahulu, kemudian tangan yang memegang prop
const F = [-1.05, -.42, -1.98], R0 = [-.55, .62, -1.05], TG = {
  sokrates: { yakin: [[-.1, .32, -.35], [-.5, .24, -.95]], fikir: [F, [-.5, .2, -.95]], ragu: [R0, [-.45, .24, -.9]], terang: [[-.95, .55, -.95], [-.5, .24, -.95]] },
  plato: { yakin: [[-.75, .35, -1.05], [-.45, .38, -.75]], fikir: [F, [-.45, .38, -.75]], ragu: [R0, [-.45, .38, -.75]], terang: [[-1.25, .5, -.95], [-.45, .38, -.75]] },
  aristo: { yakin: [[-.12, .3, -.3], [-.8, .2, -1]], fikir: [F, [-.5, .2, -.9]], ragu: [R0, [-.5, .2, -.9]], terang: [[-.9, .5, -1], [-.55, .85, -.85]] }
};
const jir = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; }, bina = (M, f) => { const a = new H.Adun(); f(a); return a.siap(M); };
window.Tokoh = {
  /* Peneman setiap topik ketika jawapan perlu difikirkan semula. Topik sejarah dikecualikan kerana nama mereka ialah jawapannya. */
  TOPIK: { alfaz: 'plato', kulliyat: 'plato', soal: 'plato', kull: 'plato', muarrifat: 'plato', had: 'plato', qadaya: 'aristo', hamliyyah: 'aristo', syartiyyah: 'aristo', tanaqud: 'aristo', aks: 'aristo', qiyas: 'aristo', istithnai: 'aristo' },
  muka(t, ek) { return t.id === Rantau.id ? Watak.src() : gbr(`img/watak/tokoh-${this.TOPIK[t.id] || 'sokrates'}-${ek}.webp`); },
  papan(M) {
    return bina(M, a => { for (const s of [1, -1]) { a.kotak('kayu', s * .2, 0, 0, .03, 1.02, .03, 0x7a4b34); a.kotak('kayu', s * .2, 0, .02, .05, .03, .26, 0x5c3626); } for (const [y, w] of [[.72, 0x4c74c4], [.44, 0xe8923a], [.16, 0xf0c468]]) { a.kotak('kayu', 0, y, .03, .46, .23, .03, 0x8a5334); a.kotak('kain', 0, y + .025, .048, .41, .18, .008, w); } for (const y of [.69, .41]) a.isi('logam', new THREE.TorusGeometry(.018, .006, 8, 18), 0, y, .06, 0xf0c468); });
  },
  buat(nama, M) {
    const T = THREE, d = DATA[nama], A = H.orang(d.o, M), kp = A.H, lama = kp.children[kp.children.length - 1]; kp.remove(lama); lama.traverse(q => q.geometry?.dispose()); A.R.scale.setScalar(d.s * 1.06);
    const c = new T.Color(d.w), tw = (x, y, z) => c.clone().multiplyScalar(.9 + gel(x, y, z) * .12), lubang = elip(0, .09, .17, .057, .026, .07);
    kp.add(jir(jaring(d.rb, [-.26, -.14, -.26, .26, .46, .22], .0115, tw), M.polos), jir(jaring((x, y, z) => max(cantum(.008, d.jg, cermin(cantum(.012, kap(.006, .124, .172, .036, .115, .163, d.ms, d.ms * .85), kap(.036, .115, .163, .07, .108, .14, d.ms * .85, .007))))(x, y, z), -lubang(x, y, z)), [-.21, -.2, -.06, .21, .24, .22], .0095, tw), M.polos));
    if (nama === 'plato') kp.add(bina(M, a => a.isi('logam', new T.TorusGeometry(.187, .0075, 8, 60), 0, .285, -.02, 0xf0c468, { rx: PI / 2 - .1, sy: .98 })));
    // Alis dipasang pada paksinya sendiri supaya boleh naik dan condong
    const tiub = kp.children.filter(q => q.isMesh && q.geometry.type === 'TubeGeometry' && q.geometry.parameters.path), alis = tiub.filter(q => q.geometry.parameters.radius === .0115).map((m, i) => { const s = i ? -1 : 1, g = new T.Group(); m.geometry.translate(-s * .068, -.255, 0); g.position.set(s * .068, .255, .003); kp.add(g); g.add(m); m.scale.y = 1.15; return { g, s }; });
    const sy = tiub.find(q => q.geometry.parameters.radius === .0046), ml = kp.children.find(q => q.isGroup && q.position.y === .104); sy.geometry.translate(0, -.088, 0);
    const mata = A.E.map(g => g.children.slice(1, 5).map(q => [q, q.position.x, q.position.y])), pegang = A.tg[1], bebas = A.tg[0]; let prop, ide, lurus;
    if (nama === 'sokrates') { prop = bina(M, a => { const q = new T.PlaneGeometry(.2, .26, 1, 14), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .014 * sin(P.getY(i) * 20)); q.computeVertexNormals(); a.isi('kain', q, 0, 0, 0, 0xfbeed0); const b = q.clone().rotateY(PI); a.isi('kain', b, 0, 0, -.002, 0xf0dcae); for (const y of [.135, -.135]) { a.isi('kain', new T.CylinderGeometry(.021, .021, .2, 14), 0, y, -.004, 0xf0dcae, { rz: PI / 2 }); a.isi('kayu', new T.CylinderGeometry(.009, .009, .26, 10), 0, y, -.004, 0x8a5334, { rz: PI / 2 }); for (const s of [1, -1]) a.isi('licin', new T.SphereGeometry(.014, 12, 8), s * .134, y, -.004, 0xe2b95c); } for (const y of [.085, -.085]) a.isi('kain', new T.BoxGeometry(.15, .004, .003), 0, y, .016, 0xc8623a); }); prop.position.set(0, -.3, .07); lurus = [-.12, .12, .05]; }
    if (nama === 'plato') {
      prop = bina(M, a => { a.isi('kayu', new T.BoxGeometry(.042, .92, .018), 0, 0, 0, 0xb57a45); for (let i = 0; i < 13; i++) { const l = i % 3 ? .018 : .034; a.isi('logam', new T.BoxGeometry(l, .006, .004), .02 - l / 2, -.42 + i * .07, .011, 0xf0c468); } for (const s of [1, -1]) a.isi('logam', new T.BoxGeometry(.05, .03, .026), 0, s * .455, 0, 0xf0c468); }); prop.position.set(0, -.25, .045); lurus = [0, 0, .06];
      ide = jir(new T.IcosahedronGeometry(.062, 0), new T.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb040, emissiveIntensity: .55, roughness: .2, flatShading: true })); ide.position.set(0, -.36, .1); bebas.lb.add(ide);
    }
    if (nama === 'aristo') { prop = bina(M, a => { a.isi('kayu', new T.CylinderGeometry(.007, .007, .3, 10), 0, 0, 0, 0x7a4b34); a.isi('logam', new T.ConeGeometry(.0075, .04, 10), 0, .17, 0, 0xf0c468); }); prop.position.set(0, -.27, .05); prop.rotation.x = .9; }
    pegang.lb.add(prop); const lq = lurus && new T.Quaternion().setFromEuler(new T.Euler(...lurus)), Q = new T.Quaternion();
    // Ekspresi: menerangkan ketika bercakap; selain itu tersenyum dan sesekali berfikir
    const asal = A.gerak, S = { v: null }, gilir = A.gilir = ['yakin', 'fikir', 'yakin', 'yakin'], rata = (ek, t) => { const E = EK[ek], a2 = E.a2 || E.a, [b, p] = TG[nama][ek]; return [...E.a, ...a2, ...E.p, E.mt, ...E.t, ...b, ...p, ek === 'yakin' || ek === 'terang' ? 1 : 0]; };
    A.gerak = (dt, laju, t) => {
      asal(dt, laju, t); const ek = A.ekspresi || (A.cakap ? 'terang' : gilir[floor((t + A.seed * 3) / 6) % gilir.length]), ke = rata(ek), k = S.v ? 1 - exp(-dt * 6) : 1; if (!S.v) S.v = [...ke]; else for (let i = 0; i < ke.length; i++) S.v[i] += (ke[i] - S.v[i]) * k; const v = S.v, q = t + A.seed;
      alis.forEach(({ g, s }, i) => { g.position.y = .255 + v[i * 2]; g.rotation.z = -s * v[i * 2 + 1]; });
      A.E.forEach((g, i) => { g.scale.y *= v[6]; for (const [q, x, y] of mata[i]) { q.position.x = x + v[4]; q.position.y = y + v[5]; } });
      const m = EK[ek].m; if (!A.cakap) { ml.visible = m === 'buka'; ml.scale.set(1, .85, 1); } else ml.scale.x = .8; sy.visible = !ml.visible; const rt = m === 'rata', lk = m === 'lengkung'; sy.scale.set(rt ? .7 : .75, rt ? .5 : lk ? -.55 : .8, 1); sy.position.y = lk ? .083 : .086;
      kp.rotation.x += v[7]; kp.rotation.y = v[8] + sin(q * .5) * .06; kp.rotation.z = v[9] + sin(q * .7) * .02;
      const ay = A.cakap ? sin(q * 2.6) * .1 : sin(q * 1.4) * .025; bebas.g.rotation.set(v[10] + ay, 0, bebas.s * v[11]); bebas.lb.rotation.x = v[12] + ay; pegang.g.rotation.set(v[13], 0, pegang.s * v[14]); pegang.lb.rotation.x = v[15] + ay * .2;
      if (lq) prop.quaternion.copy(Q.copy(pegang.g.quaternion).multiply(pegang.lb.quaternion).invert()).multiply(lq);
      if (ide) { ide.visible = v[16] > .03; ide.scale.setScalar(max(.01, v[16])); ide.rotation.set(q * .5, q * .8, 0); }
    };
    return A;
  }
};
}

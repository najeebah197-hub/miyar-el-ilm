/* Penunjuk jalan: tanda ? di atas setiap guru yang menyimpan soalan, dan tanda kapal di pelabuhan */
const Penunjuk = {
  G: null,
  pasang(J) {
    if (this.G) this.G.removeFromParent(); const T = THREE; this.J = J; this.G = new T.Group(); J.S.add(this.G); this.tanda = [];
    this.satah ||= new T.PlaneGeometry(1, 1).translate(0, .5, 0);
  },
  rupa(n, st) {
    const L1 = st === 'siap' ? '' : st === 'kapal' ? L('Mengembara') : L(st === 'ulang' ? 'Ulang {0} soalan' : '{0} soalan', n), k = `${st}|${L1}`; (this._t ||= new Map()); if (this._t.has(k)) return this._t.get(k);
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d'), bulat = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const siap = st === 'siap'; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = siap ? '#174a3e' : '#7a3a10'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(100, 196); g.lineTo(128, 236); g.lineTo(156, 196); g.closePath(); g.fillStyle = siap ? '#3fa582' : '#ffb545'; g.fill(); g.stroke();
    const w = g.createLinearGradient(0, 10, 0, 206); w.addColorStop(0, siap ? '#6fd0ae' : '#ffe07a'); w.addColorStop(1, siap ? '#3fa582' : '#ffb03c'); g.fillStyle = w; g.beginPath(); g.arc(128, 108, 94, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#ffffffb0'; g.lineWidth = 10; g.beginPath(); g.arc(128, 108, 76, 3.5, 4.5); g.stroke();
    if (siap) { g.strokeStyle = '#fff'; g.lineWidth = 24; g.beginPath(); g.moveTo(88, 110); g.lineTo(118, 140); g.lineTo(172, 78); g.stroke(); }
    else { if (st === 'kapal') { g.fillStyle = g.strokeStyle = '#43235c'; g.lineWidth = 10; for (const p of ['M76 128h104l-20 34H96z', 'M122 40v74H78z', 'M136 56v58h36z']) g.fill(new Path2D(p)); }
    g.fillStyle = '#43235c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px "Barlow Condensed", "Readex Pro", sans-serif'; if (st !== 'kapal') g.fillText(BAHASA.kini === 'ar' ? '؟' : '?', 128, 116); bulat(8, 244, 240, 66, 33); g.fillStyle = '#2b1950'; g.fill(); g.strokeStyle = '#ffc94d'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff6e4'; g.direction = BAHASA.kini === 'ar' ? 'rtl' : 'ltr'; let z = 46; do g.font = `700 ${z}px "Barlow Condensed", "Readex Pro", sans-serif`; while (g.measureText(L1).width > 212 && (z -= 2) > 20); g.fillText(L1, 128, 279); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this._t.set(k, t); return t;
  },
  // a: [{pos, n, st, sasaran}]
  isi(a) {
    if (!this.G) return; this.tanda.forEach(x => { x.s.removeFromParent(); x.s.material.dispose(); }); const T = THREE;
    this.tanda = a.map((x, i) => { const s = new T.Mesh(this.satah, new T.MeshBasicMaterial({ map: this.rupa(x.n, x.st), transparent: true, depthWrite: false, depthTest: !x.sasaran, fog: false, toneMapped: false })); s.renderOrder = x.sasaran ? 9 : 5; this.G.add(s); return { ...x, s, i }; });
  },
  // Tanda yang terlindung oleh papan arah diturunkan sehingga kelihatan
  elak(x, sk) {
    const J = this.J, C = J.C, r = this.hud; if (!r) return; const v = this._v ||= new THREE.Vector3(), W = innerWidth, H = innerHeight; v.copy(x.s.position); v.y += sk; const jauh = C.position.distanceTo(v); v.project(C); if (v.z > 1) return;
    const px = (v.x + 1) / 2 * W, had = 1 - 2 * (r.bottom + 8) / H; if (v.y > had && v.y < 1.6 && px > r.left - 40 && px < r.right + 40) x.s.position.y = Math.max(x.pos.y + .2, x.s.position.y - (v.y - had) * Math.tan(C.fov * Math.PI / 360) * jauh);
  },
  langkah(t) {
    const J = this.J; if (!this.G || !J) return; const C = J.C.position; this.G.visible = J.mula && !J.memilih && !J.sinema && !J.kad?.pos; if (!this.G.visible) return;
    if (t > (this._h || 0) || t < this._h - 2) { this._h = t + 1; this.hud = document.querySelector('#jl-misi')?.getBoundingClientRect(); }
    for (const x of this.tanda) { const d = C.distanceTo(x.pos), k = x.st === 'siap' ? .055 : x.sasaran ? .1 : .065, sk = Math.min(x.sasaran ? 6 : 3, Math.max(x.st === 'siap' ? .55 : .75, d * k)); x.s.scale.set(sk * .8, sk, 1); x.s.quaternion.copy(J.C.quaternion); x.s.position.set(x.pos.x, x.pos.y + 2.05 + (x.sasaran ? Math.abs(Math.sin(t * 2.6)) * .28 * sk : Math.sin(t * 1.6 + x.i) * .05), x.pos.z); if (x.st !== 'siap') this.elak(x, sk); }
  }
};

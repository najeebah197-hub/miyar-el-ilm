/* Kawan dalam talian: nama kawan di atas kepala, sembang ringkas dan tapisan perkataan.
   Semua melalui Apps Script guru sendiri; tiada pelayan luar. Jika Kode.gs belum dikemas kini, bahagian ini senyap sahaja. */
const Talian = {
  ada: false, kawan: new Map(), mesej: [], akhir: 0, mod: 'tutup', _p: [], hantar: [], _tR: 0,
  FRASA: ['Assalamu\'alaikum!', 'Wa\'alaikumussalam!', 'Jom ke sini!', 'Tunggu saya!', 'Hebat, tahniah!', 'Boleh beri petunjuk?', 'Jazakumullahu khairan', 'Jumpa lagi!'],
  butang() { return `<button type="button" class="jl-btg jl-ik jl-sembang" id="jl-sembang" ${this.ada ? '' : 'hidden'}>${Ikon.sembang}<span>${L('Kawan')}</span></button>`; },
  pasang() { const b = U.$('#jl-sembang'); if (b) b.onclick = () => this.aktif(!U.$('#jl-sb')?.classList.contains('aktif')); const j = U.$('#jl'); if (j && !U.$('#jl-nama')) j.querySelector('#jl-k').insertAdjacentHTML('afterend', '<div id="jl-nama" aria-hidden="true"></div><div id="jl-sb" class="jl-sb" hidden></div>'); this.kemasNama(); this.mula(); },
  mula() { if (this._t || API.demo || this.tiada) return; this._t = setTimeout(() => this.segerak(), 600); },
  segera() { if (API.demo || this.tiada) return; clearTimeout(this._t); this._t = null; this.segerak(); },
  // Kerap apabila ada kawan di tempat yang sama, jarang apabila bersendirian atau sedang menjawab
  jeda() { const J = Jelajah; return this.buang || (!J.hidup || !J.mula ? 30000 : [...this.kawan.values()].some(k => k.k === J.kini) || U.$('#jl-sb.aktif') ? 4000 : 8000); },
  async segerak(extra) {
    clearTimeout(this._t); this._t = null; const p = App.pemain; if (API.demo || this.tiada) return; if (this._sibuk) { if (!extra) this.jadual(); return extra && new Promise(r => setTimeout(r, 400)).then(() => this.segerak(extra)); }
    if (!p || document.hidden && !extra || location.hash === '#guru') return this.jadual(); this._sibuk = true; const J = Jelajah, j = this._p.splice(0).slice(-24), w = Watak.v || { j: 'l', w: 0 }; let h = null;
    try {
      h = await API.post('segerak', { sid: p.sid, nama: p.nama, kelas: p.kelas, peta: J.mula ? J.kini : '', jejak: j, watak: w.j + w.w, tunggang: J.tunggang ? J.kuda.jenis : '', sejak: this.akhir, ...extra }); this.gagal = 0; this.terima(h);
    } catch (e) { if (/tidak dikenali/i.test(e.message)) { this.tiada = true; } else this.gagal = (this.gagal || 0) + 1; if (extra) h = { ditolak: L('Mesej belum dihantar. Semak sambungan internet anda.') }; }
    this._sibuk = false; this.jadual(); return h;
  },
  jadual() { if (!this._t && !this.tiada) this._t = setTimeout(() => this.segerak(), this.jeda() * Math.min(8, 1 + (this.gagal || 0)) * (.9 + Math.random() * .2)); },
  terima(h) {
    this.ada = !!h.kawanAktif; this.mod = h.sembang || 'tutup'; this.saya = h.saya; const ada = new Set();
    (h.kawan || []).forEach(k => { ada.add(k.p); const l = this.kawan.get(k.p) || { q: [] }; if (l.t !== k.t) { l.q.push(...(k.j || [])); if (l.q.length > 40) l.q.splice(0, l.q.length - 40); } if (l.k !== k.k || !l.pos) l.q = l.q.slice(-1); this.kawan.set(k.p, Object.assign(l, k)); });
    for (const [p, k] of this.kawan) if (!ada.has(p)) { this.lepas(k); this.kawan.delete(p); }
    const pertama = !this.akhir; for (const m of h.mesej || []) { if (m.i <= this.akhir || this.mesej.some(x => x.i === m.i)) continue; m._t = pertama && Date.now() - m.i > 30000 ? 0 : null; this.mesej.push(m); if (!pertama || Date.now() - m.i < 20000) { const k = this.kawan.get(m.p); if (k) { k.kata = m; k.kataT = 8; } if (m.p !== this.saya) Suara.main('lekat'); else { this.kataSaya = m; this.kataT = 8; } } }
    this.akhir = Math.max(this.akhir, h.akhir || 0, ...this.mesej.map(m => m.i)); if (h.padam?.length) this.mesej = this.mesej.filter(m => !h.padam.includes(m.i)); this.mesej = this.mesej.slice(-60);
    const b = U.$('#jl-sembang'); if (b) { b.hidden = !this.ada; b.classList.toggle('ada-kawan', this.kawan.size > 0); } this.kemasNama(); this.isi();
  },
  teks: m => m.f >= 0 ? L(Talian.FRASA[m.f] || '') : m.m,
  lepas(k) { k.A?.R.removeFromParent(); k.A?.R.traverse(o => o.geometry?.dispose()); k.H?.R.removeFromParent(); k.H?.R.traverse(o => o.geometry?.dispose()); k.A = k.H = k.pos = null; k.el?.remove(); k.el = null; },
  kosong() { for (const k of this.kawan.values()) this.lepas(k); },
  kemasNama() { const w = U.$('#jl-nama'); if (!w) return; for (const k of this.kawan.values()) if (k.el && !w.contains(k.el)) w.append(k.el); if (this.elS && !w.contains(this.elS)) w.append(this.elS); },
  // Avatar kawan: model yang sama seperti pemain, bergerak mengikut jejak yang dihantar
  langkah(dt, t) {
    this.segar(); const J = Jelajah, w = U.$('#jl-nama'); if (J.mula && !J.auto && (this._tR += dt) > .5) { this._tR = 0; this._p.push([J.pos.x, J.pos.z, J.hala].map(x => Math.round(x * 100) / 100)); if (this._p.length > 24) this._p.shift(); } if (!w) return;
    const v = this._v ||= new THREE.Vector3(), L2 = w.clientWidth, T2 = w.clientHeight, letak = (el, x, y, z, had) => { v.set(x, y, z); const d = v.distanceTo(J.C.position); v.project(J.C); const n = J.mula && !J.sinema && !J.kad && v.z < 1 && d < had && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; el.style.display = n ? '' : 'none'; if (n) { if (!el._l || el._s !== el.textContent) { el._s = el.textContent; el._l = el.offsetWidth / 2 + 6; } el.style.transform = `translate(${Math.max(el._l, Math.min(L2 - el._l, (v.x + 1) / 2 * L2)).toFixed(1)}px,${((1 - v.y) / 2 * T2).toFixed(1)}px) translate(-50%,-100%) scale(${Math.max(.72, Math.min(1, 14 / d)).toFixed(2)})`; el.style.zIndex = 999 - Math.min(998, d | 0); } };
    let bina = 0; const N = [...this.kawan.values()].filter(k => k.k === J.kini).slice(0, 8), S = window.Seni3;
    for (const k of this.kawan.values()) if (!N.includes(k) && k.A) this.lepas(k);
    for (const k of N) {
      if (k.A && (k.wA !== k.w || k.S !== J.S)) this.lepas(k); if (!k.A) { if (bina++ || !k.q.length && !k.pos) continue; k.wA = k.w; k.S = J.S; k.A = J.rupaPemain({ j: k.w[0], w: +k.w[1] || 0 }); J.S.add(k.A.R); const q = k.q.shift() || [0, 0, 0]; k.pos = { x: q[0], z: q[1], h: q[2] }; k.dari = { ...k.pos }; k.ke = null; k.u = 0; }
      if ((k.H?.jenis || '') !== (k.m || '')) { if (k.H) { k.A.R.removeFromParent(); k.H.R.removeFromParent(); k.H.R.traverse(o => o !== k.A.R && o.geometry?.dispose()); k.H = null; k.A.naik(false); k.A.R.scale.setScalar(k.A.skala || 1); J.S.add(k.A.R); } if (k.m) { const H = k.H = S.haiwan(k.m, J.M); k.m === 'unta' ? S.pelanaUnta(H, J.M) : S.pelana(H, J.M); J.S.add(H.R); k.A.naik(true); const [y, z] = H.duduk || [.5, -.04]; H.B.add(k.A.R); k.A.R.position.set(0, y, z); k.A.R.rotation.y = 0; k.A.R.scale.setScalar((k.A.skala || 1) / H.R.scale.x); } }
      // Mainkan semula jejak: satu titik setiap setengah saat, laju sedikit jika tertinggal
      if (!k.ke && k.q.length) { const q = k.q.shift(); k.dari = { ...k.pos }; k.ke = { x: q[0], z: q[1], h: q[2] }; k.u = 0; } let lj = 0; if (k.ke) { const d = Math.hypot(k.ke.x - k.dari.x, k.ke.z - k.dari.z), kd = k.q.length > 14 ? 2 : k.q.length > 9 ? 1.35 : 1; k.u += dt * 2 * kd; const u = d > 30 ? 1 : Math.min(1, k.u); k.pos.x = k.dari.x + (k.ke.x - k.dari.x) * u; k.pos.z = k.dari.z + (k.ke.z - k.dari.z) * u; let dh = (k.ke.h - k.pos.h) % (2 * Math.PI); if (dh > Math.PI) dh -= 2 * Math.PI; if (dh < -Math.PI) dh += 2 * Math.PI; k.pos.h += dh * Math.min(1, dt * 7); lj = d > 30 ? 0 : d * 2 * kd; if (u >= 1) k.ke = null; } k.lj = (k.lj || 0) + (lj - (k.lj || 0)) * Math.min(1, dt * 6);
      const O = k.H || k.A; O.R.position.set(k.pos.x, 0, k.pos.z); O.R.rotation.y = k.pos.h; O.R.visible = O.R.position.distanceToSquared(J.C.position) < 8100; if (O.R.visible) { if (k.H) { k.H.gerak(dt, k.lj, t); k.A.gerak(dt, 0, t); } else k.A.gerak(dt, k.lj, t); }
      if (!k.el) { k.el = document.createElement('div'); k.el.className = 'nm-kawan'; k.el.innerHTML = '<q hidden></q><b></b>'; w.append(k.el); } const b = k.el.lastChild, q = k.el.firstChild; if (b.textContent !== k.n) b.textContent = k.n; if (k.kataT > 0) { k.kataT -= dt; const s = this.teks(k.kata); if (q.textContent !== s) q.textContent = s; q.hidden = false; } else q.hidden = true; letak(k.el, k.pos.x, k.m === 'unta' ? 3.95 : k.m ? 3.05 : 2.05, k.pos.z, 60);
    }
    if (this.kataT > 0) { this.kataT -= dt; if (!this.elS) { this.elS = document.createElement('div'); this.elS.className = 'nm-kawan saya'; this.elS.innerHTML = '<q></q>'; w.append(this.elS); } this.elS.firstChild.textContent = this.teks(this.kataSaya); letak(this.elS, J.pos.x, J.tunggang ? J.kuda.jenis === 'unta' ? 3.95 : 3.05 : 2.05, J.pos.z, 60); } else if (this.elS) { this.elS.remove(); this.elS = null; }
  },
  /* Sembang terapung: buih dialog dan ruang menaip yang sentiasa ada, tanpa kotak dan tanpa butang tutup.
     aktif = sedang menaip: semua mesej dan ayat pantas kelihatan. Ketik dunia 3D untuk terus berjalan. */
  aktif(y) {
    const e = U.$('#jl-sb'); if (!e) return; const i = U.$('input', e); e.classList.toggle('aktif', y); if (y) { Jelajah.tekan = {}; if (i && document.activeElement !== i) i.focus({ preventScroll: true }); this.segera(); } else if (e.contains(document.activeElement)) document.activeElement.blur();
    this._k = 0; const g = U.$('.sb-log', e); if (g) g.scrollTop = 1e6;
  },
  // Kerangka dibina semula hanya apabila tetapan guru atau bahasa berubah
  rangka(e) {
    const kunci = this.mod + BAHASA.kini; if (e.dataset.k === kunci) return; e.dataset.k = kunci; this._sl = null;
    e.innerHTML = `<p class="sb-siapa"></p><div class="sb-log" role="log" aria-live="polite" aria-label="${L('Sembang')}"></div><p class="sb-kata" role="status"></p><div class="sb-frasa">${this.FRASA.map((f, i) => `<button type="button" data-f="${i}">${L(f)}</button>`).join('')}</div>${this.mod === 'bebas' ? `<form class="sb-tulis"><input maxlength="120" autocomplete="off" enterkeyhint="send" aria-label="${L('Tulis mesej')}" placeholder="${L('Tulis mesej')}"><button class="utama">${L('Hantar')}</button></form>` : ''}<p class="sb-nota">${L('Gunakan bahasa yang sopan. Cikgu boleh membaca semua mesej.')}</p>`;
    const f = U.$('.sb-tulis', e), i = f && U.$('input', f), kata = s => { U.$('.sb-kata', e).textContent = s || ''; clearTimeout(this._tk); if (s) this._tk = setTimeout(() => kata(''), 9000); };
    const kirim = async (x, teks) => { kata(''); const m = { teks }; this.hantar.push(m); this.isi(); const h = await this.segerak(x); this.hantar.splice(this.hantar.indexOf(m), 1); this.isi(); if (h?.ditolak) { kata(L(h.ditolak)); if (i && x.mesej && !i.value) i.value = x.mesej; } else if (!h) { kata(L('Mesej belum dihantar. Semak sambungan internet anda.')); if (i && x.mesej && !i.value) i.value = x.mesej; } };
    U.$$('[data-f]', e).forEach(b => { b.onpointerdown = ev => ev.preventDefault(); b.onclick = () => kirim({ frasa: +b.dataset.f }, L(this.FRASA[b.dataset.f])); });
    if (f) { i.onfocus = () => { if (!e.classList.contains('aktif')) this.aktif(true); }; U.$('button', f).onpointerdown = ev => ev.preventDefault(); f.onsubmit = ev => { ev.preventDefault(); const s = i.value.trim(); i.focus({ preventScroll: true }); if (!s || this.hantar.length) return; i.value = ''; kirim({ mesej: s }, s); }; }
  },
  isi() {
    const e = U.$('#jl-sb'); if (!e || this.mod === 'tutup') return; this.rangka(e); const N = [...this.kawan.values()];
    const sp = N.length ? `${L('Dalam talian')}: ${N.map(k => `<bdi>${U.esc(k.n)}</bdi>`).join(', ')}` : L('Belum ada kawan dalam talian sekarang.'), u = U.$('.sb-siapa', e); if (this._sp !== sp || !u.innerHTML) { this._sp = sp; u.innerHTML = sp; }
    const g = U.$('.sb-log', e), s = this.mesej.map(m => m.i).join() + '|' + this.hantar.map(m => m.teks).join(); if (this._sl === s) return; this._sl = s;
    g.innerHTML = this.mesej.map(m => `<p data-i="${m.i}" class="${m.p === this.saya ? 'saya' : ''}"><b>${m.p === this.saya ? L('Saya') : U.esc(m.n)}</b> <bdi>${U.esc(this.teks(m))}</bdi></p>`).join('') + this.hantar.map(m => `<p class="saya tunggu"><b>${L('Saya')}</b> <bdi>${U.esc(m.teks)}</bdi></p>`).join(''); g.scrollTop = 1e6; this._k = 0; this.segar();
  },
  // Dipanggil setiap bingkai: sorok semasa berbual dengan guru, dan pudarkan mesej lama apabila tidak menaip
  segar() {
    const e = U.$('#jl-sb'), J = Jelajah; if (!e) return; const n = this.ada && this.mod !== 'tutup' && J.mula && !J.kad && !J.sinema; if (e.hidden === n) { e.hidden = !n; if (n) { this.isi(); this._k = 0; U.$('.sb-log', e).scrollTop = 1e6; } else if (e.classList.contains('aktif')) this.aktif(false); } if (!n) return;
    const kini = performance.now(); if (this._k && kini - this._k < 500) return; this._k = kini; const h = U.$('#jl-misi'); if (h) e.style.setProperty('--hud', h.offsetTop + h.offsetHeight + 'px');
    const ada = new Map(this.mesej.map(m => [String(m.i), m])); U.$$('.sb-log [data-i]', e).forEach(x => { const m = ada.get(x.dataset.i); if (!m) return; m._t ??= kini; x.classList.toggle('lama', !m._t || kini - m._t > 30000); });
  }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && Talian._t && Jelajah.hidup) Talian.segerak(); });

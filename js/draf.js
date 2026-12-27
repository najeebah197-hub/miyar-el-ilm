/* Draf jawapan: setiap ketikan dan seretan dicatat supaya soalan yang separuh dijawab
   kembali seperti sediakala selepas halaman dimuat semula. Langkah dimainkan semula mengikut
   turutan asal, jadi cubaan yang salah juga tidak hilang. */
const Draf = {
  main: false, kini: null, _s: [],
  get k() { return 'draf_' + (App.pemain?.sid || ''); },
  // Susunan rawak pilihan ditentukan oleh benih, jadi susunannya sama selepas muat semula
  benih: b => () => { b = b + 0x6D2B79F5 | 0; let t = Math.imul(b ^ b >>> 15, 1 | b); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; },
  jalan(akar, e) { const r = []; while (e && e !== akar) { const p = e.parentElement; if (!p) return null; r.unshift([...p.children].indexOf(e)); e = p; } return e ? r : null; },
  // Kedudukan disertakan dengan nama kepingan, supaya kepingan yang betul dijumpai walaupun turutannya berubah
  nama: e => { const b = e.closest('[data-tag],[data-v],[data-ke],[data-i],button'); return b ? b.dataset.tag || b.dataset.v || b.dataset.ke || b.dataset.i || b.textContent.trim().slice(0, 40) : ''; },
  ambil(akar, r, nama) { const e = r?.reduce((e, i) => e?.children[i], akar); return nama && (!e || this.nama(e) !== nama) ? [...akar.querySelectorAll('[data-tag],[data-v],[data-ke],[data-i],button')].find(x => this.nama(x) === nama) || (e && /^(BUTTON|SPAN|BDI|B|SMALL)$/.test(e.tagName) && !e.closest('[data-tag],[data-v],[data-ke],[data-i]') ? e : null) : e; },
  mula(kotak, kunci) {
    const d = Simpan.baca(this.k, {})[kunci] || { b: Math.random() * 1e9 | 0, l: [], ms: 0 }; this._s = [];
    this.kini = { kotak, kunci, d, t: Date.now() }; U.rawak = this.benih(d.b); if (!d.l.length) this.tulis();
    kotak.addEventListener('click', e => { if (e.isTrusted && !this.main) e._jalan = [this.jalan(kotak, e.target), this.nama(e.target)]; }, true);
    kotak.addEventListener('click', e => { if (e._jalan?.[0]) this.catat(['k', e._jalan[0], 0, e._jalan[1]]); }); return d.ms;
  },
  tulis() { const c = this.kini, a = Simpan.baca(this.k, {}); if (!c) return; const t = Date.now(); c.d.ms += Math.min(t - c.t, 6e5); c.t = t; a[c.kunci] = c.d; Simpan.tulis(this.k, a); },
  catat(x) { const c = this.kini; if (!c || this.main || !c.kotak.isConnected) return; if (c.d.l.length < 400) c.d.l.push(x); this.tulis(); },
  tamat() { const c = this.kini; if (!c) return; this.kini = null; U.rawak = Math.random; const a = Simpan.baca(this.k, {}); delete a[c.kunci]; Simpan.tulis(this.k, a); },
  rehat() { this.kini = null; U.rawak = Math.random; },
  // Dipanggil oleh Seret
  daftar(s) { this._s = this._s.filter(x => x.akar.isConnected); this._s.push(s); },
  seret(e, d, t) { const c = this.kini; if (!c || this.main || !e.isTrusted) return; const a = this.jalan(c.kotak, d), b = this.jalan(c.kotak, t); if (a && b) this.catat(['j', a, b, this.nama(d), this.nama(t)]); },
  async pulih() {
    const c = this.kini; if (!c?.d.l.length) return; const asli = window.setTimeout; let tunggu = 0; this.main = true; c.kotak.classList.add('memulih');
    window.setTimeout = (f, ms, ...a) => { tunggu++; return asli(() => { try { f(...a); } finally { tunggu--; } }, 0); };
    const reda = async () => { let n = 0; do await new Promise(r => asli(r, 4)); while (tunggu > 0 && n++ < 150); };
    try {
      for (const [j, a, b, na, nb] of c.d.l) {
        if (this.kini !== c) break; const d = this.ambil(c.kotak, a, na), t = b && this.ambil(c.kotak, b, nb); if (!d || b && !t) continue; // kepingan itu sudah hilang: ketikan asal pun tiada kesan
        if (j === 'k') d.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); else { const s = this._s.findLast(s => s.akar.contains(t) && d.matches(s.dari) && t.matches(s.ke)); if (!s) continue; s.batal(); s.jatuh(d, t); } await reda();
      }
    } catch (e) { console.error(e); } finally { window.setTimeout = asli; this.main = false; c.kotak.classList.remove('memulih'); }
  }
};
addEventListener('pagehide', () => Draf.tulis());

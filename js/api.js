/* Utiliti kecil + lapisan data (Google Sheets atau demo setempat) */
const U = {
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  // Escape, kemudian balut rentetan Arab supaya arah dan fonnya betul
  t: s => U.esc(s).replace(/[\u0600-\u06FF][\u0600-\u06FF\s،؟…]*[\u0600-\u06FF؟]|[\u0600-\u06FF]/g, m => `<bdi lang="ar" dir="rtl" class="ar">${m}</bdi>`),
  // Ayat yang hanya berbahasa Arab mesti disusun dari kanan
  arah: s => /[A-Za-z]/.test(s) ? '' : ' dir="rtl" lang="ar"',
  // "العربية — maksud": teks asal nota di atas, maksudnya di bawah
  dwi: s => { const m = /^([^A-Za-z]*[\u0600-\u06FF][^A-Za-z]*) — (.+)$/.exec(s); return m ? `<span class="dwi"><bdi lang="ar" dir="rtl" class="ar">${U.esc(m[1])}</bdi><small>${U.t(m[2])}</small></span>` : U.t(s); },
  senarai: s => String(s || '').split(/[,،]/).map(x => x.trim()).filter(Boolean),
  $: (s, r = document) => r.querySelector(s),
  $$: (s, r = document) => [...r.querySelectorAll(s)],
  id: () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''),
  rawak: Math.random,
  kocok(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(U.rawak() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  unik: a => [...new Set(a)],
  samaSet: (a, b) => a.length === b.length && a.every(x => b.includes(x)),
  toast(m) { const e = U.$('#toast'); e.textContent = m; e.classList.add('ada'); clearTimeout(U._t); U._t = setTimeout(() => e.classList.remove('ada'), 3200); }
};
const Simpan = {
  _m: {},
  baca(k, d) { try { const v = localStorage.getItem('mantiq_' + k); return v ? JSON.parse(v) : d; } catch (e) { return this._m[k] ?? d; } },
  buang(k) { delete this._m[k]; try { localStorage.removeItem('mantiq_' + k); } catch (e) { /* memori sahaja */ } },
  tulis(k, v) { this._m[k] = v; try { localStorage.setItem('mantiq_' + k, JSON.stringify(v)); } catch (e) { /* storan disekat: kekal dalam memori */ } }
};
const API = {
  url: window.APP_CONFIG.GAS_URL,
  get demo() { return !this.url || /GANTI|XXXX/.test(this.url); },
  token: null,
  async post(action, data) {
    if (this.demo) return Demo[action](data || {});
    const r = await fetch(this.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token: this.token, data }) });
    const j = await r.json();
    if (!j.success) { const e = new Error(j.message || 'Ralat pelayan'); e.code = j.code; throw e; }
    return j.data;
  },
  async topik() {
    if (this.demo) return Simpan.baca('dTopik', []);
    const j = await (await fetch(this.url + '?action=topik')).json();
    if (!j.success) throw new Error(j.message);
    return j.data;
  },
  async tetapan() {
    if (this.demo) return Simpan.baca('dTetap', {});
    const j = await (await fetch(this.url + '?action=tetapan')).json();
    if (!j.success) throw new Error(j.message);
    return j.data;
  },
  // Rekod masuk giliran dahulu supaya jawapan tidak hilang apabila internet terputus
  rekod(r) { Simpan.tulis('giliran', [...Simpan.baca('giliran', []), r]); return this.hantar(); },
  async hantar() {
    if (this._sibuk) return; this._sibuk = true;
    try {
      let g;
      while ((g = Simpan.baca('giliran', [])).length) {
        const k = g.slice(0, 40), ids = new Set(k.map(x => x.id));
        await this.post('rekod', { senarai: k });
        Simpan.tulis('giliran', Simpan.baca('giliran', []).filter(x => !ids.has(x.id)));
      }
      this.status = 'ok';
    } catch (e) { this.status = 'tertangguh'; }
    this._sibuk = false;
    window.dispatchEvent(new Event('giliran'));
  }
};
const Demo = {
  rekod({ senarai }) { const a = Simpan.baca('dRekod', []); senarai.forEach(r => { if (!a.some(x => x.id === r.id)) a.push({ ...r, masa: new Date().toISOString(), markah: '', ulasan: '' }); }); Simpan.tulis('dRekod', a); return {}; },
  maklumBalas: ({ sid }) => Simpan.baca('dRekod', []).filter(r => r.sid === sid && (r.markah !== '' || r.ulasan)),
  kemajuan({ sid }) { const r = Simpan.baca('dRekod', []).filter(x => x.sid === sid); return { nama: r.at(-1)?.nama, kelas: r.at(-1)?.kelas, rekod: r }; },
  simpanTetapan({ tetapan }) { const t = { ...Simpan.baca('dTetap', {}), ...tetapan }; Simpan.tulis('dTetap', t); return t; },
  segerak() { throw new Error('Tindakan tidak dikenali.'); },
  senaraiSembang: () => ({ mesej: [], tambahan: '' }), padamSembang: () => ({}), sekatSembang: () => ({}),
  login: () => ({ token: 'demo' }),
  senaraiRekod: () => Simpan.baca('dRekod', []),
  semak({ id, markah, ulasan }) { const a = Simpan.baca('dRekod', []); Object.assign(a.find(x => x.id === id), { markah, ulasan }); Simpan.tulis('dRekod', a); return {}; },
  simpanTopik({ topik }) { Simpan.tulis('dTopik', [...Simpan.baca('dTopik', []).filter(x => x.id !== topik.id), topik]); return {}; },
  padamTopik({ id }) { Simpan.tulis('dTopik', Simpan.baca('dTopik', []).filter(x => x.id !== id)); return {}; },
  // Kelas rekaan untuk menunjukkan rupa bilik guru; hanya wujud dalam mod demo
  contoh() {
    const K = 'Kelas contoh', a = Simpan.baca('dRekod', []); if (a.some(x => x.kelas === K)) return Simpan.tulis('dRekod', a.filter(x => x.kelas !== K));
    const u = Maju.urut(); [[6, .95, 0], [4, .86, 1], [3, .55, 1], [9, .97, 0], [1, .4, 2], [0, .8, 9], [15, 1, 1]].forEach(([n, q, hari], i) => u.slice(0, n + 1).forEach((t, j) => { const g = App.tugas(t), had = j < n ? g.length : i === 2 || i === 4 ? g.length : Math.ceil(g.length / 2); g.slice(0, had).forEach((x, z) => { const m = j < n ? (z % 9 ? 1 : .5) : (z * 37 + i * 11) % 100 / 100 < q ? 1 : z % 2 ? .5 : 0; a.push({ id: U.id(), sid: 'contoh' + i, nama: 'Pelajar contoh ' + (i + 1), kelas: K, topikId: t.id, topik: t.tajuk, aras: x.aras, tugas: x.label, jawapan: '(jawapan contoh)', betul: Maju.auto(x) ? m ? 'Ya' : 'Tidak' : 'Semak', cubaan: m === 1 ? 1 : 2, alasan: '', saat: 40, masa: new Date(Date.now() - hari * 864e5 - (n - j) * 36e5).toISOString(), markah: '', ulasan: '' }); }); }));
    Simpan.tulis('dRekod', a);
  },
  tukarSandi() { throw new Error('Mod demo tidak mempunyai kata laluan.'); }
};
window.addEventListener('online', () => API.hantar());

/* Bahasa, mod cahaya, fon dan saiz: disimpan pada peranti */
APP_CONFIG.NAMA ||= "Mi'yar El 'Ilm"; APP_CONFIG.NAMA_ARAB ||= 'معيار العلم';
const gbr = p => window.IMG?.[p] || p;
const L = (s, ...a) => {
  const b = BAHASA.kini; let t = s;
  if (b !== 'ms' && s) { const k = BAHASA.kamus.get(s); if (k) t = k[b === 'en' ? 0 : 1]; else if (/[A-Za-z]{2}/.test(s)) BAHASA.tiada.add(s); }
  return a.length ? t.replace(/\{(\d)\}/g, (m, i) => a[i]) : t;
};
// Watak pelajar: lelaki atau perempuan dan warna pakaian, disimpan mengikut pemain pada peranti ini
const Watak = {
  WARNA: [[0xead9b2, 0x7a4bb0, 0xf6f1ea, 0x8f78d8], [0xcbbdf0, 0x4a3c94, 0xf0e8ff, 0x5b46a8], [0xbfe0d0, 0x2f8f78, 0xf2fbf6, 0x2f8f78], [0xbcd3f0, 0x3f6fb0, 0xeef4ff, 0x3f6fb0]], // jubah, tali pinggang, kopiah, tudung
  get v() { return Simpan.baca('watak_' + (App.pemain?.sid || ''), null) || Simpan.baca('watak', null); },
  tulis(w) { Simpan.tulis('watak', w); if (App.pemain) Simpan.tulis('watak_' + App.pemain.sid, w); },
  src(w = this.v || { j: 'l', w: 0 }) { return gbr(`img/watak/pemain-${w.j}${w.w}.webp`); },
  // Pilihan bergambar; pilih(w) dipanggil setiap kali berubah
  borang(w) { return `<fieldset class="set watak-p"><legend>${L('Watak')}</legend><div class="jl-watak">${[['l', 'Lelaki'], ['p', 'Perempuan']].map(([j, n]) => `<button type="button" data-j="${j}" aria-pressed="${w.j === j}"><img src="${this.src({ j, w: w.w })}" width="110" height="110" alt="">${L(n)}</button>`).join('')}</div><div class="jl-warna" role="group" aria-label="${L('Warna pakaian')}">${this.titik(w)}</div></fieldset>`; },
  titik(w) { return this.WARNA.map((c, i) => `<button type="button" data-w="${i}" aria-pressed="${w.w === i}" aria-label="${L('Warna {0}', i + 1)}" style="--c:#${c[0].toString(16)};--d:#${c[w.j === 'p' ? 3 : 1].toString(16)}"></button>`).join(''); },
  pasang(e, w, pilih) { const f = U.$('.watak-p', e); f.onclick = ev => { const b = ev.target.closest('[data-j],[data-w]'); if (!b) return; ev.stopPropagation(); b.dataset.j ? w.j = b.dataset.j : w.w = +b.dataset.w; const s = b.dataset.j ? `[data-j="${w.j}"]` : `[data-w="${w.w}"]`; f.outerHTML = this.borang(w); this.pasang(e, w, pilih); U.$(`.watak-p ${s}`, e).focus(); pilih?.(w); }; }
};
const FON_ARAB = { 'Noto Naskh Arabic': 'Naskh', 'Amiri': 'Amiri', 'Scheherazade New': 'Scheherazade', 'Aref Ruqaa': 'Ruqaa', 'Reem Kufi': 'Kufi' };
const FON_TEKS = { 'Literata': 'Literata', 'Readex Pro': 'Readex Pro', 'Atkinson Hyperlegible': 'Atkinson Hyperlegible' };
const Tetapan = {
  asal: { bahasa: 'ms', mod: 'siang', arab: 'Noto Naskh Arabic', teks: 'Literata', saiz: '1.0', mutu: 'auto' },
  get v() { return { ...this.asal, ...Simpan.baca('tetapan', {}), mod: this.pilihMod || this.modJam() }; },
  /* Siang, senja dan malam mengikut jam peranti, iaitu waktu tempatan pemain. Pilihan sendiri kekal sepanjang lawatan ini sahaja. */
  modJam(t = new Date()) { const m = t.getHours() * 60 + t.getMinutes(); return m >= 450 && m < 1110 ? 'siang' : m >= 390 && m < 1185 ? 'senja' : 'malam'; },
  get pilihMod() { try { const m = sessionStorage.mantiq_mod; return /^(siang|senja|malam)$/.test(m) ? m : ''; } catch { return this._mod || ''; } },
  set pilihMod(m) { this._mod = m; try { m ? sessionStorage.mantiq_mod = m : delete sessionStorage.mantiq_mod; } catch { } },
  jam() { const semak = () => { if (document.documentElement.dataset.mod !== this.v.mod) this.guna(); }; setInterval(semak, 30000); document.addEventListener('visibilitychange', () => document.hidden || semak()); addEventListener('pageshow', semak); },
  guna() {
    const v = this.v, h = document.documentElement; BAHASA.kini = v.bahasa;
    h.dataset.mod = v.mod; U.$$('[data-gb]').forEach(e => { const u = gbr(`img/${e.dataset.gb}-${v.mod}.webp`), k = e.tagName === 'image' ? 'href' : 'src'; if (e.getAttribute(k) !== u) e.setAttribute(k, u); }); h.style.setProperty('--fon-ar', `"${v.arab}"`); h.style.setProperty('--fon-teks', `"${v.teks}"`); h.style.fontSize = 100 * v.saiz + '%';
    this.arah(location.hash === '#guru');
    U.$('#t-nama').textContent = v.bahasa === 'ar' ? APP_CONFIG.NAMA_ARAB : APP_CONFIG.NAMA; for (const [k, i, n] of [['guru', 'guru', 'Bilik guru'], ['maju', 'maju', 'Kemajuan'], ['folder', 'folder', 'Folder'], ['ulang', 'ulang', 'Ulang kaji'], ['tetapan', 'tetapan', 'Tetapan']]) U.$('#t-' + k).innerHTML = `${Ikon[i]}<span>${L(n)}</span>`; if (Jelajah.siap) { Jelajah.masa(); Jelajah.mutu(); }
    U.$$('#mod button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.m === (this.pilihMod || 'auto')); b.classList.toggle('kini', !this.pilihMod && b.dataset.m === v.mod); b.lastElementChild.textContent = L(b.dataset.n); b.title = L(b.dataset.m === 'auto' ? 'Ikut waktu tempat anda' : b.dataset.n); b.setAttribute('aria-label', b.title); });
  },
  // Bilik guru sentiasa dalam bahasa Melayu
  arah(guru) { const h = document.documentElement, b = guru ? 'ms' : BAHASA.kini; h.lang = b; h.dir = b === 'ar' ? 'rtl' : 'ltr'; },
  ubah(k, x) { if (k === 'mod') this.pilihMod = x === 'auto' ? '' : x; else Simpan.tulis('tetapan', { ...this.v, [k]: x }); this.guna(); },
  buka() {
    const d = U.$('#dlg'), v = this.v, dulu = v.bahasa;
    const set = (k, nama, o, gaya) => `<fieldset class="set"><legend>${nama}</legend><div class="pilihan">${Object.entries(o).map(([x, l]) => `<button type="button" data-k="${k}" data-x="${x}" aria-pressed="${v[k] === x}" ${gaya ? `style="font-family:'${x}'"` : ''}>${l}</button>`).join('')}</div></fieldset>`;
    const w = { j: 'l', w: 0, ...Watak.v }; d.innerHTML = `<h2>${L('Tetapan')}</h2>${Watak.borang(w)}${set('bahasa', L('Bahasa'), { ms: 'Bahasa Melayu', en: 'English', ar: '<span lang="ar">العربية</span>' })}${set('arab', L('Fon Arab'), Object.fromEntries(Object.keys(FON_ARAB).map(k => [k, `<i style="font-family:'${k}'">الحدّ الأوسط</i><small>${FON_ARAB[k]}</small>`])))}${set('teks', L('Fon Rumi'), FON_TEKS, true)}${set('saiz', L('Saiz tulisan'), { '0.92': L('Kecil'), '1.0': L('Sederhana'), '1.15': L('Besar') })}${set('mutu', L('Kualiti gambar 3D'), { auto: L('Automatik'), hd: L('HD, paling tajam'), laju: L('Laju, untuk peranti lama') })}<fieldset class="set"><legend>${L('Bunyi')}</legend><div class="pilihan"><button type="button" id="bunyi" aria-pressed="${!Simpan.baca('senyap', false)}">${L(Simpan.baca('senyap', false) ? 'Senyap' : 'Hidup')}</button></div></fieldset>${App.pemain && location.hash !== '#guru' ? `<fieldset class="set"><legend>${L('Kemajuan saya')}</legend><p class="kecil">${L('Jawapan anda disimpan sendiri. Jika halaman dimuat semula, anda menyambung di tempat yang sama.')}</p><button type="button" class="sepi gelap" id="rs-mula">${L('Mula semula dari awal')}</button></fieldset>` : ''}<div class="aksi"><button type="button" class="utama" id="tutup">${L('Selesai')}</button></div>`;
    d.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; this.ubah(b.dataset.k, b.dataset.x); const y = d.scrollTop; this.buka(); d.scrollTop = y; };
    Watak.pasang(d, w, w => { Watak.tulis(w); if (Jelajah.siap && Jelajah.P) Jelajah.pemainBaharu(); U.$$('[data-aku]').forEach(e => e.setAttribute(e.tagName === 'image' ? 'href' : 'src', Watak.src())); });
    U.$('#bunyi').onclick = () => { Simpan.tulis('senyap', !Simpan.baca('senyap', false)); this.buka(); };
    const rs = U.$('#rs-mula'); if (rs) rs.onclick = () => App.reset();
    U.$('#tutup').onclick = () => d.close();
    d.onclose = () => { d.onclick = d.onclose = null; if (this._dulu !== BAHASA.kini && location.hash !== '#guru') App.laluan(); this._dulu = null; };
    if (!d.open) { this._dulu = dulu; d.showModal(); }
  }
};

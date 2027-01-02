/* Nama level dalam tiga bahasa, dan sijil selepas semua level kukuh. */
// Kunci ialah tajuk Arab. Jika guru menukar tajuk Arab, terjemahan lama tidak digunakan.
const NAMA = Object.fromEntries(`
نشأة علم المنطق وتاريخه ~ Kemunculan dan Sejarah Ilmu Mantiq ~ The Origin and History of Mantiq
نشأة علم المنطق ~ Kemunculan Ilmu Mantiq ~ The Origin of Mantiq
مبادئ علم المنطق ~ Asas-asas Ilmu Mantiq ~ The Principles of Mantiq
أنواع العلم الحادث ~ Jenis-jenis العلم الحادث ~ Types of العلم الحادث
مباحث الألفاظ ~ Perbahasan Lafaz ~ The Study of Words
الكليات الخمس ~ Lima Kulliyyat ~ The Five Universals
السؤال بما وبأيّ ~ Bertanya dengan ما dan أيّ ~ Asking with ما and أيّ
الكل والكلية والجزء والجزئية ~ Kull, Kulliyyah, Juzuk dan Juz'iyyah ~ Kull, Kulliyyah, Juz' and Juz'iyyah
المعرِّفات: الحدّ والرسم ~ Takrif: Had dan Rasm ~ Definitions: Hadd and Rasm
المعرِّفات ~ Takrif ~ Definitions
القضايا وأحكامها ~ Qadiyyah dan Hukumnya ~ Propositions and Their Rulings
القضية الحملية ~ Qadiyyah Hamliyyah ~ The Categorical Proposition
القضية الشرطية ~ Qadiyyah Syartiyyah ~ The Conditional Proposition
التناقض ~ Tanaqud ~ Contradiction
العكس المستوي ~ 'Aks Mustawi ~ Conversion ('Aks Mustawi)
العكس ~ 'Aks ~ Conversion
القياس ~ Qiyas ~ Syllogism
القياس الاقتراني ~ Qiyas Iqtirani ~ The Iqtirani Syllogism
القياس الاستثنائي ~ Qiyas Istithna'i ~ The Istithna'i Syllogism
أثينا ~ Athens ~ Athens
بغداد ~ Baghdad ~ Baghdad
أوروبا ~ Eropah ~ Europe
القاهرة ~ Kaherah ~ Cairo
قرطبة ~ Cordoba ~ Cordoba
تمبكتو ~ Timbuktu ~ Timbuktu
سمرقند ~ Samarkand ~ Samarkand
ملاقا ~ Melaka ~ Malacca
مدينة العلم ~ Kota Ilmu ~ The City of Knowledge
المحكمة ~ Mahkamah ~ The Court
رواق الحوار ~ Serambi Dialog ~ The Hall of Dialogue
مدرسة أرسطو ~ Sekolah Aristotle ~ Aristotle's School
سوق الشعر ~ Pasar Syair ~ The Poetry Market
دار الترجمة ~ Rumah Terjemahan ~ The House of Translation
الجامعة ~ Universiti ~ The University
المرصد ~ Balai Cerap ~ The Observatory
`.trim().split('\n').map(b => { const [a, m, e] = b.split(' ~ '); return [a, [m, e]]; }));
const Nama = {
  teks: ar => BAHASA.kini === 'ar' ? '' : NAMA[ar]?.[BAHASA.kini === 'en' ? 1 : 0] || '',
  // Nama dalam bahasa pilihan, di bawah tajuk Arab
  html(ar, no) { const t = this.teks(ar), n = no ? L('Level {0}', no) : ''; return t || n ? `<em class="nm" lang="${BAHASA.kini}">${[n && `<b>${n}</b>`, U.t(t)].filter(Boolean).join(' ')}</em>` : ''; },
  // Label tugasan "Awalan: isi (penjelasan)" diterjemah sebahagian demi sebahagian; isi Arab kekal
  tugas(s) {
    if (BAHASA.kini === 'ms' || BAHASA.kamus.has(s)) return L(s); const m = s.match(/^([^:]+): ([\s\S]+)$/); if (!m) return L(s);
    const bhg = x => BAHASA.kamus.has(x) || !/[A-Za-z]{2}/.test(x) ? L(x) : x.replace(/\(([\s\S]+)\)$/, (_, y) => `(${L(y)})`), a = m[1].match(/^([^\u0600-\u06FF]+) ([\u0600-\u06FF].*)$/), isi = bhg(m[2]);
    return `${a ? L(a[1] + ' {0}', a[2]) : L(m[1])}: ${isi === m[2] && /[A-Za-z]{2}/.test(isi) ? L(isi) : isi}`;
  },
  no: t => Maju.urut().findIndex(x => x.id === t.id) + 1,
  level(t) { return this.html(t.tajuk, this.no(t)); }
};

const Sijil = {
  bahasa: null,
  teks: {
    ms: { tajuk: 'Sijil Tamat Level', beri: 'Dianugerahkan kepada', sebab: 'kerana berjaya mengukuhkan kesemua {0} level Mantiq berikut dalam {1}', faham: 'Kefahaman', level: 'Level kukuh', bintang: 'Bintang', tarikh: 'Tarikh', guru: 'Guru Mantiq', t: 'ms-MY' },
    en: { tajuk: 'Certificate of Completion', beri: 'Awarded to', sebab: 'for mastering all {0} of these Mantiq levels in {1}', faham: 'Understanding', level: 'Levels mastered', bintang: 'Stars', tarikh: 'Date', guru: 'Mantiq teacher', t: 'en-GB' },
    ar: { tajuk: 'شهادة إتمام', beri: 'تُمنح هذه الشهادة إلى', sebab: 'تقديرًا لإتقان مستويات المنطق الآتية كلها، وعددها {0}، في {1}', faham: 'نسبة الفهم', level: 'المستويات المتقنة', bintang: 'النجوم', tarikh: 'التاريخ', guru: 'مادة المنطق', t: 'ar-EG' }
  },
  kunci: () => 'sijil_' + Maju.sid,
  // Sijil disimpan pada hari semua level menjadi kukuh, dan kekal walaupun guru menambah tajuk kemudian
  data() {
    const p = App.pemain; if (!p) return null; const ada = Simpan.baca(this.kunci(), null); if (ada) return this.lengkap(ada);
    const a = Maju.keadaan(); if (!a.length || !a.every(x => x.kukuh)) return null;
    const v = a.map(x => x.v.pct ?? 100), d = { t: Date.now(), n: a.length, pct: Math.round(v.reduce((x, y) => x + y, 0) / v.length), b: Ganjaran.bintang() }; return this.lengkap(d);
  },
  // Nama setiap level dan tarikhnya dicatat bersama sijil. Sijil lama yang belum mempunyainya dilengkapkan di sini
  lengkap(d) {
    if (d.topik && d.id) return d; const a = Maju.keadaan(), k = Simpan.baca('kukuh_' + Maju.sid, {}), q = a.filter(x => x.kukuh), l = (q.length >= d.n ? q : a).slice(0, d.n);
    d.id ||= U.id(); d.topik ||= l.map(x => [x.t.tajuk, k[x.t.id] > 1 ? k[x.t.id] : 0]); Simpan.tulis(this.kunci(), d); return d;
  },
  // Rekod '_sijil' dalam helaian guru: teks yang boleh dibaca, dan boleh dilukis semula dalam Bilik guru
  hari: t => new Date(t).toLocaleDateString('en-CA'),
  keRekod(d) { const p = App.pemain; return { id: d.id, sid: p.sid, nama: p.nama, kelas: p.kelas, topikId: '_sijil', topik: 'Sijil', aras: 1, tugas: `Sijil tamat ${d.n} level`, jawapan: d.topik.map(([n, t], i) => `${i + 1}. ${n}${t ? ` (${this.hari(t)})` : ''}`).join('\n'), betul: 'Ya', cubaan: 1, alasan: `Tarikh ${this.hari(d.t)}, kefahaman ${d.pct}%, bintang ${d.b}`, saat: 0 }; },
  dariRekod(r) { const m = /Tarikh (\S+), kefahaman (\d+)%, bintang (\d+)/.exec(r.alasan) || [], topik = String(r.jawapan).split('\n').map(x => /^\d+\. (.+?)(?: \((\d{4}-\d\d-\d\d)\))?$/.exec(x.trim())).filter(Boolean).map(x => [x[1], x[2] ? +new Date(x[2] + 'T12:00') : 0]); return { t: +new Date(m[1] ? m[1] + 'T12:00' : r.masa), pct: +m[2] || 0, b: +m[3] || 0, n: topik.length, topik }; },
  butang() { return this.data() ? `<a class="utama" href="#sijil">${Ikon.sijil}${L('Lihat sijil saya')}</a>` : ''; },
  // Kad dalam halaman Kemajuan
  kad() {
    const d = this.data(), a = Maju.keadaan(), k = a.filter(x => x.kukuh).length;
    return `<section class="sj-kad ${d ? 'ada' : ''}"><span class="sj-ik">${Ikon.sijil}</span><div><h2>${L('Sijil')}</h2><p>${d ? L('Tahniah! Sijil anda sudah sedia.') : L('Kukuhkan semua {0} level untuk menerima sijil. Kini {1} daripada {0}.', a.length, k)}</p>${d ? '' : `<div class="tolok"><i style="--w:${k / a.length * 100}%"></i></div>`}</div>${this.butang()}</section>`;
  },
  papar() {
    const d = this.data(); if (!d) return location.hash = 'kemajuan'; let b = this.bahasa ||= BAHASA.kini, no = 0;
    App.el().innerHTML = `<div class="kertas lebar sj"><a class="balik" href="#">${L('Kembali ke kota')}</a><h1>${L('Sijil anda')}</h1><div class="pilihan sj-b" role="group" aria-label="${L('Bahasa sijil')}">${[['ms', 'Bahasa Melayu'], ['en', 'English'], ['ar', '<span lang="ar">العربية</span>']].map(([k, n]) => `<button type="button" data-b="${k}" aria-pressed="${k === b}">${n}</button>`).join('')}</div><div class="sj-g"><img id="sj-g" width="2400" height="1697" alt=""></div><div class="hero-aksi"><button type="button" class="utama" id="sj-s">${Ikon.muat}${L('Simpan gambar')}</button><button type="button" class="utama hijau" id="sj-h"></button><button type="button" class="sepi" id="sj-c">${L('Cetak atau simpan PDF')}</button></div><p class="kecil" id="sj-n" role="status"></p></div>`;
    const g = U.$('#sj-g'), lukis = async () => { const i = ++no, T = this.teks[b], c = await this.lukis(d, b); if (i !== no || !g.isConnected) return; const f = await new Promise(r => c.toBlob(r, 'image/png')); if (i !== no || !g.isConnected) return; this.fail = f; if (this.url) URL.revokeObjectURL(this.url); g.src = this.url = URL.createObjectURL(f); g.alt = `${T.tajuk}. ${T.beri} ${App.pemain.nama}, ${App.pemain.kelas}. ${T.level}: ${d.n}. ${T.faham}: ${d.pct}%.`; };
    U.$('.sj-b').onclick = e => { const x = e.target.closest('[data-b]'); if (!x) return; this.bahasa = b = x.dataset.b; U.$$('.sj-b button').forEach(y => y.setAttribute('aria-pressed', y === x)); lukis(); };
    // Hantar kepada guru: masuk giliran yang sama dengan jawapan, jadi tidak hilang apabila internet terputus
    const hb = U.$('#sj-h'), keadaan = () => { if (!hb.isConnected) return removeEventListener('giliran', keadaan); const tunggu = Simpan.baca('giliran', []).some(x => x.id === d.id), sudah = d.h && !tunggu; hb.disabled = !!sudah; hb.innerHTML = (sudah ? Ikon.tanda : Ikon.hantar) + L(sudah ? 'Sudah dihantar kepada guru' : tunggu ? 'Cuba hantar sekali lagi' : 'Hantar kepada guru'); U.$('#sj-n').textContent = sudah ? L('Guru boleh melihat sijil ini di Bilik guru.') : tunggu ? L('Sijil akan dihantar sebaik sahaja ada sambungan.') : ''; };
    addEventListener('giliran', keadaan); keadaan();
    hb.onclick = async () => { hb.disabled = true; if (!d.h) { d.h = Date.now(); Simpan.tulis(this.kunci(), d); await API.rekod(this.keRekod(d)); } else await API.hantar(); keadaan(); };
    U.$('#sj-s').onclick = async () => {
      if (!this.fail) return; const n = this.namaFail(App.pemain.nama, b), f = new File([this.fail], n, { type: 'image/png' });
      // Pada telefon, helaian kongsi membolehkan gambar disimpan ke galeri
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = this.url; a.download = n; document.body.append(a); a.click(); a.remove(); U.toast(L('Sijil disimpan.'));
    };
    U.$('#sj-c').onclick = () => g.decode().then(() => print()).catch(() => {});
    lukis().catch(e => { console.error(e); U.toast(L('Sijil tidak dapat dilukis. Cuba muat semula halaman.')); }); if (!Simpan.baca('sijilRaya_' + Maju.sid, 0)) { Simpan.tulis('sijilRaya_' + Maju.sid, 1); kertasRaya(40); }
  },
  namaFail: (nama, b) => `sijil-miyar-${nama.trim().replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40)}-${b}.png`,
  async lukis(d, b, P = App.pemain) {
    const W = 2400, H = 1697, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), T = this.teks[b], ar = b === 'ar', C = window.APP_CONFIG, arab = s => /[\u0600-\u06FF]/.test(s), nb = n => n.toLocaleString('en');
    const F = { tajuk: '"Lalezar"', kufi: '"Reem Kufi"', badan: ar ? '"Noto Naskh Arabic"' : '"Literata"', naskh: '"Noto Naskh Arabic"' };
    await Promise.all([['400 100px ' + F.tajuk, C.NAMA_ARAB + T.tajuk], ['700 60px ' + F.kufi, 'معيار'], ['500 60px ' + F.badan, T.sebab + T.beri], ['700 60px ' + F.badan, T.beri + P.nama + (C.GURU || '')], ['700 60px "Literata"', P.nama + P.kelas + (C.GURU || '')], ['700 60px ' + F.naskh, C.NAMA_ARAB + P.nama + 'ن'], ['600 60px "Barlow Condensed"', 'Aa1']].map(([f, s]) => document.fonts.load(f, s).catch(() => {})));
    const emas = (a, e, y = H) => { const g = x.createLinearGradient(0, a, 0, e); [[0, '#fbe3a0'], [.35, '#d9a94a'], [.6, '#f7d98c'], [1, '#b67d2c']].forEach(([k, w]) => g.addColorStop(k, w)); return g; }, tulis = (s, px, py, f, saiz, w, had = 1700, jenis) => { let z = saiz; do { x.font = `${f.replace('#', z + 'px')}`; z -= 4; } while (x.measureText(s).width > had && z > 26); x.fillStyle = w; x.textAlign = 'center'; x.direction = arab(s) ? 'rtl' : 'ltr'; x.fillText(s, px, py); };
    // Kertas krim dengan corak bintang lapan yang halus
    let g = x.createRadialGradient(W / 2, H * .45, 100, W / 2, H / 2, W * .62); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f3e8fb'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const bintang = (px, py, r) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * .77 : r; x[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * q, py + Math.sin(a) * q); } x.closePath(); };
    x.strokeStyle = '#8f78d81f'; x.lineWidth = 3; for (let i = 0; i < 17; i++) for (let j = 0; j < 12; j++) { bintang(i * 150, j * 150 + 24, 74); x.stroke(); }
    // Bingkai ungu, biru, hijau dengan garis emas
    const kotak = (m, r) => { x.beginPath(); x.roundRect(m, m, W - 2 * m, H - 2 * m, r); }; g = x.createLinearGradient(0, 0, W, H); [[0, '#4a3c94'], [.5, '#3f6fb0'], [1, '#2f8f78']].forEach(([k, w]) => g.addColorStop(k, w)); x.lineWidth = 84; x.strokeStyle = g; x.strokeRect(42, 42, W - 84, H - 84);
    x.strokeStyle = '#ffffff47'; x.lineWidth = 3; for (let i = 0; i * 84 < W; i++) for (const y of [42, H - 42]) { bintang(i * 84 + 35, y, 30); x.stroke(); } for (let j = 1; j * 84 < H - 60; j++) for (const y of [42, W - 42]) { bintang(y, j * 84 + 17, 30); x.stroke(); }
    x.strokeStyle = emas(0, H); x.lineWidth = 12; kotak(90, 10); x.stroke(); x.lineWidth = 4; kotak(116, 34); x.stroke();
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = i ? W - 116 : 116, py = j ? H - 116 : 116; bintang(px, py, 66); x.fillStyle = '#3a2568'; x.fill(); x.lineWidth = 9; x.strokeStyle = emas(py - 60, py + 60); x.stroke(); bintang(px, py, 32); x.fillStyle = emas(py - 30, py + 30); x.fill(); }
    // Kepala
    const M = W / 2, AR = a => arab(a) ? F.naskh : '"Literata"'; tulis(C.NAMA_ARAB, M, 262, '400 # ' + F.tajuk, 116, '#4a3c94'); if (!ar) tulis(C.NAMA.toUpperCase(), M, 340, '600 # "Barlow Condensed"', 42, '#7a5a1e');
    tulis(T.tajuk, M, ar ? 410 : 448, ar ? '700 # ' + F.kufi : '700 # ' + F.badan, ar ? 112 : 98, '#2b1950');
    const garis = y => { x.fillStyle = emas(y - 8, y + 8); x.fillRect(M - 430, y - 2, 360, 5); x.fillRect(M + 70, y - 2, 360, 5); bintang(M, y, 24); x.fillStyle = emas(y - 24, y + 24); x.fill(); }; garis(502);
    tulis(T.beri, M, 578, '500 # ' + F.badan, 42, '#5a4a7c'); tulis(P.nama, M, 690, '700 # ' + AR(P.nama), 104, '#2f6f9c', 1720); x.fillStyle = emas(716, 724); x.fillRect(M - 620, 724, 1240, 5); tulis(P.kelas, M, 782, '500 # ' + AR(P.kelas), 42, '#5a4a7c', 1300);
    tulis(T.sebab.replace('{0}', d.n).replace('{1}', ar ? `«${C.NAMA_ARAB}»` : C.NAMA), M, 852, '500 # ' + F.badan, 42, '#3a2c5c', 2000);
    // Nama setiap level: terjemahan di atas, tajuk Arab dan tarikh di bawahnya
    const l = d.topik, lajur = l.length > 15 ? 4 : 3, baris = Math.ceil(l.length / lajur), tg = Math.min(82, 410 / baris), lb = 2060 / lajur, dua = tg >= 60, ringkas = t => new Date(t).toLocaleDateString(T.t, { day: 'numeric', month: 'short', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' });
    const kiriT = (s, px, py, f, saiz, w, had, hujung) => { let z = saiz; do { x.font = f.replace('#', z + 'px'); z -= 1; } while (x.measureText(s).width > had && z > 16); x.fillStyle = w; x.direction = arab(s) && !/[A-Za-z]/.test(s) ? 'rtl' : 'ltr'; x.textAlign = hujung ? 'right' : 'left'; x.fillText(s, px, py); return x.measureText(s).width; };
    l.forEach(([nm, t], i) => {
      const k = Math.floor(i / baris), q = i % baris, x0 = 170 + (ar ? lajur - 1 - k : k) * lb, y0 = 890 + q * tg, cy = y0 + tg / 2, wr = ['#5b46a8', '#3f6fb0', '#2f8f78'][k % 3], n = NAMA[nm], tr = !ar && n ? n[b === 'en' ? 1 : 0] : '', bx = ar ? x0 + lb - 34 : x0 + 34, tx = ar ? bx - 44 : bx + 44, had = lb - 100;
      bintang(bx, cy, Math.min(32, tg * .42)); x.fillStyle = wr; x.fill(); x.lineWidth = 3; x.strokeStyle = emas(cy - 30, cy + 30); x.stroke(); x.font = '600 30px "Barlow Condensed"'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.direction = 'ltr'; x.fillText(i + 1, bx, cy + 10);
      const tk = t ? ringkas(t) : '';
      if (ar) { kiriT(nm, tx, cy + (tk && dua ? -2 : 11), '700 # ' + AR(nm), 38, '#2b1950', had, true); if (tk && dua) kiriT(tk, tx, cy + 33, '500 # ' + F.badan, 25, '#5a4a7c', had, true); }
      else if (!dua || !tr) kiriT(tr || nm, tx, cy + 11, '700 # ' + AR(tr || nm), 32, '#2b1950', had);
      else { kiriT(tr, tx, cy - 3, '700 # "Literata", ' + F.naskh, 31, '#2b1950', had); const lw = kiriT(nm, tx, cy + 32, '500 # ' + F.naskh, 29, '#4a3c94', had - (tk ? 170 : 0)); if (tk) kiriT(tk, tx + lw + 18, cy + 31, '500 # "Literata"', 23, '#6a5a8c', 190); }
    });
    // Tiga pencapaian dalam satu jalur
    [[T.level, `${d.n}/${d.n}`, '#5b46a8'], [T.faham, d.pct + '%', '#3f6fb0'], [T.bintang, nb(d.b), '#2f8f78']].forEach(([n, v, w], i) => { const px = M + (ar ? 1 - i : i - 1) * 480, s = ar ? -1 : 1; x.beginPath(); x.roundRect(px - 226, 1322, 452, 68, 34); x.fillStyle = w; x.fill(); x.lineWidth = 4; x.strokeStyle = emas(1322, 1390); x.stroke(); tulis(n, px - s * 62, 1367, '500 # ' + F.badan, 32, '#fff', 280); tulis(v, px + s * 148, 1373, '600 # "Barlow Condensed"', 50, '#fff', 130); });
    // Tarikh, mohor neraca, ruang tandatangan guru
    const ky = 1516, kiri = ar ? W - 560 : 560, kanan = W - kiri, hari = new Date(d.t).toLocaleDateString(T.t, { day: 'numeric', month: 'long', year: 'numeric', calendar: 'gregory', numberingSystem: 'latn' }); for (const px of [kiri, kanan]) { x.fillStyle = '#4a3c94'; x.fillRect(px - 250, ky - 44, 500, 4); } tulis(hari, kiri, ky - 62, '700 # ' + F.badan, 44, '#2b1950', 480); tulis(T.tarikh, kiri, ky + 4, '500 # ' + F.badan, 34, '#5a4a7c'); const G = C.GURU; if (G) tulis(G, kanan, ky + 2, '700 # ' + AR(G), 38, '#2b1950', 480); tulis(T.guru, kanan, ky + (G ? 40 : 4), '500 # ' + F.badan, G ? 29 : 34, '#5a4a7c');
    x.save(); x.translate(M, 1478); x.scale(.72, .72); x.translate(-M, 0); const my = 0; x.fillStyle = '#5b46a8'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(M + s * 18, my + 50); x.lineTo(M + s * 86, my + 124); x.lineTo(M + s * 48, my + 114); x.lineTo(M + s * 22, my + 128); x.closePath(); x.fill(); } bintang(M, my, 108); x.fillStyle = emas(my - 108, my + 108); x.fill(); x.beginPath(); x.arc(M, my, 72, 0, 7); x.fillStyle = '#3a2568'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#fbe3a0'; x.stroke();
    x.strokeStyle = '#fbe3a0'; x.lineWidth = 6; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(M, my - 44); x.lineTo(M, my + 40); x.moveTo(M - 24, my + 40); x.lineTo(M + 24, my + 40); x.moveTo(M - 40, my - 28); x.lineTo(M + 40, my - 28); for (const s of [-1, 1]) { const q = M + s * 40; x.moveTo(q - 20, my + 8); x.lineTo(q, my - 28); x.lineTo(q + 20, my + 8); x.arc(q, my + 8, 20, 0, Math.PI); } x.stroke(); x.restore();
    return c;
  }
};

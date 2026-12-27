/* Empat mekanik. Setiap satu: skema jadual (untuk borang guru), semak(), bina() -> pusingan, main(kotak, p, c).
   c.cuba(betul, jawapan, mesej) merekod percubaan; c.selesai(mesej) menamatkan pusingan. */
const Game = {};
const butang = (v, isi, k = '') => `<button type="button" class="${k}" data-v="${U.esc(v)}">${isi}</button>`;
// Dalam mod Arab, maksud Melayu tidak diperlukan
const maksud = (m, tag = 'small') => m && BAHASA.kini !== 'ar' ? `<${tag}>${U.t(L(m))}</${tag}>` : '';
const pilihSatu = (akar, b) => U.$$('[data-v]', akar).forEach(x => x.setAttribute('aria-pressed', x === b));
const LIMA = ['الجنس', 'الفصل', 'النوع', 'الخاصة', 'العرض العام'];

/* 1. MAKMAL — cabut sifat daripada hakikat, cari saksi, kemudian namakan */
Game.makmal = {
  nama: 'Bedah Hakikat', cara: 'Seret sifat yang benar ke gambar. Sifat yang salah menghasilkan makhluk pelik. Kemudian uji: adakah sifat itu juzuk hakikat, dan siapa lagi yang memilikinya?', terang: 'Pelajar menyeret sifat ke gambar. Sifat yang benar menghidupkannya; sifat yang salah menghasilkan makhluk pelik. Kemudian mereka menguji hakikat, mencari saksi dan menamakan jenis kullinya.',
  jadual: {
    benda: { tajuk: 'Benda', nota: 'Senarai benda dalam permainan. "Hakikat" diisi hanya jika benda itu seorang individu, contohnya Zaid: إنسان.', medan: [['nama', 'Nama (Arab)'], ['ms', 'Maksud'], ['hakikat', 'Hakikat (jika individu)'], ['gambar', 'Gambar', ['', ...Lukis.senarai]]] },
    sifat: { tajuk: 'Sifat yang diuji', nota: 'Setiap baris ialah satu cabaran. "Dikongsi dengan" ialah nama benda lain yang memiliki sifat itu, dipisahkan dengan koma.', medan: [['benda', 'Benda'], ['sifat', 'Sifat (Arab)'], ['ms', 'Maksud'], ['jenis', 'Jenis', LIMA], ['kongsi', 'Dikongsi dengan'], ['sebab', 'Penerangan']] }
  },
  semak(t) {
    const n = t.benda.map(x => x.nama), e = [];
    t.sifat.forEach((s, i) => {
      if (!n.includes(s.benda)) e.push(`Sifat baris ${i + 1}: benda "${s.benda}" tiada dalam senarai Benda.`);
      if (!LIMA.includes(s.jenis)) e.push(`Sifat baris ${i + 1}: pilih jenis kulli.`);
      const k = U.senarai(s.kongsi), hilang = k.filter(x => !n.includes(x));
      if (hilang.length) e.push(`Sifat baris ${i + 1}: "${hilang.join(', ')}" tiada dalam senarai Benda.`);
      if (['الجنس', 'العرض العام'].includes(s.jenis) && !k.length) e.push(`Sifat baris ${i + 1}: ${s.jenis} mesti dikongsi dengan sekurang-kurangnya satu benda lain.`);
      if (['الفصل', 'الخاصة'].includes(s.jenis) && k.length) e.push(`Sifat baris ${i + 1}: ${s.jenis} mesti khusus, kosongkan "Dikongsi dengan".`);
    });
    return e;
  },
  bina(t) {
    const kumpulan = U.unik(t.sifat.map(s => s.benda));
    return t.sifat.map((s, i) => {
      const g = kumpulan.indexOf(s.benda), akhir = t.sifat[i + 1]?.benda !== s.benda;
      const aras = g === 0 ? 2 : g === kumpulan.length - 1 && g > 0 ? 4 : 3;
      return { ...s, aras, label: `${s.benda} ← ${s.sifat}`, benda: t.benda.find(b => b.nama === s.benda), semua: t.benda, sifatSemua: t.sifat, minta: akhir && aras !== 3 };
    });
  },
  main(k, p, c) {
    const b = p.benda, zati = ['الجنس', 'الفصل'].includes(p.jenis), tamam = p.jenis === 'النوع', kongsi = U.senarai(p.kongsi), jumlah = tamam ? 3 : 4;
    const hak = b.hakikat || b.nama, cariB = n => p.semua.find(x => x.nama === n), lain = U.kocok(p.semua.filter(x => x.nama !== b.nama && !x.hakikat && x.nama !== hak));
    // Umpan: sifat khusus milik benda lain yang pasti tidak benar pada benda ini
    const khusus = p.sifatSemua.filter(s => ['الفصل', 'الخاصة', 'النوع'].includes(s.jenis)), milik = n => khusus.find(s => s.sifat === n);
    const punya = new Set(p.sifatSemua.filter(s => s.benda === b.nama || s.benda === hak || cariB(s.benda)?.hakikat === b.nama).map(s => s.sifat));
    const umpan = U.kocok(khusus.filter((s, i, a) => !punya.has(s.sifat) && a.findIndex(x => x.sifat === s.sifat) === i)).slice(0, 3);
    const tag = s => `<button type="button" class="tag-s" data-tag="${U.esc(s.sifat)}">${U.t(s.sifat)}${maksud(s.ms)}</button>`;
    k.innerHTML = `<div class="makmal"><div class="pentas" id="pentas"><div class="rak-p"></div><div class="tiang"><i class="muncung"></i></div>
      <div class="gelembung ar" lang="ar" dir="rtl" id="gel" hidden></div><div class="tapak" id="tapak" role="button" tabindex="0" aria-label="${U.esc(b.nama)}"><div class="watak" id="watak">${Lukis.svg(b.gambar, b.nama)}</div></div>
      <div class="meja-p"><p class="papan" id="papan">${U.t(b.nama)}${maksud(b.ms)}</p></div><div class="tag-sifat" id="lekat" hidden>${U.t(p.sifat)}${maksud(p.ms)}</div></div>
      <div class="langkah" id="langkah"></div></div>`;
    const $ = x => U.$(x, k), akar = $('.makmal'), K = $('#langkah'), pentas = $('#pentas'), W = $('#watak'); let terlekat = '', rosak = false, tahap = 1;
    const gerak = (el, g) => { el.classList.remove('goncang', 'lompat', 'nafas', 'jalan', 'cetak'); void el.offsetWidth; el.classList.add(g); };
    const hidup = (el, sifat, gel) => { const [bunyi, g, kata] = Suara.kesan(sifat); Suara.main(bunyi); gerak(el, g); if (gel && kata) { gel.textContent = kata; gel.hidden = false; clearTimeout(gel._t); gel._t = setTimeout(() => gel.hidden = true, 2600); } };
    const pulih = () => { if (!rosak) return; rosak = false; W.innerHTML = Lukis.svg(b.gambar, b.nama); $('#papan').innerHTML = U.t(b.nama) + maksud(b.ms); pentas.classList.remove('mencetak'); };
    const jadiPelik = (el, benda, sifat) => { const m = cariB(milik(sifat)?.benda); el.innerHTML = Lukis.pelik(benda.gambar, (m || b).gambar, benda.nama); Suara.main('pelik'); gerak(el, 'cetak'); };
    const langkah = (n, tanya, isi, fn) => {
      tahap = n; K.innerHTML = `<p class="kiraan">${L('Langkah {0} daripada {1}', n, jumlah)}</p><h2>${tanya}</h2>${isi}`;
      K.onclick = fn ? e => { const x = e.target.closest('[data-v]'); if (x && !x.disabled) fn(x.dataset.v, x); } : null;
    };
    const lekat = () => langkah(1, U.t(L('Sifat yang manakah benar pada {0}?', b.nama)), `<p>${L('Seret satu tag ke gambar, atau ketik tag kemudian ketik gambar.')}</p><div class="dulang">${U.kocok([p, ...umpan]).map(tag).join('')}</div>`);
    const jatuh1 = sifat => {
      if (sifat !== p.sifat) {
        const m = milik(sifat); rosak = true; pentas.classList.add('mencetak'); jadiPelik(W, b, sifat); $('#papan').innerHTML = `${U.t(`${b.nama} + ${sifat} = ؟`)}`;
        return c.cuba(false, `Lekat ${sifat} pada ${b.nama}`, L(m.jenis === 'الخاصة' ? '{0} khusus bagi {1}. Apabila dilekatkan pada {2}, yang terhasil bukan {2} dan bukan {1}. Cari sifat yang benar-benar ada padanya.' : '{0} menentukan hakikat {1}. Apabila dilekatkan pada {2}, yang terhasil bukan {2} dan bukan {1}. Cari sifat yang benar-benar ada padanya.', sifat, cariB(m.benda)?.hakikat || m.benda, b.nama), true);
      }
      terlekat = sifat; c.catat(`Lekat ${sifat}`); c.kosong(); pulih(); $('#lekat').hidden = false; hidup(W, sifat, $('#gel')); K.innerHTML = ''; tahap = 0;
      setTimeout(satu, 1100);
    };
    const satu = () => langkah(2, U.t(L('Sekarang andaikan {0} dicabut daripada {1}. Apakah yang berlaku pada hakikatnya?', p.sifat, b.nama)),
      `<div class="pilihan tegak">${butang('juzuk', `<b>${L('Hakikatnya runtuh')}</b><span>${L('Sifat ini satu juzuk di dalamnya')}</span>`)}${butang('luar', `<b>${L('Hakikatnya kekal')}</b><span>${L('Sifat ini berada di luar hakikat')}</span>`)}${butang('tamam', `<b>${L('Tiada apa yang tinggal')}</b><span>${L('Ia seluruh hakikat itu sendiri')}</span>`)}</div>`,
      v => {
        const mau = tamam ? 'tamam' : zati ? 'juzuk' : 'luar', nama = { juzuk: 'Hakikat runtuh (juzuk)', luar: 'Hakikat kekal (luar)', tamam: 'Seluruh hakikat' };
        if (v !== mau) return c.cuba(false, nama[v], {
          juzuk: tamam ? L('Juzuk bermaksud masih ada bahagian hakikat yang lain. Selepas {0} dibuang, adakah bahagian yang tinggal?', p.sifat) : L('Bayangkan {0} yang ketika ini tidak bersifat {1}. Adakah ia bertukar menjadi benda lain?', b.nama, p.sifat),
          luar: L('Cuba takrifkan {0} tanpa menyebut {1}. Adakah takrif itu masih lengkap?', b.nama, p.sifat),
          tamam: L('Adakah {0} sahaja sudah menerangkan keseluruhan hakikat {1}, tanpa apa-apa tambahan?', p.sifat, b.nama)
        }[v]);
        c.catat(nama[v]); c.kosong(); W.className = 'watak'; pentas.dataset.kesan = v; K.onclick = null; tahap = 0; setTimeout(() => tamam ? tiga(3) : dua(), 650);
      });
    const dua = () => langkah(3, U.t(L('Uji {0} pada benda lain. Siapa lagi yang memilikinya?', p.sifat)),
      `<div class="dulang">${tag(p)}</div><div class="saksi">${lain.map(x => `<button type="button" class="calon" data-n="${U.esc(x.nama)}"><span class="watak">${Lukis.svg(x.gambar, x.nama)}</span>${U.t(x.nama)}</button>`).join('')}</div><div class="pilihan">${butang('', L('Tiada saksi, ia khusus'))}</div>`,
      () => { if (kongsi.length) return c.cuba(false, 'Tiada saksi', L('Masih ada benda di sini yang memiliki {0}. Uji satu demi satu.', p.sifat)); c.catat('Tiada saksi'); c.kosong(); tiga(4); });
    // Ujian saksi ialah eksperimen: direkod, tetapi tidak menolak markah
    const jatuh2 = el => {
      const x = cariB(el.dataset.n), w = U.$('.watak', el); if (el.dataset.siap) return;
      if (kongsi.includes(x.nama)) { c.catat(`Saksi: ${x.nama}`); el.classList.add('terima'); hidup(w, p.sifat); K.onclick = null; tahap = 0; return setTimeout(() => tiga(4), 1100); }
      c.catat(`Uji ${x.nama}: bukan saksi`); el.dataset.siap = 1; jadiPelik(w, x, p.sifat); el.classList.add('tolak');
    };
    const tiga = n => langkah(n, L('Berdasarkan bukti anda, namakan kulli ini.'),
      `<ul class="bukti"><li>${L(tamam ? 'Seluruh hakikat' : zati ? 'Di dalam hakikat' : 'Di luar hakikat')}</li>${tamam ? '' : `<li>${L(kongsi.length ? 'Dikongsi' : 'Khusus')}</li>`}</ul><div class="pilihan">${LIMA.map(x => butang(x, U.t(x))).join('')}</div>`,
      v => v === p.jenis ? (c.cuba(true, v), K.onclick = null) : c.cuba(false, v, L('Bandingkan {0} dengan bukti anda di atas. Adakah kedua-duanya sepadan?', v)));
    Seret(akar, { dari: '[data-tag]', ke: '#tapak, .calon', ketik: true, angkat: pulih, jatuh: (d, t) => { if (tahap === 1 && t.id === 'tapak') jatuh1(d.dataset.tag); else if (tahap === 3 && t.dataset.n) jatuh2(t); } });
    const tapak = $('#tapak'); tapak.onclick = () => rosak ? (Suara.main('pelik'), gerak(W, 'goncang')) : terlekat && !pentas.dataset.kesan && hidup(W, terlekat, $('#gel'));
    tapak.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapak.click(); } };
    lekat();
  },
  kunci: p => L('Jawapan: {0}', p.jenis)
};

/* 2. MESIN SOALAN — jawapan diberi, pelajar membina soalannya */
Game.mesin = {
  nama: 'Mesin Soalan', cara: 'Mesin sudah menetapkan jawapannya. Tugas anda membina soalan yang menghasilkan jawapan itu.', terang: 'Mesin mahukan satu jawapan. Pelajar memilih alat tanya dan subjek sehingga soalan mereka menghasilkan jawapan itu.',
  jadual: {
    hakikat: { tajuk: 'Hakikat', nota: 'الأجناس ditulis dari yang paling dekat ke yang paling jauh, dipisahkan dengan koma.', medan: [['nau', 'النوع'], ['fasl', 'الفصل'], ['khassah', 'الخاصة'], ['ajnas', 'الأجناس']] },
    subjek: { tajuk: 'Subjek', nota: 'Benda yang boleh ditanya.', medan: [['nama', 'Nama'], ['hakikat', 'Hakikat (النوع)'], ['jenis', 'Jenis', ['جزئي', 'كلي']]] },
    misi: { tajuk: 'Misi', nota: 'Jawapan sasaran mesti boleh dihasilkan oleh mesin: النوع, gabungan جنس dan فصل, الجنس, الفصل atau الخاصة.', medan: [['sasaran', 'Jawapan sasaran'], ['petunjuk', 'Petunjuk'], ['sebab', 'Penerangan']] }
  },
  jawab(t, alat, pilih) {
    const s = pilih.map(n => t.subjek.find(x => x.nama === n)), hk = U.unik(s.map(x => x.hakikat)), H = n => t.hakikat.find(x => x.nau === n) || {};
    if (alat !== 'ما') {
      if (hk.length > 1) return { mesej: L('أيّ membezakan satu hakikat daripada yang lain. Anda memasukkan lebih daripada satu hakikat.') };
      const v = H(hk[0])[alat === 'zat' ? 'fasl' : 'khassah'];
      return v ? { v } : { mesej: L('Mesin tidak mempunyai pembeza untuk subjek ini.') };
    }
    if (hk.length > 1) {
      const r = hk.map(n => U.senarai(H(n).ajnas)), v = r[0].find(x => r.every(y => y.includes(x)));
      return v ? { v } : { mesej: L('Tiada jins yang dikongsi oleh subjek ini.') };
    }
    if (s.length === 1 && s[0].jenis === 'كلي') { const h = H(hk[0]); return h.fasl ? { v: `${U.senarai(h.ajnas)[0]} ${h.fasl}` } : { mesej: L('Mesin belum mempunyai takrif untuk subjek ini.') }; }
    return { v: hk[0] };
  },
  capai(t, sasaran) {
    const n = t.subjek.map(x => x.nama), cuba = n.flatMap((a, i) => [[a], ...n.slice(i + 1).map(b => [a, b])]);
    for (const alat of ['ما', 'zat', 'arad']) for (const s of cuba) if (this.jawab(t, alat, s).v === sasaran) return { alat, s };
  },
  ayat: (alat, s) => { if (!alat && !s.length) return '؟'; const x = s.length ? s.join(' و') : '…'; return alat === 'ما' ? `ما ${x}؟` : alat ? `أيّ شيء ${x} ${alat === 'zat' ? 'في ذاته' : 'في عرضه'}؟` : `… ${x}؟`; },
  semak(t) {
    const h = t.hakikat.map(x => x.nau), e = [];
    t.subjek.forEach((s, i) => h.includes(s.hakikat) || e.push(`Subjek baris ${i + 1}: hakikat "${s.hakikat}" tiada dalam jadual Hakikat.`));
    if (!e.length) t.misi.forEach((m, i) => this.capai(t, m.sasaran) || e.push(`Misi baris ${i + 1}: mesin tidak boleh menghasilkan "${m.sasaran}".`));
    return e;
  },
  bina: t => t.misi.map((m, i, a) => { const aras = i === 0 ? 2 : i === a.length - 1 ? 4 : 3; return { ...m, t, aras, label: `Bina soalan untuk jawapan: ${m.sasaran}`, minta: aras !== 3 }; }),
  main(k, p, c) {
    let alat = '', pilih = [], tamat = false;
    k.innerHTML = `<h2>${L('Mesin ini mesti menjawab:')}</h2><div class="mesin"><p class="sasaran">${U.t(p.sasaran)}</p><p class="petunjuk">${U.t(L(p.petunjuk))}</p>
      <div class="skrin"><p id="ayat"></p><output id="keluar">${L('Seret alat tanya dan subjek ke skrin ini, kemudian tanya mesin.')}</output></div>
      <fieldset><legend>${L('Alat tanya')}</legend><div class="pilihan" id="alat">${butang('ما', U.t('ما') + `<span>${L('hakikat')}</span>`)}${butang('zat', U.t('أيّ … في ذاته') + `<span>${L('pembeza dari dalam')}</span>`)}${butang('arad', U.t('أيّ … في عرضه') + `<span>${L('pembeza dari luar')}</span>`)}</div></fieldset>
      <fieldset><legend>${L('Subjek (boleh lebih daripada satu)')}</legend><div class="pilihan" id="subjek">${p.t.subjek.map(s => butang(s.nama, U.t(s.nama) + `<span>${L(s.jenis === 'كلي' ? 'kulli' : "juz'i")}</span>`)).join('')}</div></fieldset>
      <button type="button" class="utama" id="tanya">${L('Tanya mesin')}</button></div>`;
    const lukis = () => U.$('#ayat', k).innerHTML = U.t(this.ayat(alat, pilih)); lukis();
    U.$('#alat', k).onclick = e => { const x = e.target.closest('[data-v]'); if (!x || tamat) return; alat = x.dataset.v; pilihSatu(U.$('#alat', k), x); lukis(); };
    U.$('#subjek', k).onclick = e => { const x = e.target.closest('[data-v]'); if (!x || tamat) return; const v = x.dataset.v; pilih = pilih.includes(v) ? pilih.filter(y => y !== v) : [...pilih, v]; x.setAttribute('aria-pressed', pilih.includes(v)); lukis(); };
    Seret(k, { dari: '#alat [data-v], #subjek [data-v]', ke: '.skrin', jatuh: d => { if (d.getAttribute('aria-pressed') !== 'true') setTimeout(() => d.click(), 70); } });
    U.$('#tanya', k).onclick = () => {
      if (tamat) return;
      if (!alat || !pilih.length) return U.toast(L('Pilih alat tanya dan sekurang-kurangnya satu subjek.'));
      const r = this.jawab(p.t, alat, pilih), o = U.$('#keluar', k), ok = r.v === p.sasaran;
      o.innerHTML = r.v ? U.t(r.v) : U.t(r.mesej); o.className = ok ? 'betul' : 'salah';
      tamat = ok;
      c.cuba(ok, `${this.ayat(alat, pilih)} → ${r.v || 'tiada jawapan'}`, r.v ? L('Soalan itu menghasilkan "{0}". Apa yang perlu diubah: alat tanya, bilangan subjek, atau hakikatnya?', r.v) : r.mesej);
    };
  },
  kunci(p) { const r = this.capai(p.t, p.sasaran); return r ? L('Contoh soalan: {0}', this.ayat(r.alat, r.s)) : ''; }
};

/* 3. KANTA — perkataan takrif menyalakan ahli dunia */
Game.kanta = {
  nama: 'Kanta Takrif', cara: 'Setiap perkataan yang anda pilih menapis dunia. Nyalakan sasaran sahaja, tanpa yang tertinggal dan tanpa yang terlebih.', terang: 'Setiap perkataan yang dipilih menapis dunia. Yang masih menyala ialah yang termasuk dalam takrif. Pelajar mencari takrif yang جامع dan مانع.',
  jadual: {
    dunia: { tajuk: 'Ahli dunia', nota: 'Senaraikan semua sifat setiap ahli, dipisahkan dengan koma.', medan: [['nama', 'Nama'], ['ms', 'Maksud'], ['sifat', 'Sifat'], ['gambar', 'Gambar', ['', ...Lukis.senarai]]] },
    kata: { tajuk: 'Perkataan takrif', nota: 'Ejaannya mesti sama dengan sifat di atas.', medan: [['kata', 'Perkataan'], ['ms', 'Maksud'], ['jenis', 'Jenis', ['ذاتي', 'عرضي']]] },
    misi: { tajuk: 'Misi', nota: '"Mula" ialah takrif rosak yang sudah menyala, jika anda mahu pelajar membaikinya.', medan: [['sasaran', 'Sasaran'], ['jawapan', 'Takrif tepat'], ['mula', 'Mula (pilihan)'], ['arahan', 'Arahan'], ['sebab', 'Penerangan']] }
  },
  nyala: (t, kata) => t.dunia.filter(d => kata.every(w => U.senarai(d.sifat).includes(w))).map(d => d.nama),
  semak(t) {
    const w = t.kata.map(x => x.kata), e = [];
    t.misi.forEach((m, i) => {
      const j = U.senarai(m.jawapan), x = [...j, ...U.senarai(m.mula)].filter(y => !w.includes(y));
      if (x.length) e.push(`Misi baris ${i + 1}: "${x.join(', ')}" tiada dalam Perkataan takrif.`);
      else if (!j.length || !U.samaSet(this.nyala(t, j), U.senarai(m.sasaran))) e.push(`Misi baris ${i + 1}: takrif tepat tidak menyalakan hanya "${m.sasaran}".`);
    });
    return e;
  },
  bina: t => t.misi.map((m, i, a) => { const aras = i === 0 ? 2 : i === a.length - 1 ? 4 : 3; return { ...m, t, aras, label: `Takrifkan ${m.sasaran}: ${m.arahan}`, minta: aras !== 3 }; }),
  main(k, p, c) {
    let pilih = U.senarai(p.mula), tamat = false;
    const mau = U.senarai(p.jawapan), sasaran = U.senarai(p.sasaran);
    k.innerHTML = `<h2>${U.t(L(p.arahan))}</h2><div class="kanta"><div class="dunia">${p.t.dunia.map(d => `<figure data-n="${U.esc(d.nama)}" class="${sasaran.includes(d.nama) ? 'sasaran' : ''}">${Lukis.svg(d.gambar, d.nama)}<figcaption>${U.t(d.nama)}</figcaption></figure>`).join('')}</div>
      <p class="takrif" id="takrif"></p><div class="pilihan" id="kata">${p.t.kata.map(w => butang(w.kata, U.t(w.kata) + `${maksud(w.ms, 'span')}`)).join('')}</div>
      <button type="button" class="utama" id="uji">${L('Sahkan takrif')}</button></div>`;
    const lukis = () => {
      const n = pilih.length ? this.nyala(p.t, pilih) : [];
      U.$$('figure', k).forEach(f => f.classList.toggle('nyala', n.includes(f.dataset.n)));
      U.$$('#kata [data-v]', k).forEach(b => b.setAttribute('aria-pressed', pilih.includes(b.dataset.v)));
      U.$('#takrif', k).innerHTML = U.t(p.sasaran) + ' = ' + (pilih.length ? U.t(pilih.join(' ')) : L('seret perkataan ke sini'));
    }; lukis();
    U.$('#kata', k).onclick = e => { const x = e.target.closest('[data-v]'); if (!x || tamat) return; const v = x.dataset.v; pilih = pilih.includes(v) ? pilih.filter(y => y !== v) : [...pilih, v]; lukis(); };
    Seret(k, { dari: '#kata [data-v]', ke: '.dunia, .takrif', jatuh: d => { if (d.getAttribute('aria-pressed') !== 'true') setTimeout(() => d.click(), 70); } });
    U.$('#uji', k).onclick = () => {
      if (tamat) return;
      if (!pilih.length) return U.toast(L('Pilih sekurang-kurangnya satu perkataan dahulu.'));
      const n = this.nyala(p.t, pilih), masuk = n.filter(x => !sasaran.includes(x)), tinggal = sasaran.filter(x => !n.includes(x));
      if (U.samaSet(pilih, mau)) { tamat = true; return c.cuba(true, pilih.join(' ')); }
      const lebih = pilih.filter(x => !mau.includes(x)), jenis = w => p.t.kata.find(y => y.kata === w)?.jenis;
      let m;
      if (tinggal.length) m = L('Tidak جامع: {0} tertinggal di luar takrif.', tinggal.join('، '));
      else if (masuk.length) m = L('Tidak مانع: {0} masih termasuk dalam takrif.', masuk.join('، '));
      else m = L('Takrif ini جامع dan مانع, tetapi belum seperti yang diminta.') + ' ' + L(lebih.some(x => jenis(x) === 'عرضي') ? 'Ada perkataan عرضي yang tidak diperlukan.' : lebih.length ? 'Ada perkataan yang jauh, berulang atau bukan jenis yang diminta.' : 'Masih ada juzuk yang belum disebut.');
      c.cuba(false, pilih.join(' '), m);
    };
  },
  kunci: p => L('Takrif tepat: {0}', U.senarai(p.jawapan).join(' '))
};

/* 4. JAMBATAN — dua muqaddimah mesti bersambung sampai ke natijah */
Game.jambatan = {
  nama: 'Jambatan Natijah', cara: 'Natijah sudah ada. Pilih dua muqaddimah yang bersambung dan cukup kuat untuk sampai kepadanya.', terang: 'Natijah diberi. Pelajar memilih الصغرى dan الكبرى supaya jambatannya bersambung dan memenuhi syarat الشكل الأول.',
  jadual: {
    misi: { tajuk: 'Natijah', nota: 'Kod menghubungkan natijah dengan muqaddimahnya.', medan: [['kod', 'Kod'], ['natijah', 'Natijah'], ['mawdu', 'الموضوع'], ['mahmul', 'المحمول'], ['nafi', 'Sifat', ['موجبة', 'سالبة']], ['shakl', 'الشكل', ['', 'الأول', 'الثاني']], ['sebab', 'Penerangan']] },
    muqaddimah: { tajuk: 'Muqaddimah', nota: 'Masukkan yang betul dan yang mengelirukan. Ejaan istilah mesti seragam.', medan: [['kod', 'Kod'], ['ayat', 'Ayat'], ['mawdu', 'الموضوع'], ['mahmul', 'المحمول'], ['kuantiti', 'Kuantiti', ['كلية', 'جزئية']], ['nafi', 'Sifat', ['موجبة', 'سالبة']]] }
  },
  uji(m, s, b) {
    if (s.mawdu !== m.mawdu) return L('الصغرى mesti bermula dari tebing pertama, iaitu {0}. Pilihan anda bermula dari {1}.', m.mawdu, s.mawdu);
    if (m.shakl === 'الثاني') {
      if (b.mawdu !== m.mahmul) return L('Dalam الشكل الثاني, الكبرى mesti bermula dari {0}. Pilihan anda bermula dari {1}.', m.mahmul, b.mawdu);
      if (s.mahmul !== b.mahmul) return L('Dua muqaddimah ini tidak bertemu pada المحمول yang sama: "{0}" dan "{1}".', s.mahmul, b.mahmul);
      if (s.nafi === b.nafi) return L('Kedua-duanya mempunyai كيف yang sama. Berkongsi satu sifat tidak membuktikan dua perkara itu bersatu atau berpisah.');
      if (b.kuantiti !== 'كلية') return L('الكبرى mesti كلية supaya pemisahannya menyeluruh.');
      return m.nafi === 'سالبة' ? '' : L('الشكل الثاني hanya menghasilkan natijah سالبة.');
    }
    if (b.mahmul !== m.mahmul) return L('الكبرى mesti berakhir di tebing kedua, iaitu {0}. Pilihan anda berakhir di {1}.', m.mahmul, b.mahmul);
    if (s.mahmul !== b.mawdu) return L('Jambatan terputus di tengah: الصغرى berhenti di "{0}" tetapi الكبرى bermula dari "{1}". Tiada الحد الأوسط yang sama.', s.mahmul, b.mawdu);
    if (s.nafi !== 'موجبة') return L('الصغرى anda سالبة. Ia menafikan sambungan, bukan membinanya.');
    if (b.kuantiti !== 'كلية') return L('Papan kedua rapuh: hanya sebahagian "{0}" disebut. Bagaimana anda tahu {1} berada dalam bahagian itu?', b.mawdu, m.mawdu);
    if (b.nafi !== m.nafi) return L('Sifat الكبرى tidak sepadan dengan sifat natijah.');
    return '';
  },
  jalan(m, q) { for (const s of q) for (const b of q) if (s !== b && !this.uji(m, s, b)) return [s, b]; },
  semak(t) { return t.misi.flatMap((m, i) => this.jalan(m, t.muqaddimah.filter(q => q.kod === m.kod)) ? [] : [`Natijah baris ${i + 1}: tiada pasangan muqaddimah yang sah untuk kod "${m.kod}".`]); },
  bina: t => t.misi.map((m, i, a) => { const aras = i === 0 ? 2 : i === a.length - 1 ? 4 : 3; return { ...m, q: t.muqaddimah.filter(q => q.kod === m.kod), aras, label: `Buktikan: ${m.natijah}`, minta: aras !== 3 }; }),
  main(k, p, c) {
    const pilih = [null, null], q = U.kocok(p.q); let kini = 0, tamat = false;
    k.innerHTML = `<h2>${U.t(L('Buktikan: {0}', p.natijah))}</h2><p>${U.t(`الشكل ${p.shakl || 'الأول'}`)}</p><p>${L('Seret satu muqaddimah ke setiap papan, atau pilih papan kemudian muqaddimahnya.')}</p><div class="jambatan" id="jambatan" dir="rtl"><div class="tebing">${U.t(p.mawdu)}</div><button type="button" class="papan-j" data-i="0"></button><button type="button" class="papan-j" data-i="1"></button><div class="tebing">${U.t(p.mahmul)}</div></div>
      <div class="pilihan" id="q">${q.map((x, i) => butang(i, U.t(x.ayat))).join('')}</div><button type="button" class="utama" id="uji">${L('Uji jambatan')}</button>`;
    const J = U.$('#jambatan', k);
    const lukis = () => { U.$$('.papan-j', k).forEach((b, i) => { b.innerHTML = `<small>${U.t(i ? 'الكبرى' : 'الصغرى')}</small>${pilih[i] ? U.t(pilih[i].ayat) : L('kosong')}`; b.setAttribute('aria-pressed', i === kini); }); U.$$('#q [data-v]', k).forEach(b => b.setAttribute('aria-pressed', pilih.includes(q[b.dataset.v]))); }; lukis();
    J.onclick = e => { const x = e.target.closest('[data-i]'); if (x && !tamat) { kini = +x.dataset.i; J.className = 'jambatan'; lukis(); } };
    U.$('#q', k).onclick = e => { const x = e.target.closest('[data-v]'); if (!x || tamat) return; const v = q[x.dataset.v]; if (pilih[1 - kini] === v) pilih[1 - kini] = null; pilih[kini] = v; J.className = 'jambatan'; if (!pilih[1 - kini]) kini = 1 - kini; lukis(); };
    Seret(k, { dari: '#q [data-v]', ke: '.papan-j', jatuh: (d, t) => setTimeout(() => { kini = +t.dataset.i; d.click(); }, 70) });
    U.$('#uji', k).onclick = () => {
      if (tamat) return;
      if (!pilih[0] || !pilih[1]) return U.toast(L('Jambatan perlu dua papan. Isi kedua-duanya dahulu.'));
      const r = this.uji(p, ...pilih); tamat = !r; J.className = 'jambatan ' + (r ? 'putus' : 'kukuh');
      c.cuba(!r, `الصغرى: ${pilih[0].ayat} | الكبرى: ${pilih[1].ayat}`, r);
    };
  },
  kunci(p) { const j = this.jalan(p, p.q); return j ? `الصغرى: ${j[0].ayat}. الكبرى: ${j[1].ayat}.` : ''; }
};

/* Sebelas permainan tambahan mengikut nota: setiap tajuk mempunyai cara berfikir sendiri.
   Kontrak sama seperti permainan.js: jadual, semak, bina, main, kunci, serta kertas(p) -> [soalan, jawapan] untuk cetakan. */
{
const aras3 = (i, n) => n > 5 ? (i < 2 ? 2 : i >= n - 2 ? 4 : 3) : i === 0 ? 2 : i === n - 1 ? 4 : 3;
const senaraiTugas = (a, label, lebih) => a.map((m, i) => { const aras = aras3(i, a.length); return { ...m, ...lebih, aras, label: label(m), minta: aras !== 3 }; });
const tagS = (v, isi) => `<button type="button" class="tag-s" data-tag="${U.esc(v)}">${isi ?? U.t(v)}</button>`;
const dulang = a => `<div class="dulang">${a.join('')}</div>`;
const wajib = (a, kunci, nama) => a.flatMap((x, i) => kunci.filter(k => !x[k]).map(k => `${nama} baris ${i + 1}: ruangan "${k}" kosong.`));
const pecah = s => String(s || '').split('+').map(x => x.trim()).filter(Boolean);
// Pentas di kiri, langkah di kanan. lebar = pentas penuh di atas.
const meja = (k, kelas, pentas, jumlah) => {
  k.innerHTML = `<div class="makmal nota-g ${kelas}"><div class="pentas susun" id="pentas">${pentas}</div><div class="langkah" id="langkah"></div></div>`;
  const akar = U.$('.makmal', k), K = U.$('#langkah', k), P = U.$('#pentas', k);
  return { akar, K, P, langkah(n, tanya, isi, fn) { K.innerHTML = `<p class="kiraan">${L('Langkah {0} daripada {1}', n, jumlah)}</p><h2>${tanya}</h2>${isi}`; K.onclick = fn ? e => { const x = e.target.closest('[data-v]'); if (x && !x.disabled) fn(x.dataset.v, x); } : null; } };
};
const goyang = e => { if (!e) return; e.classList.remove('goncang'); void e.offsetWidth; e.classList.add('goncang'); Suara.main('pelik'); };
const kena = e => { if (!e) return; e.classList.remove('lompat'); void e.offsetWidth; e.classList.add('lompat'); Suara.main('lekat'); };
const SERET = () => L('Seret, atau ketik tag kemudian ketik sasarannya.');

/* 5. JEJAK — susun rantai sebab pada jalan */
Game.jejak = {
  nama: 'Jejak Sejarah', cara: 'Susun kad pada jalan. Setiap hentian mesti menyediakan sebab bagi hentian selepasnya.', terang: 'Pelajar menyusun tokoh atau peristiwa pada jalan mengikut rantai sebab, bukan menghafal tarikh.',
  jadual: {
    misi: { tajuk: 'Perjalanan', nota: 'Kod menghubungkan perjalanan dengan hentiannya.', medan: [['kod', 'Kod'], ['arahan', 'Arahan'], ['sebab', 'Penerangan']] },
    hentian: { tajuk: 'Hentian', nota: 'Tulis mengikut susunan yang betul. Permainan akan mengocoknya.', medan: [['kod', 'Kod'], ['nama', 'Nama (Arab)'], ['ms', 'Maksud atau peranan'], ['petunjuk', 'Petunjuk jika tersalah']] }
  },
  semak: t => t.misi.flatMap((m, i) => t.hentian.filter(h => h.kod === m.kod).length < 3 ? [`Perjalanan baris ${i + 1}: perlukan sekurang-kurangnya tiga hentian.`] : []),
  bina: t => senaraiTugas(t.misi.map(m => ({ ...m, q: t.hentian.filter(h => h.kod === m.kod) })), m => `Susun: ${m.arahan}`),
  main(k, p, c) {
    const kad = U.kocok(p.q), isi = p.q.map(() => null); let tamat = false;
    const m = meja(k, 'penuh', '<ol class="jalan-raya" id="jl"></ol>', 1);
    m.langkah(1, U.t(L(p.arahan)), `<p>${SERET()}</p><div class="dulang" id="kd"></div><button type="button" class="utama" id="uji">${L('Semak perjalanan')}</button>`);
    const lukis = () => {
      U.$('#jl', k).innerHTML = isi.map((x, i) => `<li><button type="button" class="hentian ${x ? 'isi' : ''}" data-i="${i}"><i>${i + 1}</i>${x ? U.t(x.nama) + maksud(x.ms) : `<small>${L('kosong')}</small>`}</button></li>`).join('');
      U.$('#kd', k).innerHTML = kad.filter(x => !isi.includes(x)).map(x => tagS(x.nama, U.t(x.nama) + maksud(x.ms))).join('') || `<p>${L('Semua kad sudah berada di jalan. Ketik satu hentian untuk mengeluarkan kadnya.')}</p>`;
    }; lukis();
    Seret(m.akar, { dari: '[data-tag]', ke: '.hentian', ketik: true, jatuh: (d, t) => { if (tamat) return; isi[+t.dataset.i] = kad.find(x => x.nama === d.dataset.tag); Suara.main('lekat'); setTimeout(lukis, 0); } });
    U.$('#jl', k).onclick = e => { const b = e.target.closest('[data-i]'); if (b && !tamat && isi[+b.dataset.i]) { isi[+b.dataset.i] = null; lukis(); } };
    U.$('#uji', k).onclick = () => {
      if (tamat) return; if (isi.includes(null)) return U.toast(L('Isi semua hentian dahulu.'));
      const i = isi.findIndex((x, n) => x !== p.q[n]); tamat = i < 0; U.$$('.hentian', k).forEach((b, n) => b.classList.toggle('betul-h', isi[n] === p.q[n]));
      if (tamat) Suara.main('jalan'); else goyang(U.$$('.hentian', k)[i]);
      c.cuba(tamat, isi.map(x => x.nama).join(' ← '), tamat ? '' : L('Hentian {0} belum tepat.', i + 1) + ' ' + L(p.q[i].petunjuk));
    };
  },
  kunci: p => p.q.map((x, i) => `${i + 1}. ${x.nama}`).join('  '),
  kertas(p) { return [`${L(p.arahan)} (${U.kocok(p.q).map(x => x.nama).join('، ')})`, this.kunci(p)]; }
};

/* 6. NERACA — nisbah kiri mesti sama dengan nisbah kanan */
Game.neraca = {
  nama: 'Neraca Nisbah', cara: 'Kenal pasti dahulu hubungan di sebelah kiri. Kemudian seret istilah yang memberikan hubungan sama di sebelah kanan, supaya neraca seimbang.', terang: 'Dua istilah diberi hubungannya. Pelajar mencari pasangan yang mempunyai hubungan sama supaya neraca seimbang.',
  jadual: { misi: { tajuk: 'Padanan', nota: 'أ : ب sama hubungannya dengan ج : د. Umpan dipisahkan dengan koma.', medan: [['a', 'أ'], ['b', 'ب'], ['c', 'ج'], ['d', 'د (jawapan)'], ['umpan', 'Umpan'], ['hubungan', 'Hubungan'], ['sebab', 'Penerangan']] } },
  semak: t => wajib(t.misi, ['a', 'b', 'c', 'd', 'umpan', 'hubungan'], 'Padanan'),
  bina: t => senaraiTugas(t.misi, m => `Seimbangkan: ${m.a} : ${m.b} = ${m.c} : ؟`, { semua: t.misi }),
  main(k, p, c) {
    const m = meja(k, 'neraca', `<div class="batang condong" id="btg"><div class="pinggan" dir="rtl">${U.t(p.a)}<b>:</b>${U.t(p.b)}</div><i></i><div class="pinggan" dir="rtl">${U.t(p.c)}<b>:</b><button type="button" class="slot" id="slot">؟</button></div></div><div class="tiang-n"></div>`, 2);
    let tahap = 1; const pil = U.kocok([p.hubungan, ...U.kocok(U.unik(p.semua.map(x => x.hubungan)).filter(x => x !== p.hubungan)).slice(0, 2)]);
    const dua = () => { tahap = 2; m.langkah(2, U.t(L('Apakah yang mempunyai hubungan sama dengan {0}?', p.c)), `<p>${SERET()}</p>${dulang(U.kocok([p.d, ...U.senarai(p.umpan)]).map(x => tagS(x)))}`); };
    m.langkah(1, U.t(L('Apakah hubungan {0} dengan {1}?', p.a, p.b)), `<div class="pilihan tegak">${pil.map(x => butang(x, U.t(L(x)))).join('')}</div>`, v => {
      if (v !== p.hubungan) return c.cuba(false, `Hubungan: ${v}`, L('Baca semula: "{0} … {1}". Masukkan hubungan pilihan anda di tengah. Adakah ayat itu benar?', p.a, p.b));
      c.catat(`✓ Hubungan: ${v}`); c.kosong(); dua();
    });
    Seret(m.akar, { dari: '[data-tag]', ke: '#slot', ketik: true, jatuh: d => {
      if (tahap !== 2) return; const v = d.dataset.tag, ok = v === p.d, s = U.$('#slot', k); s.innerHTML = U.t(v); U.$('#btg', k).classList.toggle('condong', !ok); if (ok) { tahap = 0; kena(s); } else goyang(s);
      c.cuba(ok, `${p.c} : ${v}`, L('Neraca masih condong. Hubungan di kiri ialah "{0}". Uji semula hubungan itu pada {1} dan {2}.', L(p.hubungan), p.c, v));
    } });
  },
  kunci: p => `${p.c} : ${p.d}`,
  kertas(p) { return [L('Lengkapkan nisbah dan nyatakan hubungannya: {0}', `${p.a} : ${p.b} = ${p.c} : ........`), `${p.d}. ${L(p.hubungan)}`]; }
};

/* 7. PINTU — setiap idrak melalui dua pintu */
Game.pintu = {
  nama: 'Pintu Idrak', cara: 'Hantar setiap idrak melalui dua pintu. Pintu pertama bertanya: adakah hukum? Pintu kedua bertanya: perlukah ia kepada fikir dan nazar?', terang: 'Setiap idrak diseret melalui dua pintu: ada hukum atau tidak, kemudian perlu nazar atau tidak.',
  jadual: { idrak: { tajuk: 'Idrak', nota: 'Kosongkan pintu kedua jika nota tidak menentukannya.', medan: [['ayat', 'Idrak (Arab)'], ['ms', 'Maksud'], ['jenis', 'Pintu 1', ['تصور', 'تصديق']], ['cara', 'Pintu 2', ['', 'ضروري', 'نظري']], ['sebab', 'Penerangan']] } },
  semak: t => wajib(t.idrak, ['ayat', 'jenis'], 'Idrak'),
  bina: t => senaraiTugas(t.idrak, m => `Kelaskan idrak: ${m.ayat}`),
  main(k, p, c) {
    const pintu = (v, isi) => `<button type="button" class="pintu" data-ke="${v}"><span>${U.t(v)}</span><small>${isi}</small></button>`;
    const m = meja(k, 'pintu-g', '<div class="dua-pintu" id="dp"></div>', p.cara ? 2 : 1); let tahap = 1;
    const satu = () => { U.$('#dp', k).innerHTML = pintu('تصور', L('tiada hukum')) + pintu('تصديق', L('ada hukum')); m.langkah(1, L('Adakah idrak ini mengandungi hukum: menetapkan atau menafikan?'), `<p>${SERET()}</p>${dulang([tagS(p.ayat, U.t(p.ayat) + maksud(p.ms))])}`); };
    const dua = () => { tahap = 2; U.$('#dp', k).innerHTML = pintu('ضروري', L('terus jelas')) + pintu('نظري', L('perlu fikir dan nazar')); m.langkah(2, L('Adakah anda perlu berfikir dan mencari dalil untuk mencapainya?'), `<ul class="bukti"><li>${U.t(p.jenis)}</li></ul>${dulang([tagS(p.ayat, U.t(p.ayat) + maksud(p.ms))])}`); };
    satu();
    Seret(m.akar, { dari: '[data-tag]', ke: '.pintu', ketik: true, jatuh: (d, t) => {
      const v = t.dataset.ke, mau = tahap === 1 ? p.jenis : p.cara; if (!tahap) return;
      if (v !== mau) { goyang(t); return c.cuba(false, v, tahap === 1 ? L(mau === 'تصور' ? 'Bolehkah seseorang berkata "benar" atau "dusta" kepada {0}? Jika tidak, belum ada hukum.' : 'Perhatikan: {0} sudah menetapkan atau menafikan sesuatu. Bolehkah ia dibenarkan atau didustakan?', p.ayat) : L(mau === 'ضروري' ? 'Adakah seseorang benar-benar memerlukan dalil untuk mencapai {0}?' : 'Jika {0} terus jelas, mengapa manusia membahaskan dan mencari dalilnya?', p.ayat)); }
      t.classList.add('terbuka'); Suara.main('lekat');
      if (tahap === 1 && p.cara) { c.catat('✓ ' + v); c.kosong(); tahap = 0; return setTimeout(dua, 700); }
      tahap = 0; c.cuba(true, v);
    } });
  },
  kunci: p => [p.jenis, p.cara].filter(Boolean).join(' '),
  kertas(p) { return [L(p.cara ? 'Kelaskan: تصور atau تصديق? ضروري atau نظري? ({0})' : 'Kelaskan: تصور atau تصديق? ({0})', p.ayat), this.kunci(p)]; }
};

/* 8. GUNTING — potong lafaz, periksa cebisannya */
Game.gunting = {
  nama: 'Gunting Lafaz', cara: 'Potong lafaz, kemudian periksa cebisannya. Adakah setiap cebisan masih menunjukkan sebahagian daripada makna yang dimaksudkan?', terang: 'Pelajar menggunting lafaz dan memeriksa sama ada juzuknya menunjukkan juzuk makna, kemudian menguji perkongsiannya.',
  jadual: { lafaz: { tajuk: 'Lafaz', nota: 'Tulis juzuk lafaz dengan tanda +, contohnya: عبد + الله. Isi كلي atau جزئي untuk lafaz مفرد sahaja.', medan: [['lafaz', 'Lafaz'], ['juzuk', 'Juzuk (+)'], ['konteks', 'Makna yang dimaksudkan'], ['jenis', 'Jenis', ['مفرد', 'مركب']], ['kongsi', 'Perkongsian', ['', 'كلي', 'جزئي']], ['sebab', 'Penerangan']] } },
  semak: t => [...wajib(t.lafaz, ['lafaz', 'jenis', 'konteks'], 'Lafaz'), ...t.lafaz.flatMap((x, i) => x.jenis === 'مركب' && pecah(x.juzuk).length < 2 ? [`Lafaz baris ${i + 1}: مركب memerlukan sekurang-kurangnya dua juzuk.`] : [])],
  bina: t => senaraiTugas(t.lafaz, m => `Gunting: ${m.lafaz} (${m.konteks})`),
  main(k, p, c) {
    const j = pecah(p.juzuk), n = p.kongsi ? 3 : 2, orang = ['manusia', 'zaid', 'manusia', 'zaid', 'manusia']; let tahap = 1;
    const m = meja(k, 'gunting-g', `<div class="pita" id="pita" dir="rtl"><span>${U.t(p.lafaz)}</span></div><p class="papan kecil-p">${U.t(L(p.konteks))}</p>`, n);
    m.langkah(1, U.t(L('Gunting {0} dan lihat cebisannya.', p.lafaz)), `<p>${SERET()}</p>${dulang([tagS('gunting', '<svg viewBox="0 0 60 40" width="60" aria-hidden="true"><path d="M20 12 58 32M20 28 58 8" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="12" cy="9" r="7" fill="none" stroke="#fff" stroke-width="4"/><circle cx="12" cy="31" r="7" fill="none" stroke="#fff" stroke-width="4"/></svg>' + L('Gunting'))])}`);
    const dua = () => { tahap = 2; m.langkah(2, L('Dalam makna yang dimaksudkan di sini, adakah setiap cebisan menunjukkan sebahagian daripada makna itu?'), `<div class="pilihan tegak">${butang('مركب', `<b>${L('Ya, setiap cebisan menyumbang maknanya')}</b><span>${U.t('مركب')}</span>`)}${butang('مفرد', `<b>${L('Tidak, lafaz ini menunjuk maknanya sekali gus')}</b><span>${U.t('مفرد')}</span>`)}</div>`, v => {
      if (v !== p.jenis) { goyang(U.$('#pita', k)); return c.cuba(false, v, L(p.jenis === 'مفرد' ? 'Baca semula makna yang dimaksudkan. Apabila anda memanggil {0} dalam makna ini, adakah cebisannya masih membawa makna sendiri?' : 'Cuba buang satu cebisan daripada {0}. Adakah sebahagian maknanya turut hilang?', p.lafaz)); }
      if (!p.kongsi) return c.cuba(true, v); c.catat('✓ ' + v); c.kosong(); tiga(); }); };
    const tiga = () => { tahap = 3; m.P.innerHTML = `<div class="ramai">${orang.map(o => `<span>${Lukis.svg(o)}</span>`).join('')}</div><p class="papan">${U.t(p.lafaz)}</p>`; m.langkah(3, U.t(L('Dengan memikirkan maknanya sahaja, bolehkah {0} dikenakan pada ramai individu?', p.lafaz)), `<div class="pilihan tegak">${butang('كلي', `<b>${L('Boleh, maknanya membenarkan perkongsian')}</b><span>${U.t('كلي')}</span>`)}${butang('جزئي', `<b>${L('Tidak, ia diletakkan untuk satu individu tertentu')}</b><span>${U.t('جزئي')}</span>`)}</div>`, v => v === p.kongsi ? (m.K.onclick = null, c.cuba(true, `${p.jenis}، ${v}`)) : c.cuba(false, v, L(p.kongsi === 'كلي' ? 'Jangan kira berapa yang wujud di luar. Adakah makna {0} sendiri menghalang adanya yang kedua?' : 'Dua orang boleh mempunyai nama sama, tetapi setiap penamaan ditujukan kepada siapa? Fikirkan tujuan {0} diletakkan.', p.lafaz))); };
    Seret(m.akar, { dari: '[data-tag]', ke: '#pita', ketik: true, jatuh: () => { if (tahap !== 1) return; tahap = 0; Suara.main('lekat'); const x = U.$('#pita', k); x.innerHTML = (j.length > 1 ? j : [p.lafaz]).map(s => `<span>${U.t(s)}</span>`).join(''); x.classList.add('terpotong'); c.catat(`Gunting: ${j.join(' + ') || p.lafaz}`); setTimeout(dua, 700); } });
  },
  kunci: p => [p.jenis, p.kongsi].filter(Boolean).join('، '),
  kertas(p) { return [L(p.kongsi ? 'مفرد atau مركب? Jika مفرد, كلي atau جزئي? {0} ({1})' : 'مفرد atau مركب? {0} ({1})', p.lafaz, L(p.konteks)), this.kunci(p)]; }
};

/* 9. ANGKAT — siapa yang memikul hukum itu? */
const PIKUL = { 'الكلية': 'Setiap seorang, satu demi satu', 'الكل': 'Semua bersama, sebagai satu kumpulan', 'الجزئية': 'Sebahagian sahaja', 'الجزء': 'Satu juzuk yang membina keseluruhan' };
Game.angkat = {
  nama: 'Pikul Hukum', cara: 'Setiap ayat membawa satu hukum. Tentukan siapa yang memikulnya: setiap individu, kumpulan, sebahagian, atau satu juzuk.', terang: 'Pelajar menentukan siapa yang memikul hukum dalam ayat, kemudian menamakannya: الكل, الكلية, الجزئية atau الجزء.',
  jadual: { ayat: { tajuk: 'Ayat', nota: 'Setiap baris ialah satu cabaran.', medan: [['ayat', 'Ayat (Arab)'], ['ms', 'Maksud'], ['jenis', 'Jenis', Object.keys(PIKUL)], ['sebab', 'Penerangan']] } },
  semak: t => wajib(t.ayat, ['ayat', 'jenis'], 'Ayat'),
  bina: t => senaraiTugas(t.ayat, m => `Siapa memikul hukum: ${m.ayat}`),
  main(k, p, c) {
    const pasak = Array.from({ length: 5 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
    const m = meja(k, 'angkat-g', `<button type="button" class="beban" id="beban">${U.t('الحكم')}</button><div class="pasak" id="psk">${pasak}</div><p class="papan ayat-p">${U.t(p.ayat)}${maksud(p.ms)}</p>`, 2); let tahap = 1;
    m.langkah(1, L('Siapa yang memikul hukum dalam ayat ini?'), `<p>${SERET()}</p>${dulang(U.kocok(Object.keys(PIKUL)).map(x => tagS(x, L(PIKUL[x]))))}`);
    Seret(m.akar, { dari: '[data-tag]', ke: '#beban', ketik: true, jatuh: d => {
      if (tahap !== 1) return; const v = d.dataset.tag, ok = v === p.jenis; m.P.dataset.pikul = v; m.P.classList.toggle('terangkat', ok);
      if (!ok) { goyang(U.$('#beban', k)); return c.cuba(false, PIKUL[v], L({ 'الكلية': 'Ambil seorang sahaja, kemudian baca semula hukum itu untuk orang tersebut. Adakah ia masih benar?', 'الكل': 'Adakah ayat ini memerlukan mereka berkumpul, atau hukumnya sudah benar tanpa berkumpul?', 'الجزئية': 'Adakah ayat ini berkata "sebahagian"? Semak siapa yang tidak termasuk.', 'الجزء': 'Juzuk ialah bahan yang membina keseluruhan. Adakah ayat ini menyebut bahan, atau menyebut individu?' }[v])); }
      tahap = 0; kena(U.$('#beban', k)); c.catat('✓ ' + PIKUL[v]); c.kosong();
      setTimeout(() => m.langkah(2, L('Apakah istilah mantiq bagi keadaan ini?'), `<ul class="bukti"><li>${L(PIKUL[p.jenis])}</li></ul><div class="pilihan">${Object.keys(PIKUL).map(x => butang(x, U.t(x))).join('')}</div>`, v => v === p.jenis ? (m.K.onclick = null, c.cuba(true, v)) : c.cuba(false, v, L('Bandingkan {0} dengan bukti anda di atas. Adakah kedua-duanya sepadan?', v))), 700);
    } });
  },
  kunci: p => `${p.jenis}. ${L(PIKUL[p.jenis])}`,
  kertas(p) { return [L('Hukum ini dipikul oleh siapa? Namakan istilahnya: {0}', p.ayat), this.kunci(p)]; }
};

/* 10. MAHKAMAH — cap ayat yang boleh diadili */
const NAMA_Q = ['مقدمة', 'دعوى', 'مطلوب', 'نتيجة'];
Game.mahkamah = {
  nama: 'Meja Hakim', cara: 'Setiap ayat datang ke meja anda. Cap ayat yang boleh dinilai benar atau dusta, kemudian namakannya mengikut tugasnya.', terang: 'Pelajar mengecap ayat: boleh dinilai صدق dan كذب atau tidak. Kemudian mereka menamakan قضية itu mengikut tugasnya.',
  jadual: { ayat: { tajuk: 'Ayat', nota: 'Isi "Nama" dan "Situasi" hanya jika anda mahu pelajar menamakan tugas قضية itu.', medan: [['ayat', 'Ayat (Arab)'], ['ms', 'Maksud'], ['qadiyyah', 'قضية?', ['ya', 'tidak']], ['nama', 'Nama', ['', ...NAMA_Q]], ['situasi', 'Situasi'], ['sebab', 'Penerangan']] } },
  semak: t => [...wajib(t.ayat, ['ayat', 'qadiyyah'], 'Ayat'), ...t.ayat.flatMap((x, i) => x.nama && !x.situasi ? [`Ayat baris ${i + 1}: tulis situasinya.`] : [])],
  bina: t => senaraiTugas(t.ayat, m => `Adili: ${m.ayat}${m.situasi ? ` (${m.situasi})` : ''}`),
  main(k, p, c) {
    const m = meja(k, 'mahkamah-g', `<button type="button" class="dokumen" id="dok">${U.t(p.ayat)}${maksud(p.ms)}<em id="cap"></em></button>`, p.nama ? 2 : 1); let tahap = 1;
    m.langkah(1, L('Bolehkah ayat ini dinilai benar atau dusta?'), `<p>${SERET()}</p>${dulang([tagS('ya', U.t('قضية') + `<small>${L('boleh benar, boleh dusta')}</small>`), tagS('tidak', U.t('ليس بقضية') + `<small>${L('tidak boleh dinilai begitu')}</small>`)])}`);
    Seret(m.akar, { dari: '[data-tag]', ke: '#dok', ketik: true, jatuh: d => {
      if (tahap !== 1) return; const v = d.dataset.tag, ok = v === p.qadiyyah, cap = U.$('#cap', k); cap.innerHTML = U.t(v === 'ya' ? 'قضية' : 'ليس بقضية'); cap.className = ok ? 'sah' : 'batal';
      if (!ok) { goyang(U.$('#dok', k)); return c.cuba(false, v === 'ya' ? 'قضية' : 'ليس بقضية', L(v === 'ya' ? 'Cuba jawab ayat ini dengan "itu benar" atau "itu dusta". Adakah jawapan anda masuk akal?' : 'Yang dinilai ialah sama ada ayat itu boleh dibenarkan atau didustakan, bukan sama ada ia benar pada hakikatnya.')); }
      tahap = 0; kena(U.$('#dok', k)); if (!p.nama) return c.cuba(true, v === 'ya' ? 'قضية' : 'ليس بقضية'); c.catat('✓ قضية'); c.kosong();
      setTimeout(() => m.langkah(2, L('Apakah nama قضية ini dalam situasi berikut?'), `<blockquote>${U.t(L(p.situasi))}</blockquote><div class="pilihan">${NAMA_Q.map(x => butang(x, U.t(x))).join('')}</div>`, x => x === p.nama ? (m.K.onclick = null, c.cuba(true, x)) : c.cuba(false, x, L({ 'مقدمة': 'مقدمة ialah juzuk dalam qiyas. Adakah ayat ini sedang membina qiyas, atau ia menunggu dalil?', 'دعوى': 'دعوى masih memerlukan dalil. Adakah dalilnya belum disebut dalam situasi ini?', 'مطلوب': 'مطلوب ialah nama ketika kita mula mencari dalilnya. Adakah itu yang sedang berlaku?', 'نتيجة': 'نتيجة keluar selepas dalil lengkap. Adakah dalil sudah selesai di sini?' }[x]))), 700);
    } });
  },
  kunci: p => p.qadiyyah === 'ya' ? ['قضية', p.nama].filter(Boolean).join('، ') : 'ليس بقضية',
  kertas(p) { return [`${L('Adakah ini قضية? {0}', p.ayat)}${p.nama ? ' ' + L('Namakannya dalam situasi ini: {0}', L(p.situasi)) : ''}`, this.kunci(p)]; }
};

/* 11. KERETA API — setiap gerabak ada tugas */
const BHG = ['السور', 'الموضوع', 'الرابطة', 'المحمول'], KAM = ['شخصية', 'كلية', 'جزئية', 'مهملة'], KAYF = ['موجبة', 'سالبة'];
Game.keretapi = {
  nama: 'Kereta Api Qadiyyah', cara: 'Setiap gerabak membawa satu bahagian ayat. Lekatkan tugasnya, kemudian tetapkan كم dan كيف supaya kereta api bergerak.', terang: 'Pelajar melabel gerabak ayat dengan السور, الموضوع, الرابطة dan المحمول, kemudian menentukan كم dan كيف.',
  jadual: { ayat: { tajuk: 'Ayat', nota: 'Pecahkan ayat dan tugasnya dengan tanda +, contohnya: كل + إنسان + حيوان dan السور + الموضوع + المحمول.', medan: [['juzuk', 'Gerabak (+)'], ['tugas', 'Tugas (+)'], ['kam', 'كم', KAM], ['kayf', 'كيف', KAYF], ['sebab', 'Penerangan']] } },
  semak: t => [...wajib(t.ayat, ['juzuk', 'tugas', 'kam', 'kayf'], 'Ayat'), ...t.ayat.flatMap((x, i) => { const a = pecah(x.juzuk), b = pecah(x.tugas); return a.length !== b.length || a.length < 2 ? [`Ayat baris ${i + 1}: bilangan gerabak dan tugas mesti sama.`] : b.some(y => !BHG.includes(y)) ? [`Ayat baris ${i + 1}: tugas mestilah ${BHG.join('، ')}.`] : []; })],
  bina: t => senaraiTugas(t.ayat, m => `Bongkar qadiyyah: ${pecah(m.juzuk).join(' ')}`),
  main(k, p, c) {
    const j = pecah(p.juzuk), g = pecah(p.tugas), isi = j.map(() => ''); let tahap = 1, kam = '', kayf = '';
    const m = meja(k, 'penuh keretapi-g', '<div class="rel" id="rel" dir="rtl"></div>', 2);
    const lukis = () => U.$('#rel', k).innerHTML = `<i class="kepala-k"></i>` + j.map((x, i) => `<button type="button" class="gerabak ${isi[i] ? 'isi' : ''}" data-i="${i}"><b>${U.t(x)}</b><small>${isi[i] ? U.t(isi[i]) : '؟'}</small></button>`).join(''); lukis();
    m.langkah(1, L('Apakah tugas setiap gerabak?'), `<p>${SERET()}</p>${dulang(BHG.map(x => tagS(x)))}<button type="button" class="utama" id="uji">${L('Semak gerabak')}</button>`);
    Seret(m.akar, { dari: '[data-tag]', ke: '.gerabak', ketik: true, jatuh: (d, t) => { if (tahap !== 1) return; const v = d.dataset.tag, lama = isi.indexOf(v); if (lama > -1) isi[lama] = ''; isi[+t.dataset.i] = v; Suara.main('lekat'); setTimeout(lukis, 0); } });
    U.$('#uji', k).onclick = () => {
      if (isi.includes('')) return U.toast(L('Lekatkan tugas pada semua gerabak dahulu.')); const i = isi.findIndex((x, n) => x !== g[n]), jw = j.map((x, n) => `${x}: ${isi[n]}`).join('، ');
      if (i > -1) { goyang(U.$$('.gerabak', k)[i]); return c.cuba(false, jw, L({ 'السور': 'Gerabak "{0}" menerangkan berapa banyak individu yang dihukum.', 'الموضوع': 'Gerabak "{0}" ialah perkara yang dihukum. Susunan sebutan tidak mengubah tugasnya.', 'الرابطة': 'Gerabak "{0}" hanya menyambungkan dua pihak. Ia bukan yang dihukum dan bukan hukumnya.', 'المحمول': 'Gerabak "{0}" ialah hukum yang dibebankan pada pihak yang satu lagi.' }[g[i]], j[i])); }
      c.catat('✓ ' + jw); c.kosong(); tahap = 2;
      m.langkah(2, L('Tetapkan كم dan كيف qadiyyah ini.'), `<div class="pilihan" id="km">${KAM.map(x => butang(x, U.t(x))).join('')}</div><div class="pilihan" id="ky">${KAYF.map(x => butang(x, U.t(x))).join('')}</div><button type="button" class="utama" id="grk">${L('Gerakkan kereta api')}</button>`);
      U.$('#km', k).onclick = e => { const b = e.target.closest('[data-v]'); if (b) { kam = b.dataset.v; pilihSatu(U.$('#km', k), b); } }; U.$('#ky', k).onclick = e => { const b = e.target.closest('[data-v]'); if (b) { kayf = b.dataset.v; pilihSatu(U.$('#ky', k), b); } };
      U.$('#grk', k).onclick = () => { if (tahap !== 2) return; if (!kam || !kayf) return U.toast(L('Pilih كم dan كيف.')); const ok = kam === p.kam && kayf === p.kayf; if (ok) { tahap = 0; U.$('#rel', k).classList.add('bergerak'); Suara.main('jalan'); } else goyang(U.$('#rel', k));
        c.cuba(ok, `${kam} ${kayf}`, kam !== p.kam ? L('Lihat الموضوع semula: adakah ia individu tertentu, atau kulli? Jika kulli, adakah سور menyatakan jumlahnya?') : L('Lihat hubungan dua pihak: adakah hukum itu ditetapkan atau dinafikan?')); };
    };
  },
  kunci: p => `${pecah(p.juzuk).map((x, i) => `${x}: ${pecah(p.tugas)[i]}`).join('، ')}. ${p.kam} ${p.kayf}`,
  kertas(p) { return [L('Tentukan bahagian-bahagiannya, kemudian nyatakan كم dan كيف: {0}', pecah(p.juzuk).join(' ')), this.kunci(p)]; }
};

/* 12. SUIS — ikatan dua qadiyyah */
const ALAQAH = { 'السببية': 'Yang pertama menjadi sebab yang kedua', 'المسبَّبية': 'Yang pertama ialah akibat yang kedua', 'مسبَّبان عن شيء آخر': 'Kedua-duanya akibat satu sebab lain', 'التضايف': 'Setiap satu difahami bersama pasangannya', 'لا علاقة': 'Tiada ikatan yang mewajibkan' };
const MUSTAHIL = { 'مانعة جمع': ['11'], 'مانعة خلو': ['00'], 'مانعة جمع وخلو': ['11', '00'] }, JSY = ['اللزومية', 'الاتفاقية', ...Object.keys(MUSTAHIL)];
Game.suis = {
  nama: 'Papan Suis', cara: 'Dua qadiyyah menjadi dua lampu. Uji ikatannya: adakah satu mewajibkan yang lain, atau adakah kedua-duanya saling menolak?', terang: 'Dua bahagian الشرطية menjadi dua lampu. Pelajar mencari علاقة, atau menguji keadaan yang mustahil, sebelum menamakan jenisnya.',
  jadual: { ayat: { tajuk: 'Syartiyyah', nota: 'Isi علاقة untuk المتصلة sahaja.', medan: [['ayat', 'Ayat (Arab)'], ['a', 'Bahagian pertama'], ['b', 'Bahagian kedua'], ['jenis', 'Jenis', JSY], ['alaqah', 'علاقة', ['', ...Object.keys(ALAQAH)]], ['sebab', 'Penerangan']] } },
  semak: t => [...wajib(t.ayat, ['ayat', 'a', 'b', 'jenis'], 'Syartiyyah'), ...t.ayat.flatMap((x, i) => !MUSTAHIL[x.jenis] && !x.alaqah ? [`Syartiyyah baris ${i + 1}: pilih علاقة.`] : [])],
  bina: t => senaraiTugas(t.ayat, m => `Uji ikatan: ${m.ayat}`),
  main(k, p, c) {
    const mun = MUSTAHIL[p.jenis], lampu = (x, i) => `<div class="lampu-s"><i></i>${U.t(x)}</div>${i ? '' : `<button type="button" class="wayar" id="wayar">${mun ? U.t('إما … أو') : '؟'}</button>`}`;
    const m = meja(k, 'suis-g', `<p class="papan ayat-p">${U.t(p.ayat)}</p><div class="litar" dir="rtl">${[p.a, p.b].map(lampu).join('')}</div>`, 2); let tahap = 1;
    const nama = a => { tahap = 2; m.langkah(2, L('Berdasarkan ujian anda, apakah jenis syartiyyah ini?'), `<div class="pilihan">${a.map(x => butang(x, U.t(x))).join('')}</div>`, v => v === p.jenis ? (m.K.onclick = null, m.P.classList.add('menyala'), c.cuba(true, v)) : c.cuba(false, v, L(mun ? 'جمع bermaksud kedua-duanya benar. خلو bermaksud kedua-duanya dusta. Yang manakah mustahil dalam jadual anda?' : 'Yang membezakan اللزومية daripada الاتفاقية ialah علاقة. Apakah yang anda temui tadi?'))); };
    if (mun) {
      const S = { 11: ['✓', '✓'], 10: ['✓', '✗'], '01': ['✗', '✓'], '00': ['✗', '✗'] }, isi = {}, ada = x => mun.includes(x) ? 'mustahil' : 'mungkin';
      m.langkah(1, L('Uji empat keadaan. Yang manakah mungkin berlaku, dan yang manakah mustahil?'), `<div class="gulung"><table class="uji-t"><thead><tr><th>${U.t(p.a)}</th><th>${U.t(p.b)}</th><th></th></tr></thead><tbody>${['11', '10', '01', '00'].map(x => `<tr data-r="${x}"><td class="t${x[0]}">${L(x[0] === '1' ? 'benar' : 'dusta')}</td><td class="t${x[1]}">${L(x[1] === '1' ? 'benar' : 'dusta')}</td><td><div class="pilihan">${butang(x + 'mungkin', L('Mungkin'))}${butang(x + 'mustahil', L('Mustahil'))}</div></td></tr>`).join('')}</tbody></table></div><button type="button" class="utama" id="uji">${L('Semak ujian')}</button>`, (v, b) => { isi[v.slice(0, 2)] = v.slice(2); pilihSatu(b.parentElement, b); });
      U.$('#uji', k).onclick = e => { e.stopPropagation(); const r = ['11', '10', '01', '00']; if (r.some(x => !isi[x])) return U.toast(L('Tentukan keempat-empat keadaan.')); const x = r.find(y => isi[y] !== ada(y)), jw = r.map(y => S[y].join('') + ' ' + isi[y]).join('، ');
        if (x) { goyang(U.$('.litar', k)); return c.cuba(false, jw, L('Semak keadaan ini: "{0}" {1}, "{2}" {3}. Bolehkah anda memberikan satu contoh sebenar?', p.a, L(x[0] === '1' ? 'benar' : 'dusta'), p.b, L(x[1] === '1' ? 'benar' : 'dusta'))); } c.catat('✓ ' + jw); c.kosong(); nama(Object.keys(MUSTAHIL)); };
    } else {
      m.langkah(1, L('Apakah ikatan antara dua bahagian ini?'), `<p>${SERET()}</p>${dulang(Object.keys(ALAQAH).map(x => tagS(x, U.t(x) + `<small>${L(ALAQAH[x])}</small>`)))}`);
      Seret(m.akar, { dari: '[data-tag]', ke: '#wayar', ketik: true, jatuh: d => { if (tahap !== 1) return; const v = d.dataset.tag, ok = v === p.alaqah, w = U.$('#wayar', k); w.innerHTML = U.t(v); if (!ok) { goyang(w); return c.cuba(false, v, L('Uji ikatan ini: "{0}" dan "{1}". Yang manakah menyebabkan yang mana, atau adakah sebabnya di tempat lain?', p.a, p.b)); } tahap = 0; kena(w); c.catat('✓ ' + v); c.kosong(); setTimeout(() => nama(['اللزومية', 'الاتفاقية']), 700); } });
    }
  },
  kunci: p => `${p.jenis}${p.alaqah ? ` (${p.alaqah})` : ''}`,
  kertas(p) { return [L(p.alaqah ? 'Nyatakan علاقة dan jenis المتصلة ini: {0}' : 'Bolehkah kedua-duanya benar? Bolehkah kedua-duanya dusta? Namakan jenis المنفصلة ini: {0}', p.ayat), this.kunci(p)]; }
};

/* Lapan bentuk qadiyyah hamliyyah, dibina daripada الموضوع dan المحمول */
const Q8 = KAM.flatMap(a => KAYF.map(b => `${a} ${b}`));
const ayatQ = (j, m, h, al = 'ال') => ({ 'شخصية موجبة': `${m} ${h}`, 'شخصية سالبة': `${m} ليس ب${h}`, 'كلية موجبة': `كل ${m} ${h}`, 'كلية سالبة': `لا شيء من ${al}${m} ب${h}`, 'جزئية موجبة': `بعض ${al}${m} ${h}`, 'جزئية سالبة': `ليس بعض ${al}${m} ب${h}`, 'مهملة موجبة': `${al}${m} ${h}`, 'مهملة سالبة': `${al}${m} ليس ب${h}` }[j]);
const NAQID = { 'شخصية موجبة': ['شخصية سالبة'], 'شخصية سالبة': ['شخصية موجبة'], 'كلية موجبة': ['جزئية سالبة'], 'كلية سالبة': ['جزئية موجبة'], 'جزئية موجبة': ['كلية سالبة'], 'جزئية سالبة': ['كلية موجبة'], 'مهملة موجبة': ['كلية سالبة', 'مهملة سالبة'], 'مهملة سالبة': ['كلية موجبة', 'مهملة موجبة'] };
const AKS = { 'شخصية موجبة': ['جزئية موجبة'], 'شخصية سالبة': ['كلية سالبة'], 'كلية موجبة': ['جزئية موجبة'], 'كلية سالبة': ['كلية سالبة'], 'جزئية موجبة': ['جزئية موجبة'], 'جزئية سالبة': [], 'مهملة موجبة': ['جزئية موجبة', 'مهملة موجبة'], 'مهملة سالبة': [] };
const jadualQ = nota => ({ ayat: { tajuk: 'Qadiyyah', nota, medan: [['mawdu', 'الموضوع (tanpa ال)'], ['mahmul', 'المحمول (tanpa ال)'], ['jenis', 'Jenis', Q8], ['sebab', 'Penerangan']] } });

/* 13. CERMIN — naqid: satu benar, satu dusta, sentiasa */
Game.cermin = {
  nama: 'Cermin Naqid', cara: 'Bina ayat di dalam cermin supaya ia sentiasa berlawanan dengan ayat asal: jika satu benar, yang satu lagi pasti dusta.', terang: 'Pelajar menetapkan كم dan كيف dalam cermin sehingga dua ayat tidak mungkin benar bersama atau dusta bersama.',
  jadual: jadualQ('Ayat dibina secara automatik daripada jenisnya, contohnya: إنسان, حيوان, كلية موجبة menjadi كل إنسان حيوان.'),
  semak: t => wajib(t.ayat, ['mawdu', 'mahmul', 'jenis'], 'Qadiyyah'),
  bina: t => senaraiTugas(t.ayat, m => `Naqid bagi: ${ayatQ(m.jenis, m.mawdu, m.mahmul)}`),
  main(k, p, c) {
    const asal = ayatQ(p.jenis, p.mawdu, p.mahmul), al = p.jenis.startsWith('شخصية') ? '' : 'ال'; let kam = '', kayf = '', tamat = false;
    const m = meja(k, 'cermin-g', `<p class="papan ayat-p">${U.t(asal)}</p><button type="button" class="cermin" id="crm"></button>`, 1);
    const lukis = () => U.$('#crm', k).innerHTML = kam && kayf ? U.t(ayatQ(`${kam} ${kayf}`, p.mawdu, p.mahmul, al)) : `<small>${[kam, kayf].filter(Boolean).map(x => U.t(x)).join(' + ') || L('Cermin masih kosong')}</small>`; lukis();
    const sah = p.jenis.startsWith('شخصية') ? KAM : KAM.filter(x => x !== 'شخصية');
    m.langkah(1, L('Bina naqidnya: seret satu كم dan satu كيف ke dalam cermin.'), `${dulang(sah.map(x => tagS(x)))}${dulang(KAYF.map(x => tagS(x)))}<button type="button" class="utama" id="uji">${L('Uji cermin')}</button>`);
    Seret(m.akar, { dari: '[data-tag]', ke: '#crm', ketik: true, jatuh: d => { if (tamat) return; const v = d.dataset.tag; KAM.includes(v) ? kam = v : kayf = v; Suara.main('lekat'); m.P.classList.remove('retak'); lukis(); } });
    // Tiga dunia: semua M ialah H, sebahagian sahaja, tiada langsung
    const benar = j => ({ 'كلية موجبة': 'a', 'كلية سالبة': 'c', 'جزئية موجبة': 'ab', 'جزئية سالبة': 'bc', 'مهملة موجبة': 'ab', 'مهملة سالبة': 'bc', 'شخصية موجبة': 'a', 'شخصية سالبة': 'c' }[j]);
    U.$('#uji', k).onclick = () => {
      if (tamat) return; if (!kam || !kayf) return U.toast(L('Pilih كم dan كيف.')); const j = `${kam} ${kayf}`, ok = NAQID[p.jenis].includes(j); tamat = ok; m.P.classList.toggle('retak', !ok); ok ? kena(U.$('#crm', k)) : goyang(U.$('#crm', k));
      const A = benar(p.jenis), B = benar(j), du = p.jenis.startsWith('شخصية') ? 'ac' : 'abc', dua = [...du].find(x => A.includes(x) && B.includes(x)), tiada = [...du].find(x => !A.includes(x) && !B.includes(x));
      const dunia = x => L({ a: 'setiap {0} ialah {1}', b: 'sebahagian {0} ialah {1} dan sebahagian lagi bukan', c: 'tiada satu pun {0} yang {1}' }[x], p.mawdu, p.mahmul);
      c.cuba(ok, ayatQ(j, p.mawdu, p.mahmul, al), kam === 'مهملة' && p.jenis.startsWith('كلية') ? L('المهملة tidak menyebut jumlah, maka lawannya tidak jelas. Pilih كم yang mempunyai سور.') : p.jenis.startsWith('شخصية') && kam !== 'شخصية' ? L('الموضوع ialah individu tertentu, maka tiada كم untuk diubah. Hanya كيف yang bertukar.') : dua ? L('Cermin retak: bayangkan {0}. Kedua-dua ayat menjadi benar serentak.', dunia(dua)) : L('Cermin retak: bayangkan {0}. Kedua-dua ayat menjadi dusta serentak.', dunia(tiada || 'b')));
    };
  },
  kunci: p => NAQID[p.jenis].map(j => ayatQ(j, p.mawdu, p.mahmul)).join(' / '),
  kertas(p) { return [L('Tulis naqidnya: {0}', ayatQ(p.jenis, p.mawdu, p.mahmul)), this.kunci(p)]; }
};

/* 14. PUSING — tukar tempat, kekalkan kebenaran */
Game.pusing = {
  nama: 'Meja Putar', cara: 'Putarkan ayat supaya المحمول menjadi الموضوع. Kemudian cari bentuk yang pasti benar setiap kali ayat asal benar. Ada ayat yang tidak boleh diputar.', terang: 'Pelajar menukar tempat الموضوع dan المحمول, kemudian mencari عكس yang kekal benar, atau membuktikan ia لا ينعكس.',
  jadual: jadualQ('Bagi شخصية, gunakan محمول yang kulli, contohnya: محمد, إنسان.'),
  semak: t => wajib(t.ayat, ['mawdu', 'mahmul', 'jenis'], 'Qadiyyah'),
  bina: t => senaraiTugas(t.ayat, m => `'Aks bagi: ${ayatQ(m.jenis, m.mawdu, m.mahmul)}`),
  main(k, p, c) {
    const { mawdu: M, mahmul: H, jenis } = p, asal = ayatQ(jenis, M, H), kayf = jenis.split(' ')[1]; let tahap = 1;
    const m = meja(k, 'pusing-g', `<p class="papan ayat-p">${U.t(asal)}</p><div class="putar" id="ptr" dir="rtl"><button type="button" class="kerusi" data-tag="m"><b>${U.t(M)}</b></button><button type="button" class="kerusi" data-ke="h"><b>${U.t(H)}</b></button></div><div class="label-p" dir="rtl"><span>${U.t('الموضوع')}</span><span>${U.t('المحمول')}</span></div>`, 2);
    m.langkah(1, L('Putarkan meja.'), `<p>${U.t(L('Seret {0} ke tempat {1}, atau ketik kedua-duanya.', M, H))}</p>`);
    const nama = p.jenis.startsWith('مهملة') ? [...Q8.slice(2, 6), `مهملة ${kayf}`] : Q8.slice(2, 6);
    const dua = () => { tahap = 2; m.langkah(2, L('Jika ayat asal benar, ayat baharu yang manakah pasti benar juga?'), `<div class="pilihan tegak">${nama.map(j => butang(j, `<b>${U.t(ayatQ(j, H, M))}</b>`)).join('')}${butang('tiada', `<b>${L('Tiada yang pasti benar')}</b><span>${U.t('لا ينعكس')}</span>`)}</div>`, v => {
      const ok = v === 'tiada' ? !AKS[jenis].length : AKS[jenis].includes(v), jw = v === 'tiada' ? 'لا ينعكس' : ayatQ(v, H, M);
      if (ok) { m.K.onclick = null; m.P.classList.add('menyala'); return c.cuba(true, jw); } goyang(U.$('.papan', k));
      c.cuba(false, jw, v === 'tiada' ? L('Yang tidak boleh diputar ialah ayat yang mengumpulkan dua خسة: الجزئية dan السلب. Adakah kedua-duanya ada di sini?') : v.split(' ')[1] !== kayf ? L('الكيف mesti kekal. Ayat asal {0}, tetapi pilihan anda {1}.', kayf, v.split(' ')[1]) : !AKS[jenis].length ? L('Kadangkala ia benar, tetapi tidak semestinya. Cuba terbalikkan: jika {0} lebih umum daripada {1}, adakah "{2}" masih benar?', M, H, jw) : v === 'كلية موجبة' ? L('Cari satu {0} yang bukan {1}. Jika ada, ayat baharu ini dusta walaupun asalnya benar.', H, M) : L('Ayat itu benar, tetapi lebih lemah daripada yang boleh dibuktikan. Asalnya menafikan semua; adakah penafian itu berkurang apabila diputar?'));
    }); };
    Seret(m.akar, { dari: '[data-tag]', ke: '[data-ke]', ketik: true, jatuh: () => { if (tahap !== 1) return; tahap = 0; Suara.main('lekat'); U.$('#ptr', k).classList.add('berpusing'); c.catat(`Putar: ${M} ↔ ${H}`); setTimeout(dua, 900); } });
  },
  kunci: p => AKS[p.jenis].map(j => ayatQ(j, p.mahmul, p.mawdu)).join(' / ') || 'لا ينعكس',
  kertas(p) { return [L('Tulis عكس مستوي, atau tulis لا ينعكس: {0}', ayatQ(p.jenis, p.mawdu, p.mahmul)), this.kunci(p)]; }
};

/* 15. KUNCI — لكن membuka pintu natijah, atau tidak */
const HASIL = { 'متصلة': { a: 'b', nb: 'na' }, 'حقيقية': { a: 'nb', b: 'na', na: 'b', nb: 'a' }, 'مانعة جمع': { a: 'nb', b: 'na' }, 'مانعة خلو': { na: 'b', nb: 'a' } }, LAWAN = { a: 'na', na: 'a', b: 'nb', nb: 'b' };
Game.kunci = {
  nama: 'Pintu Natijah', cara: 'Ayat syarat ialah pintu, dan لكن ialah tangan yang memutarnya. Pilih kunci natijah yang pasti membuka pintu, atau buktikan ia عقيم.', terang: 'Pelajar menerima الشرطية dan satu استثناء dengan لكن, kemudian memilih natijah yang pasti atau membuktikan ia عقيم.',
  jadual: { misi: { tajuk: 'Qiyas istithna\'i', nota: 'Isi dua bahagian dan naqidnya. "لكن" menunjukkan bahagian yang ditetapkan: a, na, b atau nb.', medan: [['ayat', 'Ayat syarat'], ['jenis', 'Jenis', Object.keys(HASIL)], ['a', 'a'], ['na', 'Naqid a (na)'], ['b', 'b'], ['nb', 'Naqid b (nb)'], ['lakin', 'لكن', ['a', 'na', 'b', 'nb']], ['sebab', 'Penerangan']] } },
  semak: t => wajib(t.misi, ['ayat', 'jenis', 'a', 'na', 'b', 'nb', 'lakin'], 'Qiyas'),
  bina: t => senaraiTugas(t.misi, m => `${m.ayat}، لكنه ${m[m.lakin]}`),
  main(k, p, c) {
    const m = meja(k, 'kunci-g', `<p class="papan ayat-p">${U.t(p.ayat)}</p><p class="papan ayat-p lakin">${U.t(`لكنه ${p[p.lakin]}`)}</p><button type="button" class="pintu-b" id="pb"><i></i></button>`, 1), mau = HASIL[p.jenis][p.lakin] || 'aqim'; let tamat = false;
    const lain = p.lakin.endsWith('a') ? ['b', 'nb'] : ['a', 'na'];
    m.langkah(1, L('Apakah natijah yang pasti?'), `<p>${SERET()}</p>${dulang(U.kocok([...lain.map(x => tagS(x, U.t(p[x]))), tagS('aqim', U.t('عقيم') + `<small>${L('tiada natijah yang pasti')}</small>`)]))}`);
    Seret(m.akar, { dari: '[data-tag]', ke: '#pb', ketik: true, jatuh: d => {
      if (tamat) return; const v = d.dataset.tag, ok = v === mau, b = U.$('#pb', k); tamat = ok; b.className = 'pintu-b ' + (ok ? v === 'aqim' ? 'terkunci' : 'terbuka' : ''); ok ? kena(b) : goyang(b);
      c.cuba(ok, v === 'aqim' ? 'عقيم' : p[v], v === 'aqim' ? L('Cuba bayangkan "{0}" bersama "{1}". Adakah ayat syarat membenarkannya?', p[p.lakin], p[LAWAN[mau]]) : mau === 'aqim' ? L('Belum pasti. "{0}" bersama "{1}" masih mungkin tanpa melanggar ayat syarat.', p[p.lakin], p[LAWAN[v]]) : L('Bacalah semula ayat syarat. Bolehkah "{0}" dan "{1}" berlaku bersama?', p[p.lakin], p[v]));
    } });
  },
  kunci(p) { const h = HASIL[p.jenis][p.lakin]; return h ? p[h] : 'عقيم'; },
  kertas(p) { return [L('Apakah natijahnya, atau adakah ia عقيم? {0}', `${p.ayat}، لكنه ${p[p.lakin]}`), this.kunci(p)]; }
};

/* Versi cetakan bagi empat permainan asal */
Game.makmal.kertas = p => [L('Adakah {0} juzuk hakikat {1}? Siapa lagi yang memilikinya? Namakan kullinya.', p.sifat, p.benda.nama), p.jenis];
Game.mesin.kertas = p => [`${L('Bina satu soalan yang jawapannya {0}.', p.sasaran)} ${L(p.petunjuk)}`, Game.mesin.kunci(p)];
Game.kanta.kertas = p => [`${L(p.arahan)} ${L('Perkataan: {0}', p.t.kata.map(x => x.kata).join('، '))}${p.mula ? `. ${L('Takrif pelajar itu: {0}', p.mula)}` : ''}`, U.senarai(p.jawapan).join(' ')];
Game.jambatan.kertas = p => [`${L('Buktikan: {0}', p.natijah)} ${L('Pilih dua muqaddimah: {0}', p.q.map(x => x.ayat).join(' / '))}`, Game.jambatan.kunci(p)];
}

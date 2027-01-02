/* Aliran pelajar */
const ARAS = [null, ['Ingat', 'التذكّر', 'Panaskan ingatan dengan konsep asas.'], ['Faham', 'الفهم', 'Kenal pasti maksud dan sebabnya.'], ['Aplikasi', 'التطبيق', 'Guna kaedah yang sama pada contoh baharu.'], ['Analisis', 'التحليل', 'Asingkan, bandingkan dan cari yang silap.'], ['Nilai', 'التقويم', 'Setuju atau tidak? Pilih sebab yang paling kuat.'], ['Cipta', 'الإبداع', 'Bina contoh sendiri daripada kepingan.']];
const namaAras = a => BAHASA.kini === 'ar' ? ARAS[a][1] : L(ARAS[a][0]);
const App = {
  topik: [], pratonton: false,
  el: () => U.$('#app'),
  get pemain() { return Simpan.baca('pemain', null); },
  siap() { return Simpan.baca('siap_' + (this.pemain?.sid || ''), {}); },
  async mula() {
    this.gabung(Simpan.baca('cacheTopik', []));
    Maju.muat().then(ubah => { if (ubah && (U.$('.gembok-hal') || ['folder', 'kemajuan'].includes(location.hash.slice(1)) || (!location.hash.slice(1) && (Jelajah.guna() || !Bengkel.dibuka)))) this.laluan(); });
    addEventListener('hashchange', () => this.laluan());
    this.laluan();
    API.hantar();
    try { const t = await API.topik(); Simpan.tulis('cacheTopik', t); this.gabung(t); if (['', '#'].includes(location.hash) && !U.$('dialog[open]') && !Bengkel.dibuka) this.utama(); } catch (e) { /* guna cache dan topik terbina */ }
  },
  // Topik daripada Sheets dengan id yang sama menggantikan topik terbina
  gabung(luar) {
    const m = new Map(window.TOPIK_ASAL.map(t => [t.id, { ...t, asal: true }]));
    (luar || []).forEach(t => { const o = t && m.get(t.id); if (t && Game[t.game]) m.set(t.id, { folder: o?.folder, soalan: o?.soalan, gerak: o?.gerak, bina: o?.bina, ...t, asal: !!o, sunting: true }); });
    this.topik = [...m.values()].sort((a, b) => (+a.folder || 99) - (+b.folder || 99)); // stabil: ikut nombor nota
  },
  tugas(t) {
    const s = [];
    const garis = y => y.replace(/\[[^\]]*\]/g, '____'); (t.ingat || []).forEach(x => { const label = garis(x.ayat), k = BAHASA.kamus.get(x.ayat); if (k && !BAHASA.kamus.has(label)) BAHASA.kamus.set(label, k.map(garis)); s.push({ aras: 1, jenis: 'ingat', label, d: x }); });
    let r = []; try { r = Game[t.game].bina(t.t); } catch (e) { console.error(e); }
    r.forEach(x => s.push({ aras: x.aras, jenis: 'game', label: x.label, d: x }));
    (t.soalan || []).forEach(x => s.push({ aras: +x.aras || 2, jenis: 'soalan', label: x.soalan, d: Soalan.lengkap(x, t.soalan, 'skema') }));
    (t.nilai || []).forEach(x => s.push({ aras: 5, jenis: 'nilai', label: x.dakwaan, d: Soalan.lengkap(x, t.nilai, 'huraian') }));
    const set = (t.bina || []).filter(x => Soalan.kotak(x.isi).some(y => y.jwb.length)); if (set.length) s.push({ aras: 6, jenis: 'cipta', label: t.cipta?.arahan || 'Bina contoh anda sendiri.', d: { arahan: t.cipta?.arahan || 'Bina contoh anda sendiri.', set, sejak: t.cipta?.sejak } });
    s.sort((a, b) => a.aras - b.aras); // stabil
    s.forEach(x => { x.t = t; x.kunci = `${t.id}|${x.aras}|${x.label}`; });
    return s;
  },
  laluan() {
    const h = decodeURIComponent(location.hash.slice(1)); window.scrollTo(0, 0);
    this.pratonton = false; Draf.tulis(); Draf.rehat(); this.latar(h); if (h && !this.topik.some(x => x.id === h && x.aktif === false)) Jelajah.rehat(); Tetapan.arah(h === 'guru');
    if (h === 'guru') return Guru.mula();
    if (h === 'ulasan') return this.ulasan();
    if (h === 'folder') return Ulang.folder();
    if (h === 'kemajuan') return Maju.papar();
    if (h === 'sijil') return Sijil.papar();
    if (h.startsWith('sambung/')) return Maju.sambung(h.slice(8));
    if (h.startsWith('ulangkaji')) return Ulang.mula(h.split('/').slice(1));
    const [id, aras] = h.split('/'), t = this.topik.find(x => x.id === id && x.aktif !== false);
    if (!t) return this.utama();
    if (Maju.terkunci(t)) return Maju.halamanKunci(t);
    if (aras === 'buku' && t.gerak?.length) return Buku.papar(t);
    if (!aras) return t.gerak?.length && !Buku.sudah(t.id) ? Buku.papar(t) : this.tangga(t);
    if (!this.pemain) return this.kenal(() => this.laluan());
    if (t.id === Rantau.id && /^[yab]\d$/.test(aras)) return Rantau.main(t, aras);
    if (aras === 'hasil') return this.tamat(t, 6);
    if (aras === 'kukuh') { const q = Maju.nilai(t).lemah; return q.length ? this.main(t, 0, q, `${encodeURIComponent(t.id)}/hasil`) : location.hash = `${encodeURIComponent(t.id)}/hasil`; }
    this.main(t, +aras);
  },
  // Latar halaman: kota di luar, bilik belajar ketika menjawab, dan negeri yang sesuai bagi topik 1
  latar(h) { const [a, b] = h.split('/'); document.body.dataset.latar = a === Rantau.id ? Rantau.dari(b || '') || Rantau.aktif() : Rantau.wilayah(a) || (b || ['guru', 'ulasan', 'ulangkaji'].includes(a) ? 'bilik' : 'kota'); },
  lampu(t) { const s = this.siap(), g = this.tugas(t); return [1, 2, 3, 4, 5, 6].map(a => { const x = g.filter(y => y.aras === a); return { a, n: x.length, siap: x.filter(y => s[y.kunci]).length }; }); },
  utama() { if (Jelajah.guna()) return Jelajah.papar(this.topik.filter(t => t.aktif !== false)); Bengkel.papar(this.topik.filter(t => t.aktif !== false)); },
  kenal(lalu, baharu) {
    const d = U.$('#dlg'), p = this.pemain, w = { j: 'l', w: 0, ...Watak.v };
    d.innerHTML = `<form method="dialog"><h2>${L('Siapa yang bermain?')}</h2><p>${L('Guru anda akan melihat nama ini bersama jawapan anda.')}</p><label>${L('Nama penuh')}<input id="nm" required maxlength="80" autocomplete="name"></label><label>${L('Kelas atau kumpulan tutorial')}<input id="kl" required maxlength="40" value="${U.esc(baharu ? p?.kelas : '')}"></label>${Watak.borang(w)}<div class="aksi"><button type="button" class="sepi gelap" id="batal">${L('Batal')}</button><button class="utama">${L('Simpan')}</button></div></form>`;
    d.showModal(); U.$('#nm').focus(); Watak.pasang(d, w);
    U.$('#batal').onclick = () => { d.close(); if (!baharu) location.hash = location.hash.split('/')[0]; };
    U.$('form', d).onsubmit = e => {
      e.preventDefault(); const nama = U.$('#nm').value.trim(), kelas = U.$('#kl').value.trim();
      if (!nama || !kelas) return U.toast(L('Isi nama dan kelas.'));
      const semua = Simpan.baca('semua', []), n = (s) => s.toLowerCase().replace(/\s+/g, ' ');
      const o = semua.find(x => n(x.nama) === n(nama) && n(x.kelas) === n(kelas)) || { sid: U.id(), nama, kelas };
      Simpan.tulis('semua', [...semua.filter(x => x.sid !== o.sid), o]); Simpan.tulis('pemain', o); Watak.tulis(w); d.close(); lalu();
    };
  },
  tangga(t) {
    const l = this.lampu(t), seterus = l.find(x => x.siap < x.n);
    this.el().innerHTML = `<div class="kertas"><a class="balik" href="#">${L('Kembali ke kota')}</a><header class="kepala"><div><h1 lang="ar" class="ar">${U.esc(t.tajuk)}</h1>${Nama.level(t)}<p class="lead">${U.t(L(t.ms))}</p></div><div class="pop-kecil">${Bengkel.gambar(t)}</div></header>
      <div class="dua"><div><h2>${L('Enam aras pemikiran')}</h2><ol class="tangga">${l.filter(x => x.n).map(x => `<li><a href="#${encodeURIComponent(t.id)}/${x.a}" class="${x.siap === x.n ? 'on' : ''}"><i class="mentol"></i><span><b>${namaAras(x.a)}${BAHASA.kini === 'ar' ? '' : ` <bdi lang="ar" class="ar">${ARAS[x.a][1]}</bdi>`}</b><small>${L(ARAS[x.a][2])}</small></span><em>${x.siap}/${x.n}</em></a></li>`).join('')}</ol>${this.jalurKukuh(t)}</div>
      <aside class="nota"><h2>${L(Game[t.game].nama)}</h2><p>${U.t(L(Game[t.game].cara))}</p><h3>${L('Nota ringkas')}</h3><p>${U.t(L(t.nota))}</p><p class="pautan-nota">${t.gerak?.length ? `<a href="#${encodeURIComponent(t.id)}/buku">${L('Buku pop-up')}</a>` : ''}<a href="#ulangkaji/kad/${encodeURIComponent(t.id)}">${L('Kad ulang kaji')}</a>${Ulang.pdf(t.folder)}</p><a class="utama" href="#${encodeURIComponent(t.id)}/${seterus?.a || 1}">${L(!seterus ? 'Main semula' : l.some(x => x.siap) ? 'Sambung' : 'Mula')}</a></aside></div>${Rantau.html(t)}</div>`;
  },
  jalurKukuh(t) {
    const x = Maju.keadaan().find(y => y.t.id === t.id); if (!x || !x.v.siap) return '';
    return `<div class="jalur"><p><b>${x.kukuh ? L('Tajuk ini sudah kukuh') : Maju.perlu(x.v)}</b></p><div class="tolok"><i style="--w:${x.v.pct ?? 0}%"></i><b style="inset-inline-start:${Maju.tetap.had}%">${Maju.tetap.had}%</b></div>${x.v.lemah.length ? `<a href="#${encodeURIComponent(t.id)}/kukuh">${L('Kukuhkan semula')}</a>` : ''}</div>`;
  },
  main(topik, aras, semuaTugas, balik) {
    const siap = this.siap(), semua = semuaTugas || this.tugas(topik).filter(x => x.aras === aras);
    if (!semua.length) return location.hash = topik.id;
    let q = semua.filter(x => !siap[x.kunci]); const ulang = !q.length, adaB = balik !== undefined; if (ulang || this.pratonton || adaB) q = semua;
    let i = 0;
    // Tempat berhenti disimpan: selepas muat semula, kiraan dan soalannya sama
    const kSesi = 'sesi_' + (this.pemain?.sid || ''), alamat = location.hash, sesi = f => { if (this.pratonton) return; const a = Simpan.baca(kSesi, {}); f(a); Simpan.tulis(kSesi, a); }, dulu = this.pratonton ? null : Simpan.baca(kSesi, {})[alamat];
    if (dulu && dulu.i < dulu.q.length) { const peta = new Map(semua.map(x => [x.kunci, x])), cari = k => { if (!peta.has(k)) { const t = this.topik.find(t => k.startsWith(t.id + '|')); if (t) Maju.tugas(t).forEach(x => peta.has(x.kunci) || peta.set(x.kunci, x)); } return peta.get(k); }, l = dulu.q.map(cari); if (l.every(Boolean)) { q = l; i = dulu.i; } }
    const papar = () => {
      Draf.rehat(); sesi(a => { if (i < q.length) a[alamat] = { q: q.map(x => x.kunci), i }; else delete a[alamat]; });
      if (i >= q.length) return adaB ? (location.hash === balik ? this.laluan() : location.hash = balik) : this.tamat(topik, aras);
      const x = q[i], t = x.t; let mula = Date.now(); if (t.id === Rantau.id) document.body.dataset.latar = Rantau.dari(Rantau.kod(x));
      this.el().innerHTML = `<section class="kertas main helai"><header class="bar"><button type="button" class="balik" id="keluar-main">${this.pratonton ? 'Tutup pratonton' : L('Keluar')}</button><p><b>${namaAras(x.aras)}</b> <span lang="ar" class="ar">${U.esc(t.tajuk)}</span></p><p class="kira">${this.pratonton ? '' : Ganjaran.cip()}<span>${i + 1}/${q.length}</span></p><div class="maju"><i style="width:${i / q.length * 100}%"></i></div></header><div class="kotak" id="kotak"></div><div class="maklum" id="maklum" aria-live="polite"></div></section>`;
      U.$('#keluar-main').onclick = () => this.pratonton ? (this.pratonton = false, Guru.papar()) : adaB ? (location.hash === balik ? this.laluan() : location.hash = balik) : location.hash = encodeURIComponent(t.id);
      window.scrollTo(0, 0);
      const jejak = []; let salah = 0, tutup = false; const M = U.$('#maklum');
      const simpan = (betul, seterus) => {
        if (!this.pratonton) {
          const p = this.pemain;
          API.rekod({ id: U.id(), sid: p.sid, nama: p.nama, kelas: p.kelas, topikId: t.id, topik: t.tajuk, aras: x.aras, tugas: x.label, jawapan: jejak.join('\n'), betul, cubaan: salah + 1, alasan: '', saat: Math.round((Date.now() - mula) / 1000) });
          const s = this.siap(); s[x.kunci] = 1; Simpan.tulis('siap_' + p.sid, s);
          Maju.catat(x, { betul, cubaan: salah + 1 });
          Ulang.tanda(x.kunci, betul === 'Tidak' || salah > 0);
        }
      };
      const akhir = (betul, isi) => {
        tutup = true; Draf.tamat(); sesi(a => { if (a[alamat]) a[alamat].i = i + 1; }); const n = betul === 'Tidak' ? 1 : salah ? 2 : 3, tepat = betul === 'Ya' && !salah, awal = Ganjaran.runut.kini; if (betul === 'Ya') { this.bunyi(true); if (!salah) kertasRaya(16); }
        U.$('#kotak').classList.add('beku');
        // Jawapan disimpan sebaik sahaja selesai, supaya tidak hilang jika halaman ditutup
        if (!this.pratonton) { simpan(betul, false); Ganjaran.catat(tepat); } const r = tepat ? Ganjaran.runut.kini || awal : 0;
        M.className = 'maklum ' + (betul === 'Tidak' ? 'salah' : 'betul');
        M.innerHTML = `<div class="tindak ${betul === 'Tidak' ? 'fikir-w' : 'ria'}"><img src="${betul === 'Tidak' ? Tokoh.muka(t, 'terang') : Watak.src()}" alt="" width="92" height="92"><div><h3>${L(betul === 'Tidak' ? 'Tak mengapa. Lihat sebabnya, kemudian cuba lagi nanti.' : salah ? 'Bagus! Betul selepas anda menyemak semula.' : ['Hebat! Tepat pada cubaan pertama.', 'Tepat sekali! Fikiran anda tajam.', 'Cemerlang! Terus melangkah.'][i % 3])}</h3><p class="bintang-d" role="img" aria-label="${L('{0} bintang', n)}">${[1, 2, 3].map(q => `<i class="${q <= n ? 'on' : ''}">${Ikon.bintang}</i>`).join('')}${r > 1 ? `<span class="cip api">${Ikon.api}<b>${L('{0} tepat berturut-turut', r)}</b></span>` : ''}</p></div></div>${isi}<button type="button" class="utama" id="terus">${L(i + 1 < q.length ? 'Seterusnya' : 'Selesai')}</button>`;
        U.$('#terus').onclick = () => { i++; papar(); };
        if (!this.pratonton) { const e = U.$('.bar [data-bintang]'); Ganjaran.terbang(n); setTimeout(() => { if (e?.isConnected) e.textContent = Ganjaran.bintang(); }, Bengkel.diam() ? 0 : 1000); }
        M.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
      const c = {
        catat: s => jejak.push(s),
        kosong: () => { M.className = 'maklum'; M.innerHTML = ''; },
        cuba: (ok, jwb, mesej, diam, habis) => {
          if (tutup) return; jejak.push((ok ? '✓ ' : '✗ ') + jwb);
          const huraian = x.d.sebab || x.d.skema || x.d.huraian, sebab = huraian ? `<p>${U.t(L(huraian))}</p>` : '';
          if (ok) return akhir('Ya', sebab);
          const kunci = () => akhir('Tidak', `<p><b>${x.jenis === 'ingat' ? '' : x.jenis === 'game' ? U.t(Game[t.game].kunci(x.d)) : this.tKunci(Soalan.kunci(x))}</b></p>` + (sebab || `<p>${U.t(L(x.d.ayat || '').replace(/[\[\]]/g, ''))}</p>`));
          salah++; if (!diam) this.bunyi(false); if (habis) return setTimeout(() => M.isConnected && kunci(), Bengkel.diam() ? 0 : 500); M.className = 'maklum fikir';
          M.innerHTML = `<div class="tindak fikir-w"><img src="${Tokoh.muka(t, 'ragu')}" alt="" width="76" height="76"><div><h3>${L('Fikir semula')}</h3><p>${U.t(mesej)}</p></div></div>${salah >= 3 ? `<button type="button" class="sepi gelap" id="tunjuk">${L('Tunjukkan penerangan')}</button>` : ''}`;
          const b = U.$('#tunjuk'); if (b) b.onclick = kunci;
          setTimeout(() => M.isConnected && M.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), diam ? 1900 : 0);
        },
        akhir
      };
      const k = U.$('#kotak'); if (!this.pratonton) mula -= Draf.mula(k, x.kunci);
      x.jenis === 'game' ? Game[t.game].main(k, x.d, c) : x.jenis === 'ingat' ? this.ingat(k, x.d, c) : Soalan[x.jenis](k, x.d, c);
      if (!this.pratonton) Draf.pulih();
    };
    papar();
  },
  ingat(k, d, c) {
    const ayat = L(d.ayat), jwb = [...ayat.matchAll(/\[([^\]]+)\]/g)].map(m => m[1].trim()), isi = jwb.map(() => null), kata = U.kocok(U.unik([...jwb, ...U.senarai(d.umpan)])); let kini = 0;
    k.innerHTML = `<h2>${L('Lengkapkan ayat ini')}</h2><p>${L('Seret istilah ke tempat kosong, atau pilih tempat kosong kemudian istilahnya.')}</p><p class="kosong-ayat" id="ay"${U.arah(ayat)}></p>${d.maksud && BAHASA.kini !== 'ar' ? `<p class="maksud">${U.t(L(d.maksud))}</p>` : ''}<div class="pilihan" id="kt">${kata.map(x => butang(x, U.t(x))).join('')}</div><button type="button" class="utama" id="semak">${L('Semak')}</button>`;
    const lukis = () => { let n = 0; U.$('#ay', k).innerHTML = ayat.split(/(\[[^\]]+\])/).map(s => { if (!/^\[.+\]$/.test(s)) return U.t(s); const j = n++; return `<button type="button" class="lompang" data-i="${j}" aria-pressed="${j === kini}">${isi[j] ? U.t(isi[j]) : '&nbsp;'}</button>`; }).join(''); }; lukis();
    U.$('#ay', k).onclick = e => { const b = e.target.closest('[data-i]'); if (b) { kini = +b.dataset.i; lukis(); } };
    U.$('#kt', k).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const lama = isi.indexOf(b.dataset.v); if (lama > -1 && jwb.filter(x => x === b.dataset.v).length < 2) isi[lama] = null; isi[kini] = b.dataset.v; const n = isi.indexOf(null); if (n > -1) kini = n; lukis(); };
    Seret(k, { dari: '#kt [data-v]', ke: '.lompang', jatuh: (d, t) => { const n = +t.dataset.i; setTimeout(() => { kini = n; d.click(); }, 70); } });
    U.$('#semak', k).onclick = () => { if (isi.includes(null)) return U.toast(L('Masih ada tempat kosong. Isi semuanya dahulu, ya.')); const s = isi.filter((x, i) => x !== jwb[i]).length; c.cuba(!s, isi.join('، '), L('{0} daripada {1} istilah belum tepat. Baca semula ayat itu bersama istilahnya.', s, jwb.length)); };
  },
  // Kunci soalan mengandungi <br> dan <b> yang selamat; teksnya tetap melalui U.t
  tKunci: s => s.split(/(<\/?b>|<br>)/).map(x => /^<(\/?b|br)>$/.test(x) ? x : U.t(x)).join(''),
  tamat(t, aras) {
    if (this.pratonton) { this.pratonton = false; return Guru.papar(); }
    const l = this.lampu(t), n = l.find(x => x.siap < x.n), id = encodeURIComponent(t.id), k = Maju.keadaan().find(x => x.t.id === t.id);
    if (!n && k) {
      const v = k.v, d = Maju.urut()[k.i + 1], raya = k.kukuh && Maju.baru === t.id; Maju.baru = null;
      this.el().innerHTML = k.kukuh ? `<div class="kertas tamat"><div id="ry" class="ry">${raya && !Bengkel.diam() ? '' : `<div class="pop-kecil besar">${Bengkel.gambar(t)}</div>`}</div><h1>${L('Tajuk ini sudah kukuh')}</h1><p class="lead">${L('Kefahaman anda {0}%.', v.pct ?? 100)} ${d ? `${L('Tajuk seterusnya kini terbuka:')} <bdi class="ar" lang="ar">${U.esc(d.tajuk)}</bdi>${Nama.level(d)}` : L('Anda telah melengkapkan semua tajuk.')}</p><p class="kecil" id="st"></p><div class="hero-aksi">${d ? '' : Sijil.butang()}<a class="${!d && Sijil.data() ? 'sepi' : 'utama'}" id="klr-rumah" href="#">${L(d ? Jelajah.guna() ? 'Keluar dan berjalan ke tajuk seterusnya' : 'Keluar ke jalan kota' : 'Keluar')}</a>${v.lemah.length ? `<a class="sepi" href="#${id}/kukuh">${L('Kukuhkan semula')}</a>` : ''}<a class="sepi" href="#kemajuan">${L('Lihat kemajuan')}</a></div></div>`
        : `<div class="kertas tamat belum-kukuh"><h1>${L('Hampir kukuh')}</h1><div class="tolok" role="img" aria-label="${v.pct}%"><i style="--w:${v.pct}%"></i><b style="inset-inline-start:${Maju.tetap.had}%">${Maju.tetap.had}%</b></div><p class="lead">${Maju.perlu(v)} ${L('Teliti semula {0} soalan yang mengelirukan, kemudian tajuk seterusnya akan terbuka.', v.lemah.length)}</p><ul class="lemah-s">${v.lemah.slice(0, 5).map(y => `<li>${U.t(Nama.tugas(y.label))}</li>`).join('')}</ul><p class="kecil" id="st"></p><div class="hero-aksi"><a class="utama" href="#${id}/kukuh">${L('Kukuhkan semula')}</a>${t.gerak?.length ? `<a class="sepi" href="#${id}/buku">${L('Tonton semula buku pop-up')}</a>` : ''}<a class="sepi" href="#ulangkaji/kad/${id}">${L('Kad ulang kaji')}</a></div></div>`;
      const kl = U.$('#klr-rumah'); if (kl) kl.onclick = () => { Jelajah.sasar = t.id; };
      if (raya && !Bengkel.diam()) Buku.raya(U.$('#ry'), t, d);
      return this.status();
    }
    this.el().innerHTML = `<div class="kertas tamat"><div class="pop-kecil besar">${Bengkel.gambar(t)}</div><h1>${n ? L('Lampu {0} menyala', namaAras(aras)) : L('Semua lampu menyala')}</h1><p class="lampu">${l.map(x => `<i class="mentol ${x.n && x.siap === x.n ? 'on' : ''}"></i>`).join('')}</p><p class="lead" id="st"></p><div class="hero-aksi">${n ? `<a class="utama" href="#${encodeURIComponent(t.id)}/${n.a}">${L('Teruskan ke {0}', namaAras(n.a))}</a>` : `<a class="utama" href="#">${L('Pilih tajuk lain')}</a>`}<a class="sepi" href="#${encodeURIComponent(t.id)}">${L('Lihat semua aras')}</a></div></div>`;
    this.status();
  },
  // Mula semula: kemajuan pada peranti dikosongkan dan guru diberitahu; jawapan lama kekal dalam simpanan guru
  reset() {
    const d = U.$('#dlg'), p = this.pemain; if (!p) return; d.onclick = d.onclose = null;
    d.innerHTML = `<form method="dialog"><h2>${L('Mula semula dari awal?')}</h2><p>${L('Semua jawapan, bintang dan tajuk yang sudah terbuka bagi {0} akan dikosongkan. Anda akan bermula semula di Yunani.', U.esc(p.nama))}</p><p>${L('Langkah ini tidak boleh dibatalkan.')}</p><div class="aksi"><button type="submit" class="utama" value="">${L('Batal, simpan kemajuan saya')}</button><button type="submit" class="sepi gelap" id="rs-ya" value="ya">${L('Ya, mula semula')}</button></div></form>`;
    d.returnValue = ''; if (!d.open) d.showModal(); d.onclose = () => { d.onclose = null; if (d.returnValue === 'ya') this.kosongkan(); };
  },
  kosongkan() {
    const p = this.pemain; ['siap', 'skor', 'kukuh', 'lemah', 'sesi', 'draf', 'tempat', 'runut', 'lencana', 'kad', 'sijil', 'sijilRaya'].forEach(k => Simpan.buang(`${k}_${p.sid}`)); Simpan.buang('buku'); Simpan.buang('bukuHal');
    API.rekod({ id: U.id(), sid: p.sid, nama: p.nama, kelas: p.kelas, topikId: '_mula', topik: 'Mula semula', aras: 1, tugas: 'Pelajar memulakan semula dari awal', jawapan: '', betul: 'Semak', cubaan: 1, alasan: '', saat: 0 });
    Draf.kini = null; Jelajah.lupa(); Bengkel.dibuka = false; U.toast(L('Kemajuan dikosongkan. Selamat bermula semula.')); location.hash.length > 1 ? location.hash = '' : this.laluan();
  },
  status() {
    const st = () => { const e = U.$('#st'); if (e) e.textContent = L(API.demo ? 'Mod demo: jawapan disimpan pada peranti ini.' : Simpan.baca('giliran', []).length ? 'Jawapan disimpan pada peranti ini dan akan dihantar sebaik sahaja ada sambungan.' : 'Jawapan anda sudah sampai kepada guru.'); };
    st(); addEventListener('giliran', st, { once: true }); API.hantar();
  },
  async ulasan() {
    this.el().innerHTML = `<div class="kertas"><a class="balik" href="#">${L('Kembali ke kota')}</a><h1>${L('Ulasan')}</h1><div id="ul"><p>${L('Sekejap, sedang memuatkan…')}</p></div></div>`;
    const e = U.$('#ul');
    try {
      const r = this.pemain ? await API.post('maklumBalas', { sid: this.pemain.sid }) : [];
      e.innerHTML = r.length ? r.reverse().map(x => `<article class="rekod"><p><b>${U.t(x.topik)}</b>, ${namaAras(x.aras)}</p><p>${U.t(L(x.tugas))}</p><p class="jejak">${U.t(x.jawapan)}</p>${x.alasan ? `<p class="jejak">${U.t(x.alasan)}</p>` : ''}<p class="ulas"><b>${x.markah === '' ? '' : L('Markah {0}/3.', U.esc(x.markah)) + ' '}</b>${U.t(x.ulasan)}</p></article>`).join('') : `<p>${L('Belum ada ulasan. Guru boleh meninggalkan ulasan pada mana-mana jawapan anda.')}</p>`;
    } catch (err) { e.innerHTML = `<p>${L('Ulasan tidak dapat dimuatkan.')} ${U.esc(err.message)}</p>`; }
  },
  bunyi(ok) {
    if (Draf.main || Simpan.baca('senyap', false)) return;
    if (ok === 'kertas') { try { const a = this._a ||= new AudioContext(), n = a.sampleRate * .32, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 2 * .1; const s = a.createBufferSource(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; s.buffer = b; s.connect(f).connect(a.destination); s.start(); } catch (e) { /* tiada audio */ } return; }
    try { const a = this._a ||= new AudioContext(), t = a.currentTime; (ok ? [523, 659, 784] : [220]).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(.12, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .3); o.connect(g).connect(a.destination); o.start(t + i * .09); o.stop(t + i * .09 + .32); }); } catch (e) { /* tiada audio */ }
  }
};

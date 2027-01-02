/* Folder tajuk dan ulang kaji di rumah: kad berjarak masa + soalan yang pernah tersalah */
const SELANG = [0, 1, 3, 7, 14, 30]; // hari sehingga kad muncul semula, mengikut kotak
const Ulang = {
  get sid() { return App.pemain?.sid || ''; },
  baca(k) { return Simpan.baca(k + '_' + this.sid, {}); },
  aktif: () => App.topik.filter(t => t.aktif !== false),
  tanda(kunci, lemah) { const s = this.baca('lemah'); if (lemah) s[kunci] = 1; else delete s[kunci]; Simpan.tulis('lemah_' + this.sid, s); },
  // Tajuk yang masih berkunci tidak muncul dalam ulang kaji
  buka() { const k = new Set(Maju.keadaan().filter(x => x.kunci).map(x => x.t.id)); return this.aktif().filter(t => !k.has(t.id)); },
  salah() { const s = this.baca('lemah'); return this.buka().flatMap(t => App.tugas(t)).filter(x => s[x.kunci]); },
  pdf(n) { return FOLDER[n] && !window.TANPA_PDF ? `<a href="topik/${FOLDER[n]}/soalan-${BAHASA.kini}.pdf" target="_blank" rel="noopener">${L('Soalan Bloom (PDF)')}</a>` : ''; },
  kad(id) { return this.buka().filter(t => !id || t.id === id).flatMap(t => [...(t.ingat || []).map(x => ({ k: `${t.id}|${x.ayat}`, t, ayat: x.ayat, maksud: x.maksud })), ...(t.soalan || []).map(x => ({ k: `${t.id}|${x.soalan}`, t, tanya: x.soalan, d: x, jawab: x.skema }))]); },
  // Pilihan atau kepingan dipaparkan pada muka kad supaya soalan dapat dijawab dalam hati
  benda(x) { const d = x.d, a = x.benda ||= U.kocok(d.jenis === 'padan' ? Soalan.kotak(d.isi).flatMap(y => y.jwb) : d.jenis === 'susun' ? Soalan.baris(d.isi) : Soalan.pilihan(d.isi).map(y => y.teks)); return a.length > 1 ? `<ul class="kad-p">${a.map(y => `<li>${U.t(L(y))}</li>`).join('')}</ul>` : ''; },
  tiba(a) { const s = this.baca('kad'), kini = Date.now(); return a.filter(x => (s[x.k]?.j || 0) <= kini); },
  mula([p, id]) {
    if (p === 'kad') return this.main(id);
    if (p === 'salah') { const a = this.salah(); return a.length ? App.main(null, 0, a, '#ulangkaji') : location.hash = 'ulangkaji'; }
    this.papar();
  },
  folder() {
    const t = this.aktif(), st = new Map(Maju.keadaan().map(x => [x.t.id, x])), nyala = x => App.lampu(x).filter(y => y.n), kad = (n, nama, a) => a.length ? `<section class="folder"><h2>${n ? `<span>${n}</span>` : ''}${nama}</h2><ul>${a.map(x => { const l = nyala(x), k = st.get(x.id); return `<li class="${k?.st || ''}"><a href="#${encodeURIComponent(x.id)}">${Bengkel.gambar(x)}<b lang="ar" class="ar">${U.esc(x.tajuk)}${Nama.level(x)}</b><span>${k?.kunci ? L('Berkunci') : k?.kukuh ? L('Kukuh') : `${l.filter(y => y.siap === y.n).length}/${l.length}`}</span><small>${U.t(L(x.ms))}</small></a></li>`; }).join('')}</ul><p class="bawah">${a.some(x => !st.get(x.id)?.kunci) ? this.pdf(n) : ''}</p></section>` : '';
    App.el().innerHTML = `<div class="kertas lebar"><a class="balik" href="#">${L('Kembali ke kota')}</a><h1>${L('Folder tajuk')}</h1><p>${L('Disusun mengikut nombor nota. Setiap folder mengandungi permainan, enam aras soalan Bloom dan lembaran untuk dicetak.')}</p><div class="rak-folder">${Object.entries(BAB).map(([n, x]) => kad(n, `<span lang="ar" class="ar">${x}</span>${Nama.html(x)}`, t.filter(y => +y.folder === +n))).join('')}${kad(0, L('Tajuk tambahan'), t.filter(y => !BAB[y.folder]))}</div></div>`;
  },
  papar() {
    const semua = this.kad(), n = this.tiba(semua).length, s = this.salah().length, kad = this.baca('kad'), ingat = semua.filter(x => kad[x.k]?.b >= 3).length;
    App.el().innerHTML = `<div class="kertas"><a class="balik" href="#">${L('Kembali ke kota')}</a><h1>${L('Ulang kaji di rumah')}</h1><p>${L('Kad yang anda ingat akan muncul semula selepas beberapa hari. Kad yang belum diingat muncul semula pada hari yang sama.')}</p>
      <div class="uk"><section><b class="besar">${n}</b><p>${L('kad untuk hari ini')}</p>${n ? `<a class="utama" href="#ulangkaji/kad">${L('Mula ulang kaji')}</a>` : `<p>${L('Semua kad hari ini sudah selesai. Kembali esok.')}</p>`}</section>
      <section><b class="besar">${s}</b><p>${L('soalan yang pernah mengelirukan anda')}</p>${s ? `<a class="utama" href="#ulangkaji/salah">${L('Cuba semula')}</a>` : `<p>${L('Soalan yang tersalah semasa bermain akan disimpan di sini.')}</p>`}</section></div>
      <h2>${L('Pilih tajuk')}</h2><p>${L('{0} daripada {1} kad sudah kukuh dalam ingatan.', ingat, semua.length)}</p><ol class="tangga">${this.buka().map(t => { const a = this.kad(t.id); return a.length ? `<li><a href="#ulangkaji/kad/${encodeURIComponent(t.id)}">${Bengkel.gambar(t)}<span><b lang="ar" class="ar">${U.esc(t.tajuk)}</b>${Nama.level(t)}<small>${U.t(L(t.ms))}</small></span><em>${L('{0} kad', a.length)}</em></a></li>` : ''; }).join('')}</ol></div>`;
  },
  main(id) {
    const semua = this.kad(id); let q = U.kocok(id ? semua : this.tiba(semua)).slice(0, 15), i = 0, buka = false; if (!q.length) return location.hash = 'ulangkaji';
    const isi = (s, kosong) => U.t(s).replace(/\[([^\]]+)\]/g, (m, x) => kosong ? '<span class="garis-k">&nbsp;</span>' : `<mark>${x}</mark>`);
    const papar = () => {
      const x = q[i];
      if (!x) { App.el().innerHTML = `<div class="kertas tamat"><h1>${L('Ulang kaji selesai')}</h1><p class="lead">${L('Kad ini akan muncul semula apabila tiba masanya.')}</p><div class="hero-aksi"><a class="utama" href="#ulangkaji">${L('Kembali ke ulang kaji')}</a></div></div>`; return; }
      App.el().innerHTML = `<section class="kertas helai"><a class="balik" href="#ulangkaji">${L('Kembali ke ulang kaji')}</a><p class="kiraan">${i + 1}/${q.length}, <span lang="ar" class="ar">${U.esc(x.t.tajuk)}</span></p><div class="kad-u" id="kad" aria-live="polite">${x.ayat ? `<div${U.arah(L(x.ayat))}>${isi(L(x.ayat), !buka)}</div>${x.maksud && BAHASA.kini !== 'ar' ? `<p class="maksud">${U.t(L(x.maksud))}</p>` : ''}` : U.t(L(x.tanya)) + (buka ? `<hr><b>${App.tKunci(Soalan.kunci({ jenis: 'soalan', d: x.d }))}</b><p>${U.t(L(x.jawab))}</p>` : this.benda(x))}</div><div class="hero-aksi">${buka ? `<button type="button" class="sepi" data-n="0">${L('Belum ingat')}</button><button type="button" class="utama" data-n="1">${L('Saya ingat')}</button>` : `<button type="button" class="utama" id="bk-kad">${L('Jawab dalam hati, kemudian buka')}</button>`}</div></section>`;
      const b = U.$('#bk-kad'); if (b) { b.onclick = () => { buka = true; papar(); }; b.focus(); }
      U.$$('[data-n]').forEach(e => e.onclick = () => {
        const s = this.baca('kad'), ok = +e.dataset.n, kotak = ok ? Math.min(5, (s[x.k]?.b || 0) + 1) : 0, d = new Date(); d.setHours(0, 0, 0, 0);
        s[x.k] = { b: kotak, j: kotak ? d.getTime() + SELANG[kotak] * 864e5 : 0 }; Simpan.tulis('kad_' + this.sid, s);
        if (!ok && !x.ulang) q.push({ ...x, ulang: true }); i++; buka = false; papar();
      });
    }; papar();
  }
};

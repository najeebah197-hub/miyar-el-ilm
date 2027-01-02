/* Bilik guru: kefahaman, jawapan, topik */
const Guru = {
  tab: 'maju', rekod: [], tapis: { kelas: '', topik: '', aras: '', cari: '', semak: '' }, had: 40, draf: null,
  ikon(g) {
    return Bengkel.babak(g);
  },
  mula() {
    if (API.demo) { API.token = 'demo'; return this.muat(); }
    if (!API.token) { try { API.token = sessionStorage.getItem('mantiq_token'); } catch (e) { /* abaikan */ } }
    API.token ? this.muat() : this.masuk();
  },
  tetap(t) { API.token = t; try { t ? sessionStorage.setItem('mantiq_token', t) : sessionStorage.removeItem('mantiq_token'); } catch (e) { /* abaikan */ } },
  masuk(m) {
    App.el().innerHTML = `<div class="kertas"><form class="sempit" id="fm"><a class="balik gelap" href="#">Kembali ke permainan</a><h1>Bilik guru</h1>${m ? `<p class="amaran">${U.esc(m)}</p>` : ''}<label>Kata laluan<input id="sandi" type="password" required autocomplete="current-password"></label><button class="utama">Log masuk</button></form></div>`;
    U.$('#fm').onsubmit = async e => { e.preventDefault(); const b = U.$('button', e.target); b.disabled = true; b.textContent = 'Menyemak…'; try { this.tetap((await API.post('login', { sandi: U.$('#sandi').value })).token); this.muat(); } catch (err) { this.masuk(err.message); } };
  },
  async muat() {
    App.el().innerHTML = '<div class="kertas lebar"><div><h1>Bilik guru</h1><p>Memuatkan jawapan pelajar…</p></div></div>';
    try {
      const [s, t] = await Promise.all([API.post('senaraiRekod'), API.topik(), Maju.muat()]);
      this.rekod = s.filter(x => !/^_(mula|sijil)$/.test(x.topikId)).reverse(); this.sijil = s.filter(x => x.topikId === '_sijil').reverse(); Simpan.tulis('cacheTopik', t); App.gabung(t); this.papar();
    } catch (e) {
      if (e.code === 'AUTH') { this.tetap(null); return this.masuk(e.message); }
      App.el().innerHTML = `<div class="kertas lebar"><div><h1>Bilik guru</h1><p class="amaran">Data tidak dapat dimuatkan: ${U.esc(e.message)}</p><button class="utama" id="lg">Cuba lagi</button></div></div>`; U.$('#lg').onclick = () => this.muat();
    }
  },
  // Skor 0-1; null jika masih menunggu semakan. Markah guru mengatasi skor automatik.
  skor: r => r.markah !== '' && r.markah != null ? r.markah / 3 : r.betul === 'Semak' ? null : r.betul === 'Tidak' ? 0 : r.cubaan > 1 ? .5 : 1,
  tapisan() { const f = this.tapis; return this.rekod.filter(r => (!f.kelas || r.kelas === f.kelas) && (!f.topik || r.topikId === f.topik)); },
  papar() {
    if (this.draf) return this.borang();
    const T = [['maju', 'Kemajuan'], ['faham', 'Kefahaman'], ['jawab', 'Jawapan'], ['sembang', 'Sembang'], ['topik', 'Topik'], ['tetapan', 'Tetapan kelas']];
    App.el().innerHTML = `<div class="kertas lebar"><div><a class="balik gelap" href="#">Kembali ke permainan</a><h1>Bilik guru</h1>${API.demo ? '<p class="amaran">Mod demo: hanya jawapan pada peranti ini dipaparkan. Isi URL Apps Script dalam js/config.js untuk mengumpul jawapan semua pelajar.</p>' : ''}<nav class="tab">${T.map(x => `<button type="button" data-t="${x[0]}" aria-pressed="${this.tab === x[0]}">${x[1]}</button>`).join('')}</nav><div id="isi"></div></div></div>`;
    U.$('.tab').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { this.tab = b.dataset.t; this.papar(); } };
    this[this.tab]();
  },
  penapis(lebih = '') {
    const pil = (id, semua, a) => `<select data-f="${id}" aria-label="${semua}"><option value="">${semua}</option>${a.map(([v, l]) => `<option value="${U.esc(v)}" ${this.tapis[id] === String(v) ? 'selected' : ''}>${U.esc(l)}</option>`).join('')}</select>`;
    const kls = U.unik(this.rekod.map(r => r.kelas)).sort(), tp = [...new Map(this.rekod.map(r => [r.topikId, r.topik]))];
    return { html: `<div class="penapis">${pil('kelas', 'Semua kelas', kls.map(x => [x, x]))}${pil('topik', 'Semua topik', tp)}${lebih ? pil('aras', 'Semua aras', [1, 2, 3, 4, 5, 6].map(a => [a, ARAS[a][0]])) + pil('semak', 'Semua status', [['belum', 'Belum disemak'], ['salah', 'Tidak dapat dijawab'], ['cuba', 'Lebih satu cubaan']]) + `<input data-f="cari" type="search" placeholder="Cari nama atau jawapan" aria-label="Cari" value="${U.esc(this.tapis.cari)}">` : ''}<button type="button" class="sepi gelap" id="segar">Muat semula</button><button type="button" class="sepi gelap" id="csv">Muat turun CSV</button></div>`,
      ikat: fn => { U.$$('[data-f]').forEach(e => e.onchange = () => { this.tapis[e.dataset.f] = e.value; this.had = 40; fn(); }); U.$('#segar').onclick = () => this.muat(); U.$('#csv').onclick = () => this.csv(); } };
  },
  // Kemajuan: di manakah setiap pelajar, dan sejauh mana mereka memahaminya
  pelajar() {
    const n = s => String(s).toLowerCase().trim().replace(/\s+/g, ' '), m = new Map();
    [...this.rekod].reverse().forEach(x => { const k = n(x.nama) + '|' + n(x.kelas); (m.get(k) || m.set(k, []).get(k)).push(x); });
    return [...m.values()].map(r => { const h = Maju.ulang(r), a = Maju.keadaan(h.s, h.k), kini = a.find(x => !x.kukuh && !x.kunci), akhir = r.at(-1); return { nama: akhir.nama, kelas: akhir.kelas, r, h, a, kini, kukuh: a.filter(x => x.kukuh).length, masa: new Date(akhir.masa) }; }).sort((x, y) => x.kelas.localeCompare(y.kelas) || x.nama.localeCompare(y.nama));
  },
  // Sebab seorang pelajar mungkin memerlukan bantuan
  bantu(p) {
    const k = p.kini, hari = Math.floor((Date.now() - p.masa) / 864e5), s = [];
    if (k && k.v.siap === k.v.n) s.push(`Sudah menjawab semua soalan ${k.t.tajuk} tetapi kefahamannya baru ${k.v.pct}%`);
    else if (k) { const o = k.v.lemah.filter(x => !p.h.s[Maju.k(x)]).length; if (o >= 2) s.push(`${o} soalan ${k.t.tajuk} tidak dapat dijawab tanpa penerangan`); }
    if (hari >= 7 && k) s.push(`Tidak bermain selama ${hari} hari`); return s;
  },
  maju() {
    const e = U.$('#isi'), semua = this.pelajar(), kls = U.unik(semua.map(x => x.kelas)), f = this.tapis; if (f.kelas && !kls.includes(f.kelas)) f.kelas = '';
    const P = semua.filter(x => !f.kelas || x.kelas === f.kelas), u = Maju.urut(), satu = this.lihat && P.find(x => x.nama === this.lihat[0] && x.kelas === this.lihat[1]);
    const contoh = API.demo ? `<button type="button" class="sepi gelap" id="cth">${semua.some(x => x.kelas === 'Kelas contoh') ? 'Buang kelas contoh' : 'Tunjukkan kelas contoh'}</button>` : '';
    const ikatC = () => { const b = U.$('#cth'); if (b) b.onclick = () => { Demo.contoh(); this.lihat = null; this.muat(); }; };
    if (satu) return this.butir(satu);
    if (!P.length) { e.innerHTML = `<p class="kosong">Belum ada jawapan. Kongsi pautan permainan ini dengan pelajar; kemajuan mereka akan muncul di sini.</p>${contoh}`; return ikatC(); }
    const SJ = (this.sijil || []).filter(x => !f.kelas || x.kelas === f.kelas), di = u.map(t => P.filter(x => x.kini?.t.id === t.id).length), tamat = P.filter(x => !x.kini).length, maks = Math.max(1, ...di, tamat), bantu = P.map(x => ({ x, s: this.bantu(x) })).filter(y => y.s.length);
    e.innerHTML = `<div class="penapis"><select id="m-kelas" aria-label="Semua kelas"><option value="">Semua kelas</option>${kls.map(x => `<option ${x === f.kelas ? 'selected' : ''}>${U.esc(x)}</option>`).join('')}</select><button type="button" class="sepi gelap" id="segar">Muat semula</button><button type="button" class="sepi gelap" id="csv-m">Muat turun CSV</button>${contoh}</div>
      <h2>Di manakah kelas sekarang?</h2><ol class="lajur">${di.map((n, i) => `<li><b>${n || ''}</b><i style="height:${n / maks * 110}px"></i><span>${i + 1}</span></li>`).join('')}<li class="tm"><b>${tamat || ''}</b><i style="height:${tamat / maks * 110}px"></i><span>Tamat</span></li></ol>
      ${bantu.length ? `<h2>Pelajar yang mungkin memerlukan bantuan</h2><ul class="bantu">${bantu.map(y => `<li><button type="button" class="pautan" data-p="${P.indexOf(y.x)}">${U.esc(y.x.nama)}</button> <span>${U.t(y.s.join('. '))}.</span></li>`).join('')}</ul>` : ''}
      ${SJ.length ? `<h2>Sijil yang diterima</h2><ul class="bantu">${SJ.map(x => `<li><b>${U.esc(x.nama)}</b> <span>${U.esc(x.kelas)}, ${new Date(Sijil.dariRekod(x).t).toLocaleDateString('ms-MY', { dateStyle: 'long' })}</span> <button type="button" class="pautan" data-sj="${U.esc(x.id)}">Lihat sijil</button></li>`).join('')}</ul>` : ''}
      <h2>Kefahaman setiap pelajar</h2><div class="gulung"><table class="matriks"><thead><tr><th>Pelajar</th><th>Kukuh</th>${u.map((t, i) => `<th><small>${i + 1}</small><span class="ar" lang="ar">${U.esc(t.tajuk)}</span></th>`).join('')}</tr></thead><tbody>${P.map((x, i) => `<tr><th><button type="button" class="pautan" data-p="${i}">${U.esc(x.nama)}</button><small>${U.esc(x.kelas)}</small></th><td><b>${x.kukuh}</b>/${u.length}</td>${x.a.map(y => y.v.siap || y.kukuh ? `<td class="m-${y.st}"><b>${y.v.pct === null ? '–' : y.v.pct + '%'}</b><small>${y.kukuh ? 'Kukuh' : `${y.v.siap}/${y.v.n}`}</small></td>` : `<td class="m-${y.st}">${y.kunci ? '<small>Berkunci</small>' : '<small>Belum mula</small>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="kecil">Peratus ialah purata percubaan terkini bagi setiap soalan: tepat pada cubaan pertama 100%, selepas mencuba semula 50%, penerangan ditunjukkan 0%. Pecahan ialah bilangan soalan yang sudah dihantar. Sasaran kukuh sekarang ${Maju.tetap.had}%${Maju.tetap.kunci ? '' : ', dan kunci tajuk dimatikan'}.</p>`;
    U.$('#m-kelas').onchange = ev => { f.kelas = ev.target.value; this.maju(); }; U.$('#segar').onclick = () => this.muat(); ikatC();
    U.$$('[data-sj]', e).forEach(b => b.onclick = () => this.lihatSijil(SJ.find(x => x.id === b.dataset.sj)));
    U.$$('[data-p]', e).forEach(b => b.onclick = () => { const x = P[+b.dataset.p]; this.lihat = [x.nama, x.kelas]; this.maju(); scrollTo(0, 0); });
    U.$('#csv-m').onclick = () => this.fail('kemajuan-mantiq.csv', [['Nama', 'Kelas', 'Tajuk kukuh', 'Tajuk semasa', 'Kali terakhir', ...u.map(t => t.tajuk)], ...P.map(x => [x.nama, x.kelas, x.kukuh, x.kini?.t.tajuk || 'Tamat', x.masa.toLocaleString('ms-MY'), ...x.a.map(y => y.v.siap ? `${y.v.pct ?? ''}% (${y.kukuh ? 'kukuh' : `${y.v.siap}/${y.v.n}`})` : '')])]);
  },
  // Sijil dilukis semula daripada rekod yang dihantar pelajar
  async lihatSijil(r) {
    const d = U.$('#dlg'), P = { nama: r.nama, kelas: String(r.kelas) }, s = Sijil.dariRekod(r); let b = 'ms', url, no = 0; d.onclick = d.onclose = null;
    d.innerHTML = `<form method="dialog" class="sj-guru"><h2>Sijil ${U.esc(r.nama)}</h2><div class="pilihan sj-b" role="group" aria-label="Bahasa sijil">${[['ms', 'Bahasa Melayu'], ['en', 'English'], ['ar', '<span lang="ar">العربية</span>']].map(([k, n]) => `<button type="button" data-b="${k}" aria-pressed="${k === b}">${n}</button>`).join('')}</div><div class="sj-g"><img width="2400" height="1697" alt="Sijil ${U.esc(r.nama)}"></div><div class="aksi"><a class="utama" id="sj-m">Simpan gambar</a><button type="submit" class="sepi gelap">Tutup</button></div></form>`;
    const lukis = async () => { const i = ++no, c = await Sijil.lukis(s, b, P), f = await new Promise(x => c.toBlob(x, 'image/png')); if (i !== no) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); U.$('.sj-g img', d).src = url; const m = U.$('#sj-m', d); m.href = url; m.download = Sijil.namaFail(r.nama, b); };
    U.$('.sj-b', d).onclick = e => { const x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; U.$$('.sj-b button', d).forEach(y => y.setAttribute('aria-pressed', y === x)); lukis(); };
    d.showModal(); d.onclose = () => { d.onclose = null; no++; if (url) URL.revokeObjectURL(url); }; lukis();
  },
  butir(p) {
    const e = U.$('#isi'), l = p.a.filter(x => x.v.siap), lemah = l.flatMap(x => x.v.lemah);
    e.innerHTML = `<button type="button" class="balik gelap" id="m-blk">Kembali ke senarai kelas</button><h2>${U.esc(p.nama)}, ${U.esc(p.kelas)}</h2><p class="ringkas"><b>${p.kukuh}</b> daripada ${p.a.length} tajuk kukuh. ${p.kini ? `Tajuk semasa: ${U.t(p.kini.t.tajuk)}.` : 'Semua tajuk selesai.'} Kali terakhir bermain ${p.masa.toLocaleDateString('ms-MY', { dateStyle: 'long' })}.</p>${this.bantu(p).map(s => `<p class="amaran">${U.t(s)}.</p>`).join('')}
      <div class="gulung"><table class="matriks"><thead><tr><th>Tajuk</th>${[1, 2, 3, 4, 5, 6].map(a => `<th>${ARAS[a][0]}</th>`).join('')}<th>Kefahaman</th></tr></thead><tbody>${l.map(x => `<tr><th><span class="ar" lang="ar">${U.esc(x.t.tajuk)}</span></th>${x.v.aras.map(y => !y.n ? '<td>–</td>' : !y.siap ? '<td class="m-belum"><small>Belum</small></td>' : y.pct === null ? `<td><small>${y.siap}/${y.n} dihantar</small></td>` : `<td class="${y.pct >= Maju.tetap.had ? 'm-kukuh' : y.pct >= 50 ? 'm-sedang' : 'm-lemah'}"><b>${y.pct}%</b></td>`).join('')}<td class="m-${x.st}"><b>${x.v.pct ?? '–'}${x.v.pct === null ? '' : '%'}</b><small>${x.kukuh ? 'Kukuh' : `${x.v.siap}/${x.v.n}`}</small></td></tr>`).join('')}</tbody></table></div>
      ${lemah.length ? `<h2>Yang masih mengelirukan pelajar ini</h2><ul class="lemah-s">${lemah.slice(0, 12).map(x => { const c = p.h.cub[Maju.k(x)]; return `<li>${U.t(x.label)} <small>${U.t(x.t.tajuk)}, ${ARAS[x.aras][0]}${c > 1 ? `, dimainkan ${c} kali` : ''}</small></li>`; }).join('')}</ul>` : ''}<button type="button" class="utama" id="m-jw">Baca jawapannya</button>`;
    U.$('#m-blk').onclick = () => { this.lihat = null; this.maju(); };
    U.$('#m-jw').onclick = () => { this.tapis.cari = p.nama; this.tapis.kelas = p.kelas; this.tab = 'jawab'; this.papar(); };
  },
  faham() {
    const p = this.penapis(), e = U.$('#isi'), r = this.tapisan(), n = s => String(s).toLowerCase().trim().replace(/\s+/g, ' ');
    const purata = a => { const s = a.map(this.skor).filter(x => x !== null); return s.length ? s.reduce((x, y) => x + y, 0) / s.length : null; };
    const orang = new Map(); r.forEach(x => { const k = n(x.nama) + '|' + n(x.kelas); (orang.get(k) || orang.set(k, []).get(k)).push(x); });
    const sel = a => { const v = purata(a), t = a.some(x => this.skor(x) === null); return !a.length ? '<td class="tiada">–</td>' : v === null ? '<td class="tunggu">semak</td>' : `<td class="${v >= .75 ? 'baik' : v >= .45 ? 'sederhana' : 'lemah'}">${Math.round(v * 100)}%${t ? '*' : ''}</td>`; };
    const soal = new Map(); r.filter(x => x.betul !== 'Semak').forEach(x => { const k = x.topikId + '|' + x.aras + '|' + x.tugas; (soal.get(k) || soal.set(k, []).get(k)).push(x); });
    const sukar = [...soal.values()].map(a => ({ a, v: a.filter(x => x.betul === 'Ya' && +x.cubaan === 1).length / a.length })).filter(x => x.v < 1).sort((x, y) => x.v - y.v || y.a.length - x.a.length).slice(0, 6);
    const tunggu = r.filter(x => this.skor(x) === null).length;
    e.innerHTML = p.html + (r.length ? `<p class="ringkas"><b>${orang.size}</b> pelajar, <b>${r.length}</b> jawapan, <b>${tunggu}</b> menunggu semakan</p>
      <h2>Kefahaman mengikut aras Bloom</h2><div class="gulung"><table><thead><tr><th>Pelajar</th><th>Kelas</th>${[1, 2, 3, 4, 5, 6].map(a => `<th>${ARAS[a][0]}</th>`).join('')}</tr></thead><tbody>${[...orang.values()].sort((a, b) => a[0].kelas.localeCompare(b[0].kelas) || a[0].nama.localeCompare(b[0].nama)).map(a => `<tr><th><button type="button" class="pautan" data-n="${U.esc(a[0].nama)}">${U.esc(a[0].nama)}</button></th><td>${U.esc(a[0].kelas)}</td>${[1, 2, 3, 4, 5, 6].map(l => sel(a.filter(x => +x.aras === l))).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="kecil">Betul pada cubaan pertama 100%, selepas mencuba semula 50%, penerangan ditunjukkan 0%. Markah guru menggantikan skor automatik. * ada jawapan yang belum disemak.</p>
      ${sukar.length ? `<h2>Soalan yang paling mengelirukan</h2><ul class="sukar">${sukar.map(x => `<li><b>${Math.round(x.v * 100)}%</b><span>${U.t(x.a[0].tugas)}<small>${U.t(x.a[0].topik)}, ${ARAS[x.a[0].aras][0]}: ${x.a.length} jawapan</small></span></li>`).join('')}</ul>` : ''}` : '<p class="kosong">Belum ada jawapan. Kongsi pautan permainan ini dengan pelajar; jawapan mereka akan muncul di sini.</p>');
    p.ikat(() => this.faham());
    U.$$('[data-n]', e).forEach(b => b.onclick = () => { this.tapis.cari = b.dataset.n; this.tab = 'jawab'; this.papar(); });
  },
  jawab() {
    const f = this.tapis, p = this.penapis('ya'), e = U.$('#isi'), c = f.cari.toLowerCase();
    const r = this.tapisan().filter(x => (!f.aras || String(x.aras) === f.aras) && (!f.semak || (f.semak === 'belum' ? this.skor(x) === null : f.semak === 'salah' ? x.betul === 'Tidak' : x.cubaan > 1)) && (!c || [x.nama, x.jawapan, x.alasan, x.tugas].join(' ').toLowerCase().includes(c)));
    e.innerHTML = p.html + `<p class="ringkas"><b>${r.length}</b> jawapan</p>` + r.slice(0, this.had).map(x => `<article class="rekod" data-id="${U.esc(x.id)}"><header><b>${U.esc(x.nama)}</b> <span>${U.esc(x.kelas)}</span><span class="status ${x.betul === 'Semak' ? 'tunggu' : x.betul === 'Tidak' ? 'lemah' : x.cubaan > 1 ? 'sederhana' : 'baik'}">${x.betul === 'Semak' ? 'Perlu semakan' : x.betul === 'Tidak' ? 'Tidak tepat' : x.cubaan > 1 ? `Betul, cubaan ke-${U.esc(x.cubaan)}` : 'Betul, cubaan pertama'}</span></header>
      <p class="kecil">${U.t(x.topik)}, ${ARAS[x.aras]?.[0]}. ${U.esc(new Date(x.masa).toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' }))}, ${U.esc(x.saat)} saat</p><p><b>${U.t(x.tugas)}</b></p><p class="jejak">${U.t(x.jawapan)}</p>${x.alasan ? `<p class="alasan">${U.t(x.alasan)}</p>` : ''}
      <div class="semakan"><select aria-label="Markah"><option value="">Markah</option>${[0, 1, 2, 3].map(m => `<option ${x.markah !== '' && +x.markah === m ? 'selected' : ''} value="${m}">${m}/3</option>`).join('')}</select><input aria-label="Ulasan" maxlength="1000" placeholder="Ulasan untuk pelajar" value="${U.esc(x.ulasan)}"><button type="button" class="utama kecilan">Simpan</button></div></article>`).join('') + (r.length > this.had ? '<button type="button" class="sepi gelap" id="lagi">Papar lagi</button>' : '') + (r.length ? '' : '<p class="kosong">Tiada jawapan yang sepadan.</p>');
    p.ikat(() => this.jawab());
    const l = U.$('#lagi'); if (l) l.onclick = () => { this.had += 40; this.jawab(); };
    U.$$('.rekod', e).forEach(a => { const b = U.$('button', a); b.onclick = async () => {
      const x = this.rekod.find(y => y.id === a.dataset.id), v = U.$('select', a).value, markah = v === '' ? '' : +v, ulasan = U.$('input', a).value.trim();
      b.disabled = true; b.textContent = 'Menyimpan…';
      try { await API.post('semak', { id: x.id, markah, ulasan }); Object.assign(x, { markah, ulasan }); b.textContent = 'Disimpan'; } catch (err) { U.toast(err.message); b.textContent = 'Simpan'; if (err.code === 'AUTH') { this.tetap(null); return this.masuk(err.message); } }
      b.disabled = false;
    }; });
  },
  csv() {
    const k = ['masa', 'nama', 'kelas', 'topik', 'aras', 'tugas', 'jawapan', 'betul', 'cubaan', 'alasan', 'saat', 'markah', 'ulasan'];
    this.fail('jawapan-mantiq.csv', [k, ...this.tapisan().map(r => k.map(x => x === 'aras' ? ARAS[r.aras][0] : r[x]))]);
  },
  fail(nama, baris) {
    const q = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = ' ' + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const b = new Blob(['\ufeff' + baris.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  // Sembang pelajar: semua mesej, termasuk yang ditapis, boleh dibaca dan diurus di sini
  async sembang() {
    const e = U.$('#isi'), c = Maju.tetap; e.innerHTML = '<p class="kosong">Memuatkan…</p>'; let h;
    try { h = await API.post('senaraiSembang'); } catch (err) { if (this.tab !== 'sembang') return; if (err.code === 'AUTH') { this.tetap(null); return this.masuk(err.message); } e.innerHTML = `<p class="kosong">${/tidak dikenali/i.test(err.message) ? 'Bahagian ini memerlukan Kode.gs yang terbaharu. Tampal Kode.gs baharu dalam Apps Script, kemudian Deploy > Manage deployments > Edit > New version.' : U.esc(err.message)}</p>`; return; }
    if (this.tab !== 'sembang' || !e.isConnected) return;
    const pil = [['bebas', 'Pelajar boleh menaip (perkataan ditapis)'], ['frasa', 'Ayat sedia ada sahaja'], ['tutup', 'Tutup sembang']], baki = s => ({ Dihantar: 'baik', Ditapis: 'lemah', Dipadam: 'sederhana' }[s] || '');
    e.innerHTML = `<form class="sempit" id="sbt"><h2>Kawan dan sembang</h2><label class="semak-k"><input type="checkbox" id="sb-kw" ${c.kawan === false ? '' : 'checked'}> Tunjukkan kawan yang bermain pada masa yang sama</label><label>Sembang<select id="sb-md">${pil.map(([v, n]) => `<option value="${v}" ${(c.sembang || 'bebas') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Perkataan tambahan yang perlu ditapis, dipisahkan dengan koma<textarea id="sb-tb" rows="2" maxlength="2000">${U.esc(h.tambahan || '')}</textarea></label><p class="kecil">Tapisan memeriksa bahasa Melayu, Inggeris dan Arab, termasuk ejaan yang disamarkan. Pautan dan nombor telefon juga ditahan. Mesej yang ditapis tidak sampai kepada pelajar lain.</p><button class="utama">Simpan</button></form>
      <h2>Mesej terkini</h2>${API.demo ? '<p class="kosong">Sembang hanya berfungsi apabila permainan disambungkan kepada Apps Script.</p>' : h.mesej.length ? `<div class="gulung"><table class="sb-guru"><thead><tr><th>Masa</th><th>Pelajar</th><th>Mesej</th><th>Status</th><th></th></tr></thead><tbody>${h.mesej.map(m => `<tr><td>${U.esc(new Date(m.masa).toLocaleString('ms-MY', { dateStyle: 'short', timeStyle: 'short' }))}</td><th>${U.esc(m.nama)}<small>${U.esc(m.kelas)}</small></th><td><bdi>${U.esc(m.mesej)}</bdi></td><td><span class="status ${baki(m.status)}">${U.esc(m.status)}</span></td><td>${m.status === 'Dihantar' ? `<button type="button" class="sepi gelap" data-pd="${U.esc(m.id)}">Padam</button>` : ''}<button type="button" class="sepi gelap" data-sk="${U.esc(m.id)}" data-y="${m.disekat ? '' : 1}">${m.disekat ? 'Benarkan semula' : 'Sekat pelajar ini'}</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="kosong">Belum ada mesej.</p>'}`;
    const buat = async (a, d, k) => { try { await API.post(a, d); U.toast(k); await Maju.muat(); if (this.tab === 'sembang') this.sembang(); } catch (err) { if (err.code === 'AUTH') { this.tetap(null); return this.masuk(err.message); } U.toast(err.message); } };
    U.$('#sbt').onsubmit = ev => { ev.preventDefault(); buat('simpanTetapan', { tetapan: { kawan: U.$('#sb-kw').checked, sembang: U.$('#sb-md').value, tambahan: U.$('#sb-tb').value } }, 'Tetapan sembang disimpan.'); };
    U.$$('[data-pd]', e).forEach(b => b.onclick = () => buat('padamSembang', { id: b.dataset.pd }, 'Mesej dipadam.')); U.$$('[data-sk]', e).forEach(b => b.onclick = () => buat('sekatSembang', { id: b.dataset.sk, sekat: !!b.dataset.y }, b.dataset.y ? 'Pelajar ini tidak boleh bersembang.' : 'Pelajar ini boleh bersembang semula.'));
  },
  tetapan() {
    const c = Maju.tetap, u = Maju.urut(), pil = (n, a, v) => `<select id="${n}">${a.map(([x, l]) => `<option value="${x}" ${+x === +v ? 'selected' : ''}>${U.esc(l)}</option>`).join('')}</select>`;
    U.$('#isi').innerHTML = `<form class="sempit" id="tk"><h2>Laluan tajuk</h2><label class="semak-k"><input type="checkbox" id="k-kunci" ${c.kunci ? 'checked' : ''}> Kunci tajuk seterusnya sehingga tajuk semasa kukuh</label><label>Tajuk dianggap kukuh apabila kefahaman mencapai${pil('k-had', [60, 70, 80, 90, 100].map(x => [x, x + '%']), c.had)}</label><label>Buka terus hingga tajuk ini, walaupun belum kukuh${pil('k-buka', u.map((t, i) => [i + 1, `${i + 1}. ${t.tajuk}`]), c.buka)}</label><p class="kecil">Kefahaman dikira daripada soalan yang disemak secara automatik. Semua aras, daripada Ingat hingga Cipta, disemak secara automatik. Tetapan ini terpakai kepada semua pelajar.</p><button class="utama">Simpan tetapan</button></form>${API.demo ? '' : '<div id="ts-t"></div>'}`;
    U.$('#tk').onsubmit = async e => { e.preventDefault(); try { await API.post('simpanTetapan', { tetapan: { kunci: U.$('#k-kunci').checked, had: +U.$('#k-had').value, buka: +U.$('#k-buka').value } }); await Maju.muat(); U.toast('Tetapan kelas disimpan.'); } catch (err) { if (err.code === 'AUTH') { this.tetap(null); return this.masuk(err.message); } U.toast(err.message); } };
    if (API.demo) return;
    U.$('#ts-t').innerHTML = '<form class="sempit" id="ts"><h2>Tukar kata laluan</h2><label>Kata laluan semasa<input id="sl" type="password" required autocomplete="current-password"></label><label>Kata laluan baharu (sekurang-kurangnya 8 aksara)<input id="sb" type="password" required minlength="8" autocomplete="new-password"></label><button class="utama">Tukar</button><p><button type="button" class="sepi gelap" id="keluarg">Log keluar</button></p></form>';
    U.$('#ts').onsubmit = async e => { e.preventDefault(); try { this.tetap((await API.post('tukarSandi', { lama: U.$('#sl').value, baru: U.$('#sb').value })).token); e.target.reset(); U.toast('Kata laluan sudah ditukar.'); } catch (err) { U.toast(err.message); } };
    U.$('#keluarg').onclick = () => { this.tetap(null); location.hash = ''; };
  },
  topik() {
    U.$('#isi').innerHTML = `<p>Tambah topik dengan memilih satu mekanik permainan, kemudian isi kandungannya. Topik terbina juga boleh disunting.</p><button type="button" class="utama" id="tb">Tambah topik</button><div class="senarai-topik">${App.topik.map(t => `<div><span class="mini ${U.esc(t.warna || 'biru')}">${this.ikon(t.game)}</span><span><b lang="ar" class="ar">${U.esc(t.tajuk)}</b><small>${Game[t.game].nama}${t.aktif === false ? ', disembunyikan' : ''}</small></span>${t.gerak?.length ? `<button type="button" class="sepi gelap" data-bk="${U.esc(t.id)}">Buku pop-up</button>` : ''}<button type="button" class="sepi gelap" data-mn="${U.esc(t.id)}">Cuba main</button><button type="button" class="sepi gelap" data-s="${U.esc(t.id)}">Sunting</button><button type="button" class="sepi gelap" data-h="${U.esc(t.id)}">${t.aktif === false ? 'Paparkan' : 'Sembunyikan'}</button>${t.sunting ? `<button type="button" class="sepi gelap" data-p="${U.esc(t.id)}">${t.asal ? 'Pulihkan asal' : 'Padam'}</button>` : ''}</div>`).join('')}</div>`;
    U.$('#tb').onclick = () => this.pilihGame();
    U.$$('[data-bk]').forEach(b => b.onclick = () => Buku.papar(App.topik.find(t => t.id === b.dataset.bk), () => this.papar()));
    U.$$('[data-mn]').forEach(b => b.onclick = () => { const t = App.topik.find(x => x.id === b.dataset.mn); App.pratonton = true; App.main(t, 0, App.tugas(t)); });
    U.$$('[data-s]').forEach(b => b.onclick = () => { this.draf = structuredClone(App.topik.find(t => t.id === b.dataset.s)); this.papar(); });
    U.$$('[data-h]').forEach(b => b.onclick = () => { const t = structuredClone(App.topik.find(x => x.id === b.dataset.h)); t.aktif = t.aktif === false; this.hantar(t); });
    U.$$('[data-p]').forEach(b => b.onclick = () => {
      const t = App.topik.find(x => x.id === b.dataset.p), d = U.$('#dlg');
      d.innerHTML = `<form method="dialog"><h2>${t.asal ? 'Pulihkan versi asal' : 'Padam'} ${U.t(t.tajuk)}?</h2><p>${t.asal ? 'Suntingan anda pada topik ini akan dibuang.' : 'Topik ini akan dibuang.'} Jawapan pelajar tetap disimpan.</p><div class="aksi"><button class="sepi gelap" value="">Batal</button><button class="utama" value="ya">${t.asal ? 'Pulihkan' : 'Padam'}</button></div></form>`;
      d.returnValue = ''; d.showModal(); d.onclose = async () => { d.onclose = null; if (d.returnValue !== 'ya') return; try { await API.post('padamTopik', { id: t.id }); this.muat(); } catch (e) { U.toast(e.message); } };
    });
  },
  async hantar(t) {
    const { asal, sunting, ...bersih } = t;
    try { await API.post('simpanTopik', { topik: bersih }); this.draf = null; U.toast('Topik disimpan.'); await this.muat(); return true; } catch (e) { if (e.code === 'AUTH') { this.tetap(null); this.masuk(e.message + ' Draf topik anda masih ada selagi halaman ini tidak ditutup.'); } else U.toast(e.message); }
  },
  pilihGame() {
    U.$('#isi').innerHTML = `<h2>Pilih cara pelajar akan berfikir</h2><div class="rak">${Object.entries(Game).map(([k, g], i) => `<button type="button" class="kad ${['biru', 'merah', 'hijau', 'kuning'][i % 4]}" data-g="${k}"><span class="kad-seni">${this.ikon(k)}</span><span class="kad-isi"><b>${g.nama}</b><span>${g.terang}</span></span></button>`).join('')}</div>`;
    U.$$('[data-g]').forEach(b => b.onclick = () => {
      const g = b.dataset.g, kosong = Object.fromEntries(Object.entries(Game[g].jadual).map(([k, j]) => [k, [Object.fromEntries(j.medan.map(m => [m[0], '']))]]));
      this.draf = { id: 't' + U.id().slice(0, 10), tajuk: '', ms: '', game: g, warna: 'biru', nota: '', ingat: [{ ayat: '', umpan: '' }], t: kosong, nilai: [{ dakwaan: '', putusan: 'Setuju', huraian: '' }], soalan: [{ aras: '2', jenis: 'pilih', soalan: '', isi: '', skema: '' }], cipta: { arahan: '' }, bina: [{ nama: '', isi: '', umpan: '' }], baharu: true }; this.papar();
    });
  },
  borang() {
    const d = this.draf, g = Game[d.game], e = App.el();
    const umum = { gerak: { tajuk: 'Buku pop-up (motion graphic)', nota: `Satu baris menjadi satu halaman buku. Tulis pelakon sebagai gambar=label, dipisahkan dengan koma, contohnya: keldai=حمار, kuda=حصان, kad=ناهق. Gambar yang tersedia: ${Buku.pelakonBoleh().join(', ')}. "kad" ialah kad bertulis. Pelakon terakhir biasanya menjadi hasil.`, medan: [['set', 'Latar', Object.keys(Buku.SET), Buku.SET], ['aksi', 'Gerakan', Object.keys(Buku.AKSI), Object.fromEntries(Object.entries(Buku.AKSI).map(([k, x]) => [k, `${x.nama} (${x.min}+ pelakon)`]))], ['pelakon', 'Pelakon'], ['teks', 'Soalan sebelum pita ditarik'], ['nota', 'Teks asal nota pada pita (Arab)'], ['simpul', 'Huraian selepas gerakan'], ['uji', 'Uji: contoh = jawapan / umpan']] }, ingat: { tajuk: 'Aras Ingat', nota: 'Letak jawapan dalam kurungan siku, contohnya: Zati ialah yang [داخل] dalam hakikat. Umpan ialah istilah yang mengelirukan, dipisahkan dengan koma.', medan: [['ayat', 'Ayat dengan [jawapan]'], ['umpan', 'Umpan'], ['maksud', 'Maksud ayat (pilihan)']] }, nilai: { tajuk: 'Aras Nilai', nota: 'Tulis satu hujah yang betul atau salah untuk dihakimi pelajar.', medan: [['dakwaan', 'Hujah'], ['putusan', 'Keputusan tepat', ['Setuju', 'Tidak setuju']], ['huraian', 'Huraian'], ['isi', 'Sebab untuk dipilih (satu baris satu, yang betul dahulu)']] }, soalan: { tajuk: 'Soalan aras Faham, Aplikasi dan Analisis', nota: 'Semua soalan dijawab tanpa menulis dan disemak secara automatik. Pilih jenisnya, kemudian isi satu baris bagi setiap pilihan. Pilihan jawapan: baris pertama ialah jawapan yang betul, dan petua bagi jawapan salah ditulis selepas >>. Padanan: tulis Kotak >> kad // kad. Susunan: tulis mengikut turutan yang betul.', medan: [['aras', 'Aras', ['2', '3', '4', '5']], ['jenis', 'Jenis', ['pilih', 'padan', 'susun'], { pilih: 'Pilihan jawapan', padan: 'Padanan', susun: 'Susunan' }], ['soalan', 'Soalan'], ['isi', 'Pilihan, padanan atau susunan (satu baris satu)'], ['skema', 'Penerangan selepas menjawab']] }, bina: { tajuk: 'Aras Cipta: tema dan kepingan', nota: 'Pelajar memilih satu tema, kemudian membina daripada kepingan. Tulis satu baris bagi setiap tempat, contohnya: الفصل >> ناطق. Umpan ialah kepingan yang tidak diperlukan, dipisahkan dengan //.', medan: [['nama', 'Tema'], ['isi', 'Tempat >> kepingan (satu baris satu)'], ['umpan', 'Umpan']] } };
    const data = k => umum[k] ? (d[k] ||= []) : (d.t[k] ||= []);
    const J = { gerak: umum.gerak, ingat: umum.ingat, ...g.jadual, soalan: umum.soalan, nilai: umum.nilai, bina: umum.bina };
    const sel = (k, i, m, v) => m[2] ? `<select data-k="${k}" data-i="${i}" data-m="${m[0]}" aria-label="${U.esc(m[1])}">${(m[2].includes('') || m[2].includes(v) ? m[2] : ['', ...m[2]]).map(o => `<option value="${U.esc(o)}" ${o === v ? 'selected' : ''}>${U.esc(m[3]?.[o] || Lukis.nama[o] || (m[0] === 'aras' && ARAS[o]?.[0]) || o || 'Pilih')}</option>`).join('')}</select>` : `<textarea rows="${m[0] === 'isi' ? 4 : 1}" dir="auto" data-k="${k}" data-i="${i}" data-m="${m[0]}" aria-label="${U.esc(m[1])}">${U.esc(m[0] === 'isi' ? v.replace(/\s*;;\s*/g, '\n') : v)}</textarea>`;
    const jad = (k, j) => `<fieldset class="jadual"><legend>${U.t(j.tajuk)}</legend><p class="kecil">${U.t(j.nota)}</p>${data(k).map((r, i) => `<div class="baris">${j.medan.map(m => `<label class="${/sebab|ayat|dakwaan|huraian|arahan|sifat|petunjuk|soalan|skema|situasi|pelakon|teks|simpul|nota|uji|maksud|aksi|isi/.test(m[0]) && (!m[2] || m[0] === 'aksi') && !(k === 'sifat') || m[0] === 'sebab' ? 'lebar' : ''}">${U.t(m[1])}${sel(k, i, m, r[m[0]] || '')}</label>`).join('')}<button type="button" class="buang" data-b="${k}" data-i="${i}">Buang baris ${i + 1}</button></div>`).join('')}<button type="button" class="sepi gelap" data-tb="${k}">Tambah baris</button></fieldset>`;
    e.innerHTML = `<div class="kertas lebar"><div><button type="button" class="balik gelap" id="bt">Batal suntingan</button><h1>${d.baharu ? 'Topik baharu' : 'Sunting topik'}</h1><p><b>${g.nama}.</b> ${U.t(g.terang)}</p>${d.baharu ? '<p><button type="button" class="sepi gelap" id="ct">Isi dengan contoh untuk diubah suai</button></p>' : ''}
      <fieldset class="jadual"><legend>Maklumat topik</legend><div class="baris"><label>Tajuk (Arab)<input data-u="tajuk" dir="auto" value="${U.esc(d.tajuk)}"></label><label>Tajuk kecil<input data-u="ms" dir="auto" value="${U.esc(d.ms)}"></label><label>Folder<select data-u="folder"><option value="">Tajuk tambahan</option>${Object.entries(BAB).map(([n, x]) => `<option value="${n}" ${+d.folder === +n ? 'selected' : ''}>${n}. ${x}</option>`).join('')}</select></label><label class="lebar">Nota ringkas<textarea data-u="nota" rows="3" dir="auto">${U.esc(d.nota)}</textarea></label></div></fieldset>
      ${Object.entries(J).map(([k, j]) => jad(k, j)).join('')}
      <fieldset class="jadual"><legend>Arahan aras Cipta</legend><div class="baris"><label class="lebar">Arahan<textarea data-c="arahan" rows="2" dir="auto">${U.esc(d.cipta?.arahan)}</textarea></label></div></fieldset>
      <p class="kecil">Pusingan pertama permainan menjadi aras Faham, yang terakhir Analisis, dan yang di tengah Aplikasi. Susun daripada mudah kepada sukar.</p><div id="ral" role="alert"></div><div class="aksi lekat"><button type="button" class="sepi gelap" id="cg">Tonton buku pop-up</button><button type="button" class="sepi gelap" id="cb">Cuba main</button><button type="button" class="utama" id="sm">Simpan topik</button></div></div></div>`;
    const lukis = () => { const y = scrollY; this.borang(); scrollTo(0, y); };
    e.oninput = x => { const s = x.target.dataset; if (this.draf !== d) return; if (s.u) d[s.u] = x.target.value; else if (s.c) (d.cipta ||= {})[s.c] = x.target.value; else if (s.k) data(s.k)[s.i][s.m] = x.target.value; };
    U.$('#bt').onclick = () => { this.draf = null; this.tab = 'topik'; this.papar(); };
    const ct = U.$('#ct'); if (ct) ct.onclick = () => { const a = window.TOPIK_ASAL.find(t => t.game === d.game); Object.assign(d, structuredClone({ tajuk: a.tajuk + ' (salinan)', ms: a.ms, nota: a.nota, gerak: a.gerak, ingat: a.ingat, t: a.t, soalan: a.soalan, nilai: a.nilai, cipta: a.cipta, bina: a.bina })); this.borang(); };
    U.$$('[data-tb]').forEach(b => b.onclick = () => { data(b.dataset.tb).push(Object.fromEntries(J[b.dataset.tb].medan.map(m => [m[0], m[2] && !m[2].includes('') && umum[b.dataset.tb] ? m[2][0] : '']))); lukis(); });
    U.$$('[data-b]').forEach(b => b.onclick = () => { data(b.dataset.b).splice(+b.dataset.i, 1); lukis(); });
    const sah = () => {
      const x = structuredClone(d); delete x.baharu;
      const isi = a => (a || []).map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v).trim()])));
      x.gerak = isi(x.gerak).filter(r => r.pelakon || r.teks); x.ingat = isi(x.ingat).filter(r => r.ayat); x.nilai = isi(x.nilai).filter(r => r.dakwaan); x.soalan = isi(x.soalan).filter(r => r.soalan); x.bina = isi(x.bina).filter(r => r.nama || r.isi);
      Object.keys(g.jadual).forEach(k => x.t[k] = isi(x.t[k]).filter(r => Object.values(r).some(Boolean)));
      const r = Buku.semak(x.gerak); if (!x.tajuk.trim()) r.push('Isi tajuk topik.');
      Object.entries(g.jadual).forEach(([k, j]) => x.t[k].length || r.push(`Jadual ${j.tajuk} masih kosong.`));
      x.ingat.forEach((y, i) => /\[[^\]]+\]/.test(y.ayat) || r.push(`Aras Ingat baris ${i + 1}: letak jawapan dalam [ ].`));
x.soalan.forEach((y, i) => { const n = Soalan.baris(y.isi).length, nm = `Soalan baris ${i + 1}`; y.aras ||= '2'; y.jenis ||= 'pilih'; if (!y.skema) r.push(`${nm}: tulis penerangan ringkas.`); if (n < 2) r.push(`${nm}: tulis sekurang-kurangnya dua baris pilihan.`); else if (y.jenis === 'padan' && Soalan.kotak(y.isi).some(z => !z.nama || !z.jwb.length)) r.push(`${nm}: tulis setiap baris sebagai Kotak >> kad // kad.`); });
      x.nilai.forEach((y, i) => Soalan.baris(y.isi).length > 1 || r.push(`Aras Nilai baris ${i + 1}: tulis sebab yang betul dan sekurang-kurangnya satu sebab lain.`));
      x.bina.forEach((y, i) => { const k = Soalan.kotak(y.isi); if (!y.nama || k.length < 2 || k.some(z => !z.nama || z.jwb.length !== 1)) r.push(`Aras Cipta baris ${i + 1}: isi nama tema dan sekurang-kurangnya dua baris Tempat >> kepingan.`); });
      if (!r.some(y => /kosong/.test(y))) { try { r.push(...g.semak(x.t)); } catch (err) { r.push('Kandungan permainan tidak lengkap.'); } }
      U.$('#ral').innerHTML = r.length ? `<div class="amaran"><b>Perlu dibetulkan:</b><ul>${r.map(y => `<li>${U.t(y)}</li>`).join('')}</ul></div>` : '';
      if (r.length) { U.$('#ral').scrollIntoView({ block: 'center' }); return null; } return x;
    };
    U.$('#sm').onclick = async ev => { const x = sah(); if (!x) return; ev.target.disabled = true; this.tab = 'topik'; if (!await this.hantar(x) && ev.target.isConnected) ev.target.disabled = false; };
    U.$('#cg').onclick = () => { const a = (d.gerak || []).filter(r => r.pelakon || r.teks), s = a.length ? Buku.semak(a) : ['Tambah sekurang-kurangnya satu baris dalam jadual Buku pop-up.']; if (s.length) { U.$('#ral').innerHTML = `<div class="amaran"><ul>${s.map(y => `<li>${U.t(y)}</li>`).join('')}</ul></div>`; return; } Buku.papar({ id: d.id, tajuk: d.tajuk || 'معيار العلم', gerak: a }, () => this.papar()); };
    U.$('#cb').onclick = () => { const x = sah(); if (x) { App.pratonton = true; App.main(x, 0, App.tugas(x)); } };
  }
};

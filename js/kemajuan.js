/* Penguasaan tajuk: skor terkini setiap soalan, kunci tajuk seterusnya, dan peta kemajuan.
   Kukuh = semua soalan dihantar DAN puratanya mencapai sasaran guru. */
const Maju = {
  asal: { kunci: true, had: 80, buka: 1 }, baru: null, _g: new WeakMap(),
  get tetap() { return { ...this.asal, ...Simpan.baca('kelasTetap', {}) }; },
  get sid() { return App.pemain?.sid || ''; },
  auto: () => true, // semua soalan kini disemak secara automatik
  kunciRekod: r => `${r.topikId}|${r.aras}|${String(r.tugas).trim().slice(0, 380).trim()}`,
  k(x) { return this.kunciRekod({ topikId: x.t.id, aras: x.aras, tugas: x.label }); },
  tugas(t) { let g = this._g.get(t); if (!g) this._g.set(t, g = App.tugas(t)); return g; },
  // 1 = tepat pada cubaan pertama, 0.5 = selepas mencuba semula, 0 = penerangan ditunjukkan, null = menunggu guru
  mata: r => r.betul === 'Semak' ? null : r.betul === 'Tidak' ? 0 : +r.cubaan > 1 ? .5 : 1,
  skor() {
    let s = Simpan.baca('skor_' + this.sid, null); if (s) return s;
    s = {}; const siap = App.siap(), lemah = Simpan.baca('lemah_' + this.sid, {}); // pindahkan data versi terdahulu
    App.topik.forEach(t => this.tugas(t).forEach(x => { if (siap[x.kunci]) s[this.k(x)] = !this.auto(x) ? null : lemah[x.kunci] ? .5 : 1; }));
    if (this.sid) Simpan.tulis('skor_' + this.sid, s); return s;
  },
  // `pada`: masa rekod (1 jika rekod tidak membawa masa). Soalan yang ditambah kemudian (sejak) tidak dituntut daripada pelajar yang sudah menyiapkan level sebelum itu.
  nilai(t, s = this.skor(), pada = null) {
    const g = this.tugas(t).filter(x => !pada || !x.d.sejak || !(new Date(pada) < new Date(x.d.sejak)) || this.k(x) in s), a = g.filter(this.auto), ada = x => this.k(x) in s, v = x => +s[this.k(x)] || 0, j = a.filter(ada), jum = l => l.reduce((n, x) => n + v(x), 0), siap = g.filter(ada).length;
    return { n: g.length, siap, pct: j.length ? Math.round(jum(j) / j.length * 100) : null, kukuh: g.length > 0 && siap === g.length && (!a.length || jum(a) / a.length * 100 >= this.tetap.had - .001), lemah: j.filter(x => v(x) < 1).sort((x, y) => v(x) - v(y)),
      aras: [1, 2, 3, 4, 5, 6].map(l => { const q = g.filter(x => x.aras === l), b = q.filter(this.auto), c = b.filter(ada); return { a: l, n: q.length, siap: q.filter(ada).length, pct: c.length ? Math.round(jum(c) / c.length * 100) : null, auto: b.length }; }) };
  },
  catat(x, r) {
    const s = this.skor(), k = Simpan.baca('kukuh_' + this.sid, {}); s[this.k(x)] = this.mata(r); Simpan.tulis('skor_' + this.sid, s);
    if (!k[x.t.id] && this.nilai(x.t, s).kukuh) { k[x.t.id] = Date.now(); Simpan.tulis('kukuh_' + this.sid, k); this.baru = x.t.id; }
  },
  urut: () => App.topik.filter(t => t.aktif !== false && BAB[t.folder]),
  // Keadaan semua tajuk dalam laluan. Sekali kukuh, kekal kukuh.
  keadaan(s = this.skor(), k = Simpan.baca('kukuh_' + this.sid, {})) {
    const c = this.tetap; let rantai = true;
    return this.urut().map((t, i) => { const v = this.nilai(t, s), kukuh = !!k[t.id] || v.kukuh, kunci = c.kunci && i >= c.buka && !rantai; rantai = rantai && kukuh; return { t, i, v, kukuh, kunci, st: kukuh ? 'kukuh' : kunci ? 'kunci' : v.siap ? 'sedang' : 'belum' }; });
  },
  terkunci(t) { return !!this.keadaan().find(x => x.t.id === t.id)?.kunci; },
  terbuka(t) { return !this.terkunci(t); },
  kini() { const a = this.keadaan(); return a.find(x => !x.kukuh && !x.kunci) || null; },
  // Main semula rekod mengikut masa: digunakan oleh bilik guru dan sambungan peranti
  ulang(rekod) {
    const s = {}, k = {}, cub = {}, T = new Map(App.topik.map(t => [t.id, t]));
    rekod.forEach(r => { if (r.topikId === '_mula') { for (const o of [s, k, cub]) for (const x in o) delete o[x]; return; } if (r.topikId === '_sijil') return; const q = this.kunciRekod(r), t = T.get(r.topikId); s[q] = this.mata(r); cub[q] = (cub[q] || 0) + 1; if (t && !k[r.topikId] && this.nilai(t, s, r.masa || 1).kukuh) k[r.topikId] = +new Date(r.masa) || 1; });
    return { s, k, cub };
  },
  async muat() { try { const b = await API.tetapan(), d = JSON.stringify(this.tetap); Simpan.tulis('kelasTetap', b || {}); return d !== JSON.stringify(this.tetap); } catch (e) { return false; } },
  async sambung(sid) {
    App.el().innerHTML = `<div class="kertas"><h1>${L('Menyambung kemajuan anda')}</h1><p>${L('Sekejap, sedang memuatkan…')}</p></div>`;
    try {
      const d = await API.post('kemajuan', { sid }); if (!d.nama) throw new Error(L('Pautan ini tidak sah.'));
      const p = { sid, nama: d.nama, kelas: d.kelas }, h = this.ulang(d.rekod), siap = {};
      App.topik.forEach(t => this.tugas(t).forEach(x => { if (this.k(x) in h.s) siap[x.kunci] = 1; }));
      Simpan.tulis('semua', [...Simpan.baca('semua', []).filter(x => x.sid !== sid), p]); Simpan.tulis('pemain', p); Simpan.tulis('siap_' + sid, siap); Simpan.tulis('skor_' + sid, h.s); Simpan.tulis('kukuh_' + sid, h.k); ['sesi', 'draf', 'tempat'].forEach(k => Simpan.buang(`${k}_${sid}`));
      location.replace('#kemajuan');
    } catch (e) { App.el().innerHTML = `<div class="kertas"><h1>${L('Kemajuan tidak dapat disambung')}</h1><p>${U.esc(e.message)}</p><p><a class="utama" href="#">${L('Kembali ke kota')}</a></p></div>`; }
  },
  gembok: (x = 0, y = 0, s = 1) => `<g class="gembok" transform="translate(${x} ${y}) scale(${s})"><path class="gm-gelung" d="M-17-14v-16a17 17 0 0 1 34 0v16" fill="none" stroke="#8f78d8" stroke-width="9"/><rect x="-29" y="-16" width="58" height="46" rx="9" fill="#4f3f9a"/><path d="M8-16h12a9 9 0 0 1 9 9v28a9 9 0 0 1-9 9H8z" fill="#3b2f7a"/><circle cy="3" r="6.5" fill="#b8f0d2"/><path d="M-3 4h6v14h-6z" fill="#b8f0d2"/></g>`,
  perlu(v) { const c = this.tetap; return v.siap < v.n ? L('{0} soalan lagi belum dijawab.', v.n - v.siap) : L('Kefahaman semasa {0}%. Sasaran {1}%.', v.pct ?? 0, c.had); },
  // Halaman apabila tajuk masih berkunci
  halamanKunci(t) {
    const x = this.kini(), h = encodeURIComponent(x.t.id);
    App.el().innerHTML = `<div class="kertas tamat gembok-hal"><div class="pop-kecil besar"><svg viewBox="-150 -80 300 150" aria-hidden="true"><g class="rantai"><path d="M-150 0H150M-120-50 120 55" stroke="#9cc4f5" stroke-width="12" stroke-dasharray="20 9" stroke-linecap="round" fill="none"/></g>${this.gembok(0, 4, 1.5)}</svg></div><h1>${L('Tajuk ini masih berkunci')}</h1><p class="ar tajuk-k" lang="ar">${U.esc(t.tajuk)}</p>${Nama.level(t)}<p class="lead">${L('Tajuk Mantiq saling berkaitan. Jom kukuhkan tajuk ini dahulu:')} <bdi class="ar" lang="ar">${U.esc(x.t.tajuk)}</bdi></p><p>${this.perlu(x.v)}</p><div class="hero-aksi"><a class="utama" href="#${h}${x.v.siap === x.v.n ? '/kukuh' : ''}">${L(x.v.siap === x.v.n ? 'Kukuhkan semula' : x.v.siap ? 'Sambung' : 'Mula')}</a><a class="sepi" href="#kemajuan">${L('Lihat kemajuan')}</a></div>${API.demo ? `<p class="kecil"><button type="button" class="pautan" id="bk-semua">${L('Semakan guru: buka semua tajuk dalam mod demo')}</button></p>` : ''}</div>`;
    const b = U.$('#bk-semua'); if (b) b.onclick = async () => { await API.post('simpanTetapan', { tetapan: { ...this.tetap, kunci: false } }); await this.muat(); App.laluan(); };
  },
  // Peta perjalanan pelajar
  papar(pilih) {
    const a = this.keadaan(), kk = a.filter(x => x.kukuh).length, kini = a.find(x => !x.kukuh && !x.kunci), sel = a.find(x => x.t.id === pilih) || kini || a.at(-1), sempit = innerWidth < 700, C = sempit ? 3 : 5, J = sempit ? 140 : 190, W = C * J + 50, R = Math.ceil(a.length / C), H = R * 205 + 40, rtl = document.documentElement.dir === 'rtl';
    const pos = i => { const r = Math.floor(i / C); let c = i % C; if (r % 2) c = C - 1 - c; if (rtl) c = C - 1 - c; return [25 + J / 2 + c * J, 84 + r * 205]; };
    let d = ''; a.forEach((x, i) => { const [px, py] = pos(i); if (!i) return d = `M${px} ${py}`; const [qx, qy] = pos(i - 1), lk = sempit ? 72 : 118; d += qy === py ? `L${px} ${py}` : `C${qx + (qx > W / 2 ? lk : -lk)} ${qy + 14} ${px + (px > W / 2 ? lk : -lk)} ${py - 14} ${px} ${py}`; });
    const nama = { kukuh: 'Kukuh', sedang: 'Sedang dibina', belum: 'Belum mula', kunci: 'Berkunci' };
    App.el().innerHTML = `<div class="kertas lebar kemajuan"><a class="balik" href="#">${L('Kembali ke kota')}</a><h1>${L('Kemajuan saya')}</h1><p class="lead">${kk === a.length ? L('Semua tajuk sudah kukuh. Alhamdulillah.') : L('Anda kukuh dalam {0} daripada {1} tajuk.', kk, a.length)}</p>
      <svg class="peta" viewBox="0 -34 ${W} ${H + 34}" dir="ltr"><defs><clipPath id="pt-klip"><circle r="35"/></clipPath></defs><path d="${d}" class="pt-tepi"/><path d="${d}" class="pt-jalan"/><path d="${d}" class="pt-lalu" id="pt-lalu"/>
      ${a.map((x, i) => { const [px, py] = pos(i), k = x.t.tajuk.split(' '), t2 = Math.ceil(k.length / 2), baris = x.t.tajuk.length > 15 ? [k.slice(0, t2).join(' '), k.slice(t2).join(' ')] : [x.t.tajuk]; return `<g class="pt-henti ${x.st} ${x === sel ? 'pilih' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${U.esc(x.t.tajuk)} ${U.esc(Nama.teks(x.t.tajuk))}: ${L(nama[x.st])}" transform="translate(${px} ${py})"><g class="pt-dalam" style="animation-delay:${i * 70}ms"><circle r="39" class="pt-bulat"/><g clip-path="url(#pt-klip)">${TOPIK_ASAL.some(y => y.id === x.t.id) ? `<image data-gb="topik/${x.t.id}" href="${gbr(`img/topik/${x.t.id}-${Tetapan.v.mod}.webp`)}" x="-68" y="-46" width="136" height="85"/>` : '<circle r="35" fill="#d9a88c"/>'}</g>${x.kukuh ? '<circle cx="27" cy="25" r="17" class="pt-lencana"/><path transform="translate(27 26) scale(.6)" d="M0-21l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z" class="pt-bintang"/>' : x.kunci ? `<circle r="35" fill="#1d1446" opacity=".45"/>${this.gembok(0, 0, .56)}` : `<g class="pt-angka"><rect x="${x.v.pct === null ? -17 : -30}" y="22" width="${x.v.pct === null ? 34 : 60}" height="28" rx="6"/><text y="43" class="pt-no">${x.v.pct === null ? i + 1 : x.v.pct + '%'}</text></g>`}</g>${baris.map((b, j) => `<text y="${72 + j * 22}" class="pt-nama ar" direction="rtl">${U.esc(b)}</text>`).join('')}</g>`; }).join('')}<g id="pt-himar"><image data-aku href="${Watak.src()}" x="-50" y="-106" width="100" height="100"/></g></svg><div id="pt-butir"></div>
      ${App.pemain && !API.demo ? `<div class="sambung"><h2>${L('Sambung pada peranti lain')}</h2><p>${L('Simpan pautan peribadi ini. Bukanya pada telefon atau komputer lain untuk menyambung kemajuan yang sama. Jangan kongsi dengan rakan.')}</p><button type="button" class="sepi" id="salin">${L('Salin pautan saya')}</button></div>` : ''}</div>`; U.$('#pt-butir').insertAdjacentHTML('afterend', Sijil.kad() + Ganjaran.album());
    const butir = x => {
      const v = x.v, id = encodeURIComponent(x.t.id), l = v.lemah;
      U.$('#pt-butir').innerHTML = `<section class="butir"><div><h2 class="ar" lang="ar">${U.esc(x.t.tajuk)}</h2>${Nama.level(x.t)}<p class="st-${x.st}"><b>${L(nama[x.st])}</b>${v.pct === null ? '' : ` <span>${L('Kefahaman {0}%', v.pct)}</span>`}</p><ul class="bar-bloom">${v.aras.filter(y => y.n).map(y => `<li><span>${namaAras(y.a)}</span><i><b style="width:${y.auto ? y.pct ?? 0 : y.siap / y.n * 100}%" class="${y.pct !== null && y.pct < 60 ? 'rendah' : ''}"></b></i><em>${y.auto && y.pct !== null ? y.pct + '%' : L('{0}/{1} dijawab', y.siap, y.n)}</em></li>`).join('')}</ul></div>
        <div>${x.kunci ? `<h3>${L('Masih berkunci')}</h3><p>${L('Kukuhkan tajuk sebelum ini untuk membukanya.')}</p>` : `<h3>${L(x.kukuh ? 'Tajuk ini sudah kukuh' : 'Untuk membuka tajuk seterusnya')}</h3>${x.kukuh ? '' : `<p>${this.perlu(v)}</p>`}${l.length ? `<p>${L('Yang masih mengelirukan anda:')}</p><ul class="lemah-s">${l.slice(0, 4).map(y => `<li>${U.t(Nama.tugas(y.label))}</li>`).join('')}</ul>` : ''}<p class="hero-aksi">${l.length ? `<a class="${v.siap === v.n ? 'utama' : 'sepi'}" href="#${id}/kukuh">${L('Kukuhkan semula')}</a>` : ''}<a class="${v.siap < v.n || !l.length ? 'utama' : 'sepi'}" href="#${id}">${L(v.siap ? v.siap < v.n ? 'Sambung' : 'Buka tajuk' : 'Mula')}</a></p>`}</div></section>`;
    }; if (sel) butir(sel);
    U.$$('.pt-henti').forEach(e => { const f = () => { U.$$('.pt-henti').forEach(z => z.classList.toggle('pilih', z === e)); butir(a[+e.dataset.i]); }; e.onclick = f; e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } }; });
    const s = U.$('#salin'); if (s) s.onclick = async () => { const u = location.href.split('#')[0] + '#sambung/' + this.sid; try { await navigator.clipboard.writeText(u); U.toast(L('Pautan disalin.')); } catch (e) { s.insertAdjacentHTML('afterend', `<input readonly value="${U.esc(u)}" aria-label="${L('Pautan peribadi')}">`); } };
    // Watak pelajar berjalan sepanjang laluan hingga ke tajuk semasa
    const ln = U.$('#pt-lalu'), hm = U.$('#pt-himar'), tuju = kini ? kini.i : a.length - 1, akhir = pos(tuju), pjg = ln.getTotalLength(); let tj = 0;
    for (let q = 0, b = 1e9; q <= 400; q++) { const z = ln.getPointAtLength(pjg * q / 400), j = Math.hypot(z.x - akhir[0], z.y - akhir[1]); if (j < b - .01) { b = j; tj = pjg * q / 400; } }
    const t0 = performance.now(), ms = Bengkel.diam() || !tuju ? 0 : 900 + tuju * 170;
    const f = t => { if (!hm.isConnected) return; const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1, e = 1 - (1 - p) ** 2, z = ln.getPointAtLength(tj * e); ln.style.strokeDasharray = `${tj * e} ${pjg}`; hm.setAttribute('transform', `translate(${z.x} ${z.y - (p < 1 ? Math.abs(Math.sin(t / 80)) * 9 : 0) - 24})`); if (p < 1) requestAnimationFrame(f); }; f(t0);
  }
};

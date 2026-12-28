/* Paparan ringkas (tanpa 3D): jalan kota yang sama, dalam bentuk gambar rumah setiap tajuk. */
{
// Hiasan kertas untuk buku pop-up
const pokok = (x, y, s = 1, w = 'var(--daun)') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3-22h6V0h-6z" fill="var(--kayu)"/><path d="M0-78c20 14 24 34 18 58h-36c-6-24-2-44 18-58z" fill="${w}"/><path d="M0-78c20 14 24 34 18 58H0c8-18 8-38 0-58z" fill="var(--daun2)"/></g>`;
const palma = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0C0-30-2-50 4-72l5 1C4-48 6-28 5 0z" fill="var(--kayu)"/><g fill="var(--daun)"><path d="M6-72c-14-14-30-12-38 0 14-4 26-4 38 0zM6-72c12-16 30-14 38-2-14-4-26-2-38 2z"/></g><g fill="var(--daun2)"><path d="M6-72c-18-2-28 8-30 22 8-10 18-18 30-22zM6-72c18-2 28 6 32 20-10-10-20-16-32-20zM6-72C2-88 12-98 26-98 18-90 12-82 6-72z"/></g></g>`;
const tingkap = (x, y, n = 1, w = 9, h = 13, j = 16) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * j}" y="${y}" width="${w}" height="${h}" rx="1" fill="var(--lampu)"/>`).join('');
const rumah = (x, y, w, h, d, a = 'var(--atap)') => `<path d="M${x} ${y}v${-h}h${w}v${h}z" fill="${d}"/><path d="M${x + w * .62} ${y}v${-h}h${w * .38}v${h}z" fill="#000" opacity=".12"/><path d="M${x - 7} ${y - h + 1}L${x + w / 2} ${y - h - w * .36}L${x + w + 7} ${y - h + 1}z" fill="${a}"/>${tingkap(x + 8, y - h + 10, Math.max(1, Math.floor((w - 10) / 16)))}`;
const masjid = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-74 0v-86h12V0zM62 0v-86h12V0z" fill="var(--dinding)"/><path d="M-76-86h16l-8-18zM60-86h16l-8-18z" fill="var(--emas)"/><path d="M-50 0v-44H50V0z" fill="var(--dinding)"/><path d="M12 0v-44h38V0z" fill="#000" opacity=".1"/><path d="M-32-44c-6-26 14-38 32-54 18 16 38 28 32 54z" fill="var(--emas)"/><path d="M0-98c18 16 38 28 32 54H12C20-62 14-82 0-98z" fill="#000" opacity=".14"/><path d="M-9 0v-18a9 9 0 0 1 18 0V0z" fill="var(--lampu)"/><path d="M-38-8v-14a6 6 0 0 1 12 0v14zM26-8v-14a6 6 0 0 1 12 0v14z" fill="var(--lampu)"/></g>`;
window.Bengkel = {
  seni: { pokok, palma, rumah, masjid },
  dibuka: false,
  diam: () => Draf.main || matchMedia('(prefers-reduced-motion:reduce)').matches,
  // Gambar rumah tajuk diambil daripada kota 3D mengikut mod cahaya. Tajuk tambahan guru memakai pemandangan kota.
  gambar: t => t && window.TOPIK_ASAL.some(x => x.id === t.id) ? `<img class="gb" data-gb="topik/${t.id}" src="${gbr(`img/topik/${t.id}-${Tetapan.v.mod}.webp`)}" width="640" height="400" alt="" loading="lazy">` : '<span class="gb gb-kota"></span>',
  babak(g) { return this.gambar(window.TOPIK_ASAL.find(x => x.game === g)); },
  papar(senarai) {
    const C = window.APP_CONFIG, ar = BAHASA.kini === 'ar', p = App.pemain, st = new Map(Maju.keadaan().map(x => [x.t.id, x])), kini = Maju.kini(), nama = { kukuh: 'Kukuh', sedang: 'Sedang dibina', belum: 'Belum mula', kunci: 'Berkunci' };
    App.el().innerHTML = `<section class="jalan-k"><header><div><h1 class="ar" lang="ar">${U.esc(C.NAMA_ARAB)}</h1>${ar ? '' : `<p class="jk-nama">${U.esc(C.NAMA)}</p>`}<p>${L('Jom jelajah kota ilmu. Setiap rumah menyimpan satu tajuk Mantiq.')}</p><p class="hero-aksi">${kini ? `<a class="utama" id="bk" href="#${encodeURIComponent(kini.t.id)}">${L(kini.v.siap ? 'Sambung' : 'Mula')}:&nbsp;<bdi class="ar" lang="ar">${U.esc(kini.t.tajuk)}</bdi></a>` : ''}${Jelajah.mampu() ? `<button type="button" class="sepi" id="ke3d">${L('Jelajah kota 3D')}</button>` : ''}</p></div>
      <button type="button" class="jk-pemain" id="tukar"><img src="${Watak.src()}" width="150" height="150" alt=""><span>${p ? `${U.esc(p.nama)}, ${U.esc(p.kelas)}` : ''}<b>${L('Tukar pemain')}</b></span></button></header>
      <ol>${senarai.map(t => { const x = st.get(t.id), l = App.lampu(t).filter(y => y.n), n = l.filter(y => y.siap === y.n).length; return `<li class="${x?.st || ''}"><a href="#${encodeURIComponent(t.id)}">${this.gambar(t)}${x?.kunci ? `<svg class="kunci-s" viewBox="-60 -60 120 120" aria-hidden="true">${Maju.gembok(0, 0, 1)}</svg>` : ''}<span class="jk-teks"><b class="ar" lang="ar">${U.esc(t.tajuk)}</b>${Nama.level(t)}<small>${U.t(L(t.ms))}</small><span class="lampu" role="img" aria-label="${L('{0} daripada {1} aras selesai', n, l.length)}">${l.map(y => `<i class="mentol ${y.siap === y.n ? 'on' : ''}"></i>`).join('')}<em>${L(nama[x?.st || 'belum'])}</em></span></span></a></li>`; }).join('')}</ol><p class="jk-kaki"><a href="#ulasan">${L('Ulasan')}</a></p></section>`;
    const td = U.$('#ke3d'); if (td) td.onclick = () => Jelajah.tukar('3d'); U.$('#tukar').onclick = () => App.kenal(() => this.papar(senarai), true);
  }
};
}

/* Ganjaran: bintang dikira daripada skor, runut jawapan tepat, dan lencana. Tiada perlumbaan masa. */
const Ganjaran = {
  k: n => n + '_' + (App.pemain?.sid || ''),
  mata: v => v === 1 ? 3 : v === .5 ? 2 : 1,
  bintang(s = Maju.skor()) { return Object.values(s).reduce((n, v) => n + this.mata(v), 0); },
  get runut() { return Simpan.baca(this.k('runut'), { kini: 0, atas: 0 }); },
  LENCANA: [
    { id: 'mula', nama: 'Langkah pertama', cara: 'Jawab satu soalan.', warna: '#8cc1ff', rupa: '<path d="M10 34c2-6 0-12 2-18 1-4 8-4 9 0 1 6-1 10 0 16 0 6-10 8-11 2zM28 26c1-5-1-9 0-14 1-4 8-4 9 0 1 6 0 10 1 15 0 6-9 6-10-1z"/>', ok: x => x.jawab >= 1 },
    { id: 'runut5', nama: 'Fikiran tajam', cara: 'Tepat pada cubaan pertama, 5 kali berturut-turut.', warna: '#ffb06b', rupa: '<path d="M27 6 12 27h10l-3 15 17-22H25z"/>', ok: x => x.atas >= 5 },
    { id: 'runut10', nama: 'Neraca emas', cara: 'Tepat pada cubaan pertama, 10 kali berturut-turut.', warna: '#ffd96b', rupa: '<path d="M22 8h4v30h8v4H14v-4h8zM8 14h32v3H8zM4 28l6-11 6 11c0 6-12 6-12 0zM32 28l6-11 6 11c0 6-12 6-12 0z"/>', ok: x => x.atas >= 10 },
    { id: 'aras6', nama: 'Enam aras', cara: 'Selesaikan keenam-enam aras dalam satu tajuk.', warna: '#b79cf2', rupa: '<path d="M6 36h7v6H6zM14 30h7v12h-7zM22 24h7v18h-7zM30 16h7v26h-7zM33 2l2 5 5 1-4 3 1 5-4-3-5 3 2-5-4-3 5-1z"/>', ok: x => x.penuh >= 1 },
    { id: 'kembara', nama: 'Pengembara', cara: 'Selesaikan soalan di Yunani, negeri Arab dan Eropah.', warna: '#86e0c0', rupa: '<path d="M6 30h36c-2 8-8 12-18 12S8 38 6 30zM22 6h3v22h-3zM27 8l14 17H27zM20 11v14H9z"/>', ok: x => x.kembara },
    { id: 'b100', nama: 'Seratus bintang', cara: 'Kumpulkan 100 bintang.', warna: '#ffa3a3', rupa: '<path d="M24 5l5.7 12 13.3 1.8-9.7 9.2 2.4 13L24 34.6 12.3 41l2.4-13L5 18.8 18.3 17z"/>', ok: x => x.bintang >= 100 }
  ],
  keadaan() { const s = Maju.skor(), k = Maju.keadaan(s), r = this.runut; return { jawab: Object.keys(s).length, bintang: this.bintang(s), atas: r.atas, penuh: k.filter(x => x.v.n && x.v.siap === x.v.n).length, kembara: !!Rantau.topik && Rantau.urutan.every(q => Rantau.siap(q)) }; },
  // Dipanggil selepas setiap jawapan. Memulangkan lencana yang baru diperoleh.
  catat(tepat) {
    const r = this.runut; r.kini = tepat ? r.kini + 1 : 0; r.atas = Math.max(r.atas, r.kini); Simpan.tulis(this.k('runut'), r);
    const ada = Simpan.baca(this.k('lencana'), {}), x = this.keadaan(), baru = this.LENCANA.filter(l => !ada[l.id] && l.ok(x));
    if (baru.length) { baru.forEach(l => ada[l.id] = 1); Simpan.tulis(this.k('lencana'), ada); setTimeout(() => this.raya(baru), 260); }
  },
  pingat: (l, ada = true) => `<svg class="pingat ${ada ? '' : 'belum'}" viewBox="0 0 80 92" aria-hidden="true"><path d="M22 56 14 90l14-8 10 8 6-30zM58 56l8 34-14-8-10 8-6-30z" fill="#8f78d8" stroke="#43235c" stroke-width="2.4" stroke-linejoin="round"/><circle cx="40" cy="36" r="33" fill="#f0b43c" stroke="#8a4a12" stroke-width="2.6"/><circle cx="40" cy="36" r="25" fill="${l.warna}" stroke="#8a4a12" stroke-width="1.6"/><g transform="translate(20 16) scale(.84)" fill="#43235c">${l.rupa}</g><path d="M16 26q5-13 17-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`,
  raya(a) {
    const e = document.createElement('div'); e.className = 'lencana-baru'; e.setAttribute('role', 'status'); e.innerHTML = a.map(l => `<div>${this.pingat(l)}<p><small>${L('Lencana baharu')}</small><b>${L(l.nama)}</b></p></div>`).join('');
    document.body.append(e); kertasRaya(20); if (!Simpan.baca('senyap', false)) Suara.main('fikir'); setTimeout(() => e.classList.add('pergi'), 3400); setTimeout(() => e.remove(), 4000);
  },
  // Cip bintang dan runut pada bar soalan dan papan jelajah
  cip() { const r = this.runut.kini; return `<span class="cip" title="${L('Bintang')}">${Ikon.bintang}<b data-bintang>${this.bintang()}</b></span>${r > 1 ? `<span class="cip api" title="${L('Tepat berturut-turut')}">${Ikon.api}<b>${r}</b></span>` : ''}`; },
  // Bintang terbang dari maklum balas ke cip
  terbang(n) {
    const ke = U.$('.bar [data-bintang]'), dari = U.$('#maklum .bintang-d'); if (!ke || !dari || Bengkel.diam()) return; const a = dari.getBoundingClientRect(), b = ke.getBoundingClientRect();
    for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'bintang-t'; e.innerHTML = Ikon.bintang; document.body.append(e); const x = a.left + i * 34, y = Math.min(innerHeight - 40, a.top); e.animate([{ transform: `translate(${x}px,${y}px) scale(1.3)` }, { transform: `translate(${(x + b.left) / 2}px,${Math.min(y, b.top) - 30}px) scale(1.5) rotate(200deg)`, offset: .55 }, { transform: `translate(${b.left}px,${b.top}px) scale(.6) rotate(360deg)` }], { duration: 800, delay: 250 + i * 130, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { e.remove(); ke.parentNode.classList.remove('kembang'); void ke.offsetWidth; ke.parentNode.classList.add('kembang'); }; }
  },
  album() {
    const ada = Simpan.baca(this.k('lencana'), {}), x = this.keadaan(), r = this.runut;
    return `<section class="album"><h2>${L('Album ganjaran')}</h2><p class="album-r"><span class="cip besar">${Ikon.bintang}<b>${x.bintang}</b> ${L('bintang')}</span><span class="cip besar api">${Ikon.api}<b>${r.atas}</b> ${L('runut terbaik')}</span></p><ul>${this.LENCANA.map(l => { const y = ada[l.id] || l.ok(x); return `<li class="${y ? 'ada' : ''}">${this.pingat(l, y)}<b>${L(l.nama)}</b><small>${L(l.cara)}</small></li>`; }).join('')}</ul></section>`;
  }
};

/* Soalan tanpa menulis: pilihan jawapan, padanan, susunan dan binaan kepingan.
   Format teks: pilihan dipisahkan dengan ;; atau baris baharu, >> memisahkan petua atau kotak, // memisahkan benda dalam kotak yang sama. */
const Soalan = {
  baris: s => String(s || '').split(/\s*(?:;;|\n)\s*/).map(x => x.trim()).filter(Boolean),
  dua: s => s.split(/\s*>>\s*/),
  benda: s => String(s || '').split(/\s*\/\/\s*/).map(x => x.trim()).filter(Boolean),
  kotak(isi) { return this.baris(isi).map(x => { const [nama, y] = this.dua(x); return { nama, jwb: this.benda(y) }; }); },
  pilihan(isi) { return this.baris(isi).map((x, i) => { const [teks, petua] = this.dua(x); return { teks, petua, betul: !i }; }); },
  // Data lama tanpa pilihan: jawapan contoh soalan lain menjadi umpan
  lengkap(x, semua, medan) {
    if (this.baris(x.isi).length > 1) return x;
    const u = U.unik(semua.filter(y => y !== x).map(y => y[medan]).filter(y => y && y !== x[medan])).slice(0, 2);
    return { ...x, jenis: 'pilih', isi: [x[medan], ...u].filter(Boolean).map(y => y.replace(/;;|>>|\n/g, ' ')).join(' ;; ') };
  },
  // Jawapan penuh, digunakan ketika penerangan ditunjukkan dan dalam skema guru
  kunci(x) {
    const d = x.d, k = a => a.map((y, i) => `${L(y.nama)}: ${y.jwb.map(z => L(z)).join('، ')}`).join('<br>');
    if (x.jenis === 'nilai') return `${L(d.putusan)}. ${L(this.pilihan(d.isi)[0]?.teks || '')}`;
    if (x.jenis === 'cipta') return d.set.map(s => `<b>${L(s.nama)}</b><br>${k(this.kotak(s.isi))}`).join('<br>');
    if (d.jenis === 'padan') return k(this.kotak(d.isi));
    if (d.jenis === 'susun') return this.baris(d.isi).map((y, i) => `${i + 1}. ${L(y)}`).join('  ');
    return L(this.pilihan(d.isi)[0]?.teks || '');
  },
  // Senarai pilihan. Selepas dua kesilapan, penerangan dibuka supaya pelajar tidak menghabiskan pilihan dengan meneka.
  pilih(k, isi, c, awalan = '') {
    const p = U.kocok(this.pilihan(isi)); let n = 0;
    k.innerHTML = `<div class="pil-b">${p.map((x, i) => `<button type="button" data-n="${i}"><i>${BAHASA.kini === 'ar' ? 'أبجد'[i] || i + 1 : 'ABCD'[i] || i + 1}</i><span>${U.dwi(L(x.teks))}</span></button>`).join('')}</div>`;
    k.firstElementChild.onclick = e => {
      const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; const x = p[+b.dataset.n]; b.disabled = true;
      if (x.betul) { b.classList.add('ya'); U.$$('button', k).forEach(z => z.disabled = true); return c.cuba(true, awalan + x.teks); }
      b.classList.add('bukan'); n++; const habis = n >= Math.min(2, p.length - 1);
      if (habis) U.$$('button', k).forEach((z, i) => { z.disabled = true; if (p[i].betul) z.classList.add('ya'); });
      c.cuba(false, awalan + x.teks, x.petua ? L(x.petua) : L('Sebab ini belum menyokong jawapan. Baca semula soalan, kemudian cuba yang lain.'), false, habis);
    };
  },
  // Papan seret: benda ke dalam kotak. satu = setiap kotak memuatkan satu benda sahaja.
  papan(k, kotak, umpan, c, { satu, nombor } = {}) {
    const benda = U.kocok(U.unik([...kotak.flatMap(x => x.jwb), ...umpan])), di = new Map(); // indeks benda → indeks kotak
    k.innerHTML = `<div class="dulang-s" id="dl-s"></div><div class="papan-s ${satu ? 'satu' : ''} ${nombor ? 'nombor' : ''}">${kotak.map((x, i) => `<div class="kotak-s" data-k="${i}" tabindex="0" role="button" aria-label="${U.esc(L(x.nama))}"><b>${nombor ? i + 1 : U.dwi(L(x.nama))}</b><div></div></div>`).join('')}</div><button type="button" class="utama" id="semak-s" disabled>${L('Semak')}</button>`;
    const perlu = kotak.reduce((n, x) => n + x.jwb.length, 0), kad = i => `<button type="button" class="kad-s" data-b="${i}">${U.dwi(L(benda[i]))}</button>`;
    const lukis = () => { U.$('#dl-s', k).innerHTML = benda.map((_, i) => di.has(i) ? '' : kad(i)).join('') || `<p class="kecil">${L('Semua kepingan sudah diletakkan. Tekan Semak.')}</p>`; U.$$('.kotak-s>div', k).forEach((e, j) => e.innerHTML = benda.map((_, i) => di.get(i) === j ? kad(i) : '').join('')); U.$('#semak-s', k).disabled = satu ? new Set(di.values()).size < kotak.length : di.size < perlu; };
    lukis();
    const letak = (i, j) => { if (j === null) di.delete(i); else { if (satu) for (const [a, b] of di) if (b === j) di.delete(a); di.set(i, j); } Suara.main('lekat'); lukis(); };
    Seret(k, { dari: '.kad-s', ke: '.kotak-s,.dulang-s', ketik: true, jatuh: (d, t) => { const j = t.dataset.k; setTimeout(() => k.isConnected && letak(+d.dataset.b, j === undefined ? null : +j), 0); } });
    k.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('kotak-s')) e.target.click(); });
    U.$('#semak-s', k).onclick = () => {
      const silap = [...di].filter(([i, j]) => !kotak[j].jwb.includes(benda[i])), log = kotak.map((x, j) => `${nombor ? j + 1 : x.nama}: ${benda.filter((_, i) => di.get(i) === j).join(', ')}`).join('; ');
      if (!silap.length) { U.$('#semak-s', k).remove(); k.classList.add('siap-s'); return c.cuba(true, log); }
      const nama = U.unik(silap.map(x => nombor ? x[1] + 1 : L(kotak[x[1]].nama))).join('، ');
      U.$$('.kotak-s .kad-s', k).forEach(b => silap.some(([i]) => i === +b.dataset.b) && b.classList.add('goyang'));
      c.cuba(false, log, L('{0} kepingan belum kena pada tempatnya. Semak semula: {1}', silap.length, nama));
      setTimeout(() => { if (!k.isConnected || k.closest('.beku')) return; silap.forEach(([i]) => di.delete(i)); lukis(); }, Bengkel.diam() ? 0 : 620);
    };
  },
  soalan(k, d, c) {
    const j = d.jenis, cara = { pilih: 'Pilih satu jawapan.', padan: 'Seret setiap kad ke kotaknya, atau ketik kad kemudian ketik kotak.', susun: 'Seret setiap kad ke nombornya, atau ketik kad kemudian ketik nombor.' };
    k.innerHTML = `<h2>${U.t(L(d.soalan))}</h2><p class="cara">${L(cara[j] || cara.pilih)}</p><div id="isi-s"></div>`; const e = U.$('#isi-s', k);
    if (j === 'padan') return this.papan(e, this.kotak(d.isi), [], c);
    if (j === 'susun') return this.papan(e, this.baris(d.isi).map((x, i) => ({ nama: String(i + 1), jwb: [x] })), [], c, { satu: true, nombor: true });
    this.pilih(e, d.isi, c);
  },
  // Aras Nilai: hakimi dahulu, kemudian pilih sebab yang paling kuat
  nilai(k, d, c) {
    const ibu = v => `<svg viewBox="0 0 48 48" aria-hidden="true"${v ? '' : ' class="balik-i"'}><path d="M6 21h8v20H6z" fill="${v ? '#4a3fb0' : '#a8503a'}"/><path d="M16 22c5-3 8-8 8-15 6-1 8 6 5 12h10c5 0 5 6 2 7 3 2 2 6-1 7 2 2 1 5-2 6 1 3-1 4-4 4H22c-3 0-4-2-6-3z" fill="#ffcf96" stroke="#7a4a2a" stroke-width="2" stroke-linejoin="round"/></svg>`;
    k.innerHTML = `<h2>${L('Adakah anda bersetuju dengan hujah ini?')}</h2><blockquote>${U.t(L(d.dakwaan))}</blockquote><div class="hakim">${['Setuju', 'Tidak setuju'].map(v => `<button type="button" data-v="${v}">${ibu(v === 'Setuju')}<span>${L(v)}</span></button>`).join('')}</div><div id="isi-s"></div>`;
    U.$('.hakim', k).onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; b.disabled = true;
      if (b.dataset.v !== d.putusan) { b.classList.add('bukan'); return c.cuba(false, b.dataset.v, L('Bayangkan satu contoh yang bercanggah dengan hujah ini. Adakah hujahnya masih benar?')); }
      U.$$('.hakim button', k).forEach(z => z.disabled = true); b.classList.add('ya'); c.kosong(); const p = U.$('#isi-s', k);
      if (this.pilihan(d.isi).length < 2) return c.cuba(true, d.putusan);
      p.innerHTML = `<h3>${L('Tepat. Sekarang pilih sebab yang paling kuat.')}</h3><div></div>`; this.pilih(p.lastElementChild, d.isi, c, d.putusan + ': '); App.bunyi(true); p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
  },
  // Aras Cipta: pilih tema sendiri, kemudian bina daripada kepingan
  cipta(k, d, c) {
    const tema = () => { k.innerHTML = `<h2>${U.t(L(d.arahan))}</h2><p class="cara">${L('Pilih satu tema. Pilihan ini terserah kepada anda.')}</p><div class="tema-s">${d.set.map((s, i) => `<button type="button" data-n="${i}">${U.dwi(L(s.nama))}</button>`).join('')}</div>`; U.$('.tema-s', k).onclick = e => { const b = e.target.closest('[data-n]'); if (b) bina(d.set[+b.dataset.n]); }; };
    const bina = s => {
      k.innerHTML = `<h2>${U.t(L(d.arahan))}</h2><div class="tema-p"><strong>${U.t(L(s.nama))}</strong>${d.set.length > 1 ? `<button type="button" class="pautan" id="tk-t">${L('Tukar tema')}</button>` : ''}</div><p class="cara">${L('Bina dengan menyeret kepingan ke tempatnya. Awas, ada kepingan yang tidak diperlukan.')}</p><div id="isi-s"></div>`;
      const t = U.$('#tk-t', k); if (t) t.onclick = () => { c.kosong(); tema(); }; const asal = c.cuba;
      this.papan(U.$('#isi-s', k), this.kotak(s.isi), this.benda(s.umpan), { ...c, cuba: (ok, j, m) => { t?.remove(); asal(ok, `${s.nama} | ${j}`, m); } }, { satu: true });
    };
    d.set.length > 1 ? tema() : bina(d.set[0]);
  }
};

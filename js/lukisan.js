/* Watak permainan: dirakam daripada model 3D yang sama seperti dalam kota */
{
// Kepala setiap haiwan (peratus lebar kanvas 120) untuk meletakkan cermin mata pada hakikat yang bercampur
const KEPALA = { keldai: [20, 20, .34], kuda: [25, 24, .34], singa: [40, 41, .5], gajah: [46, 46, .5], burung: [47, 36, .42] };
const G = Object.fromEntries(['keldai', 'kuda', 'singa', 'gajah', 'manusia', 'zaid', 'burung', 'pokok', 'batu'].map(k => [k, `<image href="${gbr(`img/watak/${k}.webp`)}" width="120" height="120"/>`]));
const NAMA = { keldai: 'Keldai', kuda: 'Kuda', singa: 'Singa', gajah: 'Gajah', manusia: 'Manusia', zaid: 'Lelaki', burung: 'Burung', pokok: 'Pokok', batu: 'Batu' };
window.Lukis = {
  senarai: Object.keys(G), nama: NAMA,
  isi: k => G[k] || '',
  // Hakikat bercampur: separuh a, separuh b, dijahit di tengah. Manusia tidak dijadikan haiwan; ia hanya hilang rupa.
  pelik(a, b, nama) {
    const orang = k => k === 'manusia' || k === 'zaid', id = 'pk' + U.id().slice(0, 6);
    let isi;
    if (orang(a)) isi = `<g style="filter:grayscale(1) brightness(1.25);opacity:.62">${G[a]}</g><text x="60" y="66" font-size="50" font-weight="700" text-anchor="middle" fill="#fff" stroke="#2b1d52" stroke-width="5" paint-order="stroke" font-family="Noto Naskh Arabic,serif">؟</text>`;
    else {
      const A = G[a] || this.asing(nama);
      if (orang(b)) { const [x, y, s] = KEPALA[a] || [60, 50, .6]; isi = `${A}<g transform="translate(${x - 60 * s} ${y - 55 * s}) scale(${s})"><g fill="#fff" fill-opacity=".55" stroke="#22253a" stroke-width="3.5"><circle cx="44" cy="55" r="13"/><circle cx="76" cy="55" r="13"/><path d="M57 53q3-3 6 0" fill="none"/></g><path d="M44 112l16-6 16 6v-14l-16 6-16-6z" fill="#d1401f"/></g>`; }
      else if (!G[b] || a === b) isi = `${A}<g clip-path="url(#${id})" style="filter:hue-rotate(150deg) saturate(1.6)">${A}</g>`;
      else isi = `<g clip-path="url(#${id}k)"><g transform="rotate(-5 60 60)">${A}</g></g><g clip-path="url(#${id})"><g transform="translate(1 4) rotate(5 60 60)">${G[b]}</g></g>`;
      isi = `<defs><clipPath id="${id}"><path d="M60-20h90v170H60l4-20-7-18 6-20-6-20 7-20-6-20 4-20z"/></clipPath><clipPath id="${id}k"><path d="M60-20h-90v170h90l4-20-7-18 6-20-6-20 7-20-6-20 4-20z"/></clipPath></defs>${isi}`;
      if (!orang(b)) isi += `<path d="M62 4l-4 20 6 20-7 20 6 20-6 20 3 12" fill="none" stroke="#22253a" stroke-width="2.4"/><path d="M53 15l14 3M54 34l15-1M52 54l16 2M53 74l16-2M52 94l15 2" stroke="#22253a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${isi}</svg>`;
  },
  asing: n => `<circle cx="60" cy="60" r="48" fill="#6bbf9a"/><path d="M60 12a48 48 0 0 1 0 96c18-28 18-68 0-96z" fill="#4c9c7b"/>`,
  svg(k, label) {
    const isi = G[k] || `<circle cx="60" cy="60" r="48" fill="#6bbf9a"/><path d="M60 12a48 48 0 0 1 0 96c18-28 18-68 0-96z" fill="#4c9c7b"/><text x="60" y="74" font-size="38" text-anchor="middle" fill="#fff" font-family="Noto Naskh Arabic,serif">${U.esc([...String(label || '؟').replace(/^ال/, '')][0] || '؟')}</text>`;
    return `<svg viewBox="0 0 120 120" aria-hidden="true">${isi}</svg>`;
  }
};
}

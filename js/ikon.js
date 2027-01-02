/* Ikon garis ringkas bagi menu dan jelajah: satu grid 24, satu ketebalan garis, satu warna */
const Ikon = (() => {
  const g = d => `<svg class="ik ik-g" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  return {
    sijil: g('<path d="M10.5 16H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v4M7 8h8M7 11.5h4"/><circle cx="16.5" cy="13.5" r="3"/><path d="M14.8 16.2 14 21l2.5-1.5L19 21l-.8-4.8"/>'),
    muat: g('<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>'),
    maju: g('<path d="M4 20h16M6.5 16.5v-4M12 16.5V8.5M17.5 16.5V4.5"/>'),
    folder: g('<path d="M3 18.5V6a1.5 1.5 0 0 1 1.5-1.5H9l2.5 2.8h8A1.5 1.5 0 0 1 21 8.8v9.7a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>'),
    ulang: g('<path d="M12 6.5C9.8 4.8 6.5 4.3 3 4.8v13.7c3.5-.5 6.8 0 9 1.7 2.2-1.7 5.5-2.2 9-1.7V4.8c-3.5-.5-6.8 0-9 1.7zM12 6.5v13.7"/>'),
    tetapan: g('<path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>'),
    guru: g('<path d="M9.5 4.5H21v11h-7.5M13 8.5h4.5"/><circle cx="6" cy="8.5" r="2.5"/><path d="M2.5 20v-3a3.5 3.5 0 0 1 3.5-3.5h1.5l5.5-2"/><path d="M9.5 14.5V20"/>'),
    peta: g('<path d="M3 6.5l6-2.5 6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/>'),
    kilat: g('<path d="M13.5 3 5 13.5h6L10 21l8.5-10.5h-6z"/>'),
    kawal: g('<path d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 3.7a2.4 2.4 0 0 1-4.3.8L14.5 15h-5l-1.8 2.4a2.4 2.4 0 0 1-4.3-.8l-.8-3.7A4.5 4.5 0 0 1 7 7.5zM8 9.8v3.2M6.4 11.4h3.2M15.5 10.5h.01M17.5 12.5h.01"/>'),
    kayu: g('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 5.5v.01M12 18.5v.01M5.5 12h.01M18.5 12h.01"/>'),
    lari: g('<circle cx="15.5" cy="4.2" r="1.9"/><path d="M6.5 9.5l3.5-2.3 4 1.3-2.8 5 3.6 2.5-1.3 5M11.2 13.5l-2 3.3H5M14 8.5l1.8 2.8 3.2.2"/>'),
    sapu: g('<path d="M3 5.5h18M6 2.5l-3 3 3 3M18 2.5l3 3-3 3"/><path d="M10 17v-5.5a1.5 1.5 0 0 1 3 0V16l3.5.8a2 2 0 0 1 1.5 2.3l-.5 2.4h-6L8 17.5"/>'),
    kuda: g('<path d="M7 21c0-4 1-6.5 3.5-8.5L7.5 14 5 12l3.5-6L13 3.5V6c4 1.5 6 6 6 15M10 8.5h.01"/>'),
    unta: g('<path d="M3 13c.5-3 2-4 4-4 .8-3.6 4.6-3.6 5.4 0 2 .4 3.1-.2 3.8-2.4l.8-2.6 3.4-.4 1 1.5-2.8 1L17.300 11c-.6 1.800-1.500 2.600-2.300 3v7M13.500 21v-5.500h-5V21M5.800 21v-7"/>'),
    sembang: g('<path d="M4 5.500h16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1h-8.500L7 20.500V17H4a1 1 0 0 1-1-1V6.500a1 1 0 0 1 1-1zM7.500 9.500h9M7.500 13h6"/>'),
    hantar: g('<path d="M21 3 3 10.5l7 3.5 3.5 7zM10 14l4.500-4.500"/>'),
    kapal: g('<path d="M3 16h18l-2.5 4.5h-13zM11 3v10H5zM13.5 5.5V13h5z"/>'),
    bintang: `<svg class="ik" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l6.5 13.4 14.7 2-10.7 10.3 2.6 14.6L24 36.3 10.9 43.3l2.6-14.6L2.8 18.4l14.7-2z" fill="#ffc94d" stroke="#b8660f" stroke-width="2.6" stroke-linejoin="round"/><path d="M17 18l5-9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/></svg>`,
    api: `<svg class="ik" viewBox="0 0 48 48" aria-hidden="true"><path d="M26 3c2 9 14 14 14 27 0 9-7 15-16 15S8 39 8 30c0-6 3-10 6-13 1 4 3 6 5 6 0-8 2-14 7-20z" fill="#ff8a3d" stroke="#a83f14" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 26c4 4 7 6 7 11 0 4-3 6-7 6s-7-2-7-6 4-6 7-11z" fill="#ffd96b"/></svg>`,
    tanda: `<svg class="ik" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#3fa582" stroke="#1d5a4c" stroke-width="2.6"/><path d="M14 25l7 7 14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    tanya: `<svg class="ik" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#ffc94d" stroke="#b8660f" stroke-width="2.6"/><path d="M17 18c0-9 15-9 15 0 0 6-7 6-7.5 12" fill="none" stroke="#43235c" stroke-width="4.6" stroke-linecap="round"/><circle cx="24.4" cy="37" r="3" fill="#43235c"/></svg>`
  };
})();

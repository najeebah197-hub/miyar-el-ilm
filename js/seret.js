/* Seret dan lepas untuk tetikus, sentuhan dan papan kekunci.
   dari: pemilih benda yang diseret; ke: pemilih sasaran; jatuh(benda, sasaran).
   ketik: true = ketik benda, kemudian ketik sasaran (cara tanpa seret). */
const Seret = (akar, { dari, ke, jatuh, angkat, ketik }) => {
  let m = null, baruSeret = false, pilih = null;
  const cari = (x, y) => { const e = document.elementFromPoint(x, y)?.closest(ke); return e && akar.contains(e) ? e : null; };
  const sorot = e => U.$$('.atas-sasaran', akar).forEach(x => x !== e && x.classList.remove('atas-sasaran')) || e?.classList.add('atas-sasaran');
  const tanda = e => { pilih = e; U.$$(dari, akar).forEach(x => x.setAttribute('aria-pressed', x === e)); akar.classList.toggle('menunggu', !!e); };
  const buang = () => { m?.bayang?.remove(); m?.el.classList.remove('diseret'); akar.classList.remove('menyeret'); sorot(null); m = null; };
  akar.addEventListener('pointerdown', e => { const el = e.target.closest(dari); if (!el || el.disabled || e.button || el.closest('.beku')) return; baruSeret = false; m = { el, x: e.clientX, y: e.clientY, id: e.pointerId }; });
  const gerak = e => {
    if (!m || e.pointerId !== m.id) return; if (!akar.isConnected) return buang();
    if (!m.bayang) {
      if (Math.hypot(e.clientX - m.x, e.clientY - m.y) < 7) return;
      const r = m.el.getBoundingClientRect(); m.dx = m.x - r.left; m.dy = m.y - r.top;
      m.bayang = m.el.cloneNode(true); m.bayang.removeAttribute('id'); m.bayang.className += ' bayang-seret'; m.bayang.style.width = r.width + 'px'; document.body.append(m.bayang);
      m.el.classList.add('diseret'); akar.classList.add('menyeret'); angkat?.(m.el);
    }
    m.bayang.style.transform = `translate(${e.clientX - m.dx}px,${e.clientY - m.dy}px) rotate(-4deg)`; sorot(cari(e.clientX, e.clientY)); e.preventDefault();
  };
  const lepas = e => {
    if (!m || e.pointerId !== m.id) return; const { el, bayang } = m, t = bayang && e.type === 'pointerup' ? cari(e.clientX, e.clientY) : null; buang();
    if (bayang) { baruSeret = true; setTimeout(() => baruSeret = false, 60); if (t) { if (ketik) tanda(null); Draf.seret(e, el, t); jatuh(el, t); } }
  };
  Draf.daftar({ akar, dari, ke, jatuh, batal: () => ketik && tanda(null) });
  addEventListener('pointermove', gerak, { passive: false }); addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
  const pantau = new MutationObserver(() => { if (akar.isConnected) return; removeEventListener('pointermove', gerak); removeEventListener('pointerup', lepas); removeEventListener('pointercancel', lepas); buang(); pantau.disconnect(); });
  pantau.observe(App.el(), { childList: true });
  akar.addEventListener('click', e => {
    if (baruSeret) { e.stopPropagation(); e.preventDefault(); return; }
    if (!ketik) return;
    const d = e.target.closest(dari); if (d) { tanda(d === pilih ? null : d); if (pilih) angkat?.(d); return; }
    const t = e.target.closest(ke); if (t && pilih) { e.stopPropagation(); const x = pilih; tanda(null); Draf.seret(e, x, t); jatuh(x, t); }
  }, true);
};

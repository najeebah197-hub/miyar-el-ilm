/* Bunyi haiwan dan kesan, disintesis dalam pelayar: tiada fail audio diperlukan */
{
const desau = (a, s) => { const b = a.createBuffer(1, Math.ceil(a.sampleRate * s), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = a.createBufferSource(); n.buffer = b; return n; };
// Satu suara: nada meluncur, serak (modulasi laju), penapis seperti rongga mulut
const suara = (a, t, s, { f, jenis = 'sawtooth', tapis = 1200, q = 1.2, serak = 0, dalam = 0, getar = 0, lebar = 0, hembus = 0, kuat = .3 }) => {
  const g = a.createGain(), p = a.createBiquadFilter(), p2 = a.createBiquadFilter();
  p.type = 'bandpass'; p.frequency.value = tapis; p.Q.value = q; p2.type = 'lowpass'; p2.frequency.value = tapis * 2.6;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(kuat, t + Math.min(.05, s * .2)); g.gain.setValueAtTime(kuat, t + s * .7); g.gain.linearRampToValueAtTime(.0001, t + s);
  if (f) { const o = a.createOscillator(); o.type = jenis; f.forEach((x, i) => i ? o.frequency.linearRampToValueAtTime(x, t + s * i / (f.length - 1)) : o.frequency.setValueAtTime(x, t)); if (getar) { const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = getar; vg.gain.value = lebar; v.connect(vg).connect(o.frequency); v.start(t); v.stop(t + s); } o.connect(p); o.start(t); o.stop(t + s); }
  if (hembus) { const n = desau(a, s), h = a.createGain(); h.gain.value = hembus; n.connect(h).connect(p); n.start(t); }
  let akhir = p2; if (serak) { const m = a.createGain(), l = a.createOscillator(), lg = a.createGain(); m.gain.value = 1 - dalam / 2; l.frequency.value = serak; lg.gain.value = dalam / 2; l.connect(lg).connect(m.gain); l.start(t); l.stop(t + s); p2.connect(m); akhir = m; }
  p.connect(p2); akhir.connect(g).connect(a.destination);
};
const B = {
  // "Hii-haa" keldai: tarikan nafas tinggi yang serak, kemudian hembusan rendah
  keldai: (a, t) => [0, .72, 1.4].forEach((x, i) => { suara(a, t + x, .27, { f: [560, 760, 700], tapis: 1500, serak: 38, dalam: .7, hembus: .5, kuat: .55 - i * .08 }); suara(a, t + x + .29, .4, { f: [270, 235, 165], tapis: 640, q: .9, serak: 27, dalam: .6, hembus: .15, kuat: .7 - i * .12 }); }),
  kuda: (a, t) => { suara(a, t, 1.5, { f: [900, 1350, 1150, 820, 520], tapis: 1700, q: .8, getar: 13, lebar: 110, serak: 13, dalam: .75, hembus: .25, kuat: .6 }); suara(a, t + 1.5, .4, { tapis: 420, serak: 24, dalam: .9, hembus: .9, kuat: .5 }); },
  singa: (a, t) => suara(a, t, 1.7, { f: [75, 125, 105, 62], tapis: 330, q: .6, serak: 31, dalam: .8, hembus: .7, kuat: .68 }),
  ketawa: (a, t) => [0, 1, 2, 3, 4].forEach(i => suara(a, t + i * .19, .13, { f: [330 - i * 18, 250 - i * 14], tapis: 900, q: .8, hembus: .25, kuat: .5 - i * .05 })),
  fikir: (a, t) => [587, 740, 988].forEach((f, i) => suara(a, t + i * .15, .4, { f: [f, f], jenis: 'triangle', tapis: f, q: .5, kuat: .28 })),
  nafas: (a, t) => { suara(a, t, .8, { tapis: 1500, hembus: .8, kuat: .4 }); suara(a, t + .95, 1, { tapis: 700, hembus: .8, kuat: .5 }); },
  jalan: (a, t) => [0, .28, .56, .84].forEach(x => suara(a, t + x, .08, { f: [150, 70], jenis: 'triangle', tapis: 240, q: .5, hembus: .3, kuat: .9 })),
  tapak: (a, t) => suara(a, t, .07, { f: [120, 60], jenis: 'triangle', tapis: 260, q: .5, hembus: .5, kuat: .3 }),
  kuku: (a, t) => suara(a, t, .06, { f: [260, 110], jenis: 'triangle', tapis: 520, q: .8, hembus: .4, kuat: .42 }),
  pintu: (a, t) => { suara(a, t, 1.3, { f: [95, 130, 88, 120, 80], tapis: 420, q: 3, serak: 21, dalam: .7, hembus: .25, kuat: .4 }); suara(a, t + 1.25, .22, { f: [90, 45], jenis: 'triangle', tapis: 200, hembus: .4, kuat: .8 }); },
  lekat: (a, t) => suara(a, t, .12, { f: [320, 720], jenis: 'triangle', tapis: 700, q: .5, kuat: .4 }),
  pelik: (a, t) => { for (let i = 0; i < 9; i++) suara(a, t + i * .1, .06, { f: [1700 - i % 3 * 260, 1500], jenis: 'square', tapis: 1900, kuat: .1 }); suara(a, t + 1, .75, { f: [240, 680, 190, 520, 110], tapis: 800, q: 1, getar: 17, lebar: 60, serak: 9, dalam: .7, kuat: .6 }); }
};
// Kesan bagi setiap sifat: bunyi, gerak dan gelembung. Sifat lain menerima kesan lalai.
const S = { 'ناهق': ['keldai', 'goncang', 'نهيق!'], 'صاهل': ['kuda', 'goncang', 'صهيل!'], 'مفترس': ['singa', 'goncang', 'زئير!'], 'ضاحك': ['ketawa', 'lompat', 'ههههه'], 'ناطق': ['fikir', 'lompat', 'أفكّر'], 'إنسان': ['fikir', 'lompat', 'أفكّر'], 'متنفس': ['nafas', 'nafas', 'شهيق، زفير'], 'ماشٍ': ['jalan', 'jalan', ''] };
window.Suara = {
  senarai: B, kesan: s => S[s] || ['lekat', 'lompat', ''],
  main(k) { if (Draf.main || Simpan.baca('senyap', false)) return; try { const a = App._a ||= new AudioContext(); a.resume(); B[k](a, a.currentTime + .03); } catch (e) { /* tiada audio */ } }
};
}

/* Pendaftar topik. Setiap tajuk berada dalam foldernya sendiri: topik/NN-nama/topik.js
   Teks boleh ditulis "Melayu ~ English ~ العربية"; terjemahannya terus masuk ke kamus. */
window.TOPIK_ASAL = [];
const BAB = { 1: 'نشأة علم المنطق', 2: 'مبادئ علم المنطق', 3: 'أنواع العلم الحادث', 4: 'مباحث الألفاظ', 5: 'الكليات الخمس', 6: 'الكل والكلية والجزء والجزئية', 7: 'المعرِّفات', 8: 'القضايا وأحكامها', 9: 'التناقض', 10: 'العكس', 11: 'القياس' };
const Topik = d => {
  const satu = s => { const b = s.split(' ~ ').map(x => x.trim()); if (b.length === 3) BAHASA.kamus.set(b[0], b.slice(1)); return b[0]; };
  const keping = s => s.split(/(\s*(?:;;|>>|\/\/|\n)\s*)/).map((x, i) => i % 2 ? x : satu(x)).join('');
  const jalan = (v, k) => typeof v === 'string' ? (k === 'isi' || k === 'umpan' && v.includes(' ~ ') ? keping(v) : k === 'medan' ? U_pecah(v).map(satu).join(', ') : satu(v)) : Array.isArray(v) ? v.map(x => jalan(x)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, jalan(b, a)])) : v;
  TOPIK_ASAL.push(jalan(d)); Topik.jalan = jalan;
};
// Buku pop-up (motion graphic) bagi satu topik
const Gerak = (id, teks) => { TOPIK_ASAL.find(t => t.id === id).gerak = Topik.jalan(Topik.j('set pelakon aksi teks simpul nota uji', teks)); };
const U_pecah = s => s.split(/[,،]/).map(x => x.trim()).filter(Boolean);
// Jadual ringkas: satu baris satu rekod, lajur dipisahkan dengan |
Topik.j = (kunci, teks) => teks.trim().split('\n').map(b => { const s = b.split('|').map(x => x.trim()); return Object.fromEntries(kunci.split(' ').map((k, i) => [k, s[i] || ''])); });
// Nama folder sebenar dalam projek: topik/<nama>/soalan-<bahasa>.pdf
const FOLDER = { 1: '01-nasyah', 2: '02-mabadi', 3: '03-ilm-hadith', 4: '04-alfaz', 5: '05-kulliyat', 6: '06-kull-kulliyyah', 7: '07-muarrifat', 8: '08-qadaya', 9: '09-tanaqud', 10: '10-aks', 11: '11-qiyas' };

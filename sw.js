/* Simpan permainan pada peranti supaya boleh diulang kaji tanpa internet.
   Rangkaian dahulu: versi terbaharu digunakan apabila ada sambungan. */
const STOR = 'miyar-23';
const TERAS = ['./', 'css/style.css', 'manifest.webmanifest', 'ikon.svg', 'model/model.glb', ...['config', 'bahasa', 'bahasa-nota', 'topik', 'api', 'tetapan', 'lukisan', 'bunyi', 'draf', 'seret', 'permainan', 'permainan-nota', 'soalan', 'ikon', 'ganjaran', 'bengkel', 'buku', 'tiga', 'lancar', 'jelajah-seni', 'alam', 'sinar', 'model', 'tokoh', 'penunjuk', 'jelajah', 'wilayah', 'wilayah-jauh', 'rantau', 'talian', 'kemajuan', 'sijil', 'app', 'ulangkaji', 'guru'].map(x => `js/${x}.js`), ...['01-nasyah', '02-mabadi', '03-ilm-hadith', '04-alfaz', '05-kulliyat', '06-kull-kulliyyah', '07-muarrifat', '08-qadaya', '09-tanaqud', '10-aks', '11-qiyas'].flatMap(x => [`topik/${x}/topik.js`, `topik/${x}/gerak.js`])];
const MOD = ['siang', 'senja', 'malam'];
const GAMBAR = [...['kota', 'yunan', 'arab', 'barat', 'mesir', 'andalus', 'timbuktu', 'samarqand', 'melaka', 'bilik', 'meja'].flatMap(x => MOD.map(m => `latar/${x}-${m}`)), ...['nasyah', 'mabadi', 'ilm', 'alfaz', 'kulliyat', 'soal', 'kull', 'had', 'qadaya', 'hamliyyah', 'syartiyyah', 'tanaqud', 'aks', 'qiyas', 'istithnai'].flatMap(x => MOD.map(m => `topik/${x}-${m}`)), ...['keldai', 'kuda', 'unta', 'singa', 'gajah', 'burung', 'pokok', 'batu', 'zaid', 'manusia', ...['l', 'p'].flatMap(j => [0, 1, 2, 3].map(w => `pemain-${j}${w}`)), ...['sokrates', 'plato', 'aristo'].flatMap(n => ['ragu', 'terang'].map(e => `tokoh-${n}-${e}`))].map(x => `watak/${x}`)].map(x => `img/${x}.webp`);
addEventListener('install', e => e.waitUntil(caches.open(STOR).then(c => c.addAll(TERAS).then(() => Promise.allSettled(GAMBAR.map(x => c.add(x))))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('miyar-') && x !== STOR).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), fon = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !fon)) return; // data pelajar tidak pernah disimpan di sini
  const jaring = () => fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const s = r.clone(); e.waitUntil(caches.open(STOR).then(c => c.put(e.request, s))); } return r; });
  e.respondWith(fon ? caches.match(e.request).then(r => r || jaring()) : jaring().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});

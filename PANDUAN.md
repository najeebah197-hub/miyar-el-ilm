# Panduan Memasang Mi'yar El 'Ilm

Fail demo boleh dicuba terus tanpa pemasangan. Ikut panduan ini supaya jawapan **semua pelajar** masuk ke Google Sheets anda.

## Bahagian A: Database (Google Apps Script)

1. Buka https://script.google.com dan klik **New project**. Namakan "Mi'yar El 'Ilm".
2. Padam kandungan `Code.gs`, tampal keseluruhan isi `Kode.gs`, kemudian simpan.
3. Pilih fungsi **setupAppEnvironment**, klik **Run**, dan benarkan akses.
4. Buka **Execution log**. **Catat KATA LALUAN GURU**; ia dipaparkan sekali sahaja. Pautan Google Sheets juga ada di situ.
5. Klik **Deploy > New deployment > Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL yang berakhir dengan `/exec`.

## Bahagian B: Permainan (GitHub Pages)

1. Ekstrak `miyar-el-ilm.zip`. Dalam folder `miyar-el-ilm` anda akan nampak `index.html`, `css`, `js` dan `topik`.
2. `js/config.js` dalam ZIP ini sudah berisi URL `/exec` anda. Ubah hanya jika anda membuat deployment baharu. Nama permainan juga boleh ditukar di sini (`NAMA` dan `NAMA_ARAB`). Simpan.
3. Di GitHub, buat repository **Public** baharu, contohnya `miyar-el-ilm`. Jangan tandakan README.
4. Buka terminal **di dalam folder yang mengandungi `index.html`**, kemudian jalankan satu demi satu:

```bash
git init
```
```bash
git add .
```
```bash
git commit -m "Upload pertama"
```
```bash
git branch -M main
```
```bash
git remote add origin https://github.com/USERNAME/miyar-el-ilm.git
```
```bash
git push -u origin main
```

5. Di GitHub: **Settings > Pages > Deploy from a branch > main, / (root) > Save**.
6. Selepas 1 hingga 2 minit, buka `https://USERNAME.github.io/miyar-el-ilm/`. Kongsi pautan ini dengan pelajar.

## Bahagian C: Semak sebelum digunakan di kelas

1. Main satu aras dengan nama ujian. Skrin akhir mesti menyebut "Jawapan anda sudah sampai kepada guru."
2. Klik **Bilik guru** di atas halaman dan log masuk. Jawapan ujian mesti kelihatan.
3. Tukar kata laluan dalam tab **Tetapan kelas**.

## Menggunakan Bilik guru

- **Kemajuan**: tajuk yang sedang dipelajari oleh setiap pelajar, peratus kefahaman bagi setiap tajuk, dan senarai pelajar yang mungkin memerlukan bantuan. Klik nama untuk melihat enam aras Bloom dan soalan yang masih mengelirukan.
- **Kefahaman**: peratus setiap pelajar bagi enam aras Bloom, serta soalan yang paling mengelirukan.
- **Jawapan**: setiap percubaan, termasuk pilihan yang salah. Semua jawapan sudah disemak secara automatik. Jika mahu, beri markah 0 hingga 3 dan ulasan; pelajar membacanya di "Ulasan" pada peranti yang sama.
- **Sembang**: semua mesej pelajar, termasuk yang ditapis. Di sini anda boleh memadam mesej, menyekat seorang pelajar, menambah perkataan yang perlu ditapis, membenarkan ayat sedia ada sahaja, atau menutup sembang dan paparan kawan.
- **Topik**: tambah, sunting, sembunyikan atau padam. Untuk topik baharu, pilih satu daripada 15 permainan dan foldernya, klik **Isi dengan contoh**, ubah kandungannya, **Tonton buku pop-up**, **Cuba main**, kemudian **Simpan topik**.
- **Tetapan kelas**: kunci tajuk, sasaran kefahaman, tajuk yang dibuka, dan kata laluan.

## Jelajah kota 3D

Pelajar memilih watak lelaki atau perempuan serta warna pakaian sebelum bermula. Watak boleh ditukar pada bila-bila masa di **Tetapan**.

**Topik 1 ialah satu pengembaraan** melalui tiga tempat, mengikut bahagian nota:

| Tempat | Bahagian nota | Lokasi soalan |
|---|---|---|
| أثينا (Yunani) | عند اليونان | المحكمة، رواق الحوار، مدرسة أرسطو |
| بغداد (negeri Arab) | عند العرب | سوق الشعر، دار الترجمة |
| أوروبا (Barat) | في الغرب | الجامعة، المرصد |

Soalan yang anda tambah pada Topik 1 muncul di مدرسة أرسطو. Selepas itu perjalanan bersambung:

| Tempat | Tajuk |
|---|---|
| مدينة العلم (kota ilmu) | مبادئ علم المنطق, أنواع العلم الحادث, مباحث الألفاظ, dan semua topik yang anda tambah sendiri |
| تمبكتو (Timbuktu, pinggir Sahara) | الكليات الخمس |
| سمرقند (Samarkand, Jalan Sutera) | السؤال بما وبأيّ |
| ملاقا (Melaka, Alam Melayu) | الكل والكلية والجزء والجزئية |
| مدينة العلم (pulang semula) | المعرِّفات: الحدّ والرسم |
| القاهرة (Kaherah, di tebing Nil) | القضايا وأحكامها, الحملية, الشرطية, التناقض, العكس المستوي |
| قرطبة (Kordoba, Andalus) | القياس الاقتراني, القياس الاستثنائي |

- Apabila satu tajuk kukuh, pelajar **keluar dari rumah itu dahulu**, kemudian berjalan atau menunggang ke rumah seterusnya.
- Apabila semua tajuk di satu tempat selesai, pelajar pergi ke pelabuhan dan memilih **kapal layar, kuda atau unta**. Ke Eropah dan Melaka hanya kapal boleh digunakan; ke Timbuktu dan Samarkand, unta atau kuda.
- Butang **Peta** membuka **peta dunia**. Ketik satu tempat untuk melihat levelnya, kemudian **Mengembara ke sini**. Di telefon, seret peta ke kiri atau kanan.
- **Doa menaiki kenderaan** (az-Zukhruf 13-14) dipaparkan sebelum setiap perjalanan dan pada permulaan jelajah.

| Tindakan | Komputer | Telefon |
|---|---|---|
| Berlari (sentiasa; tiada butang berjalan) | WASD atau anak panah | Bulatan di kiri bawah |
| Menoleh | Seret tetikus | Seret skrin |
| Berbual dengan guru | E | Butang di kanan bawah |
| Naik atau turun kuda atau unta | F | Butang di kanan bawah |
| Peta | M | Butang Peta |
| Baca arahan semula | Butang **Cara main** | Butang **Cara main** |

Arahan ini dipaparkan sendiri pada kali pertama pelajar bermula, mengikut peranti yang digunakan.

- **Di mana soalannya?** Cari tanda **?** emas di atas kepala guru; bilangan soalan tertulis di bawahnya. Apabila pelajar sampai, butang **Jawab soalan** muncul. Tanda bertukar menjadi ✓ hijau apabila tempat itu selesai.
- Butang **Bawa saya** membawa pelajar terus ke soalan seterusnya. Butang **Peta** menunjukkan semua tempat yang masih ada soalan.
- Rumah yang masih berkunci tidak mempunyai tanda. Pintu rumah seterusnya terbuka apabila tajuk semasa kukuh.
- Dekati الحمار di Timbuktu untuk menguji sifatnya.
- **Siang, Senja, Malam** menukar langit dan cahaya kota.
- **Kualiti gambar** diatur dalam **Tetapan > Kualiti gambar 3D**: Automatik, HD, atau Laju. Mod Automatik mengurangkan kesan cahaya dahulu jika peranti perlahan, dan menaikkannya semula apabila peranti sudah lancar. Pelajar juga boleh memilih **Paparan ringkas (tanpa 3D)**, iaitu jalan kota yang sama dalam bentuk gambar.
- Topik yang anda tambah di Bilik guru mendapat rumahnya sendiri secara automatik.

## Kawan dalam talian dan sembang

- Pelajar yang bermain pada masa yang sama dan berada di tempat yang sama akan nampak watak kawannya bergerak, dengan **tanda nama** di atas kepala. Hanya dua perkataan pertama nama dipaparkan; kelas tidak ditunjukkan.
- Nama pelajar diminta sebelum jelajah pertama bermula, supaya kawan mengenalinya.
- **Sembang terapung di skrin tanpa kotak.** Mesej keluar sebagai buih dialog dan ruang menaip sentiasa ada: taip, tekan **Enter**, terus taip lagi. Klik dunia 3D (atau **Esc**) untuk berjalan semula; anak panah juga boleh digunakan semasa ruang menaip kosong. Butang **Kawan** atau kekunci **Enter** membawa kursor ke ruang menaip. Lapan ayat pantas muncul semasa menaip.
- **Tapisan** memeriksa bahasa Melayu, Inggeris dan Arab, termasuk ejaan yang disamarkan seperti huruf dijarakkan atau diganti nombor. Pautan dan nombor telefon juga ditahan. Tiada tapisan yang sempurna, jadi semak tab **Sembang** sekali-sekala dan tambah perkataan yang terlepas.
- Perkataan **keldai** dan **حمار** dibenarkan kerana ia contoh pelajaran. **كلب** dan **خنزير** ditahan kerana lazim digunakan untuk mengeji.
- Pergerakan kawan dikemas kini setiap 4 hingga 8 saat, jadi ada kelewatan kecil.
- Semuanya melalui Google Sheets anda sendiri. Mesej disimpan dalam helaian **Sembang**.

**Di telefon paparannya minimalis.** Butang Peta, Bawa saya, Kawan dan Cara main menjadi ikon bulat di tepi skrin; maksudnya diterangkan dalam **Cara main**. Ruang menaip terbuka apabila ikon Kawan (buih dialog) diketik, dan tertutup apabila dunia permainan diketik. Dua mesej terkini kekal kelihatan seketika.

**Cahaya dan bahan dunia 3D.** Air dan jalan berbatu memantulkan bangunan, lampu dan tingkap bersinar pada waktu senja dan malam, cahaya matahari kelihatan menembusi gerbang, dan rumput bergerak ditiup angin. Dalam mod Automatik, kesan ini dikurangkan sendiri jika peranti perlahan. Pilih **HD** untuk kesan penuh atau **Laju** untuk telefon lama (Tetapan > Kualiti gambar 3D).

**Berjalan dengan lancar.** Orang yang jauh dilukis dengan bentuk yang lebih ringkas, dan semua bahan dimuat semasa skrin memuat. Dalam mod Automatik, kualiti turun sedikit demi sedikit pada peranti yang perlahan dan tahap itu diingati.

## Sijil

- Sijil terbuka sendiri apabila pelajar **mengukuhkan semua level**. Butang **Lihat sijil saya** ada pada halaman akhir level terakhir, dalam dunia 3D dan dalam **Kemajuan**.
- Pelajar memilih bahasa sijil (Melayu, Inggeris atau Arab), kemudian **Simpan gambar** atau **Cetak atau simpan PDF** (A4 melintang).
- Sijil memaparkan nama, kelas, tarikh, **nama setiap level**, peratus kefahaman dan bintang, dalam bahasa Melayu, Inggeris atau Arab. Tarikh setiap level turut dicetak bagi level yang dikukuhkan mulai versi ini.
- **Simpan gambar** menyimpan sijil (di telefon, helaian kongsi dibuka, jadi sijil juga boleh dihantar melalui WhatsApp). **Hantar kepada guru** menghantarnya ke **Bilik guru > Kemajuan > Sijil yang diterima**; di situ guru boleh melihat dan menyimpannya dalam tiga bahasa. Dalam Google Sheets ia direkod sebagai `_sijil`.
- Nama guru dicetak di bawah garisan **Guru Mantiq**; ruang di atas garisan dibiarkan kosong untuk tandatangan. Tukar nama itu pada `GURU` dalam `js/config.js`.
- Sijil yang sudah diperoleh kekal walaupun anda menambah tajuk kemudian. **Mula semula dari awal** akan memadamnya.
- Nama level dalam bahasa Melayu dan Inggeris berada di bahagian atas `js/sijil.js`, satu baris setiap level.

## Jawapan yang disimpan dan mula semula

- Jika halaman dimuat semula atau tertutup, pelajar kembali ke soalan yang sama dengan kepingan yang sudah disusun, cubaan yang sudah dibuat, dan kiraan yang sama. Tempatnya di kota juga disimpan.
- Untuk bermula dari awal: **Tetapan > Mula semula dari awal**, kemudian sahkan. Kemajuan pelajar itu dikosongkan, tetapi rekod jawapan lama masih ada dalam Google Sheets anda.
- Simpanan soalan yang separuh dijawab berada pada peranti itu. Pada peranti lain, pelajar menyambung daripada soalan yang sudah siap.

## Tajuk yang berkunci

- Tajuk seterusnya terbuka apabila tajuk semasa **kukuh**: semua soalannya sudah dijawab **dan** kefahaman mencapai 80%.
- Kiraan: tepat pada cubaan pertama 100%, selepas mencuba semula 50%, penerangan ditunjukkan 0%. Percubaan terkini digunakan.
- Keenam-enam aras, termasuk Nilai dan Cipta, disemak secara automatik dan dikira dalam kefahaman.
- Jika belum cukup, pelajar menekan **Kukuhkan semula** dan mengulang soalan yang mengelirukan sahaja. Sekali kukuh, tajuk kekal terbuka.
- Dalam **Bilik guru > Tetapan kelas**, anda boleh mematikan kunci, menukar sasaran, atau membuka terus hingga tajuk yang sedang diajar di kelas. Tetapan ini untuk semua pelajar.
- Pelajar melihat kedudukannya di halaman **Kemajuan**. Di situ juga ada pautan peribadi untuk menyambung pada telefon atau komputer lain.
- Kunci ini membimbing susunan belajar. Ia berjalan dalam pelayar pelajar, jadi ia bukan kawalan peperiksaan.

## Membina buku pop-up (motion graphic) sendiri

Bilik guru > Topik > **Sunting**, kemudian lihat jadual **Buku pop-up**. Satu baris menjadi satu halaman.

| Ruangan | Contoh |
|---|---|
| Latar | Kebun |
| Gerakan | Sifat (terakhir) diuji: pertama menerima, kedua menolak |
| Pelakon | `keldai=حمار, kuda=حصان, kad=ناهق` |
| Soalan | Siapakah yang menerima ناهق? |
| Kesimpulan | Hanya حمار. Inilah الفصل. |

- Pelakon ditulis `gambar=label`. `kad` ialah kad bertulis. Senarai gambar dipaparkan di atas jadual.
- Ada 24 gerakan sedia. Klik **Tonton buku pop-up** untuk melihatnya sebelum menyimpan.
- Naskhah buku setiap tajuk berada dalam fail `gerak.js` di dalam folder tajuk itu.

## Folder tajuk

Folder `topik` mengikut nombor nota:

| Folder | Permainan |
|---|---|
| `01-nasyah` | Jejak Sejarah |
| `02-mabadi` | Neraca Nisbah |
| `03-ilm-hadith` | Pintu Idrak |
| `04-alfaz` | Gunting Lafaz |
| `05-kulliyat` | الكليات الخمس (seret ke haiwan), السؤال بما وبأيّ |
| `06-kull-kulliyyah` | Pikul Hukum |
| `07-muarrifat` | المعرِّفات |
| `08-qadaya` | Meja Hakim, Kereta Api Qadiyyah, Papan Suis |
| `09-tanaqud` | Cermin Naqid |
| `10-aks` | Meja Putar |
| `11-qiyas` | القياس الاقتراني, Pintu Natijah |

Setiap folder mengandungi `topik.js` (kandungan permainan), `gerak.js` (buku pop-up) dan lembaran cetak `soalan-ms.pdf`, `soalan-en.pdf`, `soalan-ar.pdf`. Jika anda mengubah soalan melalui Bilik guru, PDF tidak berubah bersamanya.

## Soalan Bloom

Setiap tajuk ada enam aras. Tiada soalan yang memerlukan pelajar menulis penerangan.

| Aras | Cara menjawab |
|---|---|
| Ingat | Pilih istilah untuk mengisi tempat kosong |
| Faham, Aplikasi, Analisis | Permainan tajuk itu, pilihan jawapan, padanan (seret kad ke kotak) atau susunan |
| Nilai | Setuju atau tidak setuju, kemudian pilih sebab yang paling kuat |
| Cipta | Pilih satu tema, kemudian bina contoh daripada kepingan. Ada kepingan yang tidak diperlukan |

Pada pilihan jawapan, penerangan ditunjukkan selepas dua kesilapan supaya pelajar tidak meneka hingga habis. Jawapan yang salah mendapat petua.

Untuk menulis soalan sendiri: **Bilik guru > Topik > Sunting**. Pilih jenisnya dan tulis satu baris bagi setiap pilihan:

| Jenis | Cara menulis |
|---|---|
| Pilihan jawapan | Baris pertama ialah jawapan yang betul. Petua bagi jawapan salah ditulis selepas `>>` |
| Padanan | `الجنس >> حيوان // جسم` (kotak, kemudian kad-kadnya) |
| Susunan | Satu baris satu kad, mengikut turutan yang betul |
| Cipta | `الفصل >> ناطق` (tempat, kemudian kepingannya) |

## Bintang dan lencana

- Tepat pada cubaan pertama mendapat 3 bintang, selepas mencuba semula 2, dan 1 jika penerangan ditunjukkan.
- Ada enam lencana, contohnya Fikiran tajam (5 tepat berturut-turut) dan Pengembara (menamatkan Topik 1). Semuanya dikumpulkan dalam **Album ganjaran** di halaman Kemajuan.
- Bintang ialah ganjaran sahaja. Kunci tajuk tetap mengikut peratus kefahaman.

`skema-jawapan-guru.pdf` ialah skema untuk guru. Jangan masukkan ke dalam repository. Contoh jawapan juga berada dalam fail `topik.js`, jadi pelajar yang mahir boleh membacanya di GitHub. Jangan gunakan soalan ini sebagai peperiksaan bermarkah.

## Soalan dan jawapan ikut nota

- Setiap jawapan betul ialah teks Arab daripada nota, dengan maksud ringkas di bawahnya. Contoh tambahan di luar nota hanya digunakan untuk latihan.
- Buku pop-up mempunyai tiga langkah bagi setiap halaman: **Soalan**, **Nota** (tarik pita ke kanan), dan **Uji**.
- Dalam jadual **Buku pop-up**, lajur **Teks asal nota pada pita** ialah ayat Arab yang keluar apabila pita ditarik. Lajur **Uji** ditulis sebagai `contoh = jawapan / umpan`, misalnya `كتاب المنطق = مركب / مفرد`. Kedua-duanya boleh dikosongkan.
- Dalam jadual **Aras Ingat**, lajur **Maksud ayat** memaparkan maksud di bawah ayat Arab.

## Ulang kaji di rumah

- Halaman **Ulang kaji** mempunyai kad bagi setiap tajuk. Kad yang diingat muncul semula selepas 1, 3, 7, 14 dan 30 hari.
- Soalan yang tersalah semasa bermain dikumpulkan untuk dicuba semula.
- Selepas laman dibuka sekali dengan Internet, permainan boleh dibuka tanpa Internet. Jawapan dihantar apabila sambungan kembali. PDF perlu dimuat turun dahulu.
- Di telefon, pilih **Add to Home Screen** untuk membukanya seperti aplikasi.
- Rekod ulang kaji disimpan pada peranti pelajar, bukan dalam Google Sheets.

## Jika versi lama sudah dipasang

**`Kode.gs` berubah dalam versi ini** (kawan dalam talian dan sembang). Tampal versi baharu, simpan, kemudian **Deploy > Manage deployments > Edit > New version > Deploy**. URL dan data lama kekal. Tidak perlu menjalankan setup semula.

Kemudian gantikan fail permainan dan jalankan:

```bash
git add .
```
```bash
git commit -m "Kemas kini permainan"
```
```bash
git push
```

Jawapan yang sudah dihantar pada versi lama dikira dalam kemajuan.

## Permainan seret (الكليات الخمس)

- Umpan diambil secara automatik daripada sifat benda lain dalam topik yang sama (الفصل dan الخاصة). Lebih banyak benda anda isi, lebih banyak gabungan pelik yang mungkin.
- Lekatan yang salah pada langkah 1 dikira sebagai cubaan. Ujian saksi pada langkah 3 ialah eksperimen: ia direkodkan tetapi tidak menolak markah.
- Bunyi khas tersedia untuk ناهق, صاهل, مفترس, ضاحك, ناطق, متنفس dan ماشٍ. Sifat lain menerima bunyi umum.

## Bahasa, mod dan fon

- **Mod Auto** (ikon jam) mengikut waktu tempatan pada peranti pelajar, iaitu waktu negara atau zon masa yang ditetapkan pada telefon atau komputer mereka: Siang 7:30 pagi hingga 6:30 petang, Senja 6:30 hingga 7:45 malam (juga fajar, 6:30 hingga 7:30 pagi), dan Malam selepas itu. Suasana bertukar sendiri walaupun ketika sedang bermain. Titik kecil menandakan waktu semasa.
- Pelajar masih boleh menekan Siang, Senja atau Malam. Pilihan itu kekal sehingga tab ditutup, kemudian kembali kepada Auto.
- **Tetapan**: bahasa (Melayu, Inggeris, Arab), lima fon Arab, tiga fon Rumi, saiz tulisan dan bunyi. Pilihan disimpan pada peranti pelajar masing-masing.
- Topik yang anda tambah sendiri kekal dalam bahasa yang anda taip. Bilik guru kekal dalam bahasa Melayu.

## Jika ada masalah

| Masalah | Penyelesaian |
|---|---|
| Masih tertulis "Mod demo" | `js/config.js` belum diisi atau belum di-push. Tekan Ctrl+Shift+R selepas push. |
| Butang **Kawan** tidak muncul | `Kode.gs` baharu belum dipasang sebagai versi baharu, atau paparan kawan dimatikan dalam tab Sembang. |
| Lupa kata laluan | Dalam Apps Script, jalankan `resetKataLaluan` dan lihat Execution log. |
| "Database belum disediakan" | Jalankan `setupAppEnvironment`. |
| Halaman 404 | `index.html` mesti berada di root repository, bukan di dalam folder lain. |
| Mengubah `Kode.gs` | Deploy > Manage deployments > Edit > New version. URL kekal sama. |

Google Sheets itu mengandungi nama dan jawapan pelajar. Jangan kongsikannya secara terbuka.

## Model Blender

Kapal, pokok kurma, pokok zaitun, oren, ek dan pain, tanglung serta tembikar dibina dalam Blender dan dipaparkan dengan Three.js.

- `model/model.blend`: buka dan sunting dalam Blender (5.3 atau lebih baharu).
- `model/model.glb`: fail yang dibaca oleh permainan. Selepas menyunting, pilih semua model, letakkan setiap satu di titik tengah (0, 0, 0), kemudian **File > Export > glTF 2.0 (.glb)** dengan *Selected Objects* dan *Vertex Colors: Active*, dan gantikan fail ini.
- Jangan tukar nama model atau nama bahan. Permainan mencarinya mengikut nama.
- `model/bina-model.py` membina semula semua model. Menjalankannya akan menulis semula kedua-dua fail di atas.

Topik({
id: 'kulliyat', tajuk: 'الكليات الخمس', ms: 'Juzuk hakikat atau sifat mendatang?', folder: 5, game: 'makmal',
  nota: 'Yang داخل dalam hakikat ialah ذاتي: الجنس (dikongsi) dan الفصل (pembeza). Yang خارج daripada hakikat ialah عرضي: العرض العام (dikongsi) dan الخاصة (khusus). Yang menjadi تمام الماهية ialah النوع.',
  ingat: Topik.j('ayat umpan maksud sejak', `
الكلي إما أن يكون [تمام الماهية]، أو [جزءها]، أو عرضا لها.|السؤال, تمييزها|Kulli sama ada keseluruhan hakikat, juzuknya, atau sifat mendatang baginya. ~ A universal is either the whole essence, a part of it, or an accident of it. ~ الكلي إما أن يكون تمام الماهية، أو جزءها، أو عرضا لها.|2027-01-02
الجنس هو ما صدق في جواب "ما هو" على كثيرين [مختلفين] بالحقيقة، مثل : [حيوان].|متفقين, إنسان|Jins menjawab “apakah ia” bagi banyak perkara yang berlainan hakikat. ~ A genus answers “what is it” for many things of different essences. ~ الجنس هو ما صدق في جواب "ما هو" على كثيرين مختلفين بالحقيقة، مثل : حيوان.|2027-01-02
الفصل هو [جزء الماهية] الصادق عليها في جواب "أي شيء"، مثل : [ناطق].|الخارج عن الماهية, ضاحك|Fasal ialah juzuk hakikat yang menjawab “yang manakah ia”. ~ A differentia is the part of the essence that answers “which thing is it”. ~ الفصل هو جزء الماهية الصادق عليها في جواب "أي شيء"، مثل : ناطق.|2027-01-02
الخاصة هي الكلي [الخارج] عن الماهية الخاص بها، مثل : [ضاحك].|الداخل, ماشي|Khassah berada di luar hakikat dan khusus baginya sahaja. ~ A property lies outside the essence and belongs to it alone. ~ الخاصة هي الكلي الخارج عن الماهية الخاص بها، مثل : ضاحك.|2027-01-02`),
  t: {
    benda: Topik.j('nama ms hakikat gambar', `
حمار|keldai||keldai
حصان|kuda||kuda
إنسان|manusia||manusia
أسد|singa||singa
عصفور|burung||burung
حجر|batu||batu
زيد|Zaid, seorang individu|إنسان|zaid`),
    sifat: Topik.j('benda sifat ms jenis kongsi sebab', `
حمار|ناهق|meringkik|الفصل||حمار ialah حيوان ناهق. Buang ناهق, yang tinggal hanya حيوان: tidak lagi dapat dibezakan daripada kuda atau singa. Maka ناهق ialah juzuk hakikat yang membezakan.
حمار|متنفس|bernafas|العرض العام|حصان, إنسان, أسد, عصفور|Hakikat حمار ialah حيوان ناهق. Bernafas tidak disebut dalam hakikat itu: ia sifat yang mendatang, dan spesies lain pun bernafas.
حمار|حيوان|haiwan|الجنس|حصان, إنسان, أسد, عصفور|Tanpa حيوان, tiada lagi asas hakikat keldai. Tetapi kuda dan singa juga حيوان, maka ia juzuk yang dikongsi.
حصان|صاهل|meringkik (suara kuda)|الفصل||حصان ialah حيوان صاهل. صاهل memisahkan kuda daripada semua haiwan lain.
حصان|ماشٍ|berjalan|العرض العام|حمار, إنسان, أسد, عصفور|Kuda yang sedang berdiri atau tidur tetap kuda. Berjalan berada di luar hakikat dan dikongsi.
إنسان|ناطق|berfikir dan bertutur|الفصل||ناطق bermaksud daya berfikir. Orang bisu dan orang tidur tetap ناطق kerana daya itu ada pada hakikatnya.
إنسان|ضاحك|ketawa|الخاصة||Orang yang tidak ketawa tetap manusia, maka ia di luar hakikat. Tetapi hanya manusia yang ketawa, maka ia khusus.
إنسان|حيوان|haiwan|الجنس|حمار, حصان, أسد, عصفور|إنسان ialah حيوان ناطق. حيوان ialah juzuk yang dikongsi dengan spesies lain.
أسد|مفترس|pemangsa|الفصل||أسد ialah حيوان مفترس. Buang مفترس, yang tinggal hanya حيوان: tidak lagi dapat dibezakan daripada keldai atau kuda.
زيد|إنسان|manusia|النوع||Hakikat Zaid ialah إنسان, lengkap: tiada yang kurang dan tiada yang lebih. Inilah تمام الماهية.
زيد|ماشٍ|berjalan|العرض العام|حمار, حصان, أسد, عصفور|Zaid yang duduk tetap Zaid, seorang manusia. Berjalan juga ada pada haiwan lain.
زيد|ناطق|berfikir dan bertutur|الفصل||ناطق hanya sebahagian daripada hakikat Zaid (حيوان + ناطق), bukan seluruhnya. Maka ia juzuk, bukan تمام.`)
  },
  soalan: Topik.j('aras soalan skema jenis isi sejak', `
2|Apakah beza الفصل dengan الخاصة? Kedua-duanya khusus. ~ What separates الفصل from الخاصة? Both are exclusive. ~ ما الفرق بين الفصل والخاصة، وكلاهما مختص؟|ناطق ialah juzuk hakikat إنسان, maka الفصل. ضاحك di luar hakikat, maka الخاصة. ~ ناطق is part of the essence of إنسان, so الفصل. ضاحك lies outside it, so الخاصة. ~ الفصل جزء الماهية كالناطق، والخاصة خارجة عنها كالضاحك.|pilih|الفصل جزء الماهية، والخاصة خارجة عن الماهية — fasal juzuk hakikat, khassah di luarnya ~ الفصل جزء الماهية، والخاصة خارجة عن الماهية — differentia is part of the essence, property is outside it ~ الفصل جزء الماهية، والخاصة خارجة عن الماهية ;; الفصل صادق عليها وعلى غيرها — fasal ada pada yang lain juga ~ الفصل صادق عليها وعلى غيرها — differentia applies to others too ~ الفصل صادق عليها وعلى غيرها >> Yang ada pada yang lain juga ialah العرض العام. ~ What applies to others too is العرض العام. ~ الصادق عليها وعلى غيرها هو العرض العام. ;; الخاصة تمام الماهية — khassah ialah seluruh hakikat ~ الخاصة تمام الماهية — property is the whole essence ~ الخاصة تمام الماهية >> تمام الماهية ialah النوع. ~ تمام الماهية is النوع. ~ تمام الماهية هو النوع.|2027-01-02
3|لازمة atau مفارقة? ~ لازمة or مفارقة? ~ لازمة أم مفارقة؟|بالقوة: keupayaan yang sentiasa ada. بالفعل: perbuatan yang datang dan pergi. ~ بالقوة: an ability always present. بالفعل: an act that comes and goes. ~ «بالقوة» لازمة لأن القدرة باقية، و«بالفعل» مفارقة لأن الفعل يزول.|padan|لازمة — kekal ~ لازمة — inseparable ~ لازمة >> ضاحك بالقوة — mampu ketawa ~ ضاحك بالقوة — able to laugh ~ ضاحك بالقوة // كاتب بالقوة — mampu menulis ~ كاتب بالقوة — able to write ~ كاتب بالقوة ;; مفارقة — boleh berpisah ~ مفارقة — separable ~ مفارقة >> ضاحك بالفعل — sedang ketawa ~ ضاحك بالفعل — laughing now ~ ضاحك بالفعل // كاتب بالفعل — sedang menulis ~ كاتب بالفعل — writing now ~ كاتب بالفعل|2027-01-02
4|Padankan setiap jenis الجنس dengan takrif dan contohnya. ~ Match each kind of الجنس with its definition and example. ~ صِل كل قسم من أقسام الجنس بتعريفه ومثاله.|Naik setingkat demi setingkat: الحيوان, kemudian الجسم, kemudian الجوهر. ~ Climb step by step: الحيوان, then الجسم, then الجوهر. ~ القريب كالحيوان، والوسط كالجسم، والبعيد كالجوهر.|padan|جنس قريب >> ما لا جنس تحته، وفوقه الأجناس — tiada jins di bawahnya ~ ما لا جنس تحته، وفوقه الأجناس — no genus below it ~ ما لا جنس تحته، وفوقه الأجناس // الحيوان ;; جنس وسط >> ما فوقه جنس، وتحته جنس — ada jins di atas dan di bawah ~ ما فوقه جنس، وتحته جنس — a genus above and below ~ ما فوقه جنس، وتحته جنس // الجسم ;; جنس بعيد >> ما لا جنس فوقه، وتحته الأجناس — tiada jins di atasnya ~ ما لا جنس فوقه، وتحته الأجناس — no genus above it ~ ما لا جنس فوقه، وتحته الأجناس // الجوهر|2027-01-02`),
  nilai: Topik.j('dakwaan putusan huraian isi sejak', `
ماشٍ ialah الخاصة bagi إنسان. ~ ماشٍ is الخاصة of إنسان. ~ «الماشي» خاصة للإنسان.|Tidak setuju|Kuda dan keldai juga berjalan. Maka bagi إنسان ia العرض العام. Nota menyebut ماشٍ ialah khassah bagi jins, iaitu الحيوان. ~ Horses and donkeys walk too, so for إنسان it is العرض العام. The notes say ماشٍ is a property of the genus, الحيوان. ~ الماشي صادق على الإنسان وعلى غيره فهو عرض عام له، وهو خاصة للجنس وهو الحيوان.|الصادق عليها وعلى غيرها — ia ada pada yang lain juga ~ الصادق عليها وعلى غيرها — it applies to others too ~ الصادق عليها وعلى غيرها ;; جزء الماهية — ia juzuk hakikat ~ جزء الماهية — it is part of the essence ~ جزء الماهية ;; الخاص بها — ia khusus bagi manusia ~ الخاص بها — it belongs to humans alone ~ الخاص بها|2027-01-02
النوع ialah تمام الماهية, seperti إنسان bagi زيد. ~ النوع is تمام الماهية, like إنسان for زيد. ~ النوع تمام الماهية كالإنسان لزيد.|Setuju|Hakikat Zaid lengkap dengan إنسان: tiada yang tertinggal. Amr dan Bakr pun sama hakikatnya. ~ Zaid's essence is complete in إنسان: nothing is left out. Amr and Bakr share the same essence. ~ يصدق النوع في جواب «ما هو» على كثيرين متفقين بالحقيقة كزيد وعمرو وبكر.|على كثيرين متفقين بالحقيقة — semuanya sama hakikat ~ على كثيرين متفقين بالحقيقة — all share one essence ~ على كثيرين متفقين بالحقيقة ;; على كثيرين مختلفين بالحقيقة — semuanya berlainan hakikat ~ على كثيرين مختلفين بالحقيقة — all differ in essence ~ على كثيرين مختلفين بالحقيقة ;; الخارج عن الماهية — ia di luar hakikat ~ الخارج عن الماهية — it lies outside the essence ~ الخارج عن الماهية|2027-01-02`),
  cipta: { arahan: 'Pilih satu makhluk, kemudian bina kad الكليات الخمس untuknya. ~ Choose a creature, then build its الكليات الخمس card. ~ اختر كائنا ثم ابنِ بطاقة كلياته الخمس.', sejak: '2027-01-02' },
  bina: Topik.j('nama isi umpan', `
إنسان|النوع >> إنسان ;; الجنس >> حيوان ;; الفصل >> ناطق ;; الخاصة >> ضاحك ;; العرض العام >> ماشٍ|صاهل
فرس — kuda ~ فرس — horse ~ فرس|النوع >> فرس ;; الجنس >> حيوان ;; الفصل >> صاهل ;; العرض العام >> ماشٍ|ناهق // ضاحك
حمار — keldai ~ حمار — donkey ~ حمار|النوع >> حمار ;; الجنس >> حيوان ;; الفصل >> ناهق ;; العرض العام >> متنفس|صاهل // ناطق`)
});
Topik({
  id: 'soal', tajuk: 'السؤال بما وبأيّ', ms: 'Bina soalan supaya jawapannya tepat', folder: 5, game: 'mesin',
  nota: 'ما bertanya tentang hakikat. أيّ bertanya tentang pembeza. Jawapan bagi ما terhad kepada tiga: الحد (satu kulli), النوع (satu juz\'i, atau banyak yang sama hakikat), الجنس (banyak yang berlainan hakikat).',
  ingat: Topik.j('ayat umpan maksud sejak', `
السؤال عن الشيء إما أن يكون عن [حقيقته] أو عن [تمييزه] عما التبس به.|لفظه, عدده|Soalan tentang sesuatu sama ada tentang hakikatnya atau tentang pembezanya. ~ A question about a thing asks for its essence, or for what sets it apart. ~ السؤال عن الشيء إما أن يكون عن حقيقته أو عن تمييزه عما التبس به.|2027-01-02
الجواب عن الأول [بالحد]، وعن الثاني والثالث [بالنوع]، وعن الرابع [بالجنس].|بالخاصة, بالعرض العام|Satu kulli dijawab dengan had. Satu juz'i, atau ramai yang sama hakikat, dijawab dengan nau'. Ramai yang berlainan hakikat dijawab dengan jins. ~ One universal: definition. One particular, or many of one essence: species. Many of different essences: genus. ~ الجواب عن الأول بالحد، وعن الثاني والثالث بالنوع، وعن الرابع بالجنس.|2027-01-02`),
  t: {
    hakikat: Topik.j('nau fasl khassah ajnas', `
إنسان|ناطق|ضاحك|حيوان, جسم نامٍ, جسم
فرس|صاهل||حيوان, جسم نامٍ, جسم
فيل|ناهم|ذو خرطوم|حيوان, جسم نامٍ, جسم
شجرة|||جسم نامٍ, جسم
حجر|||جسم`),
    subjek: Topik.j('nama hakikat jenis', `
زيد|إنسان|جزئي
عمرو|إنسان|جزئي
الإنسان|إنسان|كلي
الفرس|فرس|كلي
الفيل|فيل|كلي
الشجرة|شجرة|كلي
الحجر|حجر|كلي`),
    misi: Topik.j('sasaran petunjuk sebab', `
إنسان|Jawapan ini ialah النوع. Siapakah yang hakikat sempurnanya ialah إنسان?|Satu juz'i (زيد), atau beberapa juz'i yang sama hakikat (زيد وعمرو), dijawab dengan النوع kerana hakikat mereka ialah إنسان.
حيوان ناطق|Jawapan ini memperincikan hakikat, bukan sekadar menamakannya.|Apabila satu kulli ditanya dengan ما, jawapannya الحد kerana kita mahu perincian hakikat kulli itu.
حيوان|Jawapan ini ialah juzuk yang dikongsi. Berapa hakikat yang perlu ada?|Apabila hakikatnya berlainan, hanya juzuk yang dikongsi dapat menjawab untuk semua: الجنس.
ناطق|Kali ini jawapannya pembeza, bukan hakikat penuh.|أيّ شيء هو في ذاته bertanya tentang pembeza dari dalam hakikat: الفصل.
ضاحك|Pembeza juga, tetapi dari luar hakikat.|أيّ شيء هو في عرضه bertanya tentang pembeza dari luar hakikat: الخاصة.
جسم نامٍ|Mesin mahu jins yang lebih jauh daripada حيوان. Apakah yang perlu dicampurkan?|Apabila tumbuhan dimasukkan, حيوان tidak lagi menampung semuanya. Jins terdekat yang masih dikongsi ialah جسم نامٍ. Jika batu dimasukkan, ia naik lagi kepada جسم.`)
  },
  soalan: Topik.j('aras soalan skema jenis isi sejak', `
2|Mengapa العرض العام tidak menjadi jawapan langsung? ~ Why is العرض العام never an answer at all? ~ لماذا لا يقال العرض العام في الجواب أصلا؟|Ia bukan hakikat dan bukan juzuknya, maka bukan jawapan ما. Ia juga tidak membezakan, maka bukan jawapan أيّ. ~ It is neither the essence nor part of it, so it does not answer ما. It does not distinguish, so it does not answer أيّ. ~ لأنه ليس ماهية ولا جزءها حتى يقال في جواب ما هو، ولا مميزا حتى يقال في جواب أي.|pilih|ليس ماهية ولا جزءها، ولا مميزا له — bukan hakikat, bukan juzuknya, dan tidak membezakan ~ ليس ماهية ولا جزءها، ولا مميزا له — not the essence, not a part, and not distinguishing ~ ليس ماهية ولا جزءها، ولا مميزا له ;; لأنه الخاص بها — kerana ia khusus ~ لأنه الخاص بها — because it is exclusive ~ لأنه الخاص بها >> Yang khusus ialah الخاصة. ~ The exclusive one is الخاصة. ~ الخاص بها هو الخاصة. ;; لأنه جزء الماهية — kerana ia juzuk hakikat ~ لأنه جزء الماهية — because it is part of the essence ~ لأنه جزء الماهية >> Juzuk hakikat ialah الجنس dan الفصل. ~ The parts of the essence are الجنس and الفصل. ~ جزء الماهية هو الجنس والفصل.|2027-01-02
3|Dengan apakah setiap soalan ini dijawab? ~ With what is each question answered? ~ بماذا يجاب عن كل سؤال؟|الإنسان ialah satu kulli: الحد. زيد dan عمرو sama hakikat: النوع. الإنسان dan الفرس berlainan hakikat: الجنس. ~ الإنسان is one universal: الحد. زيد and عمرو share one essence: النوع. الإنسان and الفرس differ: الجنس. ~ الأول بالحد، والثاني والثالث بالنوع، والرابع بالجنس.|padan|بالحد >> ما الإنسان؟ ;; بالنوع >> ما زيد؟ // ما زيد وعمرو؟ ;; بالجنس >> ما الإنسان والفرس؟ // ما الفرس والحمار؟|2027-01-02
4|Empat jenis soalan dengan ما. Padankan setiap satu dengan contohnya. ~ Four kinds of questions with ما. Match each with its example. ~ المسئول عنه بـ«ما» أربعة. صِل كل قسم بمثاله.|Semak dua perkara: berapa yang ditanya, dan adakah hakikatnya sama. ~ Check two things: how many are asked about, and whether they share one essence. ~ انظر إلى العدد، ثم إلى اتفاق الحقيقة واختلافها.|padan|واحد كلي >> ما الإنسان؟ ;; واحد جزئي >> ما زيد؟ ;; متعدد متماثل الحقيقة >> ما زيد وعمرو؟ ;; متعدد مختلفها >> ما الإنسان والفرس؟|2027-01-02`),
  nilai: Topik.j('dakwaan putusan huraian isi sejak', `
Soalan: ما الإنسان والفرس؟ Jawapan: ناطق. ~ Question: ما الإنسان والفرس؟ Answer: ناطق. ~ السؤال: ما الإنسان والفرس؟ الجواب: ناطق.|Tidak setuju|Hakikat kedua-duanya berlainan, maka jawapannya الجنس, iaitu حيوان. ناطق hanya ada pada إنسان. ~ Their essences differ, so the answer is الجنس, namely حيوان. ناطق belongs only to إنسان. ~ هما متعدد مختلف الحقيقة، فالجواب بالجنس وهو حيوان.|الجواب عن الرابع بالجنس — yang berlainan hakikat dijawab dengan jins ~ الجواب عن الرابع بالجنس — different essences are answered with the genus ~ الجواب عن الرابع بالجنس ;; الجواب عن الأول بالحد — ia dijawab dengan had ~ الجواب عن الأول بالحد — it is answered with the definition ~ الجواب عن الأول بالحد ;; الجواب بالنوع — ia dijawab dengan nau' ~ الجواب بالنوع — it is answered with the species ~ الجواب بالنوع|2027-01-02
ما زيد؟ dan ما زيد وعمرو؟ mendapat jawapan yang sama. ~ ما زيد؟ and ما زيد وعمرو؟ get the same answer. ~ جواب «ما زيد؟» و«ما زيد وعمرو؟» واحد.|Setuju|Kedua-duanya dijawab dengan النوع, iaitu إنسان, kerana hakikat mereka sama. ~ Both are answered with النوع, namely إنسان, because their essence is the same. ~ الجواب عن الثاني والثالث بالنوع، وهو إنسان.|متماثل الحقيقة — hakikat mereka sama ~ متماثل الحقيقة — they share one essence ~ متماثل الحقيقة ;; مختلف الحقيقة — hakikat mereka berlainan ~ مختلف الحقيقة — their essences differ ~ مختلف الحقيقة ;; واحد كلي — kedua-duanya satu kulli ~ واحد كلي — both are one universal ~ واحد كلي|2027-01-02`),
  cipta: { arahan: 'Bina tiga soalan supaya jawapannya الحد, النوع dan الجنس. ~ Build three questions answered by الحد, النوع and الجنس. ~ ابنِ ثلاثة أسئلة يكون جوابها الحد والنوع والجنس.', sejak: '2027-01-02' },
  bina: Topik.j('nama isi umpan', `
Contoh dalam nota ~ Examples in the notes ~ أمثلة الدرس|الحد >> ما الإنسان؟ ;; النوع >> ما زيد؟ ;; الجنس >> ما الإنسان والفرس؟|أي شيء هو في ذاته؟
Contoh lain ~ Other examples ~ أمثلة أخرى|الحد >> ما الأسد؟ ;; النوع >> ما بكر وخالد؟ ;; الجنس >> ما الأسد والحمار؟|أي شيء هو في عرضه؟`)
});

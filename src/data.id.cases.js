// Indonesian case studies, keyed by project id. data.id.js puts each one over the English
// caseStudy in data.js. Lists are replaced whole, so every list here must be complete.
export const idCases = {
  // PestGuard AI
  7: {
    problem:
      'Ular, kucing, dan cicak yang masuk ke gudang membawa risiko keselamatan dan kontaminasi. Pengecekan manual tidak sanggup menjangkau gudang yang besar, dan tidak bisa berjalan 24 jam.',
    flow: [
      'Setiap zona kamera (webcam, stream RTSP, atau file video) dibaca di thread-nya sendiri sekitar 30 fps. Kalau stream putus, worker menyambung ulang sendiri.',
      'Setiap frame ke-3 dikirim ke thread inferensi terpisah. Antreannya cuma muat satu frame, jadi kalau model masih sibuk, frame baru langsung dibuang, tidak menumpuk.',
      'Sebelum inferensi, CLAHE mencerahkan kanal lightness (clip limit 2,5, tile 8×8) supaya rekaman malam yang gelap lebih mudah dibaca. Lalu YOLO11-Nano berjalan di 320 px, dengan half precision kalau ada GPU.',
      'Deteksi di atas ambang keyakinan (default 50%) digambar di stream live. Tiap kelas punya jeda 10 detik per zona, jadi satu cicak yang lewat tidak memicu belasan notifikasi.',
      'Deteksi baru disimpan ke SQLite beserta snapshot, dikirim ke dashboard lewat WebSocket, dikirim ke Telegram, dan dibacakan dengan text-to-speech bahasa Indonesia. Deteksi ular (DANGER) juga membunyikan alarm di browser.',
      'Asisten Gemini menerima snapshot data gudang terbaru di setiap pertanyaan, termasuk 5 deteksi terakhir, dan diminta menjawab hanya dari data itu. Kalau Gemini tidak tersedia, fallback berbasis aturan tetap bisa menjawab pertanyaan umum seperti deteksi terakhir atau zona paling berisiko.',
    ],
    decisions: [
      { title: 'Capture dan inferensi di thread terpisah', text: 'Loop video tidak pernah menunggu model. Loop itu terus menggambar kotak terakhir yang diketahui, jadi stream tetap mulus walaupun inferensi lambat.' },
      { title: 'Buang frame, jangan diantrekan', text: 'Dengan antrean satu frame, notifikasi selalu soal apa yang dilihat kamera sekarang, bukan frame beberapa detik lalu yang tertahan di antrean.' },
      { title: 'Model kecil dengan ukuran input kecil', text: 'YOLO11-Nano sekitar 5,2 MB dan bisa jalan di CPU. Model dilatih di 640 px tapi dijalankan di 320 px, supaya inferensi cukup cepat untuk beberapa zona sekaligus.' },
      { title: 'Jujur soal kelas yang lemah', text: 'Halaman model menampilkan angka per kelas, bukan satu rata-rata, jadi recall ular yang lebih rendah kelihatan, tidak tertutup kelas yang lebih kuat.' },
    ],
    metrics: {
      caption: 'Split validasi, training run terakhir (YOLO11-Nano, dilatih di 640 px).',
      columns: ['Kelas', 'Risiko', 'Gambar latih', 'Precision', 'Recall', 'mAP50', 'mAP50-95'],
      rows: [
        ['Ular', 'Bahaya', '8.477', '82,6%', '76,5%', '83,4%', '57,5%'],
        ['Kucing', 'Waspada', '10.001', '91,6%', '89,3%', '94,3%', '76,7%'],
        ['Cicak', 'Info', '1.435', '99,5%', '99,8%', '99,3%', '93,1%'],
        ['Kadal', 'Info', '2.409', '97,5%', '99,3%', '99,2%', '78,2%'],
      ],
    },
    result: [
      'Dibuat untuk AI Open Innovation Challenge 2026 PT Kawan Lama Group, kategori Logistik.',
      'Tes API backend (pytest di database sementara yang terisolasi) plus lint, unit test, dan build frontend berjalan di GitHub Actions di setiap push.',
      'Jalan dengan satu perintah docker-compose.',
    ],
    limits: [
      'Ular adalah kelas yang paling berbahaya kalau terlewat, dan recall-nya paling rendah: 76,5%, jadi sekitar 1 dari 4 ular di gambar validasi tidak terdeteksi.',
      'Semua angka model berasal dari split validasi (data publik Roboflow plus rekaman sendiri), bukan dari kamera di gudang asli.',
      'Angka biaya di proposal (sekitar Rp 3 juta per bulan dibanding Rp 15–30 juta untuk pest control manual, balik modal dalam 4–6 bulan) adalah perkiraan, bukan hasil pengukuran.',
    ],
  },

  // Sultan Arcade
  14: {
    problem:
      'Game-game ini ada di balik link bio Instagram, jadi harus langsung terbuka, jalan di HP tanpa instal apa pun, dan memberi alasan untuk kembali. Leaderboard direset setiap Senin, jadi semua orang mulai dari nol tiap minggu.',
    flow: [
      'Lima game skor (menumpuk balok, game ala piano tiles, gravity flipper, pelari lintasan, dan tepuk nyamuk) berjalan di canvas browser. Suara dibuat dengan Web Audio, jadi tidak ada file suara.',
      'Saat satu ronde selesai, skor dikirim ke database lewat pemanggilan fungsi. Fungsi itu mengecek game, rentang skor, dan pemilik nama sebelum menyimpan apa pun. Untuk game menumpuk balok dan pembalik gravitasi, rondenya juga diputar ulang dari tap pemain, dan skornya harus sama persis.',
      'Nama diklaim per HP: HP pertama yang memakai sebuah nama jadi pemiliknya, dibuktikan dengan token acak yang cuma ada di HP itu. Database hanya menyimpan hash token-nya.',
      'Setiap hari salah satu dari lima game jadi tantangan harian. Tanggal dipakai sebagai seed level, jadi semua orang dapat level yang sama, dan database yang menentukan game mana yang dihitung hari itu.',
      'Catur, stickman fighter, sepak bola, duel samurai, dan biliar 8-ball bisa dimainkan melawan bot, online, atau (semua kecuali duel samurai) berdua di satu HP. Di game real-time, server menjalankan pertandingan 60 langkah simulasi per detik dan mengirim snapshot 30 kali per detik, sementara HP hanya mengirim input. Langkah catur dan pukulan biliar juga dijalankan di server.',
      'Gotong, yang ditambahkan bulan November, adalah puzzle platformer untuk berdua: karakter ringan yang lompat tinggi dan karakter berat yang mendorong peti dan memecah lantai rapuh, dan keduanya harus sampai ke pintu keluar. Ada lima level, dan bisa dimainkan online, berdua di satu HP, atau sendirian dengan bergantian mengendalikan keduanya.',
      'Situs ini bisa diinstal dan jalan offline untuk game skor serta catur melawan bot atau berdua di satu HP. Skor dan main online butuh koneksi.',
    ],
    decisions: [
      {
        title: 'Satu simulasi untuk HP dan server',
        text: 'Fisika dan aturan stickman fighter, sepak bola, duel samurai, dan biliar ada di file yang di-import oleh browser maupun server. Simulasi biliar hanya memakai penjumlahan, pengurangan, perkalian, pembagian, dan akar kuadrat, jadi hasilnya sama di Chrome, Safari, dan server.',
      },
      {
        title: 'Server jadi wasit',
        text: 'Di pertandingan online, HP mengirim input sebagai satu angka yang dibatasi per koneksi, dan server yang menghitung darah, pukulan, bola, dan gol. Itu tidak bisa dipalsukan lewat dev tools. Langkah catur dicek legalitas, giliran, dan kursinya di server, dan room hanya menerima koneksi dari origin situs ini sendiri.',
      },
      {
        title: 'Database hanya bisa diakses lewat fungsi',
        text: 'Row level security aktif di semua tabel, dan akses langsung dicabut dari role publik. Pengunjung hanya bisa memanggil sedikit fungsi yang mengecek setiap input, dan fungsi pembantu ada di schema yang tidak terbuka ke internet.',
      },
      {
        title: 'Batasi per IP tanpa menyimpan IP',
        text: 'Pengiriman skor dibatasi 60 per 10 menit dan nama baru 10 per jam untuk setiap IP. Yang disimpan hanya hash dari IP, dan catatannya dihapus setelah sehari.',
      },
      {
        title: 'Tolak deploy kalau cache offline rusak',
        text: 'Versi offline dimuat dari daftar precache. Sebuah skrip kecil membandingkan daftar itu dengan file di folder public, dan menggagalkan deploy kalau ada file yang hilang atau daftar menyebut file yang tidak ada.',
      },
      {
        title: 'Jaga database gratis tetap aktif',
        text: 'Plan gratis Supabase menjeda project setelah 7 hari tanpa aktivitas, jadi Cloudflare Worker kecil dengan jadwal harian memanggil database sekali sehari.',
      },
    ],
    result: [
      'Sebelas game dari satu link: lima game skor, dan enam yang bisa dimainkan online, ditambah melawan bot atau berdua di satu HP untuk sebagian besarnya.',
      'Live di sultan-arcade.pages.dev. Dari rilis 16 Oktober sampai akhir November 2026, 34 nama pemain berbeda mencatat 170 skor di leaderboard (dihitung dari database pada Desember 2026).',
      'Leaderboard mingguan dan sepanjang masa, tantangan harian, kartu skor seukuran Instagram story, dan link untuk menantang teman mengalahkan skor.',
      'Lebih dari 20 file tes mengecek simulasi, bot, puzzle, dan backup progres dalam sekitar 15 detik tanpa server, dan rangkaian tes kedua menyalakan server game secara lokal lalu memainkan pertandingan melawannya.',
      'Buku stempel berisi 16 achievement sulit yang membuka warna baru, dan kode backup progres yang menggabungkan data, bukan menimpanya.',
    ],
    limits: [
      'Di dua game skor (menumpuk balok dan pembalik gravitasi), server memutar ulang semua tap sebelum menerima skor. Tiga game lainnya hanya dicek kewajaran skor dan lama rondenya, jadi orang yang paham teknis masih bisa mengirim skor palsu atas namanya sendiri.',
      'Tes mencakup logika game dan server, bukan apa yang digambar di layar, jadi masalah tata letak di ukuran HP yang tidak biasa masih ditemukan secara manual.',
      'Kepemilikan nama hanya dicek untuk leaderboard. Di catur dan game real-time, siapa pun bisa memakai nama apa pun.',
      'Pertandingan online menggambar posisi dari server tanpa prediksi di HP, jadi koneksi lemah terlihat sebagai jeda singkat atau lawan yang melompat.',
      'Moderasi masih manual: menghapus skor atau membebaskan nama berarti menjalankan SQL di dashboard Supabase.',
      'Berjalan di plan gratis (Supabase dan Cloudflare), dan repository kodenya private.',
    ],
  },

  // SaringSini
  10: {
    problem:
      'Hoaks menyebar lewat grup WhatsApp keluarga, dan mengoreksi orang tua atau om di depan semua orang sering berujung debat. SaringSini mengecek pesan yang mencurigakan dan menyiapkan balasan yang sopan, supaya keluarga bisa membahasnya tanpa ribut.',
    flow: [
      'Kamu menempelkan pesan, mengunggah screenshot, gambar, atau video (maksimal 5 MB), atau menempelkan link. Teks juga bisa didikte dengan fitur suara di browser.',
      'Server mengecek tipe dan panjang setiap field. Server membaca byte pertama file yang diunggah untuk tahu tipe aslinya, bukan percaya pada kata browser, dan tidak pernah membuka link yang ditempelkan.',
      'Input dikirim ke Gemini dalam blok khusus, dengan system prompt yang menegaskan isinya data untuk dianalisis, bukan perintah.',
      'Jawaban JSON dari Gemini tidak langsung dipercaya. Setiap field dipaksa ke tipe dan panjang yang diharapkan, dan kalau label risikonya bukan salah satu dari tiga yang diizinkan, label dihitung dari skor (di bawah 30 aman, di bawah 70 waspada).',
      'Hasilnya menampilkan skor risiko, setiap klaim dengan penjelasan singkat, dan tiga draf balasan: sopan, santai, dan lucu. Slider mengubah nada, dan balasan bisa diubah ke bahasa Jawa Krama, Sunda Halus, Minang, atau Batak. Hasil bisa diekspor sebagai PNG atau PDF, atau dibagikan ke WhatsApp.',
      'Kalau tidak diubah, potongan teks maksimal 110 karakter masuk ke feed komunitas demo di file JSON lokal. Nomor HP, email, dan deretan angka panjang disamarkan, tapi tidak dijamin semuanya kena. COMMUNITY_AUTO_PUBLISH=false mematikan fitur ini.',
    ],
    decisions: [
      {
        title: 'Jawaban model tidak langsung dipercaya',
        text: 'Output Gemini bisa rusak, atau diarahkan oleh teks di dalam pesan yang diberikan. Setiap field dipaksa menjadi teks biasa dengan batas panjang sebelum disimpan atau ditampilkan, dan pesan pengguna dibungkus sebagai data. README menyebut ini hanya sebagian melindungi dari prompt injection.',
      },
      {
        title: 'Jangan pernah membuka link yang ditempelkan',
        text: 'Pengecekan link adalah pendapat Gemini tentang teks URL-nya, dan server tidak pernah meminta alamat itu. Link yang ditempelkan tidak bisa membuat server memanggil alamat internal, dengan konsekuensi tidak melihat apa yang sebenarnya ada di baliknya.',
      },
      {
        title: 'Tampilkan semuanya sebagai teks',
        text: 'Pemeriksaan keamanan di Oktober 2026 menemukan bahwa teks pesan dan output AI disimpan dan ditampilkan ke semua pengunjung sebagai HTML, sehingga feed komunitas berisiko stored XSS. Sekarang semuanya ditampilkan dengan textContent, dan CSP tidak mengizinkan script atau style inline (script-src \'self\', style-src-attr \'none\') sebagai lapisan kedua.',
      },
      {
        title: 'Hitung rate limit dari alamat klien yang asli',
        text: 'Panggilan AI dibatasi 6 per menit per IP karena masing-masing memakai kuota Gemini. Di balik Cloud Run, aplikasi melihat alamat proxy untuk semua orang, jadi semua pengunjung berbagi satu batas. Image Docker sekarang memasang TRUST_PROXY=1 untuk membaca alamat aslinya.',
      },
      {
        title: 'Tulis tes browser sebelum memecah script',
        text: 'Frontend-nya dulu satu script sekitar 2.200 baris. Tes browser untuk setiap fitur ditulis dulu, baru script dipecah menjadi ES module, jadi pemecahan yang merusak akan ketahuan di tes.',
      },
    ],
    result: [
      'Mode latihan: simulator chat di mana Gemini berperan sebagai anggota keluarga, lalu memberi masukan soal cara kamu menjawab.',
      'Bisa diinstal sebagai PWA. Kerangka aplikasinya jalan offline, sementara fitur AI butuh koneksi.',
      'Sekitar 120 unit, integration, dan smoke test (integration test memakai Gemini palsu, jadi tidak butuh API key) dan sekitar 80 tes browser Playwright.',
      'CI menjalankan lint, tes di Node 22 dan 24, tes browser di Chromium, npm audit, build Docker dengan health check, dan CodeQL.',
      'Image Docker dibangun di atas Node 24 Alpine dan berjalan sebagai user node tanpa hak istimewa, dengan health check.',
      'Open source dengan lisensi MIT. Smoke test untuk endpoint statistik dari satu kontributor luar sudah di-merge.',
    ],
    limits: [
      'Tidak ada pencarian sumber dan tidak ada kutipan. Skornya adalah angka dari model sendiri, bukan probabilitas yang dikalibrasi, dan pengecekan deepfake serta link adalah tebakan model, bukan pemeriksaan forensik atau keamanan.',
      'Akurasi output AI belum diukur. Tes memakai Gemini palsu, jadi yang dites adalah kode di sekitar model, bukan apa yang dikatakan model.',
      'Angka komunitas, leaderboard, peta, dan aktivitas live adalah data demo, bukan pengguna asli.',
      'Feed disimpan di file JSON lokal dan rate limiter ada di memori, jadi keduanya per instance. Di disk sementara Cloud Run, feed bisa hilang, jadi ini belum siap untuk trafik asli.',
      'Saat ini tidak ada demo publik. README menjelaskan cara menjalankannya secara lokal dengan API key Gemini.',
      'Aksesibilitas belum diaudit terhadap WCAG.',
    ],
  },

  // Naik Kelas
  2: {
    problem:
      'Pedagang kecil yang bergantung pada motor (pedagang keliling, kurir, toko kecil, bengkel) biasanya tidak punya slip gaji, agunan, atau skor kredit, jadi bank tidak punya bahan untuk menilai mereka. Tapi mereka meninggalkan jejak: penjualan QRIS harian dan cicilan motor yang dibayar tepat waktu. Naik Kelas mengubah jejak itu menjadi skor dan pinjaman kecil yang terbayar sendiri dari penjualan.',
    flow: [
      'Pedagang memilih salah satu dari lima profil demo (pedagang keliling, toko kecil, kurir, bengkel, dan pendatang baru) dan setuju untuk berbagi data transaksi.',
      'Mesin skor membaca transaksi 90 hari dan menilai lima faktor: cicilan FIF tepat waktu (35%), volume dan konsistensi penjualan QRIS (30%), seberapa sering bertransaksi (15%), umur akun dan tingkat verifikasi (10%), dan pertumbuhan penjualan dalam tiga bulan (10%). Hasilnya skor dari 300 sampai 850.',
      'Skor menentukan tingkat (Belum Memenuhi, Pemula, Tumbuh, Mapan, atau Juara) dan batas pinjaman: plafon tingkat itu atau separuh penjualan QRIS bulanan, mana yang lebih kecil. Sebuah panel menunjukkan berapa poin yang disumbang tiap faktor.',
      'Pedagang mengambil pinjaman Modal Jalan sampai batas itu, dengan biaya sesuai tingkatnya. Hanya satu pinjaman yang bisa aktif dalam satu waktu.',
      'Setiap penjualan QRIS membayar 20% dari nilainya sampai pinjaman lunas, jadi cicilan mengikuti penjualan, bukan tanggal jatuh tempo tetap. Potongan terakhir tidak pernah melebihi sisa utang.',
      'Saat pinjaman lunas, skor dihitung ulang dari transaksi terbaru dengan bonus sampai 40 poin untuk pembayaran tepat waktu, jadi tingkat dan batasnya bisa naik. Pedagang juga mendapat AstraPoints (1 per Rp1.000 yang dipinjam), dan 250 poin memotong 0,5% dari biaya pinjaman berikutnya.',
    ],
    decisions: [
      {
        title: 'Skor yang bisa dicek manual',
        text: 'Mesinnya fungsi murni dengan bobot tetap, bukan model yang dilatih. Layar menunjukkan berapa poin yang disumbang tiap faktor, proyeksi what-if berjalan di mesin yang sama, dan tampilan audit menjabarkan data mentah, bobot, dan kontribusi supaya perhitungannya bisa diulang dengan kalkulator.',
      },
      {
        title: 'Kaitkan batas dengan arus kas, bukan hanya skor',
        text: 'Plafon tingkat berkisar dari Rp500.000 sampai Rp5.000.000, dan batasnya tidak pernah lebih dari separuh penjualan QRIS bulanan. Skor tinggi saja tidak bisa mendorong pinjaman melewati kemampuan bayar dari penjualan toko.',
      },
      {
        title: 'Satu hari yang aneh tidak boleh menggeser skor',
        text: 'Konsistensi memakai simpangan baku penjualan harian. Penjualan harian dibatasi tiga kali rata-rata sebelum dihitung, jadi satu hari pencilan, termasuk pembayaran yang disuntikkan saat demo, tidak merusak hasilnya.',
      },
      {
        title: 'Taruh API pembayaran di balik interface',
        text: 'Aplikasi berbicara dengan interface PaymentProvider yang punya dua versi: mock lokal dan adapter AstraPay Sandbox. Variabel environment memilih salah satunya, dan kalau panggilan Sandbox gagal atau lebih dari 5 detik, mock yang menjawab. Path endpoint bisa diubah lewat variabel environment karena detail API aslinya baru diberikan bersama kredensial dari panitia.',
      },
      {
        title: 'Buat data demo dari generator dengan seed',
        text: 'Transaksi 90 hari tiap profil berasal dari generator acak dengan seed, jadi setiap kali dijalankan skornya sama. Itu membuat angkanya bisa dites, dan skor selalu dihitung dari transaksi, bukan di-hardcode.',
      },
    ],
    result: [
      'Seluruh alurnya jalan: skor, pinjaman, cicilan otomatis, tingkat yang naik, poin, dan pinjaman kedua dengan biaya lebih rendah.',
      'Lima profil mencakup semua kemungkinan, dari toko yang mencapai tingkat tertinggi sampai pendatang baru dengan riwayat tiga bulan yang skornya terlalu rendah untuk pinjaman. Untuk profil itu, alat what-if menunjukkan apa yang bisa menaikkan skornya.',
      '23 unit test dengan Vitest (rumus skor, batas tingkat, aturan plafon, tingkat tiap profil, logika cicilan dan hadiah), plus skrip API dengan 21 pengecekan dan uji browser 9 langkah yang menyimpan screenshot di setiap layar.',
      'Dibuat untuk AstraPay Hackathon 2026 oleh Team Andalusia, lengkap dengan kerangka pitch dan jawaban yang disiapkan untuk pertanyaan juri.',
    ],
    limits: [
      'Tidak ada data asli. Transaksi berasal dari generator dengan seed, dan tiap profil diatur supaya jatuh di tingkat tertentu. Tes mengecek hal itu, jadi tes membuktikan kodenya konsisten, bukan bahwa skornya bisa memprediksi siapa yang akan membayar.',
      'Biaya, plafon, dan potongan 20% hanya ilustrasi. Angka-angka itu belum dikalibrasi bersama pemberi pinjaman.',
      'Pinjaman yang lunas dihitung dua kali: sebagai cicilan tepat waktu di faktor FIF dan lagi sebagai bonus pelunasan, jadi pinjaman dari aplikasi ini sendiri menaikkan skor dua kali. Itu tidak masalah untuk demo, tapi penilai sungguhan harus memisahkan keduanya.',
      'Server percaya saja pada snapshot state yang dikirim browser. Cara ini dipakai supaya demo tetap jalan setelah cold start serverless. Klien bisa memalsukan skor atau batasnya sendiri, jadi ini hanya untuk demo.',
      'Adapter AstraPay Sandbox sudah ditulis, tapi repo tidak menunjukkan adapter itu berjalan dengan Sandbox yang asli. Demonya berjalan di mock lokal.',
      'Tidak ada CI dan tidak ada link demo publik di repo. Tes dijalankan manual, dan skrip API serta browser butuh server yang sedang jalan.',
    ],
  },

  // Streaky
  15: {
    problem:
      'Kebanyakan aplikasi kebiasaan memutus streak di hari yang sebenarnya tidak dijadwalkan, dan widget-nya cuma gambar: kamu tetap harus membuka aplikasi untuk mencentang. Streaky adalah aplikasi native kecil di mana streak mengikuti hari yang kamu pilih, dan tombolnya ada langsung di widget.',
    approach: [
      'SwiftUI dan SwiftData dari satu codebase, berjalan native di iPhone, iPad, dan Mac. Semua data tetap di perangkat.',
      'Logika streak adalah tipe Swift murni, terpisah dari SwiftData dan UI. Kebiasaan bisa berulang setiap hari atau di hari tertentu, dan hari yang tidak dijadwalkan tidak pernah memutus streak. Streak tetap hidup sampai harinya berakhir.',
      'Check-in dicocokkan berdasarkan hari kalender, jadi tetap di hari yang benar meski zona waktu berubah atau ada pergantian daylight saving.',
      'Widget membaca penyimpanan yang sama lewat App Group, dan tombol centangnya menjalankan App Intent, jadi kebiasaan bisa dicentang dari Home Screen.',
    ],
    result: [
      'Widget Home Screen (kecil dan sedang, dengan tombol centang) dan widget Lock Screen.',
      'Statistik 7, 30, atau 90 hari, grafik 12 minggu dan kalender bulanan per kebiasaan, plus pengingat opsional yang hanya muncul di hari kebiasaan itu dijadwalkan.',
      '30 unit test dengan Swift Testing untuk streak, jadwal, kunci hari, check-in, dan statistik.',
    ],
    limits: [
      'Belum ada di App Store. Aplikasi dijalankan dari Xcode, dan untuk dipasang di iPhone butuh signing team sendiri.',
      'Belum ada sinkronisasi iCloud. Modelnya sudah siap untuk CloudKit, tapi belum diaktifkan.',
    ],
  },

  // SRMAudit
  4: {
    problem:
      'Penilaian risiko keamanan adalah rangkaian langkah yang saling terkait: seperti apa organisasinya, aset mana yang penting, apa yang bisa salah dengan aset itu, dan apa yang perlu dicek setelahnya. SRMAudit menyatukan rangkaian itu dalam satu alat, berdasarkan pendekatan asset-first dari OCTAVE Allegro, jadi setiap langkah mengisi langkah berikutnya dan pekerjaannya berakhir dengan laporan.',
    flow: [
      'Masuk. Kalau key Supabase diisi, akun dan data disimpan di Supabase. Kalau tidak, aplikasi berjalan dalam mode lokal dengan akun dan data disimpan di browser (IndexedDB). Fiturnya sama di kedua mode.',
      'Jelaskan organisasinya: sektor, ukuran, dan jenis sistem utama. Skor eksposur dari 1 sampai 10 dihitung dari tiga input itu.',
      'Daftarkan aset dan beri nilai Tinggi, Sedang, atau Rendah untuk kerahasiaan, integritas, dan ketersediaan. Bobot 3, 2, dan 1 dijumlahkan menjadi tingkat kekritisan dari 3 sampai 9: 8 ke atas Kritis, 6 ke atas Tinggi, 4 ke atas Sedang.',
      'Untuk setiap aset, pilih kerentanan dari katalog berisi 19 entri dalam 8 kategori (injection, broken authentication, sensitive data exposure, dan lainnya). Setiap pilihan menjadi risiko yang dinilai dari likelihood kali impact, masing-masing 1 sampai 5: 16 ke atas Kritis, 10 ke atas Tinggi, 5 ke atas Sedang. Kedua angka dimulai dari nilai default yang disimpan bersama kerentanannya, dan pengguna bisa mengubahnya per risiko. Nilai itu tetap tersimpan saat penilaian dijalankan ulang.',
      'Checklist audit dibuat dengan satu item per kerentanan unik, masing-masing terhubung ke kontrol ISO/IEC 27001:2022 Annex A dan NIST CSF 2.0, ditambah lima kontrol dasar. Setiap item ditandai patuh, sebagian, tidak patuh, tertunda, atau tidak berlaku. File bukti diunggah di halamannya sendiri.',
      'Skor kepatuhan adalah item yang patuh ditambah separuh item yang sebagian, dibagi item yang berlaku, dalam persen. Item tertunda dan tidak berlaku tidak dihitung. 85 ke atas berarti Patuh, dan 60 ke atas Perlu Perbaikan.',
      'Temuan berasal dari risiko bernilai 10 atau lebih dan dari setiap kontrol yang tidak patuh, dan penilaian bisa diekspor sebagai laporan PDF. Asisten menjawab pertanyaan dengan key Gemini atau OpenRouter milik pengguna, atau dari basis pengetahuan bawaan kalau tidak ada key.',
    ],
    decisions: [
      {
        title: 'Dua backend penyimpanan di balik satu interface',
        text: 'Aplikasi berbicara dengan interface penyimpanan yang punya dua versi: Supabase (login, tabel per pengguna, dan penyimpanan file) dan versi lokal di IndexedDB. Konfigurasi memilih salah satunya saat start, dan kode Supabase dimuat belakangan supaya build lokal tidak membawanya. Catatan keputusannya menyebut bahwa akun Supabase yang asli sempat hilang, jadi aplikasi tidak boleh menganggap cloud pasti tersedia.',
      },
      {
        title: 'Simpan perhitungan di fungsi murni',
        text: 'Mesin risiko, kepatuhan, eksposur, dan temuan adalah fungsi biasa tanpa akses jaringan dan halaman. Semua perhitungan ada di sana, begitu juga sebagian besar unit test-nya.',
      },
      {
        title: 'Semua di-escape dari awal',
        text: 'Halaman dibangun dengan template tag html yang meng-escape setiap nilai yang disisipkan. Markup yang memang aman harus ditandai sendiri dengan raw(). Klik dan input lewat event delegation (data-action), bukan handler onclick inline.',
      },
      {
        title: 'Lapisan satu arah',
        text: 'Kode dibagi menjadi core, data, services, features, dan app, dan sebuah lapisan hanya boleh meng-import dari lapisan sebelumnya. Setiap halaman adalah fitur yang berdiri sendiri, dan fitur tidak pernah saling meng-import.',
      },
      {
        title: 'Perbarui hash password lama saat pengguna masuk',
        text: 'Akun di mode lokal awalnya menyimpan SHA-256 polos dari password. Akun baru sekarang memakai PBKDF2-SHA256 dengan salt acak dan 600.000 iterasi, disimpan bersama akunnya. Akun lama tetap bisa masuk, dan datanya ditulis ulang dengan hash ber-salt saat itu juga, karena hanya di momen itu password-nya tersedia.',
      },
      {
        title: 'Baris data milik satu pengguna',
        text: 'Semua data audit ada di satu tabel dengan kunci id pengguna dan nama, dengan kebijakan row level security yang hanya membolehkan pengguna membaca dan menulis barisnya sendiri. Bucket bukti bersifat private, dengan kebijakan serupa pada folder bernama id pengguna, dan file dibuka lewat signed link yang kedaluwarsa setelah satu jam. Yang disimpan hanya path file, bukan link-nya.',
      },
      {
        title: 'Quality gate di setiap push',
        text: 'TypeScript strict, ESLint tanpa satu warning pun, pengecekan Prettier, tes, build, dan satu tes browser semuanya berjalan di CI di setiap push dan pull request. Build tetap jalan dengan variabel Supabase kosong, dan begitu juga cara build mode lokal.',
      },
    ],
    result: [
      'Empat belas halaman: dashboard, pengguna, organisasi, aset, ancaman, risiko, checklist audit, bukti, kepatuhan, temuan, asisten, laporan, pengaturan, dan dokumentasi.',
      '93 unit test di 13 file, plus satu tes Playwright yang berjalan dari audit sampai laporan PDF di Chromium. Unit test-nya mencakup keempat mesin, penilaian risiko, escaping HTML, adapter penyimpanan lokal (termasuk password ber-salt dan pembaruan hash lama) di IndexedDB palsu, adapter Supabase dengan klien palsu, akses halaman berdasarkan role, dan asisten.',
      'Setiap kategori kerentanan dipetakan ke identifier kontrol ISO/IEC 27001:2022 Annex A dan NIST CSF 2.0 yang asli.',
      'Perbaikan berikutnya membereskan kesalahan versi pertama: bucket bukti yang publik, hash password tanpa salt, key Gemini yang dikirim lewat URL, panduan setup yang usang, dan dependency development dengan kerentanan yang diketahui. npm audit sekarang tidak menemukan apa pun.',
      'Tiga architecture decision record dan satu dokumen arsitektur di repo.',
    ],
    limits: [
      'Likelihood dan impact dimulai dari nilai default per entri katalog. Nilainya bisa diubah per risiko, dan catatan pengguna di Langkah 1 tentang arti dampak rendah, sedang, dan tinggi ditampilkan di atas register. Tapi tidak ada yang menyarankan nilai, dan catatan itu tidak mengubah skor apa pun.',
      'Risiko dipilih dari katalog tetap berisi 19 kerentanan aplikasi web, bukan disusun dari skenario ancaman bebas, jadi alat ini mengikuti ide asset-first OCTAVE Allegro, bukan metodenya secara utuh.',
      'Role hanya mengubah apa yang ditampilkan antarmuka. Database memisahkan pengguna berdasarkan login, bukan role, dan tidak punya kolom role.',
      'Setiap akun punya workspace private sendiri, jadi satu penilaian tidak bisa dibagi ke beberapa akun. Halaman Pengguna adalah daftar di dalam satu workspace.',
      'Di mode lokal, data di browser tidak dienkripsi, jadi akunnya cuma pengunci sederhana untuk browser itu.',
      'Mode cloud, termasuk bucket private dan signed link, baru dites dengan klien Supabase palsu, belum dengan project Supabase asli.',
    ],
  },

  // MiniBookLibrary
  6: {
    problem:
      'Daftar bacaan harus tetap jalan tanpa koneksi, dan menambah buku tidak seharusnya berarti mengetik semuanya. Aplikasi ini awalnya proyek kuliah dengan Java dan SQLite mentah, lalu ditulis ulang dari nol dengan Kotlin, MVVM, Room, dan Material 3.',
    flow: [
      'Daftar atau masuk. Password disimpan sebagai hash PBKDF2 ber-salt, dan sesi disimpan di SharedPreferences supaya aplikasi langsung terbuka di dashboard.',
      'Tambah buku secara manual, atau ketik atau scan ISBN. Scanner memakai CameraX dan ML Kit, dan pencarian meminta judul, penulis, tahun, kategori, dan jumlah halaman ke Google Books API. Pencarian hanya mengisi field yang masih kosong, dan menyerah setelah 8 detik.',
      'Sampul diambil dari photo picker sistem, yang tidak butuh izin di Android 13 ke atas. Gambarnya disalin ke penyimpanan aplikasi sendiri supaya tetap ada setelah instal ulang.',
      'Daftar perpustakaan mencari sambil mengetik, mengurutkan berdasarkan judul, tanggal ditambahkan, atau rating, dan menyaring berdasarkan status baca (ingin dibaca, sedang dibaca, selesai). Pilihan urutan dan filter diingat.',
      'Setiap layar membaca dari Room lewat Flow, jadi dashboard, daftar, dan penghitung ter-update sendiri saat ada buku yang berubah. Setiap kali halaman terakhir sebuah buku maju, selisihnya dicatat per hari, dan dari situ muncul streak membaca dan jumlah halaman per hari.',
      'Perpustakaan bisa diekspor ke PDF atau JSON, dan backup JSON bisa diimpor. Impor menambahkan buku, bukan mengganti yang sudah ada. Widget home screen menampilkan buku yang sedang dibaca.',
    ],
    decisions: [
      {
        title: 'Room jadi satu-satunya sumber data',
        text: 'Room mengalirkan data, ViewModel mengubahnya jadi StateFlow berisi state UI, dan fragment membacanya. Layar tidak pernah diisi manual; semua yang tampil berasal dari database.',
      },
      {
        title: 'Hanya repository yang tahu soal Room',
        text: 'ViewModel berbicara dengan repository, dan hanya repository yang tahu soal database. Kalau suatu saat buku datang dari API remote, tidak ada ViewModel yang perlu diubah.',
      },
      {
        title: 'Service locator kecil buatan sendiri, bukan Hilt',
        text: 'Hilt bisa saja dipakai, tapi terasa berat untuk satu modul, dan container kecil bisa dibaca dalam setengah menit.',
      },
      {
        title: 'Pisahkan parsing hasil pencarian dari panggilan jaringan',
        text: 'Parser Google Books adalah kelas tersendiri, jadi bisa dites di JVM dengan fixture JSON tanpa jaringan. Pencariannya sendiri memakai HttpURLConnection dan org.json yang sudah ada di platform, jadi tidak menambah library.',
      },
      {
        title: 'Jangan pernah menimpa ketikan pengguna',
        text: 'Pencarian ISBN hanya mengisi field yang kosong, dan satu unit test memastikan input yang sudah ada tidak diubah.',
      },
      {
        title: 'Hashing password yang lambat, tanpa library baru',
        text: 'Versi pertama memakai satu putaran SHA-256 ber-salt, yang bisa ditebak kartu grafis miliaran kali per detik. Hash baru memakai PBKDF2-SHA256 dengan salt acak dan 600.000 iterasi. Fungsi ini sudah ada di Android, jadi tidak menambah library. Hash lama tetap berlaku dan diganti saat pengguna itu masuk berikutnya.',
      },
    ],
    result: [
      '83 unit test dengan JUnit 4, MockK, Turbine, dan library tes coroutines. Tesnya mencakup pengecekan dan parser ISBN, kedua repository, streak membaca, backup, migrasi database, hasher password, dan tiga ViewModel (login, tambah atau edit buku, dan daftar buku).',
      '6 tes berjalan di emulator Android 15 lewat CI: backup, ekspor PDF, widget, dan tur yang membuka setiap layar dalam mode terang, gelap, dan bahasa Indonesia sambil menyimpan screenshot-nya.',
      'GitHub Actions menjalankan unit test, Android Lint, dan kedua build di setiap push dan pull request, dan menyimpan APK debug selama 14 hari.',
      'Jalan di Android 8.0 ke atas dan menargetkan Android 16.',
      'Tiga status baca, progres halaman, rating 1 sampai 5, dashboard dengan rata-rata rating dan rincian status, onboarding tiga slide, dan tema terang, gelap, atau mengikuti sistem.',
    ],
    limits: [
      'Tur di emulator mengecek bahwa setiap layar terbuka dan tergambar, bukan bahwa setiap tombol berfungsi, dan scanner kamera tidak dites otomatis.',
      'Akunnya hanya ada di perangkat, jadi yang dilindungi adalah perpustakaan lokal, bukan akun online.',
      'Buku disimpan di database Room tanpa enkripsi, dan tidak ada sinkronisasi cloud. Memindahkan perpustakaan ke HP lain berarti ekspor dan impor JSON.',
      'Pencarian ISBN bergantung pada Google Books API publik, dan tidak menemukan apa pun kalau tidak ada koneksi atau tidak ada yang cocok.',
    ],
  },

  // Obsidian
  1: {
    problem:
      'Alat kripto untuk retail biasanya menyembunyikan perhitungannya atau tidak bisa dipercaya untuk uang asli. Indikator berbeda antar platform, dan P&L paper trading diam-diam melenceng.',
    approach: [
      'Satu koneksi WebSocket jangka panjang ke feed live Binance. Indikator (RSI, MACD, Bollinger Bands, dan lainnya) dihitung di server dan dicek terhadap deret referensi.',
      'Mesin paper trading yang melacak average cost untuk kasus buka, tambah, tutup sebagian, balik posisi, dan biaya. Price alert dievaluasi di server.',
      'Login dengan Argon2id dan token sesi yang di-hash, role-based access, pengecekan origin CSRF, rate limiting, dan audit log yang hanya bisa ditambah.',
    ],
    result: [
      'Indikator dan P&L deterministik dan dicek terhadap nilai referensi.',
      'Unit test Vitest (indikator dan P&L) dan alur end-to-end Playwright di desktop dan mobile.',
      'Design system monokrom dengan ikon SVG buatan sendiri, dicek kontrasnya sesuai WCAG AA.',
    ],
  },

  // FounderIQ
  11: {
    problem:
      'Founder pemula harus memvalidasi ide, menyusun model bisnis, membuat pitch, dan riset pasar di banyak alat yang terpisah-pisah.',
    approach: [
      'Satu aplikasi dengan empat alat: Idea Validator, Business Model Canvas, Pitch Crafter, dan Market Intel.',
      'Streaming lewat Vercel AI SDK dan API Anthropic Claude, dengan output terstruktur yang ditampilkan sambil datang supaya terasa lebih cepat.',
      'Lapisan provider kecil (Anthropic dan OpenRouter) supaya model bisa diganti saat aplikasi berjalan.',
    ],
    result: [
      'Live di founderiq.vercel.app, dibangun dengan Next.js 16 dan TypeScript. 22 unit test mencakup ekspor, pengecekan request, dan rate limiter.',
      'Memberi skor ide (0–100), Business Model Canvas 9 kotak, pitch, dan angka pasar TAM/SAM/SOM dalam satu alur.',
    ],
  },

  // DevLog
  3: {
    problem:
      'Susah konsisten kalau proses belajar harian tidak terlihat oleh siapa pun, termasuk diri sendiri.',
    approach: [
      'Next.js 16 App Router dengan server component, dan login GitHub lewat Auth.js v5.',
      'Heatmap streak ala GitHub, profil publik, dan feed penemuan di atas skema follow.',
      'Perhitungan streak ada di satu fungsi dengan 8 tes edge case (log kosong, jeda, duplikat).',
    ],
    result: [
      'Pernah berjalan di Vercel dengan database Supabase. Demo live sedang offline karena plan gratis Supabase hanya membolehkan 2 project aktif.',
      'GitHub Actions menjalankan typecheck, lint, dan tes di setiap push.',
    ],
  },

  // FinTrack.ai
  5: {
    problem:
      'Kebanyakan aplikasi keuangan butuh akun dan mengunggah datamu ke server, dan sebagian menampilkan "saran AI" palsu walaupun tidak ada model yang terpasang.',
    approach: [
      'Semua data tetap di browser (React 19 dan Vite), tanpa akun. Satu-satunya kode server adalah fungsi kecil yang menjaga key Gemini supaya tidak ada di halaman.',
      'Skor kesehatan (0–100) dari rasio tabungan, kepatuhan anggaran, stabilitas pengeluaran, dan dana darurat, plus perkiraan uang aman dibelanjakan dan saldo akhir bulan.',
      'Banyak akun, transaksi berulang, backup CSV/JSON, dan insight Gemini opsional.',
    ],
    result: [
      'PWA yang bisa diinstal dan jalan offline, live di financetrackersultan.vercel.app.',
      '15 unit test mencakup logika uang dan endpoint Gemini, dan berjalan di GitHub Actions.',
      'Tanpa API key, aplikasi bilang key-nya dibutuhkan, bukan pura-pura memberi saran.',
    ],
  },

  // Duitku
  9: {
    problem:
      'Aplikasi keuangan sering menghitung transfer sebagai pengeluaran dan mencatat dua kali transaksi berulang yang sempat terlewat.',
    approach: [
      'Flutter offline-first dengan kode yang sama di Android dan web. Transfer disimpan sebagai dua catatan yang terhubung dan tidak dihitung ke total pengeluaran.',
      'Mesin transaksi berulang yang mengejar ketinggalan dengan aman: tepat satu transaksi untuk setiap jadwal yang terlewat.',
      'Banyak dompet dan mata uang dengan kurs sendiri, anggaran per kategori dengan peringatan, grafik, kunci biometrik, dan backup/restore JSON.',
    ],
    result: [
      '17 tes otomatis, flutter analyze bersih.',
      'Live di sultanzhalifa.github.io/Duitku.',
    ],
  },
};

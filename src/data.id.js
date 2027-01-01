// Indonesian text for the /id/ page. localize() lays it over the English data in data.js:
// objects merge key by key, `projects` matches by id, and other arrays are replaced whole.
// Case studies are in data.id.cases.js. Whatever is left out (certificate names, tech names) stays in English.
import { internshipOver } from './lib/internship.js';
import { idCases } from './data.id.cases.js';

const MONTHS = { May: 'Mei', Aug: 'Agu', Oct: 'Okt', Dec: 'Des' };

// "Oct 2026 — Present" → "Okt 2026 — Sekarang"
export const idDate = (text) =>
  text
    .replace(/\b(May|Aug|Oct|Dec)\b/g, (m) => MONTHS[m])
    .replace(/\bPresent\b/g, 'Sekarang')
    .replace(/\(expected\)/g, '(perkiraan)');

const DATE_KEYS = new Set(['period', 'date']);

function merge(base, over, key) {
  if (over === undefined) {
    if (typeof base === 'string' && DATE_KEYS.has(key)) return idDate(base);
    if (Array.isArray(base)) return base.map((item) => merge(item, undefined));
    if (base && typeof base === 'object') {
      return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, merge(v, undefined, k)]));
    }
    return base;
  }
  if (Array.isArray(base) && over && !Array.isArray(over) && typeof over === 'object') {
    // Keyed by id (projects) or by position (everything else).
    return base.map((item, i) => merge(item, item && typeof item === 'object' && 'id' in item ? over[item.id] : over[i]));
  }
  if (base && over && typeof base === 'object' && typeof over === 'object' && !Array.isArray(over)) {
    const out = {};
    for (const k of new Set([...Object.keys(base), ...Object.keys(over)])) out[k] = merge(base[k], over[k], k);
    return out;
  }
  return over;
}

export const localize = (base, over) => merge(base, over);

export const idText = {
  location: 'Kab. Bekasi, Jawa Barat',
  subtitle: internshipOver ? 'Full-Stack & AI Developer' : 'Magang Software Engineer · Full-Stack & AI Developer',
  availability: internshipOver ? 'Terbuka untuk magang' : 'Terbuka untuk magang mulai Feb 2027',
  summary:
    'Saya membuat aplikasi web, mobile, dan AI dari perencanaan sampai rilis, sebagian besar sendiri. Yang terbaru: pendeteksi hama gudang untuk AI challenge Kawan Lama Group, pengecek hoaks open source dengan sekitar 200 tes otomatis, sebelas game browser (enam bisa dimainkan online), dan habit tracker untuk iPhone dan Mac.',

  glance: [
    internshipOver
      ? { label: 'Sekarang', value: 'Freelance developer', detail: 'Setelah magang di Kementerian PANRB, Jul 2026 sampai Jan 2027' }
      : { label: 'Sekarang', value: 'Magang Software Engineer', detail: 'Kementerian PANRB, Jul 2026 sampai Jan 2027' },
    { label: 'Pendidikan', value: 'Informatika, Cyber Security', detail: 'President University, lulus Des 2027' },
    { label: 'Stack utama', value: 'TypeScript, React, Next.js', detail: 'Juga Node.js, Python, Kotlin dan Swift' },
    { label: 'Tersedia', value: internshipOver ? 'Magang' : 'Magang mulai Feb 2027', detail: 'Onsite, hybrid, atau remote. Full-time setelah Des 2027' },
  ],

  education: {
    0: {
      degree: 'Sarjana Informatika (S.Kom.), Konsentrasi Cyber Security',
      points: [
        'IPK 3,03 / 4,00. Penerima Beasiswa Jababeka (Agu 2024 sampai sekarang).',
        'Mata kuliah terkait: Algoritma, Struktur Data, Sistem Basis Data, Rekayasa Perangkat Lunak, Jaringan Komputer.',
      ],
    },
  },

  skills: {
    0: { category: 'Bahasa Pemrograman' },
    3: { category: 'Tools & Testing' },
    4: {
      category: 'Keamanan',
      items: ['Vulnerability assessment', 'Keamanan jaringan', 'Risk assessment (OCTAVE Allegro)', 'Autentikasi', 'RBAC'],
    },
  },

  languages: ['Bahasa Indonesia (bahasa ibu)', 'Bahasa Inggris (B2, EF SET 60/100)'],

  projects: {
    7: {
      subtitle: 'Deteksi Hama Gudang Secara Real-Time',
      role: 'Dikerjakan sendiri (dibantu AI)',
      summary:
        'Deteksi hama gudang dengan model YOLO11 yang saya latih sendiri. Notifikasi masuk lewat WebSocket dalam waktu kurang dari 1 detik, rekaman gelap diperjelas dengan CLAHE, dan ada asisten RAG berbasis Gemini.',
      result: 'Dibuat untuk AI Open Innovation Challenge 2026 (PT Kawan Lama Group), kategori Logistik.',
    },
    14: {
      subtitle: 'Mini Game dengan Leaderboard Mingguan',
      role: 'Dikerjakan sendiri (dibantu AI)',
      context: 'Proyek pribadi, link ada di bio Instagram saya',
      summary:
        'Sebelas mini game di browser: lima game skor dengan leaderboard mingguan dan tantangan harian, plus catur, stickman fighter, sepak bola, duel samurai, biliar 8-ball dan puzzle platformer co-op untuk berdua. Semuanya bisa dimainkan online, dengan server sebagai wasit.',
      result:
        'Sudah live dan bisa diinstal sebagai PWA. 34 nama pemain berbeda sudah mencatat 170 skor di leaderboard sejak rilis Oktober 2026.',
    },
    10: {
      subtitle: 'Pengecek Hoaks untuk Grup Chat Keluarga',
      role: 'Dikerjakan sendiri (dibantu AI)',
      context: 'Karya lomba #JuaraVibeCoding 2026',
      summary:
        'PWA yang mengecek apakah teks, screenshot, atau link itu hoaks dengan Gemini, lalu menyiapkan balasan sopan dalam 4 bahasa daerah (Jawa, Sunda, Minang, Batak) untuk grup chat keluarga.',
      result:
        'Sekitar 120 unit dan integration test plus 80 tes browser di CI. Open source (MIT), dengan satu kontribusi dari luar yang sudah di-merge.',
    },
    2: {
      subtitle: 'Credit Scoring untuk Pedagang Kecil',
      role: 'Dikerjakan sendiri (dibantu AI)',
      summary:
        'Prototipe credit scoring yang transparan: riwayat transaksi QRIS diubah jadi skor (AstraScore) dan pinjaman mikro berjenjang untuk pedagang kecil, yang dicicil otomatis dari penjualan.',
      result: '44 tes (23 unit test, 21 edge case), dijalankan pada 5 persona uji.',
    },
    15: {
      subtitle: 'Habit Tracker untuk iPhone dan Mac',
      context: 'Proyek pribadi',
      summary:
        'Habit tracker native dengan SwiftUI dan SwiftData, satu codebase untuk iPhone, iPad dan Mac. Streak yang mengikuti hari yang dipilih, kalender bulanan untuk mengisi hari yang terlewat, statistik dengan Swift Charts, pengingat, dan widget Home Screen dengan tombol centang.',
      result: '30 unit test (Swift Testing) untuk logika streak dan jadwal. Versi 1.0 sudah rilis, open source (MIT).',
    },
    4: {
      subtitle: 'Alat Risk Assessment OCTAVE Allegro',
      role: 'Dikerjakan sendiri (dibantu AI)',
      context: 'Mini project mata kuliah Security Risk Management',
      summary:
        'Platform web untuk menjalankan risk assessment OCTAVE Allegro langkah demi langkah. Bisa jalan dalam mode cloud (autentikasi Supabase dengan row-level security) atau sepenuhnya offline (IndexedDB).',
      result: '93 unit test, plus tes browser dari audit sampai PDF. CI menjalankan typecheck, lint, tes dan build di setiap push.',
    },
    6: {
      subtitle: 'Aplikasi Buku Android yang Offline-First',
      role: 'Dikerjakan sendiri (dibantu AI)',
      context: 'Aplikasi Android',
      summary:
        'Aplikasi pengelola buku offline-first, dengan progres dan streak membaca, isi otomatis lewat scan barcode ISBN (Google Books API), widget home screen, dan ekspor PDF/JSON. Tersedia dalam bahasa Inggris dan Indonesia.',
      result: 'Jalan tanpa koneksi; cuma pencarian ISBN yang butuh internet. 83 unit test, plus 6 tes di emulator Android lewat CI.',
    },
    13: {
      title: 'Halaman Order UMKM',
      subtitle: 'Halaman Pesan via WhatsApp untuk Usaha Kecil',
      context: 'Jasa freelance, Cikarang',
      summary:
        'Situs satu halaman untuk usaha kecil yang masih terima pesanan lewat chat. Pembeli lihat harga, pilih menu atau jadwal, lalu WhatsApp terbuka dengan pesan pesanan lengkap beserta totalnya. Tidak perlu instal aplikasi.',
      result:
        '5 halaman demo yang berfungsi: warung mi, warung makan, bengkel motor, laundry, dan kos-kosan, plus kalkulator harga jual gratis. Nama usahanya fiktif, tapi semua tombol pesan berfungsi.',
    },
    1: {
      subtitle: 'Terminal Trading Kripto',
      context: 'Proyek pribadi',
      summary:
        'Terminal trading kripto full-stack TypeScript: data Binance live lewat WebSocket, 7 indikator teknikal yang dihitung di server, mesin paper trading dengan P&L average cost, dan price alert. Login pakai session dengan role-based access dan audit log. Tanpa data palsu.',
      result: 'Indikator dan P&L dites dengan Vitest. Tes Playwright mencakup alur utama di desktop dan mobile.',
    },
    11: {
      subtitle: 'Alat AI Co-Founder',
      context: 'Proyek pribadi',
      summary:
        'Alat AI co-founder (Next.js 16, TypeScript, Claude) yang saya buat sendiri, dengan 4 fitur: skor ide 0–100, generator business model canvas, penyusun pitch, dan riset pasar. Jawaban tampil secara streaming.',
      result: 'Live di Vercel. 22 unit test, dan GitHub Actions menjalankan lint, tes, build, dan audit dependency di setiap push.',
    },
    3: {
      subtitle: 'Pencatat Progres Developer',
      context: 'Proyek pribadi',
      summary:
        'Pencatat progres (Next.js 16, Prisma, PostgreSQL di Supabase, login GitHub dengan Auth.js) dengan catatan harian, heatmap streak ala GitHub, dashboard analitik, dan profil publik.',
      result: '29 tes untuk logika streak, pengecekan input, dan kartu catatan. GitHub Actions menjalankan typecheck, lint, dan tes di setiap push.',
    },
    12: {
      subtitle: 'Aplikasi Mobile Pendamping Naik Kelas',
      summary:
        'Aplikasi Flutter pendamping Naik Kelas. Pedagang bisa melihat AstraScore, mengelola modal kerja (Modal Jalan), dan menukar poin untuk menurunkan biaya, lengkap dengan grafik dan audit log.',
    },
    5: {
      subtitle: 'Aplikasi Keuangan Local-First',
      context: 'Proyek pribadi',
      summary:
        'Aplikasi keuangan pribadi yang sepenuhnya jalan di browser, tanpa akun. Ada skor kesehatan finansial 0–100, perkiraan uang aman dibelanjakan dan saldo akhir bulan, serta insight Gemini opsional.',
      result: 'PWA yang bisa diinstal dan jalan offline. 15 unit test untuk logika uang dan endpoint Gemini, dijalankan di CI. Tanpa API key, aplikasi bilang apa adanya, tidak pura-pura memberi saran.',
    },
    9: {
      subtitle: 'Pencatat Keuangan Lintas Platform',
      context: 'Proyek pribadi',
      summary:
        'Aplikasi keuangan Flutter yang offline-first dengan kode yang sama untuk Android dan web. Mendukung banyak dompet dan mata uang, anggaran, transaksi berulang, dan backup JSON.',
      result: '17 tes otomatis, flutter analyze bersih.',
    },
    8: {
      subtitle: 'Task Manager dengan Vanilla JS',
      context: 'Proyek pribadi',
      summary:
        'Task manager dengan HTML, CSS, dan JavaScript murni, tanpa framework dan tanpa build step. Ada prioritas, tenggat, drag-and-drop, pencarian, dan impor/ekspor JSON.',
      result: '35 unit test dengan Vitest. GitHub Actions menjalankan lint, format, dan tes.',
    },
  },

  experience: {
    0: {
      role: 'Magang Software Engineer, Divisi Transformasi Digital Pemerintah',
      points: internshipOver
        ? [
            'Ikut mengembangkan dan merawat aplikasi web internal untuk evaluasi dan pemantauan transformasi digital pemerintah.',
            'Mengerjakan frontend dan backend, desain database, integrasi REST API, serta testing dan perbaikan bug di sistem yang sudah ada.',
            'Membangun situs profil Pemerintah Digital dengan React dan TypeScript, memakai INA Digital Design System.',
          ]
        : [
            'Ikut mengembangkan dan merawat aplikasi web internal untuk evaluasi dan pemantauan transformasi digital pemerintah.',
            'Mengerjakan frontend dan backend, desain database, integrasi REST API, serta testing dan perbaikan bug di sistem yang sudah ada.',
            'Sedang membangun situs profil Pemerintah Digital dengan React dan TypeScript, memakai INA Digital Design System.',
          ],
    },
    1: {
      role: 'Software Developer (web, mobile, AI)',
      points: [
        'Membuat website (React, Next.js), aplikasi mobile (Flutter, Kotlin), dan alat AI kecil untuk klien dari kampus dan sekolah saya.',
        'Menangani tiap proyek dari memahami kebutuhan klien sampai rilis dan perbaikan setelahnya.',
        'Sejak Okt 2026, menawarkan landing page untuk usaha kecil di sekitar Cikarang (warung makan, bengkel motor, laundry, kos-kosan). Pembeli memilih menu atau jadwal, lalu halaman mengirim pesanan yang siap dibaca ke WhatsApp pemilik.',
        'Sejak Nov 2026, menerima kerja freelance lewat situs jasa saya sendiri: website, web app, aplikasi mobile, fitur AI, dan pengecekan keamanan web dasar.',
      ],
      links: [
        { label: 'Situs jasa', href: 'https://websultan.pages.dev/' },
        { label: 'Halaman demo', href: 'https://websultan.pages.dev/umkm/#contoh' },
      ],
    },
  },

  activities: {
    0: {
      title: 'HACKSPHERE 2025, Hackathon Nasional 48 Jam',
      role: 'Panitia Acara',
      points: [
        'Panitia hackathon nasional 48 jam untuk mahasiswa, siswa SMA, dan profesional industri yang bertanding dalam tim bertiga. Mengurus operasional peserta dan logistik acara.',
      ],
    },
    1: {
      role: 'IT Support & Operasional Acara',
      points: ['Membantu dukungan teknis, dokumentasi, pengelolaan data, dan troubleshooting dasar di acara komunitas.'],
    },
  },
};

for (const [id, caseStudy] of Object.entries(idCases)) {
  idText.projects[id] = { ...idText.projects[id], caseStudy };
}

// Initial seed data for AeuxGTPS Dashboard

export const INITIAL_WALLET = {
  dl: 65,
  bgl: 24,
  black: 3,
};

export const INITIAL_VAULT = [
  {
    id: 'v1',
    name: 'Magplant 5000',
    count: 1,
    unitValDL: 4800, // 48 BGL
    lockType: 'BGL',
    displayVal: '48 BGL',
    icon: 'precision_manufacturing',
    category: 'Farming Machine',
    rarity: 'High Tier',
  },
  {
    id: 'v2',
    name: "Rayman's Fist",
    count: 1,
    unitValDL: 12500, // 1 BLACK 25 BGL
    lockType: 'BLACK',
    displayVal: '1.25 BLACK',
    icon: 'front_hand',
    category: 'Super Rare Hand',
    rarity: 'Legendary',
  },
  {
    id: 'v3',
    name: "Gaia's Beacon",
    count: 2,
    unitValDL: 2200, // 22 BGL each
    lockType: 'BGL',
    displayVal: '44 BGL (2x)',
    icon: 'wb_sunny',
    category: 'Auto Collector',
    rarity: 'High Tier',
  },
  {
    id: 'v4',
    name: "Anu's Sceptre",
    count: 1,
    unitValDL: 18000, // 1.8 BLACK
    lockType: 'BLACK',
    displayVal: '1.8 BLACK',
    icon: 'auto_fix_high',
    category: 'Ancient Relic',
    rarity: 'Mythic',
  },
  {
    id: 'v5',
    name: 'Golden Angel Wings',
    count: 1,
    unitValDL: 3200, // 32 BGL
    lockType: 'BGL',
    displayVal: '32 BGL',
    icon: 'flight',
    category: 'Cosmetic Relic',
    rarity: 'Rare',
  },
];

export const INITIAL_HISTORY = [
  {
    id: 'h1',
    type: 'masuk',
    title: 'Hasil Panen Farm Pepper Tree (World HARVEST99)',
    lockType: 'BGL',
    amount: 6,
    dlEquiv: 600,
    time: '14:20',
    date: 'Hari ini',
    category: 'Farming Profit',
  },
  {
    id: 'h2',
    type: 'jual',
    title: 'Jual Weather Machine Arid ke Player @LordSky',
    lockType: 'BGL',
    amount: 12,
    dlEquiv: 1200,
    time: '11:05',
    date: 'Hari ini',
    category: 'Vault Sale',
  },
  {
    id: 'h3',
    type: 'keluar',
    title: 'Restock Seed Laser Grid x5000',
    lockType: 'DL',
    amount: 95,
    dlEquiv: 95,
    time: '09:15',
    date: 'Kemarin',
    category: 'Seed Restock',
  },
  {
    id: 'h4',
    type: 'convert',
    title: 'Convert 100 DL → 1 BGL',
    lockType: 'BGL',
    amount: 1,
    dlEquiv: 100,
    time: '23 Okt',
    date: '23 Okt',
    category: 'Wallet Convert',
  },
  {
    id: 'h5',
    type: 'masuk',
    title: 'Trading Profit: Beli Murah Doodad Bag',
    lockType: 'BGL',
    amount: 4.5,
    dlEquiv: 450,
    time: '22 Okt',
    date: '22 Okt',
    category: 'Trading',
  },
];

export const INITIAL_ECONOMY_TARGETS = {
  day: [
    { id: 'et1', text: 'Harvest 2x World Laser Grid (Target 50 BGL)', done: true, tag: 'Farming' },
    { id: 'et2', text: 'Cek Stock Vendo World BUYRAYMAN', done: true, tag: 'Trading' },
    { id: 'et3', text: 'Simpan modal 1 BLACK di dompet cadangan', done: false, tag: 'Saving' },
    { id: 'et4', text: 'Jual 1x Gaia Beacon berlebih', done: false, tag: 'Vault' },
  ],
  week: [
    { id: 'etw1', text: 'Capai Net Worth akumulasi > 60.000 DL (6 BLACK)', done: true, tag: 'Goal' },
    { id: 'etw2', text: 'Ekspansi 3 World Farm Baru siap tanam', done: false, tag: 'World' },
    { id: 'etw3', text: 'Beli Rayman Fist kedua untuk alt account', done: false, tag: 'Gear' },
    { id: 'etw4', text: 'Convert sisa DL receh ke BGL setiap malam', done: true, tag: 'System' },
  ],
};

export const INITIAL_STUDY_STATS = {
  totalHours: 38.5,
  totalSessions: 26,
  streakDays: 8,
  focusScore: 92,
};

export const INITIAL_STUDY_TARGETS = {
  day: [
    { id: 'st1', text: 'Review Slide Kuliah Struktur Data: Red-Black Tree', done: true, tag: 'Kuliah' },
    { id: 'st2', text: 'Kerjakan Kuis Teori Graf & Shortest Path Dijkstra', done: true, tag: 'Tugas' },
    { id: 'st3', text: 'Baca Bab 4 Buku Sistem Operasi (Memory Virtual)', done: false, tag: 'Membaca' },
    { id: 'st4', text: 'Catat rumus Transformasi Laplace di Grimoire', done: false, tag: 'Catatan' },
  ],
  week: [
    { id: 'stw1', text: 'Tuntaskan Proyek Akhir Web Dashboard React', done: true, tag: 'Project' },
    { id: 'stw2', text: 'Selesaikan 15 Soal Problem Solving di LeetCode', done: false, tag: 'Coding' },
    { id: 'stw3', text: 'Persiapan Ujian Tengah Semester Kalkulus II', done: false, tag: 'Ujian' },
    { id: 'stw4', text: 'Rangkum 3 Jurnal Algoritma Machine Learning', done: true, tag: 'Riset' },
  ],
};

export const INITIAL_BOOKS = [
  {
    id: 'b1',
    volTitle: 'VOL. IX',
    title: 'Algoritma & Struktur Data Lanjut',
    subject: 'Computer Science',
    accentColor: '#ebd178',
    pages: [
      {
        pageNumber: 1,
        title: 'Graph Traversal: BFS & DFS',
        content: `// POKOK BAHASAN: BFS & DFS TRAVERSAL

1. Breadth-First Search (BFS):
   - Menggunakan struktur data Queue (FIFO).
   - Menjelajahi tetangga terdekat lapis demi lapis.
   - Kompleksitas waktu: O(V + E).
   - Aplikasi utama: Shortest path pada unweighted graph, web crawler, routing jaringan.

2. Depth-First Search (DFS):
   - Menggunakan Rekursi atau Stack eksplisit (LIFO).
   - Menjelajahi cabang sedalam mungkin sebelum backtracking.
   - Kompleksitas waktu: O(V + E).
   - Aplikasi utama: Topological sorting, deteksi siklus, solving maze/puzzle.

Catatan Kuliah:
Pastikan array 'visited' di-inisialisasi agar tidak terjadi infinite recursion pada cyclic graph!`,
      },
      {
        pageNumber: 2,
        title: 'Red-Black Trees & Balancing',
        content: `// POKOK BAHASAN: BALANCED BINARY SEARCH TREE

Sifat-sifat Utama Red-Black Tree:
1. Setiap node berwarna MERAH atau HITAM.
2. Root selalu berwarna HITAM.
3. Node MERAH tidak boleh memiliki anak MERAH (No consecutive red nodes).
4. Setiap jalur dari node ke daun memiliki jumlah node HITAM yang sama (Black-height konsisten).
5. Daun NULL dianggap node HITAM.

Operasi Rotasi:
- Left Rotate(x): Menurunkan x ke kiri, menaikkan anak kanan y.
- Right Rotate(y): Menurunkan y ke kanan, menaikkan anak kiri x.
- Worst-case Search, Insert, Delete: O(log N).`,
      },
    ],
  },
  {
    id: 'b2',
    volTitle: 'VOL. X',
    title: 'Kalkulus Multivariabel & Matriks',
    subject: 'Matematika Terapan',
    accentColor: '#f59e0b',
    pages: [
      {
        pageNumber: 1,
        title: 'Gradien, Divergensi & Curl',
        content: `// RUMUS DIFERENSIAL VEKTOR

1. Gradien (∇f):
   ∇f = (∂f/∂x) i + (∂f/∂y) j + (∂f/∂z) k
   Arah gradien menunjuk ke kenaikan nilai fungsi f tercepat.

2. Divergensi (∇ · F):
   Mengukur kerapatan aliran keluar (fluks) per satuan volume:
   div F = ∂Fx/∂x + ∂Fy/∂y + ∂Fz/∂z

3. Curl (∇ × F):
   Mengukur tendensi rotasi fluida/medan di sekitar titik:
   curl F = det [ i   j   k ; ∂/∂x ∂/∂y ∂/∂z ; Fx Fy Fz ]`,
      },
    ],
  },
  {
    id: 'b3',
    volTitle: 'VOL. IV',
    title: 'Arsitektur Komputer & Kernel OS',
    subject: 'Sistem Komputer',
    accentColor: '#4ade80',
    pages: [
      {
        pageNumber: 1,
        title: 'Virtual Memory & Paging',
        content: `// KONSEP VIRTUAL MEMORY MANAGEMENT

- Memory Management Unit (MMU) memetakan Virtual Address ke Physical Address.
- Page Table menyimpan relasi frame memori fisik.
- Translation Lookaside Buffer (TLB) bertindak sebagai cache alamat berkecepatan tinggi di CPU.
- Page Fault terjadi ketika halaman yang diminta belum dimuat di RAM (masih di swap/disk).
- Algoritma penggantian halaman: LRU (Least Recently Used), FIFO, Optimal (Belady).`,
      },
    ],
  },
  {
    id: 'b4',
    volTitle: 'VOL. VII',
    title: 'GTPS Market Economics & Arbitrage',
    subject: 'Ekonomi Virtual',
    accentColor: '#38bdf8',
    pages: [
      {
        pageNumber: 1,
        title: 'Teori Arbitrase & Fluktuasi DL',
        content: `// FORMULA VALUASI PASAR GTPS

1. Rumus Konversi Dasar:
   - 100 DL = 1 BGL
   - 100 BGL = 1 BLACK (10.000 DL)

2. Strategi Farming ROI Maksimal:
   - Rotasi bibit Pepper Tree & Laser Grid setiap 48 jam.
   - Pemanfaatan Magplant 5000 + Gaia's Beacon untuk efisiensi waktu panen tanpa drop manual.
   - Arbitrase kurs: Beli DL eceran saat jam sepi, gabungkan (Auto-Compress) menjadi BGL untuk dijual wholesale.`,
      },
    ],
  },
];

export const INITIAL_CALENDAR_EVENTS = [
  {
    id: 'ce1',
    date: new Date().toISOString().split('T')[0], // Today
    title: 'Lab Pemrograman Graf & Algoritma',
    time: '13:00 - 15:30',
    room: 'Lab Komputer 3',
    subject: 'Algoritma',
    tagColor: 'bg-emerald-500',
  },
  {
    id: 'ce2',
    date: new Date().toISOString().split('T')[0], // Today
    title: 'Study Group: Bedah Soal Kalkulus II',
    time: '19:30 - 21:00',
    room: 'Discord / Perpustakaan',
    subject: 'Matematika',
    tagColor: 'bg-amber-500',
  },
  {
    id: 'ce3',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    title: 'Review Bab Virtual Memory OS',
    time: '10:00 - 12:00',
    room: 'Ruang Baca Lt. 2',
    subject: 'Sistem Operasi',
    tagColor: 'bg-cyan-500',
  },
  {
    id: 'ce4',
    date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], // Day after tomorrow
    title: 'Submission Proposal Proyek Akhir',
    time: '23:59 Deadline',
    room: 'Portal Akademik',
    subject: 'Proyek',
    tagColor: 'bg-rose-500',
  },
];


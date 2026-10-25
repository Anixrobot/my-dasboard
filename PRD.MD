# Product Requirements Document (PRD)
## Project Name: AeuxGTPS — Study Hub & GTPS Economy Dashboard

---

## 1. Tujuan Produk (Product Overview)
Membangun aplikasi web dashboard modern interaktif dengan dua halaman utama (**Page Study** dan **Page Economy**) yang menggabungkan sistem produktivitas belajar dan sistem manajemen kekayaan/aset **Growtopia Private Server (GTPS)**. Aplikasi mengadopsi tata letak Bento Grid bernuansa hijau zamrud & *forest green* seperti desain referensi **AeuxGlobal**[cite: 3], serta fitur buku catatan interaktif bergaya sampul emas **VOL. IX**[cite: 1] dan halaman kertas perkamen klasik[cite: 2].

---

## 2. Arsitektur Halaman & Navigasi Utama
1. **Sidebar Navigasi Kiri**:
   - Menampilkan logo aplikasi di bagian atas, menu perpindahan halaman (**Page Economy**, **Page Study**), pintasan ke fitur **Buku VOL. IX**[cite: 1], **Trade Chart**, dan **Convert & Vault**, serta profil pengguna di kiri bawah[cite: 3].
2. **Header Konten Utama**:
   - Menampilkan judul halaman aktif secara dinamis, *segmented switcher* (**GTPS Economy** vs **Study Hub**), dan tombol aksi hitam di kanan atas (`+ Catat Transaksi / Tugas`)[cite: 3].
3. **Penyimpanan Data (Persistence)**:
   - Seluruh state (saldo dompet, daftar inventory aset, riwayat transaksi, jadwal kalender, buku catatan, dan checklist target harian/mingguan) wajib tersimpan otomatis di `localStorage`.

---

## 3. Spesifikasi Fitur: Page Study (Study Hub)

### 3.1. Top Summary Banner (3 Metrik Studi)
- Menampilkan 3 metrik utama dalam satu bar terbagi tiga lengkap dengan *mini vertical bar sparklines* di sebelah kanan tiap metrik[cite: 3]:
  1. **Total Jam & Sesi Belajar**: Akumulasi waktu belajar dan jumlah jadwal di kalender.
  2. **Progress Target Studi**: Persentase penyelesaian tugas belajar (`%`).
  3. **Koleksi Buku & Halaman**: Total volume buku yang tersimpan di rak beserta total halamannya.

### 3.2. Target & Plan Mingguan - Harian (Study Plan)
- **Visual**: Menggunakan *Semi-Circle Green Arch Gauge* dengan persentase besar di tengah atas[cite: 3].
- **Fitur**:
  - Toggle tab **Harian (Day)** dan **Mingguan (Week)**.
  - Checklist target belajar interaktif (klik untuk centang/batal centang, otomatis mengupdate persentase gauge).
  - Input tambah target belajar baru secara langsung.

### 3.3. Kalender Studi Interaktif (Bisa Diisi)
- **Fitur**:
  - Grid kalender bulanan (Senin–Minggu) dengan navigasi bulan sebelumnya (`‹`) dan berikutnya (`›`).
  - Tanggal yang memiliki jadwal ditandai dengan titik indikator hijau.
  - Saat pengguna mengklik tanggal tertentu, daftar agenda di bawah kalender menampilkan jadwal khusus tanggal tersebut.
  - Input form untuk menambahkan jadwal/catatan belajar baru pada tanggal yang sedang dipilih.

### 3.4. Buku Catatan Interaktif (Book Reader & Editor)
- **Referensi Desain Dalam Buku**:
  - Mengikuti desain buku terbuka berbingkai kayu cokelat tua dengan tekstur kertas perkamen krem[cite: 2].
  - Memiliki lubang jilid spiral merah vertikal di tepi kiri kertas[cite: 2].
  - Menampilkan indikator halaman `Page X of Y` dengan font retro/pixel di pojok kanan atas halaman[cite: 2].
  - Memiliki tombol navigasi panah bergaya retro di pojok kanan bawah beserta lipatan sudut kertas[cite: 2].
- **Fitur Fungsional**:
  - Judul bab/buku dan isi catatan dapat diketik/diedit langsung (*auto-save* ke `localStorage`).
  - Navigasi pindah halaman (`Prev Page` / `Next Page`) dengan animasi balik halaman.
  - Tombol `+ Hal Baru` untuk menambah halaman baru di dalam buku yang sedang aktif.

### 3.5. Tempat Penyimpanan Buku (Bookshelf / Rak Buku)
- **Referensi Desain Sampul Buku**:
  - Setiap buku di rak berbentuk buku vertikal bersampul cokelat-emas gelap dengan garis bar emas horizontal di bagian atas dan bawah[cite: 1].
  - Bagian tengah sampul menampilkan emblem lingkaran dengan bintang di dalamnya serta teks volume seperti `VOL. IX` di bawah emblem[cite: 1].
- **Fitur Fungsional**:
  - Rak buku menampilkan seluruh koleksi buku yang dimiliki pengguna.
  - Klik pada salah satu buku di rak akan membuka buku tersebut ke dalam *Book Editor*[cite: 1, 2].
  - Tombol `+ Buat Buku` (Modal) untuk membuat buku baru dengan pilihan label volume (`VOL. X`, dll.) dan warna sampul.

---

## 4. Spesifikasi Fitur: Page Economy (GTPS Economy)

### 4.1. Sistem 3 Mata Uang GTPS & Aturan Konversi
- Menggunakan 3 mata uang utama Growtopia Private Server:
  1. **DL (Diamond Lock)** — Satuan dasar (`1 DL`).
  2. **BGL (Blue Gem Lock)** — `1 BGL = 100 DL`.
  3. **BLACK (Black Gem Lock)** — `1 BLACK = 100 BGL = 10.000 DL`.

### 4.2. Tiga Section Utama Kekayaan (Top 3 Hero Sections)
Disusun sejajar di baris pertama menggunakan layout 3 kolom dengan *mini vertical bar sparklines*[cite: 3]:
1. **Total Keseluruhan Assets (Net Worth)**:
   - Menghitung gabungan **Saldo Tabungan Dompet + Nilai Seluruh Inventory Aset** yang dikonversi ke total `DL` dan rincian ekuivalen `BLACK • BGL • DL`.
2. **Tabungan / Dompet (Liquid Wallet)**:
   - Menampilkan total saldo aktif yang ada di dompet saat ini.
   - Dilengkapi tombol **⚡ Auto-Compress** untuk merapikan pecahan `DL` ≥ 100 otomatis menjadi `BGL`, dan `BGL` ≥ 100 menjadi `BLACK`.
3. **Dompet 3 Mata Uang (DL • BGL • Black)**:
   - Menampilkan jumlah unit masing-masing `BLACK`, `BGL`, dan `DL` yang dipegang di dompet saat ini.

### 4.3. Target Plan Mingguan - Harian (Economy Plan)
- **Visual**: Kartu *Semi-Circle Green Arch Gauge* yang menampilkan persentase pencapaian target profit/farming[cite: 3].
- **Fitur**:
  - Filter toggle **Harian (Day)** dan **Mingguan (Week)**.
  - Checklist target ekonomi interaktif beserta input tambah target baru.

### 4.4. Rasio Kekayaan & Sistem Convert Mata Uang
- Menampilkan persentase rasio kepemilikan `Black Gem Lock`, `Blue Gem Lock`, dan `Diamond Lock` dengan indikator titik warna[cite: 3].
- **Form Convert Instan**:
  - Input jumlah nominal, dropdown mata uang asal (`DL` / `BGL` / `BLACK`), dan dropdown mata uang tujuan.
  - Menampilkan pratinjau hasil konversi secara *real-time*.
  - Tombol **Convert Saldo Dompet** yang langsung memotong mata uang asal, menambah mata uang tujuan di dompet, dan mencatatnya ke dalam *History Asset*.

### 4.5. Modern Trade Chart (Grafik Pergerakan Net Worth)
- Grafik kanvas interaktif di kartu lebar baris kedua dengan opsi tampilan **Area Gradient** dan **Candlestick**.
- Filter rentang waktu: `1D`, `1W`, `1M`, `ALL`.
- Dilengkapi *interactive crosshair tooltip* saat kursor digerakkan di atas grafik, serta *floating dark callout badge* yang menampilkan status nilai aset tertinggi (*Peak Net Worth*)[cite: 3].
- Grafik otomatis bertambah titik datanya setiap kali ada transaksi uang masuk, uang keluar, atau penjualan aset.

### 4.6. Sistem Jual Aset ke Dompet & Quick Cashflow
- **Kartu Vault Aset (Dark Green Card)**[cite: 3]:
  - Menampilkan daftar barang/aset GTPS (misal: *Magplant 5000*, *Rayman's Fist*, *Gaia's Beacon*) beserta nilai pasarnya dalam `DL`/`BGL`/`BLACK`.
  - Setiap item memiliki tombol **`Jual → Dompet`**: ketika diklik, aset dihapus dari daftar inventory, nilainya langsung ditambahkan ke **Tabungan / Dompet**, dan otomatis tercatat di **History Mutasi Asset**.
- **Kartu Quick Cashflow (Soft Mint Card)**[cite: 3]:
  - Menyediakan tombol cepat **`+ Uang Masuk`** (profit trading/farming) dan **`- Uang Keluar`** (beli world/item) yang membuka modal input transaksi dengan pilihan mata uang `DL`, `BGL`, atau `BLACK`.

### 4.7. History Asset (Uang Masuk, Uang Keluar, Jual Aset, Convert)
- Ditampilkan di dalam kartu hijau botanikal di kanan bawah[cite: 3].
- Mencatat setiap transaksi secara kronologis (judul transaksi, kategori, waktu, serta nominal perubahan dalam `BLACK / BGL / DL`).
- Dilengkapi tombol filter **`Semua`**, **`Masuk`**, dan **`Keluar`**.
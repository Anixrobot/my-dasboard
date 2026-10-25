# Design System & UI/UX Specification (DESIGN.md)
## Aesthetic Theme: AeuxGlobal Forest Green Bento Grid & Retro Book UI

---

## 1. Konsep Visual & Arah Estetika
Desain menggabungkan dua elemen visual utama:
1. **AeuxGlobal Eco-Modern Bento Layout**: Frame aplikasi berwarna *Deep Forest Green* gelap yang membungkus kanvas kerja putih-mint bersih dengan tata letak kartu Bento Grid 3 baris, tipografi geometris tegas, *semi-circle arch gauges*, *circular ring badges*, dan kartu aksen *botanical leaf*[cite: 3].
2. **Skeuomorphic Retro Book Artifacts**: Komponen buku di halaman *Study* wajib mempertahankan estetika sampul buku emas **VOL. IX**[cite: 1] dan lembaran buku perkamen berbingkai kayu dengan jilid spiral merah serta font pixel `Page 1 of 1`[cite: 2].

---

## 2. Palet Warna (Color Tokens)

### 2.1. Shell & Surface Colors (Berdasarkan Referensi AeuxGlobal)
- `--shell-bg`: `#0d2e2b` (Deep Forest Green untuk frame luar & sidebar kiri)[cite: 3].
- `--shell-dark`: `#08201e` (Darker Forest untuk permukaan kartu gelap)[cite: 3].
- `--canvas-bg`: `#f4f7f5` (Soft Alabaster Mint untuk kanvas utama di sebelah kanan sidebar)[cite: 3].
- `--card-bg`: `#ffffff` (Pure White untuk kartu metrik & Bento Grid baris 1 dan 2)[cite: 3].
- `--mint-card-bg`: `#e6f4ed` (Soft Mint Green untuk kartu kiri bawah baris 3)[cite: 3].
- `--botanical-card-bg`: `linear-gradient(135deg, #0f3f3a 0%, #165b4c 100%)` (Rich Botanical Green untuk kartu kanan bawah baris 3)[cite: 3].

### 2.2. Accent & Semantic Colors
- `--accent-emerald`: `#22c55e` (Primary Green untuk gauge arch, sparkline bar, dan indikator positif)[cite: 3].
- `--accent-mint`: `#4ade80` (Light Mint Green untuk highlight teks & badge pada background gelap)[cite: 3].
- `--accent-coral`: `#ea580c` / `#f97316` (Warm Coral/Orange untuk ring progress kontras & highlight chart)[cite: 3].
- `--accent-red`: `#ef4444` (Soft Red untuk sparkline negatif & mutasi uang keluar)[cite: 3].
- `--text-primary`: `#0f2926` (Deep Charcoal Green untuk angka & judul utama di atas kartu putih)[cite: 3].
- `--text-muted`: `#64748b` / `#8da39e` (Muted Slate untuk label kecil & sub-keterangan)[cite: 3].

### 2.3. Book & GTPS Currency Tokens
- **Book Cover (`VOL. IX` Style)**[cite: 1]:
  - Background Gradient: `linear-gradient(135deg, #745612 0%, #4d3808 55%, #2f2204 100%)`[cite: 1].
  - Gold Trim & Star Emblem: `#ebd178` dengan border `#9a7b2c`[cite: 1].
- **Open Book Parchment (`Page 1 of 1` Style)**[cite: 2]:
  - Outer Wooden Frame: `#5c3317` dengan inner bevel `#3d200c`[cite: 2].
  - Parchment Paper Surface: `#f7efd8` dengan gradasi tepi `#eadbb6`[cite: 2].
  - Left Spiral Binding: `#b91c1c` (Merah tua berbentuk deretan lengkung vertikal di sisi kiri kertas)[cite: 2].
- **GTPS Locks**:
  - `DL`: `#0ea5e9` (Cyan Blue).
  - `BGL`: `#2563eb` (Royal Blue).
  - `BLACK`: `#1e293b` dengan aksen border emas `#f59e0b`.

---

## 3. Tipografi (Typography)
- **Heading & Angka Metrik Besar**: `'Plus Jakarta Sans'`, Bold / ExtraBold (`700`–`800`), ukuran `26px`–`42px`, `letter-spacing: -0.03em`[cite: 3].
- **Body & Navigasi**: `'Plus Jakarta Sans'`, Medium / SemiBold (`500`–`600`), ukuran `12px`–`14px`[cite: 3].
- **Angka Monospace / Kalkulasi Lock**: `'JetBrains Mono'`, SemiBold (`600`).
- **Indikator Halaman Buku & Label Volume (`VOL. IX` / `Page 1 of 1`)**: `'Press Start 2P'` (Retro Pixel Font) ukuran `10px`–`12px`[cite: 1, 2].

---

## 4. Arsitektur Layouting (Bento Grid 3-Row System)

Seluruh layar dibungkus dalam **App Frame** (`border-radius: 26px`, background `#0d2e2b`, padding `14px`) yang terbagi menjadi **Left Sidebar (`235px`)** dan **Main Content Canvas (`flex: 1`, `border-radius: 20px`, background `#f4f7f5`)**[cite: 3].

### Baris 1: Top 3-Column Metrics Banner
- Satu container kartu putih utuh (`border-radius: 16px`) yang dibagi menjadi 3 kolom sejajar dengan garis pemisah vertikal halus (`1px solid #e2ece9`)[cite: 3].
- Setiap kolom memiliki:
  - Kiri: Label kategori abu-abu di atas, nilai utama berukuran besar di tengah, dan indikator tren (`↗` hijau atau merah) di bawah[cite: 3].
  - Kanan: **Mini Vertical Bar Sparkline** (5 batang vertikal dengan tinggi bervariasi dalam warna hijau `#22c55e` atau merah/oranye `#ef4444`)[cite: 3].

### Baris 2: Main 3-Column Bento Grid (`grid-template-columns: 1fr 1fr 1.85fr`)
1. **Kolom 1 (Kartu Gauge Setengah Lingkaran)**:
   - Judul di tengah atas, angka persentase super besar (`38px`–`42px`), diikuti **Semi-Circle Green Arch Gauge** tebal di tengah, dan komponen checklist/tab di bagian bawah[cite: 3].
2. **Kolom 2 (Kartu Rasio & Konversi / Kalender)**:
   - Menampilkan angka persentase/judul utama di atas, daftar poin dengan indikator titik warna di tengah, dan tombol aksi berbingkai tipis (`View Details` / `Convert Saldo`) di bagian bawah[cite: 3].
3. **Kolom 3 (Kartu Visual Lebar — Trade Chart / Book Editor)**:
   - Di **Page Economy**: Menampilkan grafik *Trade Chart* dengan *floating dark badge* (`#0d2e2b`) di sisi kanan atas[cite: 3].
   - Di **Page Study**: Menampilkan komponen **Buku Terbuka (`Page 1 of 1`)** di sebelah kiri[cite: 2] dan panel kontrol halaman di sebelah kanan.

### Baris 3: Bottom Asymmetric Split Grid (`grid-template-columns: 1fr 1.25fr`)
1. **Sisi Kiri (2 Kartu Horizontal Bertumpuk Vertikal)**:
   - **Kartu Kiri Atas (Dark Forest Card `#0a2321`)**: Memiliki *Circular Ring Gauge* warna oranye-hijau di sebelah kiri (gaya indikator `76.2`) dan konten daftar/status di sebelah kanan[cite: 3].
   - **Kartu Kiri Bawah (Soft Mint Card `#e6f4ed`)**: Memiliki *Circular Ring Gauge* warna hijau zamrud di sebelah kiri (gaya indikator `57m`) dan tombol aksi cepat di sebelah kanan[cite: 3].
2. **Sisi Kanan (Botanical Deep Green Card `#134e48`)**:
   - Latar belakang hijau zamrud gelap dengan ilustrasi/siluet dedaunan organik di sisi kanan, ikon panah `↗` di pojok kanan atas, *floating white pill tags*, serta konten **History Mutasi Asset** (di *Page Economy*) atau **Rak Penyimpanan Buku `VOL. IX`** (di *Page Study*)[cite: 1, 3].

---

## 5. Spesifikasi Motion & Micro-Interactions
1. **Smooth View Switcher**: Perpindahan antara *Page Economy* dan *Page Study* menggunakan animasi `opacity: 0 -> 1` dan `translateY(12px -> 0)` dengan durasi `350ms cubic-bezier(0.16, 1, 0.3, 1)`.
2. **Semi-Circle Arch & Circular Ring Animation**: Perubahan persentase target menggerakkan `stroke-dashoffset` SVG secara halus (`transition: stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)`).
3. **3D Book Cover Hover (`VOL. IX`)**: Saat kursor diarahkan ke buku di rak penyimpanan[cite: 1], sampul buku terangkat dengan efek perspektif 3D (`transform: perspective(600px) rotateY(-12deg) translateY(-6px) scale(1.04)`).
4. **Retro Book Page Flip**: Saat tombol panah halaman di pojok kanan bawah kertas perkamen diklik[cite: 2], halaman menampilkan animasi lipatan `rotateY(-18deg)` disertai transisi teks halus.
5. **Interactive Sparkline Bars**: Batang vertikal pada kartu baris pertama membesar sedikit (`scaleY(1.12)`) saat kartu di-*hover*.
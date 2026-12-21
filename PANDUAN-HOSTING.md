# Panduan Hosting Cuan Ku

Cuan Ku adalah situs statis (HTML, gambar, ikon). Tidak perlu server atau database, jadi hosting gratis sudah cukup.

**Isi folder ini (jangan ubah nama/letak file):**
`index.html`, `sw.js`, `manifest.webmanifest`, `assets/`, `icons/`

## Opsi 1: Netlify Drop (tercepat, ±2 menit)
1. Ekstrak ZIP sampai terlihat folder yang berisi `index.html`.
2. Buka https://app.netlify.com/drop lalu login (bisa pakai Google).
3. Seret **folder** (bukan ZIP-nya) ke kotak Drop.
4. Tunggu selesai. Anda mendapat alamat seperti `https://nama-acak.netlify.app`.
5. Ubah nama: Site configuration > Change site name, misalnya `cuanku-kelompok3`.

## Opsi 2: GitHub Pages
1. Buat akun di github.com, lalu New repository bernama `cuanku` (Public).
2. Add file > Upload files, seret **isi** folder (bukan foldernya), lalu Commit.
3. Settings > Pages > Source: *Deploy from a branch* > Branch `main` / `/ (root)` > Save.
4. Tunggu 1-2 menit. Alamat: `https://USERNAME.github.io/cuanku/`.

## Opsi 3: Cloudflare Pages
1. Login di dash.cloudflare.com > Workers & Pages > Create > Pages > Upload assets.
2. Beri nama proyek, seret folder, lalu Deploy. Alamat: `https://nama.pages.dev`.

## Pasang di HP (jadi seperti aplikasi)
- **Android (Chrome):** buka alamat situs > menu ⋮ > *Instal aplikasi* / *Tambahkan ke layar utama*.
- **iPhone (Safari):** tombol Bagikan > *Tambah ke Layar Utama*.

## Daftar cek sebelum presentasi
- Buka alamat https di HP, bukan file dari galeri/WhatsApp.
- Tekan **Tambah menu + foto** di tab Pesan, ambil foto, simpan, pastikan foto muncul.
- Coba Laporan > unduh PDF, dan buat satu transaksi untuk struk.
- Buka sekali saat ada internet supaya tersimpan untuk mode offline.
- Intro: logo lalu video kucing dengan musiknya sendiri. Jika tidak ada suara, ketuk layar logo sekali untuk mulai.

## Intro aplikasi
Saat dibuka, aplikasi menampilkan logo (`assets/logo-intro.webp`, latar transparan), lalu memutar `assets/intro-cat.mp4` yang sudah berisi musik, lalu masuk ke beranda. Ketuk layar saat video berjalan untuk melompat. Tidak ada file MP3 terpisah lagi.
Catatan: browser sering menolak suara otomatis. Jika ditolak, layar logo menampilkan "Ketuk layar untuk mulai"; satu ketukan memulai video lengkap dengan suara. Saat aplikasi dipasang di layar utama, suara biasanya langsung jalan.

## Suara aplikasi
Nada tombol, menu, dan bunyi pesanan masuk dibuat ulang lebih nyaring (ada penguat dan pembatas volume). Pesanan masuk berbunyi bel 3 kali dan HP bergetar. Suara baru aktif setelah layar disentuh sekali; naikkan volume media HP.

## Domain sendiri (opsional)
Beli domain (±Rp150 ribu/tahun), lalu di Netlify: Domain management > Add custom domain dan ikuti petunjuk DNS.

## Masalah umum
| Masalah | Solusi |
|---|---|
| Tampilan lama setelah update | Muat ulang dua kali, atau hapus data situs di pengaturan browser. Naikkan angka `CACHE_NAME` di `sw.js` setiap update. |
| Tidak bisa diinstal | Harus lewat https dan semua file ada. |
| Suara tidak keluar | Volume media, dan HP perlu paket suara Bahasa Indonesia. |
| Data hilang | Data tersimpan di browser tiap perangkat. Jangan hapus data situs; gunakan menu Data untuk cadangan. |

## Batasan yang perlu disampaikan ke dosen
- Pesanan dari HP pelanggan tidak masuk otomatis ke HP pemilik: saat ini lewat kode pesanan WhatsApp lalu ditempel. Pesanan otomatis butuh server/database (pengembangan lanjutan).
- Pembayaran tidak terverifikasi otomatis (butuh payment gateway). Saat ini QRIS statis dan konfirmasi manual.
- Data per perangkat, tanpa akun.

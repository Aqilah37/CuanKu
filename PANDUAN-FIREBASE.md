# Menyalakan Cuan Ku Cloud (Firebase)

Kode sudah terpasang di aplikasi dan memakai proyek **cuanku-umkm**. Agar berfungsi, ada 3 pengaturan di Firebase Console yang harus kamu lakukan sendiri (±5 menit).

## 1. Aktifkan login Google
Firebase Console > **Build > Authentication** > Get started > tab **Sign-in method** > **Google** > Enable > pilih email dukungan > Save.

## 2. Daftarkan alamat situs
Authentication > tab **Settings** > **Authorized domains** > Add domain, isi:
`helpful-gaufre-bde2dd.netlify.app`
(tambahkan juga domain sendiri jika nanti ada). Tanpa ini, login Google akan gagal dengan pesan "unauthorized-domain".

## 3. Pasang aturan keamanan Firestore
Firestore Database > tab **Rules** > hapus isi lama > tempel seluruh isi file `firebase/firestore.rules` > **Publish**.
Aturan ini membuat: menu dan foto boleh dibaca pelanggan; pesanan boleh DIBUAT pelanggan tanpa login tetapi hanya pemilik yang bisa membacanya; cadangan data hanya bisa dibaca pemiliknya.
Jika Firestore dibuat dengan "test mode", aturannya kedaluwarsa dalam 30 hari, jadi tetap ganti dengan aturan ini.

## 4. Unggah ulang aplikasi
Seret folder aplikasi (isi ZIP) ke Netlify Drop / Deploy yang sama. Buka aplikasi dua kali agar versi lama hilang dari cache.

## Cara menguji
1. Aplikasi > ikon pengaturan (Data) > **Cuan Ku Cloud** > **Masuk dengan Google**. Status berubah menjadi "Tersimpan di cloud pukul ...".
2. Tab Pesan > Bagikan menu (atau tombol **Salin tautan menu online**). Tautannya berbentuk `.../#toko=...`.
3. Buka tautan itu di HP lain. Pilih menu, kirim pesanan.
4. Di HP pemilik, pesanan langsung muncul di Pesan > Masuk, lengkap dengan bunyi lonceng.

## Yang tersimpan di cloud
- Menu publik: nama menu, harga, kategori, deskripsi, stok tersedia, foto, nomor WhatsApp, info transfer, gambar QRIS.
- Pesanan dari pelanggan.
- Cadangan penuh data usaha (hanya terbaca oleh akun pemilik). Tombol "Pulihkan dari cloud" mengembalikannya di HP lain.

## Catatan jujur
- Pembayaran tetap QRIS statis dan konfirmasi manual oleh pemilik. Verifikasi otomatis butuh payment gateway.
- Satu akun Google = satu warung. Belum ada banyak kasir.
- Foto dikecilkan dan disimpan di Firestore (bukan Firebase Storage, yang kini mensyaratkan paket berbayar).
- Kunci `apiKey` Firebase memang tampak di kode web. Itu normal; keamanannya ada pada aturan Firestore di atas.
- Pelanggan lain yang tahu tautan toko bisa mengirim pesanan. Pemilik tetap memeriksa tiap pesanan sebelum diselesaikan.
- Saya menguji alurnya dengan Firebase tiruan. Uji dengan Firebase sungguhan baru bisa dilakukan setelah langkah 1-3 selesai.

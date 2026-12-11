# Vinn Caffe — Web + PWA

Aplikasi pemesanan kopi dan makanan berbasis web yang dapat dipasang sebagai PWA. Proyek ini hanya berisi Vinn Caffe Web/PWA; source Android GUC Tribe sengaja dikeluarkan dari paket ini.

## Isi proyek

- `index.html`, `style.css`, `app.js`: antarmuka dan alur aplikasi.
- `map.js`: pemilih lokasi pengantaran (peta OpenStreetMap, GPS, pencarian/pengisian alamat via Nominatim).
- `config.js`: URL Apps Script dan konfigurasi toko awal.
- `db.js`: adapter data Google Apps Script atau localStorage.
- `apps-script/Code.gs`: backend Google Apps Script untuk Google Sheets.
- `menu.js`, `images/`: data awal dan foto 20 menu.
- `manifest.json`, `sw.js`, `assets/`: dukungan PWA.
- `vercel.json`, `netlify.toml`, `_headers`: konfigurasi hosting statis.

## Menjalankan lokal

1. Ekstrak ZIP.
2. Jalankan server statis dari folder proyek, misalnya `python3 -m http.server 8000`.
3. Buka `http://localhost:8000`.
4. Untuk mode lokal, kosongkan `SCRIPT_URL` pada `config.js`. Data lokal hanya tersimpan di browser/perangkat tersebut.

PIN awal pada konfigurasi lokal: pembeli `1234`, admin `246810`. **Ganti sebelum penggunaan nyata.**

## Fitur
- Layar kunci: tanggal, jam berjalan, status jaringan & baterai (jika browser mengizinkan), PIN ala HP. PIN pembeli masuk ke toko; PIN admin membuka dashboard.
- 20 menu (10 kopi, 10 makanan) dengan gambar, harga, stok, ukuran (g/kg/ml/L); pencarian + filter kategori.
- Keranjang: ubah jumlah (dibatasi stok), hapus, total otomatis.
- Pengambilan: ambil di toko (alamat toko tampil) atau antar (nama penerima, HP, alamat; ongkir diatur admin). Tidak ada pelacakan kurir.
- Pilih lokasi antar di peta: tombol **Pilih lokasi di peta** membuka peta (OpenStreetMap). Pembeli bisa mencari alamat, memakai GPS (**lokasi saya**), atau menggeser peta sampai pin tepat; alamat terisi otomatis lalu bisa diedit, ditambah detail (no. rumah, RT/RW, patokan). Jarak dari toko ditampilkan, dan struk/Sheet menyimpan tautan Google Maps ke titik tersebut. Koordinat toko diatur di `CONFIG.MAP` pada `config.js`. Peta & pencarian memakai layanan gratis OpenStreetMap/Nominatim (butuh internet; jika peta gagal dimuat, alamat bisa ditulis manual).
- Checkout: rincian pesanan, ongkir, total. Pembayaran simulasi: Tunai (uang diterima + kembalian), Transfer BRI/BCA/BNI, QRIS, DANA/OVO/GoPay.
- Struk: logo, nama & alamat toko, kontak, nomor transaksi, tanggal-jam, pembeli, barang, subtotal, ongkir, total, metode, status, uang diterima & kembalian. Tombol **Cetak / simpan PDF** (lebar kertas thermal 80 mm).
- Stok berkurang otomatis setelah transaksi; stok habis → tombol beli nonaktif; admin mendapat notifikasi stok habis/menipis.
- Admin: ringkasan hari ini, tab **Laporan** (keuangan & biaya operasional, lihat bagian di bawah), tambah/ubah/hapus menu (termasuk foto), atur stok, riwayat semua transaksi, ubah info toko, ongkir, dan PIN.

- Rating & ulasan: pembeli memberi 1–5 bintang dari struk atau detail menu (pembeli yang sudah memesan ditandai lewat nomor pesanan; selain itu dihitung per perangkat). Rata-rata tampil di kartu menu; admin melihat menu dengan rating tertinggi. Data tersimpan di sheet `Ratings` — setelah memperbarui `Code.gs`, buat **New version** di Deploy.

## Yang perlu Anda sesuaikan
- `config.js`: alamat, telepon, jam buka toko, nomor rekening/e-wallet (saat ini **contoh**), PIN awal.
- Semua itu juga bisa diubah dari Admin › Pengaturan setelah login.

## Google Sheets / Apps Script

1. Buat Google Spreadsheet dan buka Extensions → Apps Script.
2. Tempel isi `apps-script/Code.gs`.
3. Jalankan `setup()` satu kali dari editor.
4. Deploy sebagai Web app dengan akses yang sesuai kebutuhan operasional.
5. Masukkan URL `/exec` deployment ke `SCRIPT_URL` pada `config.js`.
6. Setiap perubahan Apps Script harus diterbitkan sebagai versi deployment baru (Deploy › Manage deployments › Edit › New version).
7. `setup()` membuat sheet `Products`, `Orders`, `OrderItems`, `Expenses`, `Settings`, dan `Ratings`.

## Struktur
```
index.html  style.css  app.js  map.js  db.js  config.js  menu.js  sw.js  manifest.json  vercel.json  _headers
apps-script/Code.gs   backend Google Sheets
assets/  logo & ikon      images/  foto 20 menu
```

### Catatan keamanan penting

- Backend saat ini menggunakan PIN yang disimpan sebagai teks di sheet `Settings`; ini belum memenuhi standar autentikasi produksi. Batasi akses spreadsheet, ganti PIN awal, dan jangan bagikan URL admin. Untuk penggunaan publik/produksi, migrasikan autentikasi ke sistem hash + sesi/token dan tambahkan pembatasan percobaan login.
- Jangan menganggap URL Apps Script sebagai rahasia atau sebagai pengganti autentikasi.
- Validasi stok dan penggabungan item berkode sama dilakukan di server. Apps Script memakai `LockService` untuk mencegah checkout berjalan bersamaan pada deployment ini.
- Pembayaran non-tunai masih simulasi/manual. QR yang ditampilkan bukan QRIS asli, dan transfer/e-wallet tidak diproses atau diverifikasi otomatis. Statusnya `Menunggu verifikasi`; admin harus memeriksa pembayaran secara manual. Jangan gunakan sebagai bukti pembayaran otomatis.
- PIN admin/pembeli awal juga disimpan di konfigurasi frontend untuk mode lokal. Jangan gunakan PIN contoh pada operasional.
- Data pesanan berisi informasi pelanggan. Batasi akses spreadsheet dan terapkan kebijakan retensi data.

## Deployment statis

### Netlify

Hubungkan repository dan gunakan direktori publish `.` tanpa build command. Konfigurasi `netlify.toml` sudah diarahkan ke root proyek.

### Vercel

Impor folder/repository sebagai proyek statis tanpa framework/build command. `vercel.json` mengatur header cache untuk service worker, manifest, dan proteksi MIME.

Pastikan situs memakai HTTPS agar PWA dan service worker dapat digunakan.

## Fitur yang tersedia

- PIN masuk pembeli/admin.
- Katalog 20 menu, pencarian dan kategori.
- Keranjang dan checkout pickup/delivery.
- Pembayaran tunai serta tampilan instruksi metode non-tunai simulasi.
- Struk cetak/PDF.
- Riwayat transaksi dan dashboard admin.
- Pengelolaan menu, stok, pengaturan toko, dan PIN.
- Laporan keuangan harian/mingguan/bulanan/rentang tanggal dan pencatatan biaya operasional.
- Pemilih lokasi pengantaran (peta, GPS, alamat otomatis, tautan Google Maps).
- Rating dan ulasan pelanggan.
- PWA, cache aset, dan dukungan instalasi.

## Batasan yang belum diselesaikan

- Belum ada payment gateway, QRIS dinamis, atau webhook pembayaran.
- Belum ada alur admin di UI untuk mengubah `Menunggu verifikasi` menjadi `Lunas`; verifikasi saat ini harus dilakukan melalui prosedur operasional yang ditetapkan secara manual.
- PIN belum di-hash dan belum ada rate limiting login.
- Belum ada automated test suite, backup otomatis, atau audit log.
- Mode offline hanya menyediakan aset aplikasi (peta dan pencarian alamat tetap butuh internet); checkout tetap memerlukan koneksi server saat memakai Google Sheets.


## Laporan keuangan & biaya operasional (v5)

Dashboard admin kini memiliki tab **Laporan** dengan:
- Jenis laporan harian, mingguan, bulanan, dan rentang tanggal.
- Pemilih minggu ISO (`YYYY-Www`) dengan periode Senin–Minggu.
- Tanggal awal dan akhir periode yang dapat ditinjau sebelum laporan ditampilkan.
- Rekap pendapatan dari pesanan berstatus **Lunas**, biaya operasional, jumlah transaksi, item terjual, dan arus bersih sebelum pajak.
- Pencatatan biaya berdasarkan tanggal, kategori, keterangan, nominal, metode pembayaran, dan catatan.
- Ekspor CSV berformat UTF-8 (pemisah titik koma; dapat dibuka di Excel).
- Cetak laporan atau pilih **Save as PDF** pada dialog cetak browser.

### Pembaruan Google Apps Script
Jika memakai Google Sheets:
1. Buka spreadsheet Vinn Caffe → Extensions → Apps Script.
2. Ganti kode Apps Script lama dengan isi `apps-script/Code.gs` versi ini.
3. Simpan. Jalankan `setup()` sekali dari editor untuk membuat sheet `Expenses` dan `Ratings` bila belum ada. Sheet yang sudah ada tidak dihapus.
4. Deploy → Manage deployments → Edit deployment → pilih versi baru → Deploy.
5. Muat ulang aplikasi dan buka Dashboard Admin → Laporan.

Jika memakai mode lokal, biaya disimpan di localStorage browser perangkat tersebut. Data lokal tidak tersinkron antarperangkat dan dapat hilang jika data browser dihapus. Untuk operasional multi-perangkat gunakan backend Google Sheets.

**Catatan akuntansi:** nilai arus bersih adalah pendapatan pesanan lunas dikurangi biaya yang dicatat. Ini belum merupakan laba akuntansi final karena belum menghitung pajak, HPP bahan per produk, penyusutan, hutang/piutang, atau biaya yang belum dicatat. Pesanan yang belum lunas tidak masuk pendapatan.

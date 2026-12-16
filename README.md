# Ruang Warga

Aplikasi warga berupa PWA berbahasa Indonesia untuk iuran, kegiatan, pengumuman, dan laporan lingkungan RT. Tidak memerlukan dependensi atau akun.

## Menjalankan lokal

Jalankan server statis dari folder proyek, misalnya:

```sh
python3 -m http.server 8000
```

Buka `http://localhost:8000` di browser.

## Memasang di Android

1. Sajikan folder ini melalui HTTPS pada hosting statis, atau buka server lokal dari perangkat Android pada jaringan yang sama.
2. Buka alamatnya di Chrome Android.
3. Pilih menu Chrome **Tambahkan ke layar utama** atau **Instal aplikasi**.

PWA membutuhkan HTTPS (kecuali `localhost`) agar service worker dan pemasangan tersedia.

## Batasan prototipe

Data warga, nominal iuran, status pembayaran, pengingat, kegiatan warga, dan laporan disimpan di penyimpanan lokal browser pada perangkat dan tidak dikirim ke pengurus RT atau perangkat lain. Pengingat dan kegiatan hanya tampil di aplikasi ini; notifikasi ke perangkat warga lain memerlukan backend. Belum tersedia login atau integrasi pembayaran.

# LOKA

**Lingkar Obrolan, Kolaborasi & Aksi.** Dunia pixel online untuk nongkrong, ngobrol, dan menjalankan misi bareng teman.

*Loka* berasal dari bahasa Sanskerta dan berarti "dunia" atau "tempat".

## Fitur

- **Dunia pixel 80×60 petak** yang terdiri dari Alun-alun dengan air mancur, Kafe Senja, Ruang Rapat, Perpustakaan, Pasar, Lapangan, Taman dengan gazebo, Sawah, Danau dengan dermaga, Pantai, dan rumah-rumah warga.
- **Atap bangunan** yang memudar saat kamu masuk, sehingga isi ruangan terlihat dari dalam.
- **Siang dan malam** mengikuti jam di perangkat pemain: langit senja, lampu jalan dan jendela menyala, kunang-kunang di malam hari, dan kupu-kupu di siang hari. Untuk mencoba suasana tertentu, tambahkan `?jam=20` di akhir link.
- Animasi lain: ombak pantai, air mancur, asap cerobong kafe, dan nyiur kelapa.
- **Karakter bisa diatur:** nama, warna kulit, gaya rambut (termasuk hijab), warna rambut, baju, dan celana.
- **Multiplayer real-time** lewat Socket.IO.
- **Chat:** *Sekitar* (hanya untuk yang dekat atau satu area), *Semua*, dan *Ruang Rapat* (pesan hanya dikirim ke pemain yang ada di dalam ruangan).
- **7 NPC** dan **7 misi:** kristal, antar kopi, kuis Indonesia, mancing, rapat bareng, dan sapa teman.
- Emote dengan tombol 1–5, serta joystick untuk pemain di HP.

## Menjalankan di komputer sendiri

Butuh Node.js versi 18 atau lebih baru.

```bash
npm install
npm start
```

Setelah itu buka http://localhost:3000. Untuk mencoba mode multiplayer, buka di dua tab sekaligus.

## Online di Render (gratis)

1. Masuk ke https://render.com memakai akun GitHub.
2. Pilih **New → Web Service**, lalu pilih repositori `loka`.
3. Isi pengaturannya:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
4. Klik **Deploy**. Setelah selesai, kamu dapat link seperti `https://loka-xxxx.onrender.com`.

Setiap kali ada perubahan yang masuk ke GitHub, Render akan memperbarui game secara otomatis.

Catatan: di paket gratis, server akan "tidur" kalau tidak ada yang bermain selama beberapa waktu. Saat pertama kali dibuka lagi, game butuh kira-kira satu menit untuk menyala.

## Struktur

```
server.js          server Express + Socket.IO (posisi pemain, chat, emote)
public/shared.js   ukuran peta & zona (dipakai game dan server)
public/game.js     game: peta, gambar pixel, karakter, misi, jaringan
public/index.html  tampilan halaman (HUD, panel misi & chat)
render.yaml        konfigurasi Render
```

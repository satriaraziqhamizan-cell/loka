# LOKA

**Lingkar Obrolan, Kolaborasi & Aksi.** Dunia pixel online untuk nongkrong, ngobrol, dan menjalankan misi bareng teman.

*Loka* berasal dari bahasa Sanskerta dan berarti "dunia" atau "tempat".

## Fitur

- Buat karakter sendiri: nama, warna kulit, gaya rambut (termasuk hijab), warna rambut, baju, dan celana.
- Peta pixel yang terdiri dari Alun-alun, Kafe Senja, Ruang Rapat, Perpustakaan, Danau dengan dermaga, dan kebun.
- Multiplayer real-time: semua pemain saling melihat gerakan masing-masing.
- Tiga jenis chat:
  - **Sekitar**: hanya terbaca oleh pemain di dekatmu.
  - **Semua**: terbaca oleh semua pemain.
  - **Ruang Rapat**: pesan dari dalam Ruang Rapat hanya dikirim server ke pemain yang juga ada di dalamnya.
- Tujuh misi: kristal, antar kopi, kuis Indonesia, mancing, rapat bareng, dan sapa teman.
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
public/index.html  game (canvas pixel art, misi, UI)
render.yaml        konfigurasi Render
```

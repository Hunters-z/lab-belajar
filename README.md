# LabBelajar

LabBelajar adalah website belajar pribadi berbahasa Indonesia dengan lab interaktif di browser. Materinya disusun sebagai jalur belajar, lalu dipecah menjadi lab kecil yang bisa dikerjakan satu per satu sambil mencoba perintah di terminal simulasi.

Project ini berdiri sendiri dengan brand sendiri dan tidak berafiliasi dengan LabEx. Pola belajarnya mengikuti gagasan umum lab interaktif: baca langkahnya, coba perintahnya, lalu periksa hasilnya.

## Isi website

- Jalur belajar: urutan materi dari dasar ke topik lanjutan. Sebagian tahap terhubung ke lab, sisanya penanda topik; perkiraan waktu ada di tiap lab dan proyek.
- Katalog lab: daftar lab yang bisa dicari dan disaring menurut topik dan tingkat kesulitan.
- Detail lab: dialog berisi tujuan lab, daftar langkah yang bisa dicentang, dan terminal simulasi di tempat yang sama.
- Terminal simulasi: hanya menerima perintah dari daftar yang diizinkan (whitelist yang sama untuk semua lab dan playground). Perintah di luar daftar ditolak dengan pesan penjelasan; tiap lab punya perintah wajibnya sendiri sebagai syarat selesai.
- Tutor Socratic: kuis per topik dengan pertanyaan penuntun dan petunjuk bertahap. Jawaban benar langsung menampilkan penjelasan.
- Playground simulasi: ruang bebas untuk mencoba perintah yang diizinkan tanpa mengikuti urutan lab tertentu.
- Proyek: kartu ide proyek praktik yang lebih panjang, lengkap dengan kategori, tingkat, perkiraan menit, dan hasil akhir yang dituju. Pengerjaannya di luar website, tanpa pengecekan otomatis.
- Halaman harga contoh: tampilan paket harga sebagai contoh susunan halaman. Tidak ada pembayaran di project ini.
- Dasbor: ringkasan XP, level, streak contoh, dan lab yang sudah selesai.

## Cara menjalankan

Butuh Node.js dan npm.

```bash
npm install
npm run dev
```

Perintah lain:

```bash
npm test
npm run build
```

`npm run dev` menjalankan server pengembangan lokal. Alamatnya tampil di terminal setelah perintah berjalan. `npm run build` membuat hasil build untuk disajikan sebagai file statis.

## Deploy GitHub Pages

Versi online LabBelajar bisa dibuka di https://hunters-z.github.io/lab-belajar/

Website ini disajikan sebagai file statis dari hasil `npm run build`, jadi tidak perlu server backend. Deploy berjalan otomatis lewat GitHub Actions setiap ada push ke branch `main`. Kemajuan belajar tetap disimpan di localStorage browser yang dipakai, sama seperti saat dijalankan secara lokal.

## Batas yang perlu diketahui

- Semua berjalan di browser. Project ini tidak punya server backend, akun pengguna, atau pembayaran.
- Terminalnya simulasi lokal. Perintah tidak dijalankan di mesin sungguhan dan tidak ada VM yang disiapkan untuk tiap pengguna.
- Karena terminal memakai whitelist, perintah yang sah di Linux atau shell lain bisa saja ditolak di sini bila tidak termasuk daftar lab tersebut.
- Kemajuan belajar disimpan di localStorage browser yang dipakai. Data itu hilang bila penyimpanan browser dibersihkan, dan tidak berpindah ke perangkat lain.
- Harga di halaman harga hanya contoh tampilan. Tidak ada paket yang bisa dibeli dari website ini.
- Tutor Socratic bekerja dari soal dan petunjuk yang sudah disiapkan untuk tiap topik. Ia tidak terhubung ke layanan AI dan tidak menjawab pertanyaan bebas di luar materi.

## Struktur project

```text
lab-belajar/
  index.html  halaman masuk website
  src/        kode website TypeScript
  tests/      tes otomatis
  .github/    workflow deploy GitHub Pages
```

## English summary

LabBelajar is a personal Indonesian learning site with interactive labs that run in the browser. It has learning paths, a lab catalog, step-by-step lab pages with a whitelist-based simulated terminal, a Socratic tutor with prepared hints, a simulation playground, projects, an example pricing page, and a dashboard stored in localStorage. There is no backend server, user account, payment, or real VM. Run it with `npm install`, then `npm run dev`. Tests run with `npm test` and the production build with `npm run build`. The online version is available at https://hunters-z.github.io/lab-belajar/

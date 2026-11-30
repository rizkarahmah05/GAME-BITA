# BITA — Belajar Informatika & Teknologi

BITA adalah aplikasi kuis edukasi untuk siswa SMP, dibuat dengan React, Vite, dan Capacitor. Proyek ini dikembangkan oleh Pendidikan Teknologi Informasi, Universitas Nurul Huda.

## Fitur

- Splash screen dan login demo.
- Beranda dengan aktivitas kelas, statistik, dan tautan latihan. Data aktivitas dan statistik masih berupa contoh.
- ASALink Arena: memasukkan kode room 6 digit, mengisi nama panggilan, dan simulasi pemindaian QR.
- Kuis 10 soal Informatika, masing-masing dengan 4 pilihan dan batas waktu 20 detik.
- Penilaian otomatis: 100 poin dasar ditambah bonus kecepatan hingga 50 poin. Jawaban salah atau waktu habis mendapat 0 poin.
- Hasil tiap soal, pembahasan, ringkasan akhir, papan skor contoh, dan Territory Grid 6×6.
- Profil siswa, pengaturan suara, halaman latihan, dan halaman peringkat.

## Menjalankan secara lokal

Pastikan Node.js 18 atau lebih baru telah terpasang, lalu jalankan:

```bash
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite, biasanya `http://localhost:5173`.

Perintah lain:

```bash
npm run build       # membuat hasil produksi di dist/
npm run preview     # menjalankan pratinjau hasil build
```

## Build Android

Proyek memakai Capacitor. Untuk membuat proyek Android pertama kali dan membuka Android Studio:

```bash
npm run build
npm run cap:add     # hanya sekali, membuat folder android/
npm run cap:sync
npm run cap:open
```

Uji alur dan audio di perangkat Android sebelum membagikan APK.

## Alur dan rute aplikasi

Aplikasi dimulai dari `src/main.jsx`, yang memasang `src/app/App.jsx` sebagai komponen utama.

| Rute | Halaman |
| --- | --- |
| `/` | Beranda |
| `/latihan` | Daftar latihan |
| `/peringkat` | Halaman peringkat |
| `/profil` | Profil siswa |
| `/arena` | Gabung Arena, kuis, hasil, dan Territory Grid |
| `/room` | Alias lama yang diarahkan ke `/arena` |
| `/game/:id` | Placeholder integrasi game |

Rute dikelola dengan `HashRouter`, sehingga alamat di browser menggunakan format seperti `/#/arena`.

## Struktur sumber utama

```text
src/
├── main.jsx                  # Memasang React dan stylesheet global
├── app/
│   ├── App.jsx               # Splash, login, dan routing aplikasi
│   └── AppLayout.jsx         # Layout konten dan navigasi bawah
├── components/               # Komponen bersama dan layar-layar kuis
├── data/                     # Bank soal, konstanta, dan data contoh
├── features/
│   ├── arena/                # Pengatur alur ASALink Arena dan gayanya
│   ├── auth/                 # Login
│   ├── home/                 # Beranda
│   └── splash/               # Splash screen
├── pages/                    # Latihan, peringkat, profil, dan placeholder game
├── services/                 # Layanan suara dan room
├── styles/                   # Token desain dan gaya global
└── utils/                    # Logika skor, grid, dan penyimpanan
```

## Mengubah bank soal

Edit `src/data/questions.js`. Setiap objek soal menggunakan format:

```js
{ q: "Pertanyaan", o: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"], a: 1, e: "Pembahasan" }
```

`a` adalah indeks jawaban benar: `0` untuk A, `1` untuk B, `2` untuk C, dan `3` untuk D.

## Pengaturan permainan

Di `src/data/game.js`, ubah `TIME_LIMIT`, `BASE_POINTS`, `BONUS_POINTS`, daftar `TEAMS`, dan `GRID_SIZE`.

## Batasan versi demo

- Login belum terhubung ke layanan autentikasi; kata sandi tidak diverifikasi oleh server.
- Kode room di ASALink Arena hanya divalidasi secara lokal. Kuis berjalan dengan data lokal dan belum bergabung ke room/server sungguhan.
- Tombol pindai QR hanya mengisi kode contoh; kamera belum digunakan.
- Statistik, aktivitas beranda, lawan, dan papan skor berisi data contoh.
- Peringkat dan slot game belum terhubung ke backend atau game final. Kontrak integrasi game tersedia di `docs/INTEGRASI.md`.
- Audio dibuat menggunakan Web Audio API, bukan berkas audio.

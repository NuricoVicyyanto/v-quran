# Al-Qur’an

Aplikasi Al-Qur’an digital Bahasa Indonesia untuk Android & iOS, dibangun dengan **Expo SDK 58**, **React Native 0.88**, **Expo Router**, dan **TypeScript**. Seluruh teks Arab dan terjemahan (Kemenag RI) sudah dibundel dan tersedia offline.

## Fitur

- **114 surah & 6.236 ayat** — teks Arab (font LPMQ) dan terjemahan Kemenag RI.
- **Pencarian global** — cari terjemahan ayat atau nama/arti surah tanpa koneksi.
- **Navigasi lengkap** — lompat ke ayat, swipe antar surah, dan mode fokus.
- **Penanda bacaan** — posisi terakhir dan progres tiap surah tersimpan otomatis.
- **Ayat tersimpan** — simpan, pilih beberapa ayat, lalu hapus sekaligus.
- **Aksi ayat** — tekan lama untuk menyimpan, menyalin, atau membagikan ayat.
- **Nyaman dibaca** — tema Sistem, Terang, **Nyaman (sepia)**, dan Gelap; ukuran teks Arab bisa diatur.
- **Sepenuhnya offline** — teks, pencarian, bookmark, dan riwayat tidak butuh internet.

## Penyimpanan data

- **SQLite** (`expo-sqlite`) — bookmark, posisi bacaan per surah, dan riwayat baca.
- **AsyncStorage** — preferensi tampilan (tema, ukuran teks, terjemahan).
- Data lama dari versi AsyncStorage dimigrasikan otomatis saat pertama dibuka.

## Menjalankan

Prasyarat: Node.js 20+ dan aplikasi **Expo Go** di ponsel, atau emulator/simulator.

```bash
npm install
npx expo start
```

Pindai QR code dengan Expo Go, atau tekan `a` untuk emulator Android / `i` untuk iOS Simulator. Untuk versi web:

```bash
npx expo start --web
```

## Build aplikasi

Gunakan EAS Build. Konfigurasi profil build ada di [`eas.json`](./eas.json).

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview     # APK
npx eas-cli@latest build --platform android --profile production  # AAB Play Store
npx eas-cli@latest build --platform ios --profile production      # butuh akun Apple Developer
```

## Struktur proyek

```
.
├── src/
│   ├── app/                 # rute Expo Router
│   │   ├── (tabs)/          # Surah, Cari, Tersimpan, Setelan
│   │   └── surah/[id].tsx   # halaman baca surah
│   ├── components/          # komponen UI
│   ├── constants/           # tema & util teks
│   ├── contexts/            # pengaturan, bookmark, riwayat, toast
│   ├── data/                # tipe data + registry surah
│   └── db/                  # skema SQLite + repository
├── assets/
│   ├── data/                # data surah & indeks pencarian (offline)
│   ├── fonts/LPMQ.ttf       # font Arab mushaf
│   └── images/              # ikon & splash
└── scripts/
    └── generate-icons.mjs   # regenerasi ikon aplikasi
```

## Regenerasi ikon

```bash
npm run icons:build
```

## Pemeriksaan kualitas

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

## Kredit

- Teks Arab & terjemahan: Kementerian Agama RI, melalui [Al-Quran-JSON-Indonesia-Kemenag](https://github.com/iqbalsyamhad/Al-Quran-JSON-Indonesia-Kemenag).
- Font Arab: LPMQ (Lajnah Pentashihan Mushaf Al-Qur’an).

## Lisensi

MIT — mengikuti lisensi proyek Al-Qur’an.

# V-Quran

Aplikasi Al-Qur'an digital Bahasa Indonesia untuk Android & iOS, dibangun dengan **Expo SDK 58**, **React Native 0.88**, **Expo Router**, dan **TypeScript**. Seluruh teks Arab dan terjemahan (data Kemenag RI) sudah dibundel dan tersedia offline.

## Fitur

- **114 surah & 6.236 ayat** — teks Arab (font LPMQ) dan terjemahan Kemenag RI.
- **Pencarian global** — cari terjemahan ayat atau nama/arti surah tanpa koneksi.
- **Penanda bacaan** — posisi terakhir dibaca otomatis tersimpan dan muncul di beranda.
- **Ayat tersimpan** — simpan ayat favorit, salin, dan bagikan.
- **Murottal** — streaming audio per ayat (Mishary Alafasy, Abdul Basit, Al-Husary, Al-Minshawi) dengan lanjut otomatis ke ayat berikutnya.
- **Nyaman dibaca** — tema terang/gelap/sistem, ukuran teks Arab yang bisa diatur, dan opsi menyembunyikan terjemahan.
- **Sepenuhnya offline** untuk teks; hanya audio yang membutuhkan internet.

## Penyimpanan data

- **SQLite** (`expo-sqlite`) — bookmark, posisi bacaan per surah, dan riwayat baca.
- **AsyncStorage** — preferensi tampilan (tema, ukuran teks, qari).
- Data lama dari versi AsyncStorage dimigrasikan otomatis saat pertama dibuka.

## Menjalankan

Prasyarat: Node.js 20+ dan aplikasi **Expo Go** di ponsel (Android/iOS), atau emulator/simulator.

```bash
npm install
npx expo start
```

Pindai QR code dengan Expo Go, atau tekan `a` untuk emulator Android / `i` untuk iOS Simulator. Untuk versi web:

```bash
npx expo start --web
```

## Build aplikasi

Gunakan EAS Build (tanpa perlu Android Studio/Xcode). Konfigurasi profil build sudah tersedia di [`eas.json`](./eas.json).

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview     # APK untuk dicoba
npx eas-cli@latest build --platform android --profile production  # AAB untuk Play Store
npx eas-cli@latest build --platform ios --profile production      # butuh akun Apple Developer
```

Ikuti panduan [Expo Build](https://docs.expo.dev/build/introduction/) untuk konfigurasi akun dan kredensial.

## Struktur proyek

```
.
├── src/
│   ├── app/                 # rute Expo Router
│   │   ├── (tabs)/          # Surah, Cari, Tersimpan, Setelan
│   │   └── surah/[id].tsx   # halaman baca surah
│   ├── components/          # komponen UI (kartu ayat, daftar surah, dll.)
│   ├── constants/           # tema, daftar qari, util teks
│   ├── contexts/            # pengaturan, bookmark, last-read, toast
│   ├── data/                # tipe data + registry surah
│   └── db/                  # skema SQLite + repository
├── assets/
│   ├── data/                # data surah & indeks pencarian (offline)
│   ├── fonts/LPMQ.ttf       # font Arab mushaf
│   └── images/              # ikon & splash
└── scripts/
    └── generate-icons.mjs   # regenerasi ikon aplikasi
```

### Regenerasi ikon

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
- Audio murottal: [everyayah.com](https://everyayah.com).
- Font Arab: LPMQ (Lajnah Pentashihan Mushaf Al-Qur'an).

## Lisensi

MIT — mengikuti lisensi proyek V-Quran.

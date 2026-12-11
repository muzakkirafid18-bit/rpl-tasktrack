# RPL TaskTrack — Study Tracker & Manajemen Tugas (SMK RPL)

Aplikasi Web PWA manajemen tugas dan *study tracker* khusus siswa SMK jurusan Rekayasa Perangkat Lunak (RPL).

Dibangun dengan **React 19 + Vite + Tailwind CSS v4 + WebGL 1 + LocalStorage**, mengusung estetika **Coldwater Arctic Nocturne** dengan hero jendela kaca berembun interaktif (plain WebGL 1, 4 custom fragment shaders), *kinetic typography*, dan dukungan penuh untuk layar HP maupun desktop.

- **Live Demo:** https://rpl-tasktrack.vercel.app

## Fitur Utama
- **Interactive WebGL 1 Fogged-Glass Hero:** Kaca berembun dengan tulisan di kaca (*"Tetap fokus."*), dapat diusap bersih dengan kursor/jari, tetesan air mengalir otomatis, dan berkabut kembali dalam 18 detik, terhubung langsung dengan jumlah tugas live & jam WIB.
- **Kinetic Typography & Arctic Frosted Glass Workspace:** Pita *dual-row kinetic marquee*, *staggered mask-reveal* judul, *slot-roll* CTA, dan kartu *frosted glass* di atas latar atmosfer aurora fjord.
- **Manajemen Tugas Lengkap (CRUD):** Judul, preset mata pelajaran SMK RPL (*Pemrograman Web, PBO, Basis Data, Pemrograman Mobile, PKK, Umum* + kelola mapel sendiri), deadline otomatis (*Terlambat / Hari ini / Mepet ≤ 2 hari*), prioritas (`Tinggi`, `Sedang`, `Rendah`), status (`Todo`, `Proses`, `Selesai`), catatan, serta tombol **Urungkan (Undo)** saat menghapus tugas.
- **Dua Mode Tampilan:** Mode **Daftar** dan **Papan Kanban** 3 kolom (`01 Todo`, `02 Proses`, `03 Selesai`) yang otomatis berubah menjadi tab ramah jempol di HP.
- **Offline-First LocalStorage + Backup JSON + PWA:** Tersimpan otomatis di browser, mendukung Export/Import JSON lintas perangkat, dan siap di-install ke layar utama HP (*Add to Home Screen*).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di laptop (atau lewat alamat Wi-Fi Network di HP).

## Menjalankan Unit Test & Production Build

```bash
npm test
npm run build
```

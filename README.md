# Website Informasi Kalender Akademik

- **Nama / NIM:** _(isi nama)_ / _(isi NIM)_
- **Nomor Absensi:** 18
- **Tema:** Website Informasi Kalender Akademik
- **Mata Kuliah:** Pemrograman Web 1 – UAS Semester Ganjil 2026/2027, Universitas Pamulang Kampus Serang

## Deskripsi & Tujuan
Website untuk menampilkan jadwal perkuliahan, ujian, libur akademik, dan agenda penting kampus, serta memungkinkan mahasiswa mencatat agenda pribadi sebagai pengingat.

## Fitur Utama
- Halaman utama dengan HTML semantik dan navigasi (responsif, menu mobile)
- Kalender akademik dimuat via **AJAX** dari `data/kalender.json`
- Filter kategori, pencarian, dan detail agenda (jQuery)
- Formulir agenda pribadi dengan validasi (nama, email, telepon, dll.)
- Daftar agenda (tabel), hapus data, penyimpanan `localStorage`
- **Kelola agenda kampus:** tambah, edit, dan hapus agenda lewat form pop-up (validasi tanggal), tersimpan di `localStorage`, plus tombol reset ke data awal JSON
- Notifikasi sukses/error, tampilan desktop & smartphone

## Teknologi
HTML5, CSS3, JavaScript, jQuery 3.7.1, AJAX (`$.get`)

## Struktur Folder
```
kalender-akademik/
├── index.html
├── css/style.css
├── js/main.js          (JavaScript, DOM, event, validasi)
├── js/jquery-app.js    (jQuery & AJAX)
├── data/kalender.json
└── README.md
```

## Cara Menjalankan
AJAX tidak berjalan lewat `file://`. Gunakan salah satu:
1. VS Code → ekstensi **Live Server** → *Open with Live Server*, atau
2. `python -m http.server` lalu buka `http://localhost:8000`, atau
3. Publikasikan lewat **GitHub Pages** (Settings → Pages → branch `main`).

## Tautan
- Website: _(isi link GitHub Pages)_
- Video tutorial: _(isi link video)_

## Screenshot
_(tambahkan screenshot tampilan desktop & mobile)_

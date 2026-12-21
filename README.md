# Ruang Ujian — SMAN 66 Jakarta

Aplikasi ujian sekolah berbasis web. Halamannya HTML + JavaScript biasa (tanpa framework, tanpa proses build), dan seluruh data serta logikanya ada di Supabase.

## Isi repo

| Berkas | Fungsi |
|---|---|
| `ujian.html` | Halaman siswa. Siswa membuka tautan `ujian.html?k=<kode>`, masuk dengan NIS + kata sandi, lalu mengerjakan soal (simpan otomatis, sensor kecurangan). |
| `panel.html` | Panel admin, guru, dan proktor: bank soal, daftar ujian, monitor, laporan, akun. |
| `beban.html` | Uji beban: mensimulasikan 900 siswa sekaligus. Hanya untuk pengujian. |
| `*.js` | Tambahan fitur yang dimuat setelah halaman utama (lihat [Urutan skrip](#urutan-skrip)). |
| `.github/workflows/jaga-aktif.yml` | Menyapa database dua kali sehari (06.07 dan 18.07 WIB) agar proyek Supabase tidak tertidur. |

## Menyiapkan

1. **Supabase.** Alamat proyek dan *anon key* ditulis langsung di `SB_URL`/`SB_KEY` (`panel.html`, `ujian.html`, `beban.html`) dan di `jaga-aktif.yml`. Bila memakai proyek Supabase lain, ganti keempatnya.
2. **Fungsi database.** Semua aksi memanggil fungsi RPC Supabase (`p_...`) dan edge function `ai-soal` (untuk impor/asisten AI, memakai OpenAI). SQL fungsi-fungsi ini **belum ada di repo ini**; ambil dari proyek Supabase yang sedang dipakai.
3. **Hosting.** Unggah semua berkas ke hosting statis apa pun (GitHub Pages, Netlify, server sekolah). Tidak ada langkah build. `panel.html` dan `ujian.html` harus berada di folder yang sama, karena panel membuat tautan ujian siswa dari alamat `ujian.html` di sebelahnya (`URL_UJIAN`).
4. **Mencoba di komputer sendiri.** Jalankan server statis di folder repo, misalnya `python3 -m http.server 8000`, lalu buka `http://localhost:8000/panel.html`.

## Peran

| Peran | Masuk lewat | Bisa apa |
|---|---|---|
| **Admin** | `panel.html` | Semua fitur guru, ditambah kelola akun Siswa dan Guru, Mapel, dan menu Perawatan (unduh cadangan data, simulasi 900 siswa). |
| **Guru** | `panel.html` | Bank soal (termasuk impor Word/PDF dengan AI), membuat dan membuka ujian, monitor, laporan. Hanya untuk mapel yang ditugaskan. |
| **Proktor** (pengawas) | `panel.html` | Akun proktor khusus, atau guru yang ditugaskan mengawasi. Mengawasi kelas yang ditugaskan (kosong = semua kelas): reset login, tambah waktu, reset pelanggaran, buka/tutup ujian. |
| **Siswa** | `ujian.html?k=<kode>` | Mengerjakan ujian dengan NIS + kata sandi. |

Akun siswa dan guru bisa ditambahkan sekaligus dengan menempel dari Excel di menu Siswa/Guru.

## Urutan skrip

Berkas `.js` tambahan memperluas halaman dengan **menimpa fungsi global** (`rpc`, `tampilApp`, `tabMonitor`, `hlmDaftarUjian`, dan lain-lain). Banyak di antaranya membungkus versi sebelumnya, jadi **urutan muat menentukan hasil**. Jangan ubah urutan ini tanpa memeriksa ketergantungannya.

`panel.html` (setelah skrip utama):

1. `ai.js` — Papan Rumus, Asisten AI, impor soal dari Word/PDF
2. `tabel.js` — tabel di soal (`| a | b |`)
3. `monitor.js` — monitor per kelas (mengganti `tabMonitor` sepenuhnya, jadi harus sebelum skrip yang membungkusnya)
4. `jenis.js` — jenis ujian, semester, tahun ajaran
5. `proktor.js` — peran proktor (mengganti `tampilApp` sepenuhnya)
6. `aksi.js` — cari siswa bermasalah, izinkan lanjut, akun per orang
7. `perawatan.js` — menu Perawatan admin (membungkus `tampilApp`, jadi harus setelah `proktor.js`)
8. `gambar.js` — kompres gambar soal
9. `radar.js` — Radar Leak: skor risiko dan pengiriman ulang yang aman
10. `tema.js` — logo dan warna sekolah (paling akhir)

`ujian.html` (setelah skrip utama):

1. `tabel.js`
2. `waktu.js` — sisa waktu selalu diselaraskan dengan server
3. `gambar.js` — ketuk gambar untuk memperbesar
4. `radar.js` — antrean jawaban saat sinyal putus
5. `tema.js`

Saat menambah fitur baru, buat berkas `.js` baru, bungkus fungsi yang ada (`const xAsli = x; x = function(){ ... xAsli(...) }`), lalu tambahkan `<script>` di posisi yang tepat.

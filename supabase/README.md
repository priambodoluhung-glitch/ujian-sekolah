# Backend Supabase Ujian Sekolah

Folder ini berisi salinan logika server dari proyek Supabase `ujian-sekolah` agar bisa disimpan di Git dan dibangun ulang. Diekspor pada 2026-12-21.

## Isi

- `schema.sql`: ekstensi, sequence, tabel, constraint, index, dan pengaktifan RLS.
- `database/functions/*.sql`: 99 fungsi `public` (RPC dan helper `_...`), satu file per nama fungsi. Setiap file memuat semua overload dengan nama itu.
- `database/triggers.sql`: trigger `log_append_only` pada `log_pelanggaran`.
- `functions/ai-soal/index.ts`: edge function `ai-soal` (membuat soal, merapikan rumus, dan mengimpor naskah lewat OpenAI).

## Urutan memasang ulang

1. Jalankan `schema.sql`.
2. Jalankan semua file di `database/functions/`.
3. Jalankan `database/triggers.sql`.
4. Deploy edge function: `supabase functions deploy ai-soal --no-verify-jwt`.

## Rahasia dan konfigurasi (tidak ada di repo)

- `OPENAI_API_KEY` wajib diset sebagai secret di Supabase (`supabase secrets set OPENAI_API_KEY=...`). Opsional: `OPENAI_MODEL` (default `gpt-4o-mini`).
- `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` disediakan otomatis oleh Supabase untuk edge function.
- Kata sandi akun, token sesi, dan isi tabel data tidak diekspor. Folder ini hanya berisi struktur dan logika.

## Model keamanan

- Semua tabel mengaktifkan RLS dan tidak punya policy. Akses data hanya lewat fungsi RPC `SECURITY DEFINER`, yang memeriksa token sesi (`sesi`) dan peran (`admin`, `guru`, `siswa`, `proktor`).
- `log_pelanggaran` bersifat append-only lewat trigger.

## Batasan ekspor

- Grant EXECUTE pada fungsi, konfigurasi Auth, Storage, Supabase Vault, dan pengaturan dashboard tidak ikut diekspor.
- Skema diekspor dari katalog database dan belum diuji dengan memasangnya ke database kosong. Periksa ulang sebelum dipakai untuk pemulihan.
- Database juga memiliki `pg_stat_statements` dan `supabase_vault`. Keduanya tidak dibutuhkan oleh skema dan tidak dibuat ulang di sini.

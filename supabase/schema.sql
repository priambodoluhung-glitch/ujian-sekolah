-- Skema database Ujian Sekolah (schema public)
-- Diekspor dari proyek Supabase ujian-sekolah pada 2026-12-21.
-- Urutan memasang ulang: schema.sql -> database/functions/*.sql -> database/triggers.sql
-- Tidak memuat data, kunci API, kata sandi, atau nilai rahasia apa pun.

-- Ekstensi yang dibutuhkan (pgcrypto untuk gen_random_bytes; Supabase menaruhnya di schema extensions)
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Sequence (dipakai oleh kolom integer/bigint dengan default nextval)
CREATE SEQUENCE IF NOT EXISTS public.mapel_id_seq;
CREATE SEQUENCE IF NOT EXISTS public.log_aksi_id_seq;
CREATE SEQUENCE IF NOT EXISTS public.ai_pakai_id_seq;
CREATE SEQUENCE IF NOT EXISTS public.log_pelanggaran_id_seq;

-- ---------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.akun (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  username text NOT NULL,
  nama text NOT NULL DEFAULT ''::text,
  peran text NOT NULL,
  kelas text DEFAULT ''::text,
  pw_hash text NOT NULL,
  dibuat timestamptz DEFAULT now(),
  nis text,
  aktif boolean NOT NULL DEFAULT true,
  sandi_awal text,
  CONSTRAINT akun_pkey PRIMARY KEY (id),
  CONSTRAINT akun_username_key UNIQUE (username),
  CONSTRAINT akun_nis_key UNIQUE (nis),
  CONSTRAINT akun_peran_check CHECK (peran = ANY (ARRAY['admin'::text, 'guru'::text, 'siswa'::text, 'proktor'::text]))
);

CREATE TABLE IF NOT EXISTS public.sesi (
  token uuid NOT NULL DEFAULT gen_random_uuid(),
  akun_id uuid NOT NULL,
  dibuat timestamptz DEFAULT now(),
  kedaluwarsa timestamptz NOT NULL DEFAULT (now() + '12:00:00'::interval),
  CONSTRAINT sesi_pkey PRIMARY KEY (token),
  CONSTRAINT sesi_akun_id_fkey FOREIGN KEY (akun_id) REFERENCES public.akun(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS sesi_akun_id_idx ON public.sesi USING btree (akun_id);

CREATE TABLE IF NOT EXISTS public.mapel (
  id integer NOT NULL DEFAULT nextval('public.mapel_id_seq'::regclass),
  nama text NOT NULL,
  CONSTRAINT mapel_pkey PRIMARY KEY (id),
  CONSTRAINT mapel_nama_key UNIQUE (nama)
);

CREATE TABLE IF NOT EXISTS public.guru_mapel (
  akun_id uuid NOT NULL,
  mapel_id integer NOT NULL,
  CONSTRAINT guru_mapel_pkey PRIMARY KEY (akun_id, mapel_id),
  CONSTRAINT guru_mapel_akun_id_fkey FOREIGN KEY (akun_id) REFERENCES public.akun(id) ON DELETE CASCADE,
  CONSTRAINT guru_mapel_mapel_id_fkey FOREIGN KEY (mapel_id) REFERENCES public.mapel(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.ujian (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  mapel_id integer NOT NULL,
  judul text NOT NULL,
  kelas text[] NOT NULL DEFAULT '{}'::text[],
  durasi integer NOT NULL DEFAULT 60,
  aktif boolean NOT NULL DEFAULT false,
  tampil_nilai boolean NOT NULL DEFAULT false,
  acak boolean NOT NULL DEFAULT true,
  dibuat_oleh uuid,
  dibuat timestamptz DEFAULT now(),
  tingkat text NOT NULL DEFAULT 'sedang'::text,
  keamanan jsonb NOT NULL DEFAULT '{}'::jsonb,
  maks_pelanggaran integer NOT NULL DEFAULT 3,
  acak_opsi boolean NOT NULL DEFAULT true,
  buka timestamptz,
  tutup timestamptz,
  pengumuman text NOT NULL DEFAULT ''::text,
  paket integer NOT NULL DEFAULT 0,
  petunjuk text NOT NULL DEFAULT ''::text,
  jenis text NOT NULL DEFAULT ''::text,
  semester text NOT NULL DEFAULT ''::text,
  tahun_ajaran text NOT NULL DEFAULT ''::text,
  CONSTRAINT ujian_pkey PRIMARY KEY (id),
  CONSTRAINT ujian_tingkat_check CHECK (tingkat = ANY (ARRAY['ringan'::text, 'sedang'::text, 'ketat'::text, 'kustom'::text])),
  CONSTRAINT ujian_mapel_id_fkey FOREIGN KEY (mapel_id) REFERENCES public.mapel(id) ON DELETE CASCADE,
  CONSTRAINT ujian_dibuat_oleh_fkey FOREIGN KEY (dibuat_oleh) REFERENCES public.akun(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.soal (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ujian_id uuid NOT NULL,
  no integer NOT NULL,
  tipe text NOT NULL,
  teks text NOT NULL,
  opsi jsonb NOT NULL DEFAULT '[]'::jsonb,
  kunci jsonb NOT NULL,
  bobot numeric NOT NULL DEFAULT 1,
  materi text NOT NULL DEFAULT ''::text,
  grup uuid,
  grup_urut integer NOT NULL DEFAULT 0,
  bank_id uuid,
  pembahasan text NOT NULL DEFAULT ''::text,
  CONSTRAINT soal_pkey PRIMARY KEY (id),
  CONSTRAINT soal_tipe_check CHECK (tipe = ANY (ARRAY['pg'::text, 'pgk'::text, 'bs'::text])),
  CONSTRAINT soal_ujian_id_fkey FOREIGN KEY (ujian_id) REFERENCES public.ujian(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS soal_ujian_id_idx ON public.soal USING btree (ujian_id);

CREATE TABLE IF NOT EXISTS public.hasil (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ujian_id uuid NOT NULL,
  akun_id uuid NOT NULL,
  mulai timestamptz NOT NULL DEFAULT now(),
  selesai timestamptz,
  jawaban jsonb NOT NULL DEFAULT '{}'::jsonb,
  nilai numeric,
  status text NOT NULL DEFAULT 'mengerjakan'::text,
  pelanggaran integer NOT NULL DEFAULT 0,
  perangkat text,
  ip text,
  urutan jsonb NOT NULL DEFAULT '[]'::jsonb,
  tambahan_menit integer NOT NULL DEFAULT 0,
  ditahan boolean NOT NULL DEFAULT false,
  terakhir_aktif timestamptz DEFAULT now(),
  alasan_selesai text,
  CONSTRAINT hasil_pkey PRIMARY KEY (id),
  CONSTRAINT hasil_ujian_akun_unik UNIQUE (ujian_id, akun_id),
  CONSTRAINT hasil_status_check CHECK (status = ANY (ARRAY['mengerjakan'::text, 'selesai'::text, 'dikeluarkan'::text])),
  CONSTRAINT hasil_ujian_id_fkey FOREIGN KEY (ujian_id) REFERENCES public.ujian(id) ON DELETE CASCADE,
  CONSTRAINT hasil_akun_id_fkey FOREIGN KEY (akun_id) REFERENCES public.akun(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.pengaturan (
  k text NOT NULL,
  v text,
  CONSTRAINT pengaturan_pkey PRIMARY KEY (k)
);

CREATE TABLE IF NOT EXISTS public.link_kelas (
  kode text NOT NULL DEFAULT encode(extensions.gen_random_bytes(8), 'hex'::text),
  ujian_id uuid NOT NULL,
  kelas text NOT NULL,
  dibuat timestamptz DEFAULT now(),
  CONSTRAINT link_kelas_pkey PRIMARY KEY (kode),
  CONSTRAINT link_kelas_ujian_id_kelas_key UNIQUE (ujian_id, kelas),
  CONSTRAINT link_kelas_ujian_id_fkey FOREIGN KEY (ujian_id) REFERENCES public.ujian(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.log_pelanggaran (
  id bigint NOT NULL DEFAULT nextval('public.log_pelanggaran_id_seq'::regclass),
  hasil_id uuid NOT NULL,
  waktu timestamptz NOT NULL DEFAULT now(),
  sensor text NOT NULL,
  risiko text NOT NULL DEFAULT 'sedang'::text,
  dihitung boolean NOT NULL DEFAULT true,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT log_pelanggaran_pkey PRIMARY KEY (id),
  CONSTRAINT log_pelanggaran_risiko_check CHECK (risiko = ANY (ARRAY['rendah'::text, 'sedang'::text, 'tinggi'::text])),
  CONSTRAINT log_pelanggaran_hasil_id_fkey FOREIGN KEY (hasil_id) REFERENCES public.hasil(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS log_pelanggaran_hasil_idx ON public.log_pelanggaran USING btree (hasil_id);
CREATE INDEX IF NOT EXISTS log_pelanggaran_hasil_waktu_idx ON public.log_pelanggaran USING btree (hasil_id, waktu DESC);

CREATE TABLE IF NOT EXISTS public.sensor (
  kode text NOT NULL,
  nama text NOT NULL,
  keterangan text NOT NULL,
  ringan boolean NOT NULL,
  sedang boolean NOT NULL,
  ketat boolean NOT NULL,
  dihitung boolean NOT NULL DEFAULT true,
  urut integer NOT NULL,
  CONSTRAINT sensor_pkey PRIMARY KEY (kode)
);

CREATE TABLE IF NOT EXISTS public.bank_soal (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  mapel_id integer NOT NULL,
  pemilik uuid,
  tipe text NOT NULL,
  teks text NOT NULL DEFAULT ''::text,
  materi text NOT NULL DEFAULT ''::text,
  opsi jsonb NOT NULL DEFAULT '[]'::jsonb,
  kunci jsonb,
  bobot numeric NOT NULL DEFAULT 1,
  bab text NOT NULL DEFAULT ''::text,
  subbab text NOT NULL DEFAULT ''::text,
  pembahasan text NOT NULL DEFAULT ''::text,
  grup uuid,
  grup_urut integer NOT NULL DEFAULT 0,
  dibuat timestamptz NOT NULL DEFAULT now(),
  diubah timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bank_soal_pkey PRIMARY KEY (id),
  CONSTRAINT bank_soal_tipe_check CHECK (tipe = ANY (ARRAY['pg'::text, 'pgk'::text, 'bs'::text])),
  CONSTRAINT bank_soal_mapel_id_fkey FOREIGN KEY (mapel_id) REFERENCES public.mapel(id) ON DELETE CASCADE,
  CONSTRAINT bank_soal_pemilik_fkey FOREIGN KEY (pemilik) REFERENCES public.akun(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS bank_soal_mapel ON public.bank_soal USING btree (mapel_id);

CREATE TABLE IF NOT EXISTS public.ai_pakai (
  id bigint NOT NULL DEFAULT nextval('public.ai_pakai_id_seq'::regclass),
  akun_id uuid NOT NULL,
  jenis text,
  waktu timestamptz DEFAULT now(),
  CONSTRAINT ai_pakai_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS ai_pakai_akun_waktu_idx ON public.ai_pakai USING btree (akun_id, waktu DESC);

CREATE TABLE IF NOT EXISTS public.log_aksi (
  id bigint NOT NULL DEFAULT nextval('public.log_aksi_id_seq'::regclass),
  waktu timestamptz NOT NULL DEFAULT now(),
  akun_id uuid,
  nama text,
  peran text,
  aksi text NOT NULL,
  ujian_id uuid,
  hasil_id uuid,
  siswa text,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT log_aksi_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.tugas_proktor (
  akun_id uuid NOT NULL,
  kelas text[] NOT NULL DEFAULT '{}'::text[],
  diubah timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tugas_proktor_pkey PRIMARY KEY (akun_id),
  CONSTRAINT tugas_proktor_akun_id_fkey FOREIGN KEY (akun_id) REFERENCES public.akun(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------
-- Row Level Security
-- Semua tabel mengaktifkan RLS dan TIDAK memiliki policy.
-- Akses data dilakukan lewat fungsi RPC (SECURITY DEFINER) di database/functions/.
-- ---------------------------------------------------------------
ALTER TABLE public.akun ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sesi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mapel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guru_mapel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ujian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hasil ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengaturan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.link_kelas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_pelanggaran ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_pakai ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_aksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tugas_proktor ENABLE ROW LEVEL SECURITY;

-- Trigger database Ujian Sekolah.
-- Dipasang setelah database/functions/*.sql karena memanggil tolak_ubah_log().

-- Log pelanggaran bersifat append-only: UPDATE dan DELETE ditolak.
DROP TRIGGER IF EXISTS log_append_only ON public.log_pelanggaran;
CREATE TRIGGER log_append_only
  BEFORE DELETE OR UPDATE ON public.log_pelanggaran
  FOR EACH ROW EXECUTE FUNCTION public.tolak_ubah_log();

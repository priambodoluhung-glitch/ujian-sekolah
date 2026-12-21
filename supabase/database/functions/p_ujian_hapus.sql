-- p_ujian_hapus(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.p_ujian_hapus(p_token uuid, p_ujian uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not _boleh_ujian(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  if exists(select 1 from hasil where ujian_id=p_ujian) and a.peran <> 'admin' then raise exception 'SUDAH_ADA_PESERTA'; end if;
  alter table log_pelanggaran disable trigger log_append_only;
  delete from log_pelanggaran where hasil_id in (select id from hasil where ujian_id=p_ujian);
  alter table log_pelanggaran enable trigger log_append_only;
  delete from hasil where ujian_id=p_ujian; delete from soal where ujian_id=p_ujian; delete from ujian where id=p_ujian;
end $function$;

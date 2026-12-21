-- p_ujian_aktif(p_token uuid, p_ujian uuid, p_aktif boolean)
CREATE OR REPLACE FUNCTION public.p_ujian_aktif(p_token uuid, p_ujian uuid, p_aktif boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not (_boleh_ujian(a, p_ujian) or cardinality(_proktor_kelas(a))=0) then raise exception 'AKSES_DITOLAK'; end if;
  update ujian set aktif = p_aktif where id = p_ujian;
  if not p_aktif then
    update hasil set status='selesai', selesai=now(), alasan_selesai='ditutup' where ujian_id=p_ujian and status='mengerjakan';
    perform _nilai(id) from hasil where ujian_id=p_ujian;
  end if;
  perform _catat(a, case when p_aktif then 'buka_ujian' else 'tutup_ujian' end, null, p_ujian);
end $function$;

-- _catat(a akun, p_aksi text, p_hasil uuid, p_ujian uuid, p_detail jsonb)
CREATE OR REPLACE FUNCTION public._catat(a akun, p_aksi text, p_hasil uuid, p_ujian uuid, p_detail jsonb DEFAULT '{}'::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  insert into log_aksi(akun_id,nama,peran,aksi,ujian_id,hasil_id,siswa,detail)
  values (a.id, a.nama, a.peran, p_aksi, coalesce(p_ujian,(select ujian_id from hasil where id=p_hasil)), p_hasil,
    (select k.nama||' ('||k.kelas||')' from hasil h join akun k on k.id=h.akun_id where h.id=p_hasil), p_detail);
end $function$;

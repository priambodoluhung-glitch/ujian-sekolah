-- _lanjut(p_hasil uuid, p_menit integer)
CREATE OR REPLACE FUNCTION public._lanjut(p_hasil uuid, p_menit integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare h hasil;
begin
  select * into h from hasil where id=p_hasil;
  update hasil set status='mengerjakan', selesai=null, nilai=null, alasan_selesai=null, perangkat=null,
    pelanggaran = case when h.status='dikeluarkan' then 0 else pelanggaran end where id=p_hasil;
  perform _tambah(p_hasil, greatest(p_menit,1));
end $function$;

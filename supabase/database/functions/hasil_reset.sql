-- hasil_reset(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.hasil_reset(p_token uuid, p_hasil uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token);
begin
  if not _boleh_mapel(a,(select u.mapel_id from hasil h join ujian u on u.id=h.ujian_id where h.id=p_hasil)) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  delete from hasil where id=p_hasil;
end $function$;

-- ujian_hapus(p_token uuid, p_id uuid)
CREATE OR REPLACE FUNCTION public.ujian_hapus(p_token uuid, p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token);
begin
  if not _boleh_mapel(a,(select mapel_id from ujian where id=p_id)) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  delete from ujian where id=p_id;
end $function$;

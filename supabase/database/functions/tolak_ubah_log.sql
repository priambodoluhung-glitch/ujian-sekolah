-- tolak_ubah_log()
CREATE OR REPLACE FUNCTION public.tolak_ubah_log()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
begin raise exception 'Log pelanggaran tidak boleh diubah atau dihapus'; end $function$;

-- mapel_simpan(p_token uuid, p_nama text)
CREATE OR REPLACE FUNCTION public.mapel_simpan(p_token uuid, p_nama text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin perform _wajib_admin(p_token); insert into mapel(nama) values(trim(p_nama)) on conflict do nothing; end $function$;

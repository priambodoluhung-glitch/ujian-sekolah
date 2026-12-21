-- mapel_hapus(p_token uuid, p_id integer)
CREATE OR REPLACE FUNCTION public.mapel_hapus(p_token uuid, p_id integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin perform _wajib_admin(p_token); delete from mapel where id=p_id; end $function$;

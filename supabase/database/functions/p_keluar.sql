-- p_keluar(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_keluar(p_token uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ delete from sesi where token = p_token; $function$;

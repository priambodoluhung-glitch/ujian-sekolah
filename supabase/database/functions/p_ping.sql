-- p_ping()
CREATE OR REPLACE FUNCTION public.p_ping()
 RETURNS text
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select 'hidup' $function$;

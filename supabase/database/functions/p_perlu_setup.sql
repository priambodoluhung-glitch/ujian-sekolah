-- p_perlu_setup()
CREATE OR REPLACE FUNCTION public.p_perlu_setup()
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select not exists(select 1 from akun where peran='admin'); $function$;

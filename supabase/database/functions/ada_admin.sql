-- ada_admin()
CREATE OR REPLACE FUNCTION public.ada_admin()
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select exists(select 1 from akun where peran='admin'); $function$;

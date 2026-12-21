-- _boleh_pantau(a akun, p_ujian uuid)
CREATE OR REPLACE FUNCTION public._boleh_pantau(a akun, p_ujian uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select _boleh_ujian(a, p_ujian) or _proktor_kelas(a) is not null $function$;

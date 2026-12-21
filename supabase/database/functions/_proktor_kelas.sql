-- _proktor_kelas(a akun)
CREATE OR REPLACE FUNCTION public._proktor_kelas(a akun)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when a.peran='proktor' then coalesce((select kelas from tugas_proktor where akun_id=a.id), '{}')
              when a.peran='guru' then (select kelas from tugas_proktor where akun_id=a.id) end $function$;

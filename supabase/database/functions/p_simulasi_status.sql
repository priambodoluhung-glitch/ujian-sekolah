-- p_simulasi_status()
CREATE OR REPLACE FUNCTION public.p_simulasi_status()
 RETURNS jsonb
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object('aktif', coalesce(bool_or(u.aktif),false),
    'akun',(select count(*) from akun where kelas='ZZ-BEBAN'))
  from ujian u where _ujian_sim(u.id) $function$;

-- keamanan_efektif(p_ujian uuid)
CREATE OR REPLACE FUNCTION public.keamanan_efektif(p_ujian uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(jsonb_object_agg(s.kode,
           coalesce((u.keamanan ->> s.kode)::boolean,
             case u.tingkat when 'ringan' then s.ringan when 'ketat' then s.ketat else s.sedang end)), '{}'::jsonb)
  from ujian u cross join sensor s where u.id = p_ujian
  group by u.id;
$function$;

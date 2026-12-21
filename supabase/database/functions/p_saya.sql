-- p_saya(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_saya(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  return jsonb_build_object('id',a.id,'nama',a.nama,'peran',a.peran,'tugas_proktor',to_jsonb(_proktor_kelas(a)),
    'mapel',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'nama',m.nama) order by m.nama),'[]')
             from mapel m where a.peran='admin' or exists(select 1 from guru_mapel g where g.mapel_id=m.id and g.akun_id=a.id)));
end $function$;

-- saya(p_token uuid)
CREATE OR REPLACE FUNCTION public.saya(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  return jsonb_build_object('id',a.id,'username',a.username,'nama',a.nama,'peran',a.peran,'kelas',a.kelas,
    'mapel', coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'nama',m.nama) order by m.nama)
       from mapel m where a.peran='admin' or m.id in (select mapel_id from guru_mapel where akun_id=a.id)),'[]'));
end $function$;

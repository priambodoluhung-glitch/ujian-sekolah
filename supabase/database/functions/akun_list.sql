-- akun_list(p_token uuid, p_peran text)
CREATE OR REPLACE FUNCTION public.akun_list(p_token uuid, p_peran text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  perform _wajib_admin(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id',k.id,'username',k.username,'nama',k.nama,'peran',k.peran,'kelas',k.kelas,
     'mapel',(select coalesce(jsonb_agg(m.nama order by m.nama),'[]') from guru_mapel g join mapel m on m.id=g.mapel_id where g.akun_id=k.id))
     order by k.kelas, k.nama) from akun k where k.peran=p_peran),'[]');
end $function$;

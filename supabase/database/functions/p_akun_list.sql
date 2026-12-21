-- p_akun_list(p_token uuid, p_peran text, p_kelas text)
CREATE OR REPLACE FUNCTION public.p_akun_list(p_token uuid, p_peran text, p_kelas text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id',k.id,'username',k.username,'nama',k.nama,'nis',k.nis,
           'kelas',k.kelas,'aktif',k.aktif,
           'mapel',(select coalesce(jsonb_agg(g.mapel_id),'[]') from guru_mapel g where g.akun_id=k.id))
           order by k.kelas, k.nama),'[]')
    from akun k where k.peran = p_peran and k.kelas is distinct from 'ZZ-BEBAN' and (p_kelas is null or k.kelas = p_kelas));
end $function$;

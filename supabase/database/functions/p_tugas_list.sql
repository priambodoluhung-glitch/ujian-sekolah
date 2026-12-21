-- p_tugas_list(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_tugas_list(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('akun_id',k.id,'nama',k.nama,'username',k.username,'peran',k.peran,'aktif',k.aktif,
     'kelas',coalesce(to_jsonb(t.kelas),'[]'::jsonb),'ditugaskan',t.akun_id is not null) order by k.peran desc, k.nama),'[]')
   from akun k left join tugas_proktor t on t.akun_id=k.id where k.peran in ('guru','proktor'));
end $function$;

-- p_akun_ubah(p_token uuid, p jsonb)
CREATE OR REPLACE FUNCTION public.p_akun_ubah(p_token uuid, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare a akun := _wajib_admin(p_token); id_ uuid := (p->>'id')::uuid; m jsonb;
begin
  if coalesce(p->>'sandi','') <> '' and length(p->>'sandi') < 6 then raise exception 'PASSWORD_MIN_6'; end if;
  update akun set nama = coalesce(nullif(trim(p->>'nama'),''), nama),
    kelas = case when p ? 'kelas' then trim(p->>'kelas') else kelas end,
    nis = case when p ? 'nis' then nullif(trim(p->>'nis'),'') else nis end,
    username = case when peran='siswa' and p ? 'nis' and nullif(trim(p->>'nis'),'') is not null then lower(trim(p->>'nis'))
                    when p ? 'username' and nullif(trim(p->>'username'),'') is not null then lower(trim(p->>'username')) else username end,
    pw_hash = case when coalesce(p->>'sandi','') <> '' then crypt(p->>'sandi', gen_salt('bf',8)) else pw_hash end
  where id = id_;
  if p ? 'mapel' then
    delete from guru_mapel where akun_id = id_;
    for m in select * from jsonb_array_elements(p->'mapel') loop
      insert into guru_mapel values (id_, (m#>>'{}')::int) on conflict do nothing;
    end loop;
  end if;
  if coalesce(p->>'sandi','') <> '' then delete from sesi where akun_id = id_; end if;
  return jsonb_build_object('ok',true);
end $function$;

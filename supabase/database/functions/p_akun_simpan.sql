-- p_akun_simpan(p_token uuid, p_baris jsonb)
CREATE OR REPLACE FUNCTION public.p_akun_simpan(p_token uuid, p_baris jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare a akun := _wajib_admin(p_token); b jsonb; id_ uuid; n int := 0; uname text; m jsonb;
begin
  for b in select * from jsonb_array_elements(p_baris) loop
    uname := lower(trim(coalesce(nullif(b->>'username',''), b->>'nis')));
    if uname is null or coalesce(b->>'nama','') = '' then continue; end if;
    insert into akun(username,nama,peran,kelas,nis,pw_hash)
    values (uname, trim(b->>'nama'), coalesce(b->>'peran','siswa'), coalesce(trim(b->>'kelas'),''), nullif(trim(b->>'nis'),''),
            case when coalesce(b->>'sandi','') <> '' then crypt(b->>'sandi', gen_salt('bf',8)) end)
    on conflict (username) do update set nama = excluded.nama, kelas = excluded.kelas, nis = excluded.nis,
      pw_hash = coalesce(excluded.pw_hash, akun.pw_hash)
    returning id into id_;
    if b ? 'mapel' then
      delete from guru_mapel where akun_id = id_;
      for m in select * from jsonb_array_elements(b->'mapel') loop
        insert into guru_mapel values (id_, (m#>>'{}')::int) on conflict do nothing;
      end loop;
    end if;
    n := n + 1;
  end loop;
  return jsonb_build_object('disimpan', n);
end $function$;

-- akun_simpan(p_token uuid, p_data jsonb)
CREATE OR REPLACE FUNCTION public.akun_simpan(p_token uuid, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r jsonb; v_id uuid; ok int:=0; gagal jsonb:='[]'; mn text; mid int; uname text;
begin
  perform _wajib_admin(p_token);
  for r in select * from jsonb_array_elements(p_data) loop
    begin
      uname := lower(trim(r->>'username'));
      if uname is null or uname='' then raise exception 'username kosong'; end if;
      if coalesce(r->>'peran','') not in ('admin','guru','siswa') then raise exception 'peran tidak valid'; end if;
      v_id := nullif(r->>'id','')::uuid;
      if v_id is null then
        if coalesce(length(r->>'password'),0)<4 then raise exception 'password minimal 4 karakter'; end if;
        insert into akun(username,nama,peran,kelas,pw_hash)
          values(uname,coalesce(r->>'nama',''),r->>'peran',coalesce(r->>'kelas',''),extensions.crypt(r->>'password',extensions.gen_salt('bf',6)))
          returning id into v_id;
      else
        update akun set username=uname, nama=coalesce(r->>'nama',nama), kelas=coalesce(r->>'kelas',kelas),
          pw_hash = case when coalesce(r->>'password','')<>'' then extensions.crypt(r->>'password',extensions.gen_salt('bf',6)) else pw_hash end
          where id=v_id;
      end if;
      if r ? 'mapel' then
        delete from guru_mapel where akun_id=v_id;
        for mn in select trim(x) from jsonb_array_elements_text(r->'mapel') x where trim(x)<>'' loop
          insert into mapel(nama) values(mn) on conflict(nama) do nothing;
          select id into mid from mapel where nama=mn;
          insert into guru_mapel values(v_id,mid) on conflict do nothing;
        end loop;
      end if;
      ok := ok+1;
    exception when others then
      gagal := gagal || jsonb_build_object('username',r->>'username','alasan',
        case when sqlstate='23505' then 'username sudah dipakai' else sqlerrm end);
    end;
  end loop;
  return jsonb_build_object('berhasil',ok,'gagal',gagal);
end $function$;

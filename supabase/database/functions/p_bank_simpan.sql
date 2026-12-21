-- p_bank_simpan(p_token uuid, p jsonb)
CREATE OR REPLACE FUNCTION public.p_bank_simpan(p_token uuid, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); m int := (p->>'mapel_id')::int; s jsonb; i int := 0; g uuid; ids uuid[] := '{}'; nid uuid; jml int;
begin
  if not _boleh_mapel(a,m) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  jml := jsonb_array_length(p->'soal');
  if jml = 0 then raise exception 'SOAL_KOSONG'; end if;
  g := case when jml > 1 then coalesce(nullif(p->>'grup','')::uuid, gen_random_uuid()) end;
  for s in select * from jsonb_array_elements(p->'soal') loop
    i := i + 1;
    if coalesce(s->>'tipe','') not in ('pg','pgk','bs') then raise exception 'TIPE_TIDAK_VALID'; end if;
    nid := nullif(s->>'id','')::uuid;
    if nid is not null and exists(select 1 from bank_soal where id=nid and mapel_id=m) then
      update bank_soal set tipe=s->>'tipe', teks=coalesce(s->>'teks',''), materi=coalesce(p->>'materi',s->>'materi',''),
        opsi=coalesce(s->'opsi','[]'), kunci=s->'kunci', bobot=coalesce((s->>'bobot')::numeric,1),
        bab=coalesce(p->>'bab',''), subbab=coalesce(p->>'subbab',''), pembahasan=coalesce(s->>'pembahasan',''),
        grup=g, grup_urut=i, diubah=now() where id=nid;
    else
      insert into bank_soal(mapel_id,pemilik,tipe,teks,materi,opsi,kunci,bobot,bab,subbab,pembahasan,grup,grup_urut)
      values (m,a.id,s->>'tipe',coalesce(s->>'teks',''),coalesce(p->>'materi',s->>'materi',''),coalesce(s->'opsi','[]'),s->'kunci',
              coalesce((s->>'bobot')::numeric,1),coalesce(p->>'bab',''),coalesce(p->>'subbab',''),coalesce(s->>'pembahasan',''),g,i)
      returning id into nid;
    end if;
    ids := ids || nid;
  end loop;
  if coalesce(p->>'grup','') <> '' then
    delete from bank_soal where grup=(p->>'grup')::uuid and mapel_id=m and not (id = any(ids));
  end if;
  return jsonb_build_object('ids', to_jsonb(ids), 'grup', g);
end $function$;

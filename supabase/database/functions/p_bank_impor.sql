-- p_bank_impor(p_token uuid, p_mapel integer, p_bab text, p_subbab text, p_soal jsonb)
CREATE OR REPLACE FUNCTION public.p_bank_impor(p_token uuid, p_mapel integer, p_bab text, p_subbab text, p_soal jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); s jsonb; n int := 0;
begin
  if not _boleh_mapel(a,p_mapel) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  for s in select * from jsonb_array_elements(p_soal) loop
    if coalesce(s->>'tipe','') not in ('pg','pgk','bs') then continue; end if;
    insert into bank_soal(mapel_id,pemilik,tipe,teks,materi,opsi,kunci,bobot,bab,subbab,pembahasan)
    values (p_mapel,a.id,s->>'tipe',coalesce(s->>'teks',''),coalesce(s->>'materi',''),coalesce(s->'opsi','[]'),s->'kunci',
            coalesce((s->>'bobot')::numeric,1),coalesce(nullif(s->>'bab',''),p_bab,''),coalesce(nullif(s->>'subbab',''),p_subbab,''),coalesce(s->>'pembahasan',''));
    n := n + 1;
  end loop;
  return jsonb_build_object('jumlah', n);
end $function$;

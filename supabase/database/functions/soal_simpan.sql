-- soal_simpan(p_token uuid, p_ujian uuid, p_soal jsonb)
CREATE OR REPLACE FUNCTION public.soal_simpan(p_token uuid, p_ujian uuid, p_soal jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token); r jsonb; i int:=0; keep uuid[] := '{}'; v uuid;
begin
  if not _boleh_mapel(a,(select mapel_id from ujian where id=p_ujian)) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  for r in select * from jsonb_array_elements(p_soal) loop
    i := i+1;
    v := nullif(r->>'id','')::uuid;
    if v is not null and exists(select 1 from soal where id=v and ujian_id=p_ujian) then
      update soal set no=i, tipe=r->>'tipe', teks=r->>'teks', opsi=coalesce(r->'opsi','[]'), kunci=r->'kunci', bobot=coalesce((r->>'bobot')::numeric,1) where id=v;
    else
      insert into soal(ujian_id,no,tipe,teks,opsi,kunci,bobot)
      values(p_ujian,i,r->>'tipe',r->>'teks',coalesce(r->'opsi','[]'),r->'kunci',coalesce((r->>'bobot')::numeric,1)) returning id into v;
    end if;
    keep := keep || v;
  end loop;
  delete from soal where ujian_id=p_ujian and not (id = any(keep));
  update hasil set nilai=_nilai(p_ujian,jawaban) where ujian_id=p_ujian and selesai is not null;
  return i;
end $function$;

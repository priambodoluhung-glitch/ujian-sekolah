-- p_soal_simpan(p_token uuid, p_ujian uuid, p_soal jsonb)
CREATE OR REPLACE FUNCTION public.p_soal_simpan(p_token uuid, p_ujian uuid, p_soal jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); s jsonb; i int := 0;
begin
  if not _boleh_ujian(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  if exists(select 1 from hasil where ujian_id=p_ujian) then raise exception 'SOAL_TERKUNCI_SUDAH_ADA_PESERTA'; end if;
  delete from soal where ujian_id = p_ujian;
  for s in select * from jsonb_array_elements(p_soal) loop
    i := i + 1;
    insert into soal(ujian_id,no,tipe,teks,opsi,kunci,bobot)
    values (p_ujian, i, s->>'tipe', s->>'teks', coalesce(s->'opsi','[]'), s->'kunci', coalesce((s->>'bobot')::numeric,1));
  end loop;
  return jsonb_build_object('jumlah', i);
end $function$;

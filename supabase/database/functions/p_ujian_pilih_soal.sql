-- p_ujian_pilih_soal(p_token uuid, p_ujian uuid, p_ids uuid[])
CREATE OR REPLACE FUNCTION public.p_ujian_pilih_soal(p_token uuid, p_ujian uuid, p_ids uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian; i int := 0; b bank_soal;
begin
  if not _boleh_ujian(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  select * into u from ujian where id=p_ujian;
  if exists(select 1 from hasil where ujian_id=p_ujian) then raise exception 'SOAL_TERKUNCI_SUDAH_ADA_PESERTA'; end if;
  if exists(select 1 from bank_soal where id=any(p_ids) and mapel_id<>u.mapel_id) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  delete from soal where ujian_id=p_ujian;
  for b in select * from bank_soal where mapel_id=u.mapel_id and
             (id=any(p_ids) or grup in (select grup from bank_soal where id=any(p_ids) and grup is not null))
           order by bab, subbab, dibuat, grup, grup_urut loop
    i := i + 1;
    insert into soal(ujian_id,no,tipe,teks,opsi,kunci,bobot,materi,grup,grup_urut,bank_id,pembahasan)
    values (p_ujian,i,b.tipe,b.teks,b.opsi,b.kunci,b.bobot,b.materi,b.grup,b.grup_urut,b.id,b.pembahasan);
  end loop;
  return jsonb_build_object('jumlah', i);
end $function$;

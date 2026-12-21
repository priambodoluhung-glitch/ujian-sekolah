-- p_bank_list(p_token uuid, p_mapel integer)
CREATE OR REPLACE FUNCTION public.p_bank_list(p_token uuid, p_mapel integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not _boleh_mapel(a,p_mapel) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  return (select coalesce(jsonb_agg(to_jsonb(b) || jsonb_build_object('pemilik_nama',k.nama,
            'dipakai',(select count(distinct s.ujian_id) from soal s where s.bank_id=b.id))
          order by b.bab, b.subbab, b.dibuat, b.grup_urut),'[]')
          from bank_soal b left join akun k on k.id=b.pemilik where b.mapel_id=p_mapel);
end $function$;

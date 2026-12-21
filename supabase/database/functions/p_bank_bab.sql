-- p_bank_bab(p_token uuid, p_ids uuid[], p_bab text, p_subbab text)
CREATE OR REPLACE FUNCTION public.p_bank_bab(p_token uuid, p_ids uuid[], p_bab text, p_subbab text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); n int;
begin
  if exists(select 1 from bank_soal where id=any(p_ids) and not _boleh_mapel(a,mapel_id)) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  update bank_soal set bab=coalesce(p_bab,''), subbab=coalesce(p_subbab,''), diubah=now()
   where id=any(p_ids) or grup in (select grup from bank_soal where id=any(p_ids) and grup is not null);
  get diagnostics n = row_count;
  return jsonb_build_object('diubah', n);
end $function$;

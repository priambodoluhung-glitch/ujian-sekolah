-- soal_list(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.soal_list(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token);
begin
  if not _boleh_mapel(a,(select mapel_id from ujian where id=p_ujian)) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'no',no,'tipe',tipe,'teks',teks,'opsi',opsi,'kunci',kunci,'bobot',bobot) order by no)
    from soal where ujian_id=p_ujian),'[]');
end $function$;

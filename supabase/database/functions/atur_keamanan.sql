-- atur_keamanan(p_token uuid, p_ujian uuid, p_tingkat text, p_sensor text, p_aktif boolean, p_maks integer)
CREATE OR REPLACE FUNCTION public.atur_keamanan(p_token uuid, p_ujian uuid, p_tingkat text DEFAULT NULL::text, p_sensor text DEFAULT NULL::text, p_aktif boolean DEFAULT NULL::boolean, p_maks integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  if p_tingkat is not null then
    update ujian set tingkat = p_tingkat, keamanan = '{}'::jsonb where id = p_ujian;
  end if;
  if p_sensor is not null then
    if not exists (select 1 from sensor where kode = p_sensor) then raise exception 'SENSOR_TIDAK_DIKENAL'; end if;
    update ujian set keamanan = keamanan || jsonb_build_object(p_sensor, p_aktif),
      tingkat = case when tingkat = 'kustom' then 'kustom' else tingkat end where id = p_ujian;
  end if;
  if p_maks is not null then update ujian set maks_pelanggaran = greatest(1, p_maks) where id = p_ujian; end if;
  return daftar_sensor(p_token, p_ujian);
end $function$;

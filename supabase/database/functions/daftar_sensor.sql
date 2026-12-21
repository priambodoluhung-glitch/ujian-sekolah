-- daftar_sensor(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.daftar_sensor(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian; k jsonb;
begin
  if not _boleh_ujian(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  select * into u from ujian where id = p_ujian;
  k := keamanan_efektif(p_ujian);
  return jsonb_build_object('tingkat', u.tingkat, 'diubah', u.keamanan <> '{}'::jsonb,
    'maks_pelanggaran', u.maks_pelanggaran, 'bisa_ubah', a.peran = 'admin',
    'sensor', (select jsonb_agg(jsonb_build_object('kode', kode, 'nama', nama, 'keterangan', keterangan,
                 'aktif', (k->>kode)::boolean, 'ringan', ringan, 'sedang', sedang, 'ketat', ketat) order by urut)
               from sensor where urut < 99));
end $function$;

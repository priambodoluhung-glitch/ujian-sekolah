-- p_cadangan(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_cadangan(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token); sim uuid[];
begin
  select coalesce(array_agg(distinct ujian_id),'{}') into sim from link_kelas where kelas='ZZ-BEBAN';
  perform _catat(a, 'unduh_cadangan', null, null, '{}'::jsonb);
  return jsonb_build_object(
    'dibuat', now(), 'versi', 1,
    'mapel', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from mapel x),
    'akun', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from akun x where x.kelas is distinct from 'ZZ-BEBAN'),
    'guru_mapel', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from guru_mapel x),
    'tugas_proktor', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from tugas_proktor x),
    'ujian', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from ujian x where not x.id = any(sim)),
    'soal', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from soal x where not x.ujian_id = any(sim)),
    'link_kelas', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from link_kelas x where x.kelas<>'ZZ-BEBAN'),
    'hasil', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from hasil x where not x.ujian_id = any(sim)),
    'bank_soal', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from bank_soal x),
    'pengaturan', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from pengaturan x),
    'sensor', (select coalesce(jsonb_agg(to_jsonb(x)),'[]') from sensor x));
end $function$;

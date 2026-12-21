-- p_log_aksi(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_log_aksi(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('waktu',l.waktu,'nama',l.nama,'peran',l.peran,'aksi',l.aksi,
     'siswa',l.siswa,'ujian',(select judul from ujian where id=l.ujian_id),'detail',l.detail) order by l.waktu desc),'[]')
   from (select * from log_aksi order by waktu desc limit 300) l);
end $function$;

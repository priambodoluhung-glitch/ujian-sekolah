-- p_riwayat(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_riwayat(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  return (select coalesce(jsonb_agg(r order by (r->>'dikeluarkan')::int desc, (r->>'pelanggaran')::int desc),'[]') from (
    select jsonb_build_object('nama',k.nama,'nis',k.nis,'kelas',k.kelas,
      'ujian', count(distinct h.id),
      'pelanggaran', count(l.id) filter (where l.dihitung),
      'dikeluarkan', count(distinct h.id) filter (where h.status='dikeluarkan'),
      'ditahan', count(distinct h.id) filter (where h.ditahan),
      'reset', count(l.id) filter (where l.sensor='reset_admin'),
      'sensor', (select coalesce(jsonb_object_agg(s, c),'{}') from (select l2.sensor s, count(*) c from log_pelanggaran l2 join hasil h2 on h2.id=l2.hasil_id
                  where h2.akun_id=k.id and l2.dihitung and _boleh_ujian(a,h2.ujian_id) group by l2.sensor) z),
      'terakhir', max(l.waktu)) r
    from akun k join hasil h on h.akun_id=k.id and _boleh_ujian(a,h.ujian_id)
    left join log_pelanggaran l on l.hasil_id=h.id
    group by k.id having count(l.id) > 0) t);
end $function$;

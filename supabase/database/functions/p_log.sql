-- p_log(p_token uuid, p_ujian uuid, p_kelas text, p_sensor text, p_dari date, p_batas integer)
CREATE OR REPLACE FUNCTION public.p_log(p_token uuid, p_ujian uuid DEFAULT NULL::uuid, p_kelas text DEFAULT NULL::text, p_sensor text DEFAULT NULL::text, p_dari date DEFAULT NULL::date, p_batas integer DEFAULT 500)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('waktu',l.waktu,'nama',k.nama,'nis',k.nis,'kelas',k.kelas,
      'ujian',u.judul,'sensor',l.sensor,'risiko',l.risiko,'dihitung',l.dihitung,'detail',l.detail) order by l.waktu desc),'[]')
    from (select l.* from log_pelanggaran l join hasil h on h.id=l.hasil_id join akun k on k.id=h.akun_id
          where _boleh_ujian(a,h.ujian_id) and (p_ujian is null or h.ujian_id=p_ujian) and (p_kelas is null or k.kelas=p_kelas)
            and (p_sensor is null or l.sensor=p_sensor) and (p_dari is null or l.waktu >= p_dari)
          order by l.waktu desc limit least(greatest(p_batas,1),2000)) l
    join hasil h on h.id=l.hasil_id join akun k on k.id=h.akun_id join ujian u on u.id=h.ujian_id);
end $function$;

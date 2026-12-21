-- p_ujian_list(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_ujian_list(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'judul',u.judul,'mapel',m.nama,'mapel_id',u.mapel_id,
      'aktif',u.aktif,'durasi',u.durasi,'tingkat',u.tingkat,'diubah',u.keamanan<>'{}'::jsonb,
      'jenis',u.jenis,'semester',u.semester,'tahun_ajaran',u.tahun_ajaran,
      'soal',(select count(*) from soal s where s.ujian_id=u.id),
      'link',(select count(*) from link_kelas l where l.ujian_id=u.id),
      'peserta',(select count(*) from hasil h where h.ujian_id=u.id),
      'mengerjakan',(select count(*) from hasil h where h.ujian_id=u.id and h.status='mengerjakan'),
      'dibuat',u.dibuat) order by u.aktif desc, u.dibuat desc),'[]')
    from ujian u join mapel m on m.id=u.mapel_id where _boleh_pantau(a, u.id) and not _ujian_sim(u.id));
end $function$;

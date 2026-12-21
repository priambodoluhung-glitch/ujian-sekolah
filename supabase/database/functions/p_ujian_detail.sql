-- p_ujian_detail(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.p_ujian_detail(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian;
begin
  if not _boleh_pantau(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  select * into u from ujian where id = p_ujian;
  if not _boleh_ujian(a, p_ujian) then
    return jsonb_build_object('id',u.id,'judul',u.judul,'aktif',u.aktif,'durasi',u.durasi,'mapel_id',u.mapel_id,
      'jenis',u.jenis,'semester',u.semester,'tahun_ajaran',u.tahun_ajaran,'proktor',true,
      'boleh_buka', cardinality(_proktor_kelas(a))=0,
      'soal',(select coalesce(jsonb_agg(jsonb_build_object('id',s.id)),'[]') from soal s where s.ujian_id=p_ujian),
      'link',(select coalesce(jsonb_agg(jsonb_build_object('kelas',l.kelas)),'[]') from link_kelas l where l.ujian_id=p_ujian));
  end if;
  return to_jsonb(u) - 'keamanan' || jsonb_build_object(
    'soal',(select coalesce(jsonb_agg(to_jsonb(s) order by s.no),'[]') from soal s where s.ujian_id=p_ujian),
    'link',(select coalesce(jsonb_agg(jsonb_build_object('kode',l.kode,'kelas',l.kelas,
              'peserta',(select count(*) from hasil h join akun k on k.id=h.akun_id where h.ujian_id=p_ujian and k.kelas=l.kelas)) order by l.kelas),'[]')
            from link_kelas l where l.ujian_id=p_ujian),
    'keamanan_panel', daftar_sensor(p_token, p_ujian));
end $function$;

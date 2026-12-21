-- ujian_list(p_token uuid)
CREATE OR REPLACE FUNCTION public.ujian_list(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'mapel_id',u.mapel_id,'mapel',m.nama,'judul',u.judul,'kelas',u.kelas,
     'durasi',u.durasi,'aktif',u.aktif,'tampil_nilai',u.tampil_nilai,'acak',u.acak,
     'jml_soal',(select count(*) from soal where ujian_id=u.id),
     'jml_selesai',(select count(*) from hasil where ujian_id=u.id and selesai is not null),
     'jml_mengerjakan',(select count(*) from hasil where ujian_id=u.id and selesai is null)) order by u.dibuat desc)
   from ujian u join mapel m on m.id=u.mapel_id where _boleh_mapel(a,u.mapel_id)),'[]');
end $function$;

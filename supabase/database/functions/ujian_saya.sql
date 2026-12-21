-- ujian_saya(p_token uuid)
CREATE OR REPLACE FUNCTION public.ujian_saya(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id',u.id,'judul',u.judul,'mapel',m.nama,'durasi',u.durasi,
     'jml_soal',(select count(*) from soal where ujian_id=u.id),
     'status', case when h.id is null then 'belum' when h.selesai is null then 'mengerjakan' else 'selesai' end,
     'nilai', case when u.tampil_nilai and h.selesai is not null then h.nilai end,
     'tampil_nilai',u.tampil_nilai) order by m.nama,u.judul)
   from ujian u join mapel m on m.id=u.mapel_id
   left join hasil h on h.ujian_id=u.id and h.akun_id=a.id
   where u.aktif and a.kelas = any(u.kelas)),'[]');
end $function$;

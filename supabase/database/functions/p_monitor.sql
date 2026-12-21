-- p_monitor(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.p_monitor(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian; pk text[] := _proktor_kelas(a); penuh boolean;
begin
  if not _boleh_pantau(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  penuh := _boleh_ujian(a, p_ujian);
  select * into u from ujian where id = p_ujian;
  return jsonb_build_object('admin', a.peran='admin', 'proktor', pk is not null, 'kelas_tugas', to_jsonb(pk),
   'maks', u.maks_pelanggaran, 'jumlah_soal',(select count(*) from soal where ujian_id=p_ujian),
   'peserta',(select coalesce(jsonb_agg(jsonb_build_object('hasil_id',h.id,'nama',k.nama,'nis',k.nis,'kelas',k.kelas,
      'status',h.status,'pelanggaran',h.pelanggaran,'nilai',h.nilai,'ditahan',h.ditahan,'alasan',h.alasan_selesai,'radar',case when h.status='mengerjakan' then _radar(h.id) else 0 end,
      'terjawab',(select count(*) from jsonb_object_keys(h.jawaban)),
      'durasi_detik', extract(epoch from (coalesce(h.selesai, now()) - h.mulai))::int,
      'sisa_detik', greatest(0, extract(epoch from (h.mulai + make_interval(mins=>u.durasi+h.tambahan_menit) - now()))::int),
      'online', h.terakhir_aktif > now() - interval '2 minutes',
      'log',(select coalesce(jsonb_agg(jsonb_build_object('waktu',l.waktu,'sensor',l.sensor,'dihitung',l.dihitung) order by l.waktu desc),'[]')
             from (select * from log_pelanggaran where hasil_id=h.id order by waktu desc limit 5) l)
     ) order by k.kelas, k.nama),'[]')
     from hasil h join akun k on k.id=h.akun_id where h.ujian_id=p_ujian
       and (penuh or cardinality(pk)=0 or k.kelas = any(pk))));
end $function$;

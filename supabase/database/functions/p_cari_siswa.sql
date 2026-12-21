-- p_cari_siswa(p_token uuid, p_q text)
CREATE OR REPLACE FUNCTION public.p_cari_siswa(p_token uuid, p_q text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); q text := trim(coalesce(p_q,''));
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  if length(q) < 2 then return '[]'; end if;
  return (select coalesce(jsonb_agg(x order by x->>'urut' desc),'[]') from (
    select jsonb_build_object('hasil_id',h.id,'nama',k.nama,'nis',k.nis,'kelas',k.kelas,'ujian',u.judul,'ujian_id',u.id,
      'ujian_aktif',u.aktif,'status',h.status,'alasan',h.alasan_selesai,'pelanggaran',h.pelanggaran,'maks',u.maks_pelanggaran,
      'terjawab',(select count(*) from jsonb_object_keys(h.jawaban)),'online',h.terakhir_aktif > now() - interval '2 minutes',
      'terkunci', h.perangkat is not null, 'admin', a.peran='admin',
      'sisa_detik', greatest(0, extract(epoch from (_akhir(h) - now()))::int), 'urut', h.mulai) x
    from hasil h join akun k on k.id=h.akun_id join ujian u on u.id=h.ujian_id
    where (k.nama ilike '%'||q||'%' or k.nis = q) and _boleh_siswa(a, h.id) and k.kelas is distinct from 'ZZ-BEBAN'
    order by h.mulai desc limit 30) t);
end $function$;

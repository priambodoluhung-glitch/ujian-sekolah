-- p_simulasi(p_token uuid, p_aktif boolean)
CREATE OR REPLACE FUNCTION public.p_simulasi(p_token uuid, p_aktif boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token); uid uuid;
begin
  select ujian_id into uid from link_kelas where kelas='ZZ-BEBAN' limit 1;
  if uid is null then raise exception 'SIMULASI_TIDAK_ADA'; end if;
  delete from log_pelanggaran where hasil_id in (select id from hasil where ujian_id=uid);
  delete from hasil where ujian_id=uid;
  delete from sesi where akun_id in (select id from akun where kelas='ZZ-BEBAN');
  update akun set aktif=p_aktif where kelas='ZZ-BEBAN';
  update ujian set aktif=p_aktif, buka=null, tutup=null where id=uid;
  perform _catat(a, case when p_aktif then 'simulasi_on' else 'simulasi_off' end, null, uid, '{}'::jsonb);
  return p_simulasi_status();
end $function$;

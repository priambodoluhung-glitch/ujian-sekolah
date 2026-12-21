-- reset_pelanggaran(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.reset_pelanggaran(p_token uuid, p_hasil uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not (a.peran='admin' or (_proktor_kelas(a) is not null and _boleh_siswa(a,p_hasil))) then raise exception 'KHUSUS_ADMIN'; end if;
  update hasil set pelanggaran = 0,
    status = case when status = 'dikeluarkan' then 'mengerjakan' else status end,
    selesai = case when status = 'dikeluarkan' then null else selesai end
  where id = p_hasil;
  insert into log_pelanggaran(hasil_id, sensor, risiko, dihitung, detail)
  values (p_hasil, 'reset_admin', 'rendah', false, jsonb_build_object('oleh', a.nama, 'peran', a.peran));
  perform _catat(a,'reset_pelanggaran',p_hasil,null);
  return jsonb_build_object('ok', true);
end $function$;

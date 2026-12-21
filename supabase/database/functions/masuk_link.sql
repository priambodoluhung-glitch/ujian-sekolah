-- masuk_link(p_kode text, p_nis text, p_sandi text)
CREATE OR REPLACE FUNCTION public.masuk_link(p_kode text, p_nis text, p_sandi text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare l link_kelas; a akun; t uuid;
begin
  select * into l from link_kelas where kode = p_kode;
  if l.kode is null then raise exception 'LINK_TIDAK_ADA'; end if;
  select * into a from akun where nis = trim(p_nis) and peran = 'siswa' and aktif;
  if a.id is null or a.pw_hash is null or a.pw_hash <> crypt(p_sandi, a.pw_hash) then
    raise exception 'LOGIN_GAGAL';
  end if;
  if a.kelas is distinct from l.kelas then raise exception 'BUKAN_KELAS_INI'; end if;
  insert into sesi(akun_id, kedaluwarsa) values (a.id, now() + interval '6 hours') returning token into t;
  return jsonb_build_object('token', t, 'nama', a.nama, 'nis', a.nis, 'kelas', a.kelas, 'ujian_id', l.ujian_id);
end $function$;

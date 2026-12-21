-- masuk(p_username text, p_sandi text)
CREATE OR REPLACE FUNCTION public.masuk(p_username text, p_sandi text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare a akun; t uuid;
begin
  select * into a from akun where lower(username) = lower(trim(p_username)) and aktif;
  if a.id is null or a.pw_hash is null or a.pw_hash <> crypt(p_sandi, a.pw_hash) then
    raise exception 'LOGIN_GAGAL';
  end if;
  insert into sesi(akun_id) values (a.id) returning token into t;
  return jsonb_build_object('token', t, 'peran', a.peran, 'nama', a.nama, 'kelas', a.kelas);
end $function$;

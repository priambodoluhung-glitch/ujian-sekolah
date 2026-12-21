-- login(p_username text, p_pw text)
CREATE OR REPLACE FUNCTION public.login(p_username text, p_pw text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  a akun;
  t uuid;
BEGIN
  SELECT * INTO a
  FROM akun
  WHERE username = lower(trim(p_username));

  IF a.id IS NULL
     OR NOT a.aktif
     OR a.pw_hash IS NULL
     OR p_pw IS NULL
     OR a.pw_hash <> extensions.crypt(p_pw, a.pw_hash) THEN
    RAISE EXCEPTION 'LOGIN_SALAH';
  END IF;

  DELETE FROM sesi
  WHERE akun_id = a.id AND dibuat < now() - interval '24 hours';

  INSERT INTO sesi(akun_id) VALUES (a.id) RETURNING token INTO t;
  RETURN jsonb_build_object('token', t);
END
$function$;

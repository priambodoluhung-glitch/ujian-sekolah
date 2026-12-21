-- setup_admin(p_username text, p_nama text, p_pw text)
CREATE OR REPLACE FUNCTION public.setup_admin(p_username text, p_nama text, p_pw text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if exists(select 1 from akun where peran='admin') then raise exception 'ADMIN_SUDAH_ADA'; end if;
  if length(p_pw)<6 then raise exception 'PASSWORD_MIN_6'; end if;
  insert into akun(username,nama,peran,pw_hash) values(lower(trim(p_username)),p_nama,'admin',extensions.crypt(p_pw,extensions.gen_salt('bf',8)));
end $function$;

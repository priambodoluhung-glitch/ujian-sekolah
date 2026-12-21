-- akun_massal(p_token uuid, p_ids uuid[], p_kelas text, p_password text)
CREATE OR REPLACE FUNCTION public.akun_massal(p_token uuid, p_ids uuid[], p_kelas text, p_password text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int;
begin
  perform _wajib_admin(p_token);
  update akun set
    kelas = case when coalesce(p_kelas,'')<>'' then p_kelas else kelas end,
    pw_hash = case when coalesce(p_password,'')<>'' then extensions.crypt(p_password,extensions.gen_salt('bf',6)) else pw_hash end
  where id = any(p_ids);
  get diagnostics n = row_count; return n;
end $function$;

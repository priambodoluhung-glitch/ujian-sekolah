-- akun_hapus(p_token uuid, p_ids uuid[])
CREATE OR REPLACE FUNCTION public.akun_hapus(p_token uuid, p_ids uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token); n int;
begin
  delete from akun where id = any(p_ids) and id<>a.id;
  get diagnostics n = row_count; return n;
end $function$;

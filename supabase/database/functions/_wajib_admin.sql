-- _wajib_admin(p_token uuid)
CREATE OR REPLACE FUNCTION public._wajib_admin(p_token uuid)
 RETURNS akun
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a public.akun := _akun(p_token);
begin
  if a.peran <> 'admin' then raise exception 'KHUSUS_ADMIN'; end if;
  return a;
end $function$;

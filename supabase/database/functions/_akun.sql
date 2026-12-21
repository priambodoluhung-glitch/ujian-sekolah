-- _akun(p_token uuid)
CREATE OR REPLACE FUNCTION public._akun(p_token uuid)
 RETURNS akun
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a public.akun;
begin
  select k.* into a from sesi s join akun k on k.id = s.akun_id
   where s.token = p_token and s.kedaluwarsa > now() and k.aktif;
  if a.id is null then raise exception 'SESI_TIDAK_VALID'; end if;
  return a;
end $function$;

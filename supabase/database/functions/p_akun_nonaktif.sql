-- p_akun_nonaktif(p_token uuid, p_id uuid, p_aktif boolean)
CREATE OR REPLACE FUNCTION public.p_akun_nonaktif(p_token uuid, p_id uuid, p_aktif boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  if p_id = a.id then raise exception 'TIDAK_BISA_DIRI_SENDIRI'; end if;
  update akun set aktif = p_aktif where id = p_id;
  if not p_aktif then delete from sesi where akun_id = p_id; end if;
end $function$;

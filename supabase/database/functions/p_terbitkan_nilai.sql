-- p_terbitkan_nilai(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.p_terbitkan_nilai(p_token uuid, p_hasil uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin update hasil set ditahan = false where id = p_hasil; end $function$;

-- reset_login(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.reset_login(p_token uuid, p_hasil uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not _boleh_siswa(a, p_hasil) then raise exception 'AKSES_DITOLAK'; end if;
  update hasil set perangkat = null where id = p_hasil;
  perform _catat(a,'reset_login',p_hasil,null);
  return jsonb_build_object('ok', true);
end $function$;

-- p_link_hapus(p_token uuid, p_kode text)
CREATE OR REPLACE FUNCTION public.p_link_hapus(p_token uuid, p_kode text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u uuid;
begin
  select ujian_id into u from link_kelas where kode = p_kode;
  if not _boleh_ujian(a, u) then raise exception 'AKSES_DITOLAK'; end if;
  delete from link_kelas where kode = p_kode;
end $function$;

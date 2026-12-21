-- p_link_buat(p_token uuid, p_ujian uuid, p_kelas text[])
CREATE OR REPLACE FUNCTION public.p_link_buat(p_token uuid, p_ujian uuid, p_kelas text[])
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); k text;
begin
  if not _boleh_ujian(a, p_ujian) then raise exception 'AKSES_DITOLAK'; end if;
  foreach k in array p_kelas loop
    if trim(k) <> '' then insert into link_kelas(ujian_id,kelas) values (p_ujian, trim(k)) on conflict do nothing; end if;
  end loop;
end $function$;

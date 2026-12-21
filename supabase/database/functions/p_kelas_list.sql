-- p_kelas_list(p_token uuid)
CREATE OR REPLACE FUNCTION public.p_kelas_list(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  return (select coalesce(jsonb_agg(kelas order by kelas),'[]') from (select distinct kelas from akun where peran='siswa' and kelas<>'') x);
end $function$;

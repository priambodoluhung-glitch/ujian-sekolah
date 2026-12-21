-- p_mapel_simpan(p_token uuid, p_nama text)
CREATE OR REPLACE FUNCTION public.p_mapel_simpan(p_token uuid, p_nama text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token); r mapel;
begin
  insert into mapel(nama) values (trim(p_nama)) on conflict (nama) do update set nama = excluded.nama returning * into r;
  return to_jsonb(r);
end $function$;

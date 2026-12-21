-- p_tugas_simpan(p_token uuid, p_akun uuid, p_kelas text[])
CREATE OR REPLACE FUNCTION public.p_tugas_simpan(p_token uuid, p_akun uuid, p_kelas text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  if not exists(select 1 from akun where id=p_akun and peran in ('guru','proktor')) then raise exception 'AKSES_DITOLAK'; end if;
  insert into tugas_proktor(akun_id,kelas) values(p_akun, coalesce(p_kelas,'{}'))
  on conflict (akun_id) do update set kelas=excluded.kelas, diubah=now();
  return jsonb_build_object('ok',true);
end $function$;

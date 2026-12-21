-- p_tugas_hapus(p_token uuid, p_akun uuid)
CREATE OR REPLACE FUNCTION public.p_tugas_hapus(p_token uuid, p_akun uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  delete from tugas_proktor where akun_id=p_akun;
  return jsonb_build_object('ok',true);
end $function$;

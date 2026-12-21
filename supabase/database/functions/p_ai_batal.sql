-- p_ai_batal(p_token uuid, p_jenis text)
CREATE OR REPLACE FUNCTION public.p_ai_batal(p_token uuid, p_jenis text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  delete from ai_pakai where id=(select id from ai_pakai where akun_id=a.id and jenis=p_jenis order by waktu desc limit 1);
end $function$;

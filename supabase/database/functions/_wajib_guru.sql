-- _wajib_guru(p_token uuid)
CREATE OR REPLACE FUNCTION public._wajib_guru(p_token uuid)
 RETURNS akun
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin if a.peran not in ('admin','guru') then raise exception 'KHUSUS_GURU'; end if; return a; end $function$;

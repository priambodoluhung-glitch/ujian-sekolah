-- pengaturan_set(p_token uuid, p_key text, p_model text)
CREATE OR REPLACE FUNCTION public.pengaturan_set(p_token uuid, p_key text, p_model text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin perform _wajib_admin(p_token);
  if coalesce(p_key,'')<>'' then insert into pengaturan values('openai_key',trim(p_key)) on conflict(k) do update set v=excluded.v; end if;
  if coalesce(p_model,'')<>'' then insert into pengaturan values('openai_model',trim(p_model)) on conflict(k) do update set v=excluded.v; end if;
end $function$;

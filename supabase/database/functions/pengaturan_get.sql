-- pengaturan_get(p_token uuid)
CREATE OR REPLACE FUNCTION public.pengaturan_get(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare k text;
begin perform _wajib_admin(p_token);
  select v into k from pengaturan where pengaturan.k='openai_key';
  return jsonb_build_object('ada_key', k is not null and k<>'', 'key_akhir', case when k is null then '' else right(k,4) end,
    'model', coalesce((select v from pengaturan where pengaturan.k='openai_model'),'gpt-4o-mini'));
end $function$;

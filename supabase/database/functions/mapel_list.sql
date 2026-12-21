-- mapel_list(p_token uuid)
CREATE OR REPLACE FUNCTION public.mapel_list(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin perform _akun(p_token);
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'nama',nama) order by nama) from mapel),'[]'); end $function$;

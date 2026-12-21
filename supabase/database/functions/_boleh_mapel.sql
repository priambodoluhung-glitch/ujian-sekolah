-- _boleh_mapel(a akun, p_mapel integer)
CREATE OR REPLACE FUNCTION public._boleh_mapel(a akun, p_mapel integer)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.peran = 'admin'
      OR (a.peran = 'guru' AND EXISTS (
        SELECT 1 FROM guru_mapel g
        WHERE g.akun_id = a.id AND g.mapel_id = p_mapel
      ));
$function$;

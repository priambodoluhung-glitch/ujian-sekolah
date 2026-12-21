-- _boleh_ujian(a akun, p_ujian uuid)
CREATE OR REPLACE FUNCTION public._boleh_ujian(a akun, p_ujian uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT a.peran = 'admin'
      OR (a.peran = 'guru' AND EXISTS (
        SELECT 1
        FROM ujian u
        JOIN guru_mapel g ON g.mapel_id = u.mapel_id
        WHERE u.id = p_ujian AND g.akun_id = a.id
      ));
$function$;

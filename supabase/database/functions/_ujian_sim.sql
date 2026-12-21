-- _ujian_sim(u uuid)
CREATE OR REPLACE FUNCTION public._ujian_sim(u uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
AS $function$ select exists(select 1 from link_kelas where ujian_id=u and kelas='ZZ-BEBAN') $function$;

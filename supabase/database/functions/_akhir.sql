-- _akhir(h hasil)
CREATE OR REPLACE FUNCTION public._akhir(h hasil)
 RETURNS timestamp with time zone
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select h.mulai + make_interval(mins => (select durasi from ujian where id=h.ujian_id) + h.tambahan_menit) $function$;

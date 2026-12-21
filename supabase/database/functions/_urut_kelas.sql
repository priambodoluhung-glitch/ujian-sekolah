-- _urut_kelas(k text)
CREATE OR REPLACE FUNCTION public._urut_kelas(k text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select regexp_replace(upper(coalesce(k,'')), '\d+', lpad(coalesce(substring(k from '\d+'),'0'),4,'0')) $function$;

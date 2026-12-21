-- _radar(p_hasil uuid)
CREATE OR REPLACE FUNCTION public._radar(p_hasil uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE
AS $function$
  select (3*count(*) filter (where dihitung) + least(count(*) filter (where not dihitung),3) + greatest(count(distinct sensor)-1,0))::int
  from (select dihitung, sensor from log_pelanggaran where hasil_id=p_hasil and waktu > now()-interval '15 minutes'
        order by waktu desc limit 30) x $function$;

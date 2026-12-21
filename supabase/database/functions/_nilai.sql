-- _nilai(p_ujian uuid, p_jwb jsonb)
CREATE OR REPLACE FUNCTION public._nilai(p_ujian uuid, p_jwb jsonb)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s record; total numeric:=0; dapat numeric:=0; j jsonb; n int; benar int;
begin
  for s in select * from soal where ujian_id=p_ujian loop
    total := total + s.bobot;
    j := p_jwb -> (s.id::text);
    if j is null or j='null'::jsonb then continue; end if;
    if s.tipe='pg' then
      if j = s.kunci then dapat := dapat + s.bobot; end if;
    elsif s.tipe='pgk' then
      if jsonb_typeof(j)='array' and
         (select coalesce(array_agg(x order by x),'{}') from (select distinct jsonb_array_elements_text(j)::int x) t) =
         (select coalesce(array_agg(x order by x),'{}') from (select distinct jsonb_array_elements_text(s.kunci)::int x) t)
      then dapat := dapat + s.bobot; end if;
    elsif s.tipe='bs' then
      n := jsonb_array_length(s.kunci); benar := 0;
      if n>0 and jsonb_typeof(j)='array' then
        for i in 0..n-1 loop
          if (j->i) is not null and (j->i)=(s.kunci->i) then benar:=benar+1; end if;
        end loop;
        dapat := dapat + s.bobot*benar/n;
      end if;
    end if;
  end loop;
  if total=0 then return 0; end if;
  return round(100*dapat/total, 2);
end $function$;

-- _nilai(p_hasil uuid)
CREATE OR REPLACE FUNCTION public._nilai(p_hasil uuid)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare h hasil; total numeric := 0; skor numeric := 0; s soal; j jsonb; n numeric;
begin
  select * into h from hasil where id = p_hasil;
  for s in select so.* from soal so where so.ujian_id = h.ujian_id
           and (h.urutan is null or jsonb_array_length(h.urutan)=0 or h.urutan ? so.id::text) loop
    total := total + s.bobot;
    j := h.jawaban -> s.id::text;
    if j is not null then
      if s.tipe = 'pgk' then
        select greatest(0, (count(*) filter (where s.kunci ? x) - count(*) filter (where not s.kunci ? x))::numeric
               / nullif(jsonb_array_length(s.kunci),0)) into n
          from jsonb_array_elements_text(case when jsonb_typeof(j)='array' then j else '[]' end) x;
        skor := skor + s.bobot * coalesce(n,0);
      elsif j = s.kunci then
        skor := skor + s.bobot;
      end if;
    end if;
  end loop;
  n := case when total > 0 then round(skor / total * 100, 2) else 0 end;
  update hasil set nilai = n where id = p_hasil;
  return n;
end $function$;

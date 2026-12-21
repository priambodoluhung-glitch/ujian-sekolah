-- _buat_urutan(p_ujian uuid, p_acak boolean, p_paket integer)
CREATE OR REPLACE FUNCTION public._buat_urutan(p_ujian uuid, p_acak boolean, p_paket integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare hasil_ jsonb := '[]'; r record; n int := 0;
begin
  for r in
    with unit as (
      select coalesce(grup, id) uid, min(no) no0, count(*) jml,
             jsonb_agg(id order by grup_urut, no) ids, random() rnd
      from soal where ujian_id=p_ujian group by coalesce(grup, id))
    select * from unit order by case when p_acak or p_paket>0 then rnd end, no0
  loop
    exit when p_paket > 0 and n >= p_paket;
    hasil_ := hasil_ || r.ids; n := n + r.jml;
  end loop;
  if p_paket > 0 and not p_acak then
    select coalesce(jsonb_agg(x order by s.no),'[]') into hasil_
      from jsonb_array_elements_text(hasil_) x join soal s on s.id=x::uuid;
  end if;
  return hasil_;
end $function$;

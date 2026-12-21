-- _tambah(p_hasil uuid, p_menit integer)
CREATE OR REPLACE FUNCTION public._tambah(p_hasil uuid, p_menit integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare h hasil; lewat int;
begin
  select * into h from hasil where id=p_hasil for update;
  lewat := greatest(0, ceil(extract(epoch from (now() - _akhir(h)))/60.0)::int);
  update hasil set tambahan_menit = tambahan_menit + lewat + p_menit where id=p_hasil;
end $function$;

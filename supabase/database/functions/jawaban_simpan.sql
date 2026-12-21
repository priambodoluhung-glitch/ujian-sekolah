-- jawaban_simpan(p_token uuid, p_ujian uuid, p_jwb jsonb)
CREATE OR REPLACE FUNCTION public.jawaban_simpan(p_token uuid, p_ujian uuid, p_jwb jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); n int;
begin
  update hasil h set jawaban=p_jwb from ujian u
   where u.id=h.ujian_id and h.ujian_id=p_ujian and h.akun_id=a.id and h.selesai is null and u.aktif
     and now() < h.mulai + make_interval(mins=>u.durasi) + interval '3 minutes';
  get diagnostics n = row_count; return n>0;
end $function$;

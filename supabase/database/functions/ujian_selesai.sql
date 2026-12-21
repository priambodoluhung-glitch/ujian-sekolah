-- ujian_selesai(p_token uuid, p_ujian uuid, p_jwb jsonb)
CREATE OR REPLACE FUNCTION public.ujian_selesai(p_token uuid, p_ujian uuid, p_jwb jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian; h hasil; nl numeric;
begin
  select * into u from ujian where id=p_ujian;
  select * into h from hasil where ujian_id=p_ujian and akun_id=a.id;
  if h.id is null then raise exception 'BELUM_MULAI'; end if;
  if h.selesai is null then
    if p_jwb is not null and now() < h.mulai + make_interval(mins=>u.durasi) + interval '3 minutes' then
      h.jawaban := p_jwb;
    end if;
    nl := _nilai(p_ujian, h.jawaban);
    update hasil set jawaban=h.jawaban, selesai=now(), nilai=nl where id=h.id;
  else nl := h.nilai; end if;
  return jsonb_build_object('tampil_nilai',u.tampil_nilai,'nilai',case when u.tampil_nilai then nl end);
end $function$;

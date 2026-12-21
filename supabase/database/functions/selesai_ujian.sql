-- selesai_ujian(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.selesai_ujian(p_token uuid, p_hasil uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); h hasil; u ujian; n numeric;
begin
  select * into h from hasil where id = p_hasil and akun_id = a.id for update;
  if h.id is null then raise exception 'AKSES_DITOLAK'; end if;
  if h.status = 'mengerjakan' then
    update hasil set status = 'selesai', selesai = now() where id = h.id;
  end if;
  n := _nilai(h.id);
  select * into u from ujian where id = h.ujian_id;
  select * into h from hasil where id = p_hasil;
  return jsonb_build_object('status', h.status,
    'nilai', case when u.tampil_nilai and not h.ditahan then n end,
    'ditahan', h.ditahan);
end $function$;

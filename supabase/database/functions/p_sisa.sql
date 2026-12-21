-- p_sisa(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.p_sisa(p_token uuid, p_hasil uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); h hasil;
begin
  select * into h from hasil where id=p_hasil and akun_id=a.id;
  if h.id is null then raise exception 'AKSES_DITOLAK'; end if;
  if h.status='mengerjakan' then update hasil set terakhir_aktif=now() where id=h.id; end if;
  return jsonb_build_object('status',h.status,'pelanggaran',h.pelanggaran,
    'sisa_detik', greatest(0, extract(epoch from (_akhir(h) - now()))::int));
end $function$;

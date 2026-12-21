-- p_ai_cek(p_token uuid, p_jenis text)
CREATE OR REPLACE FUNCTION public.p_ai_cek(p_token uuid, p_jenis text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); n int; batas int;
begin
  if a.peran not in ('guru','admin') then raise exception 'AKSES_DITOLAK'; end if;
  batas := case when a.peran='admin' then 200 when p_jenis='soal' then 1 when p_jenis='impor' then 1 else 60 end;
  select count(*) into n from ai_pakai where akun_id=a.id and jenis=p_jenis
    and waktu >= date_trunc('day', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
  if n >= batas then raise exception 'KUOTA_AI_HABIS'; end if;
  insert into ai_pakai(akun_id,jenis) values(a.id,p_jenis);
  return jsonb_build_object('sisa',batas-n-1);
end $function$;

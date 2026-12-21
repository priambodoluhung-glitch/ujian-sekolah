-- simpan_jawaban(p_token uuid, p_hasil uuid, p_soal uuid, p_jawaban jsonb)
CREATE OR REPLACE FUNCTION public.simpan_jawaban(p_token uuid, p_hasil uuid, p_soal uuid, p_jawaban jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); h hasil; u ujian;
begin
  select * into h from hasil where id = p_hasil and akun_id = a.id for update;
  if h.id is null or h.status <> 'mengerjakan' then raise exception 'SESI_UJIAN_TIDAK_AKTIF'; end if;
  select * into u from ujian where id = h.ujian_id;
  if now() > h.mulai + make_interval(mins => u.durasi + h.tambahan_menit) + interval '30 seconds' then
    raise exception 'WAKTU_HABIS';
  end if;
  if not exists (select 1 from soal where id = p_soal and ujian_id = h.ujian_id) then raise exception 'SOAL_TIDAK_ADA'; end if;
  update hasil set jawaban = jawaban || jsonb_build_object(p_soal::text, p_jawaban), terakhir_aktif = now()
   where id = h.id;
  return jsonb_build_object('ok', true);
end $function$;

-- ujian_mulai(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.ujian_mulai(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); u ujian; h hasil;
begin
  select * into u from ujian where id=p_ujian;
  if u.id is null or not u.aktif or not (a.kelas = any(u.kelas)) then raise exception 'UJIAN_TIDAK_AKTIF'; end if;
  insert into hasil(ujian_id,akun_id) values(p_ujian,a.id) on conflict(ujian_id,akun_id) do nothing;
  select * into h from hasil where ujian_id=p_ujian and akun_id=a.id;
  if h.selesai is not null then raise exception 'SUDAH_SELESAI'; end if;
  return jsonb_build_object('judul',u.judul,'acak',u.acak,'seed',a.id,
    'sisa_detik', greatest(0, floor(extract(epoch from (h.mulai + make_interval(mins=>u.durasi) - now())))),
    'jawaban',h.jawaban,
    'soal',coalesce((select jsonb_agg(jsonb_build_object('id',id,'tipe',tipe,'teks',teks,'opsi',opsi) order by no) from soal where ujian_id=p_ujian),'[]'));
end $function$;

-- mulai_ujian(p_token uuid, p_kode text, p_perangkat text)
CREATE OR REPLACE FUNCTION public.mulai_ujian(p_token uuid, p_kode text, p_perangkat text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); l link_kelas; u ujian; h hasil; k jsonb; soalnya jsonb; sisa int;
  ip text := coalesce(current_setting('request.headers', true)::jsonb ->> 'x-forwarded-for', '');
begin
  select * into l from link_kelas where kode = p_kode;
  if l.kode is null or a.kelas is distinct from l.kelas then raise exception 'AKSES_DITOLAK'; end if;
  select * into u from ujian where id = l.ujian_id;
  k := keamanan_efektif(u.id);
  select * into h from hasil where ujian_id = u.id and akun_id = a.id;
  if h.id is null then
    if not u.aktif or (u.buka is not null and now() < u.buka) or (u.tutup is not null and now() > u.tutup) then
      raise exception 'UJIAN_TIDAK_DIBUKA';
    end if;
    insert into hasil(ujian_id, akun_id, perangkat, ip, urutan)
    values (u.id, a.id, p_perangkat, ip, _buat_urutan(u.id, coalesce((k->>'acak')::boolean,false), u.paket))
    returning * into h;
  else
    if h.status <> 'mengerjakan' then raise exception 'SUDAH_%', upper(h.status); end if;
    if now() > _akhir(h) + interval '30 seconds' then raise exception 'WAKTU_HABIS'; end if;
    if (k->>'kunci_perangkat')::boolean and h.perangkat is not null and h.perangkat <> p_perangkat then
      raise exception 'PERANGKAT_TERKUNCI';
    end if;
    update hasil set perangkat = coalesce(perangkat, p_perangkat), terakhir_aktif = now() where id = h.id returning * into h;
  end if;
  sisa := greatest(0, extract(epoch from (_akhir(h) - now()))::int);
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', s.id, 'tipe', s.tipe, 'teks', s.teks, 'bobot', s.bobot, 'materi', s.materi, 'grup', s.grup,
      'opsi', case when (k->>'acak')::boolean and u.acak_opsi and s.tipe <> 'bs'
                   then (select jsonb_agg(o order by random()) from jsonb_array_elements(s.opsi) o)
                   else s.opsi end
    ) order by x.ord), '[]')
  into soalnya
  from jsonb_array_elements_text(h.urutan) with ordinality x(sid, ord)
  join soal s on s.id = x.sid::uuid;
  return jsonb_build_object(
    'hasil_id', h.id, 'judul', u.judul, 'pengumuman', u.pengumuman, 'petunjuk', u.petunjuk,
    'nama', a.nama, 'nis', a.nis, 'kelas', a.kelas,
    'sisa_detik', sisa, 'pelanggaran', h.pelanggaran, 'maks_pelanggaran', u.maks_pelanggaran,
    'keamanan', k, 'jawaban', h.jawaban, 'soal', soalnya);
end $function$;

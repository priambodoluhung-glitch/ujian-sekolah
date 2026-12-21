-- lapor_pelanggaran(p_token uuid, p_hasil uuid, p_sensor text, p_detail jsonb, p_eid text, p_catat_saja boolean)
CREATE OR REPLACE FUNCTION public.lapor_pelanggaran(p_token uuid, p_hasil uuid, p_sensor text, p_detail jsonb DEFAULT '{}'::jsonb, p_eid text DEFAULT NULL::text, p_catat_saja boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); h hasil; u ujian; k jsonb; s sensor; hitung boolean;
begin
  select * into h from hasil where id = p_hasil and akun_id = a.id for update;
  if h.id is null then raise exception 'AKSES_DITOLAK'; end if;
  select * into u from ujian where id = h.ujian_id;
  select * into s from sensor where kode = p_sensor;
  if s.kode is null then raise exception 'SENSOR_TIDAK_DIKENAL'; end if;
  k := keamanan_efektif(u.id);
  if not coalesce((k->>p_sensor)::boolean, false) then
    return jsonb_build_object('diabaikan', true, 'pelanggaran', h.pelanggaran, 'status', h.status);
  end if;
  -- Idempoten: kiriman ulang (retry jaringan) tidak dicatat dua kali
  if p_eid is not null and exists(select 1 from log_pelanggaran where hasil_id=h.id and detail->>'eid'=p_eid) then
    return jsonb_build_object('diabaikan', true, 'ulang', true, 'pelanggaran', h.pelanggaran, 'maks', u.maks_pelanggaran, 'status', h.status);
  end if;
  -- Rem banjir: maks 20 catatan per siswa per menit
  if (select count(*) from log_pelanggaran where hasil_id=h.id and waktu > now() - interval '1 minute') >= 20 then
    return jsonb_build_object('diabaikan', true, 'pelanggaran', h.pelanggaran, 'maks', u.maks_pelanggaran, 'status', h.status);
  end if;
  hitung := s.dihitung and h.status = 'mengerjakan' and not coalesce(p_catat_saja,false);
  insert into log_pelanggaran(hasil_id, sensor, risiko, dihitung, detail)
  values (h.id, p_sensor, case when hitung then 'tinggi' else 'rendah' end, hitung,
          coalesce(p_detail,'{}') || case when p_eid is null then '{}'::jsonb else jsonb_build_object('eid',p_eid) end);
  if p_sensor = 'pola_waktu' then update hasil set ditahan = true where id = h.id; end if;
  if hitung then
    update hasil set pelanggaran = pelanggaran + 1,
      status = case when (k->>'keluarkan_otomatis')::boolean and pelanggaran + 1 >= u.maks_pelanggaran then 'dikeluarkan' else status end,
      selesai = case when (k->>'keluarkan_otomatis')::boolean and pelanggaran + 1 >= u.maks_pelanggaran then now() else selesai end
    where id = h.id returning * into h;
    if h.status = 'dikeluarkan' then perform _nilai(h.id); end if;
  end if;
  return jsonb_build_object('diabaikan', not hitung, 'catat_saja', not hitung, 'pelanggaran', h.pelanggaran, 'maks', u.maks_pelanggaran, 'status', h.status);
end $function$;

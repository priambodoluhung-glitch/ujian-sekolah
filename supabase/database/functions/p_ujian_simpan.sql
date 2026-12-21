-- p_ujian_simpan(p_token uuid, p jsonb)
CREATE OR REPLACE FUNCTION public.p_ujian_simpan(p_token uuid, p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); id_ uuid := nullif(p->>'id','')::uuid;
begin
  if a.peran = 'siswa' then raise exception 'AKSES_DITOLAK'; end if;
  if a.peran = 'guru' and not exists(select 1 from guru_mapel where akun_id=a.id and mapel_id=(p->>'mapel_id')::int) then
    raise exception 'BUKAN_MAPEL_ANDA'; end if;
  if id_ is null then
    insert into ujian(mapel_id,judul,durasi,tampil_nilai,acak,acak_opsi,pengumuman,buka,tutup,dibuat_oleh,paket,petunjuk)
    values ((p->>'mapel_id')::int, p->>'judul', coalesce((p->>'durasi')::int,60), coalesce((p->>'tampil_nilai')::boolean,false),
            coalesce((p->>'acak')::boolean,true), coalesce((p->>'acak_opsi')::boolean,true), coalesce(p->>'pengumuman',''),
            nullif(p->>'buka','')::timestamptz, nullif(p->>'tutup','')::timestamptz, a.id,
            greatest(0,coalesce((p->>'paket')::int,0)), coalesce(p->>'petunjuk',''))
    returning id into id_;
  else
    if not _boleh_ujian(a, id_) then raise exception 'AKSES_DITOLAK'; end if;
    update ujian set mapel_id=(p->>'mapel_id')::int, judul=p->>'judul', durasi=coalesce((p->>'durasi')::int,durasi),
      tampil_nilai=coalesce((p->>'tampil_nilai')::boolean,tampil_nilai), acak=coalesce((p->>'acak')::boolean,acak),
      acak_opsi=coalesce((p->>'acak_opsi')::boolean,acak_opsi), pengumuman=coalesce(p->>'pengumuman',pengumuman),
      buka=nullif(p->>'buka','')::timestamptz, tutup=nullif(p->>'tutup','')::timestamptz,
      paket=greatest(0,coalesce((p->>'paket')::int,paket)), petunjuk=coalesce(p->>'petunjuk',petunjuk)
    where id = id_;
  end if;
  update ujian set jenis=left(trim(coalesce(p->>'jenis',jenis)),80),
    semester=left(trim(coalesce(p->>'semester',semester)),20),
    tahun_ajaran=left(trim(coalesce(p->>'tahun_ajaran',tahun_ajaran)),20) where id=id_;
  return jsonb_build_object('id', id_);
end $function$;

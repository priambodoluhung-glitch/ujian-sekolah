-- ujian_simpan(p_token uuid, p jsonb)
CREATE OR REPLACE FUNCTION public.ujian_simpan(p_token uuid, p jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token); v_id uuid := nullif(p->>'id','')::uuid; old_m int;
begin
  if not _boleh_mapel(a,(p->>'mapel_id')::int) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  if v_id is null then
    insert into ujian(mapel_id,judul,kelas,durasi,aktif,tampil_nilai,acak,dibuat_oleh)
    values((p->>'mapel_id')::int,p->>'judul',coalesce(array(select jsonb_array_elements_text(p->'kelas')),'{}'),
      coalesce((p->>'durasi')::int,60),coalesce((p->>'aktif')::bool,false),coalesce((p->>'tampil_nilai')::bool,false),coalesce((p->>'acak')::bool,true),a.id)
    returning id into v_id;
  else
    select mapel_id into old_m from ujian where id=v_id;
    if not _boleh_mapel(a,old_m) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
    update ujian set mapel_id=(p->>'mapel_id')::int, judul=p->>'judul',
      kelas=coalesce(array(select jsonb_array_elements_text(p->'kelas')),'{}'),
      durasi=coalesce((p->>'durasi')::int,60), aktif=coalesce((p->>'aktif')::bool,false),
      tampil_nilai=coalesce((p->>'tampil_nilai')::bool,false), acak=coalesce((p->>'acak')::bool,true)
    where id=v_id;
  end if;
  return v_id;
end $function$;

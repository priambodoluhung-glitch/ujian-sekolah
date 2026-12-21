-- hasil_list(p_token uuid, p_ujian uuid)
CREATE OR REPLACE FUNCTION public.hasil_list(p_token uuid, p_ujian uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_guru(p_token); u ujian;
begin
  select * into u from ujian where id=p_ujian;
  if not _boleh_mapel(a,u.mapel_id) then raise exception 'BUKAN_MAPEL_ANDA'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('akun_id',k.id,'username',k.username,'nama',k.nama,'kelas',k.kelas,
      'hasil_id',h.id,'mulai',h.mulai,'selesai',h.selesai,'nilai',h.nilai,
      'status', case when h.id is null then 'belum' when h.selesai is null then 'mengerjakan' else 'selesai' end)
      order by k.kelas,k.nama)
    from akun k left join hasil h on h.akun_id=k.id and h.ujian_id=p_ujian
    where k.peran='siswa' and (k.kelas = any(u.kelas) or h.id is not null)),'[]');
end $function$;

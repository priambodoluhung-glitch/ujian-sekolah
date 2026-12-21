-- p_rekap(p_token uuid, p_ujian uuid[], p_kelas text)
CREATE OR REPLACE FUNCTION public.p_rekap(p_token uuid, p_ujian uuid[], p_kelas text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if a.peran not in ('admin','guru') then raise exception 'AKSES_DITOLAK'; end if;
  return jsonb_build_object(
    'ujian',(select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'judul',u.judul,'mapel',m.nama) order by m.nama, u.judul),'[]')
       from ujian u join mapel m on m.id=u.mapel_id where u.id = any(p_ujian) and _boleh_ujian(a,u.id)),
    'siswa',(select coalesce(jsonb_agg(x order by _urut_kelas(x->>'kelas'), lower(x->>'nama')),'[]') from (
       select jsonb_build_object('nama',k.nama,'nis',k.nis,'kelas',k.kelas,
         'nilai',(select coalesce(jsonb_object_agg(h.ujian_id, jsonb_build_object('nilai',h.nilai,'status',h.status,'pel',h.pelanggaran,'ditahan',h.ditahan)),'{}')
                  from hasil h where h.akun_id=k.id and h.ujian_id = any(p_ujian) and _boleh_ujian(a,h.ujian_id))) x
       from akun k
       where k.peran='siswa' and k.aktif and (p_kelas is null or k.kelas=p_kelas)
         and ( exists(select 1 from hasil h where h.akun_id=k.id and h.ujian_id = any(p_ujian) and _boleh_ujian(a,h.ujian_id))
            or (p_kelas is not null and exists(select 1 from link_kelas l where l.ujian_id = any(p_ujian) and l.kelas=k.kelas and _boleh_ujian(a,l.ujian_id))) )
     ) t));
end $function$;

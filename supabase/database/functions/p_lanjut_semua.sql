-- p_lanjut_semua(p_token uuid, p_ujian uuid, p_menit integer)
CREATE OR REPLACE FUNCTION public.p_lanjut_semua(p_token uuid, p_ujian uuid, p_menit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token); r record; n int := 0;
begin
  if not _boleh_pantau(a,p_ujian) or p_menit < 1 or p_menit > 120 then raise exception 'AKSES_DITOLAK'; end if;
  for r in select id from hasil where ujian_id=p_ujian and status='selesai' and alasan_selesai='ditutup' loop
    if _boleh_siswa(a, r.id) then perform _lanjut(r.id, p_menit); n := n + 1; end if;
  end loop;
  perform _catat(a,'lanjut_semua',null,p_ujian,jsonb_build_object('menit',p_menit,'jumlah',n));
  return jsonb_build_object('jumlah',n);
end $function$;

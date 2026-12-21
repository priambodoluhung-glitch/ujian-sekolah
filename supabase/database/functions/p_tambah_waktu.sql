-- p_tambah_waktu(p_token uuid, p_hasil uuid, p_menit integer)
CREATE OR REPLACE FUNCTION public.p_tambah_waktu(p_token uuid, p_hasil uuid, p_menit integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _akun(p_token);
begin
  if not _boleh_siswa(a, p_hasil) or p_menit < 1 or p_menit > 120 then raise exception 'AKSES_DITOLAK'; end if;
  perform _tambah(p_hasil, p_menit);
  perform _catat(a,'tambah_waktu',p_hasil,null,jsonb_build_object('menit',p_menit));
end $function$;

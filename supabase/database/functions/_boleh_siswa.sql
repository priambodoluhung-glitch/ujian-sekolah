-- _boleh_siswa(a akun, p_hasil uuid)
CREATE OR REPLACE FUNCTION public._boleh_siswa(a akun, p_hasil uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u uuid; kls text; pk text[] := _proktor_kelas(a);
begin
  select h.ujian_id, k.kelas into u, kls from hasil h join akun k on k.id=h.akun_id where h.id=p_hasil;
  if u is null then return false; end if;
  return _boleh_ujian(a,u) or (pk is not null and (cardinality(pk)=0 or kls = any(pk)));
end $function$;

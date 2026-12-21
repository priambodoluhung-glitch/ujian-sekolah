-- _impor_siswa(t text)
CREATE OR REPLACE FUNCTION public._impor_siswa(t text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare l text; k text; nis text; nm text; p text; n int:=0;
begin
 foreach l in array string_to_array(t, E'\n') loop
  l:=trim(l); if l='' then continue; end if;
  if left(l,1)='#' then k:=substr(l,2); continue; end if;
  nis:=split_part(l,' ',1); nm:=trim(substr(l,length(nis)+1));
  p:=lower(substr(translate(encode(gen_random_bytes(9),'base64'),'+/=0OIl1','xyzabcde'),1,6));
  insert into akun(username,nama,peran,kelas,nis,pw_hash,sandi_awal) values(nis,nm,'siswa',k,nis,crypt(p,gen_salt('bf',8)),p) on conflict (username) do nothing;
  n:=n+1;
 end loop; return n; end $function$;

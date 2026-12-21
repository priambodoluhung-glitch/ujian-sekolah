-- p_hapus_nilai(p_token uuid, p_hasil uuid)
CREATE OR REPLACE FUNCTION public.p_hapus_nilai(p_token uuid, p_hasil uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare a akun := _wajib_admin(p_token);
begin
  insert into log_pelanggaran(hasil_id,sensor,risiko,dihitung,detail) values (p_hasil,'reset_admin','rendah',false,jsonb_build_object('aksi','hapus_nilai','oleh',a.nama));
  update hasil set status='mengerjakan', jawaban='{}', nilai=null, selesai=null, pelanggaran=0, perangkat=null,
    mulai=now(), tambahan_menit=0, ditahan=false where id = p_hasil;
end $function$;

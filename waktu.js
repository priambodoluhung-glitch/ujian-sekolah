/* Halaman siswa: sisa waktu selalu diselaraskan dengan server (tambahan waktu dari guru/pengawas langsung berlaku) */
(function(){
let mengecek=false;
function kabar(t){ const s=document.getElementById("statusSimpan"); if(s){ s.textContent=t; s.style.color="var(--kuning)"; setTimeout(()=>{ s.style.color=""; },6000); } }
async function sinkron(){
  if(!aktif||!U||!token) return;
  try{
    const r=await rpc("p_sisa",{p_token:token,p_hasil:U.hasil_id});
    if(r.status!=="mengerjakan"){ selesai(true); return; }
    const beda=r.sisa_detik-sisa;
    if(beda>=30) kabar(`⏱ Waktu ditambah ${Math.round(beda/60)} menit`);
    if(Math.abs(beda)>3) sisa=r.sisa_detik;
    if(typeof r.pelanggaran==="number") perbaruiPel(r.pelanggaran);
  }catch(e){}
}
setInterval(sinkron,20000);
const asli=detik;
detik=function(){
  if(!aktif) return;
  if(mengecek) return;
  if(sisa<=1){ // sebelum mengakhiri, pastikan ke server: mungkin ada tambahan waktu
    mengecek=true;
    rpc("p_sisa",{p_token:token,p_hasil:U.hasil_id}).then(r=>{
      mengecek=false;
      if(r.status==="mengerjakan" && r.sisa_detik>2){ const tambah=r.sisa_detik-sisa; sisa=r.sisa_detik; kabar(`⏱ Waktu ditambah ${Math.max(1,Math.round(tambah/60))} menit`); }
      else { sisa=1; asli(); }
    }).catch(()=>{ mengecek=false; sisa=1; asli(); });
    return;
  }
  asli();
};
})();

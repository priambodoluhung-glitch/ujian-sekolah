/* Radar Leak (ringan): whitelist aktivitas wajar, gabung kejadian beruntun, kirim ulang aman (idempoten),
   antrean jawaban saat sinyal putus (siswa); skor risiko & ringkasan "perlu dicek" (panel guru). */
(function(){
const acakId=()=>(crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2));
const tidur=ms=>new Promise(r=>setTimeout(r,ms));

/* ======================= HALAMAN SISWA ======================= */
if(document.getElementById("areaSoal") && typeof lapor==="function"){
  // --- jejak interaksi terakhir (untuk membedakan layar mati karena diam membaca) ---
  let terakhirSentuh=Date.now();
  ["touchstart","click","keydown","scroll","mousemove"].forEach(ev=>document.addEventListener(ev,()=>{ terakhirSentuh=Date.now(); },{passive:true,capture:true}));
  const tungguFokus=ms=>new Promise(ok=>{ if(document.hasFocus()) return ok(true);
    const t=setTimeout(()=>{ window.removeEventListener("focus",f); ok(false); },ms);
    const f=()=>{ clearTimeout(t); ok(true); }; window.addEventListener("focus",f,{once:true}); });

  const jeda={}, gabung={};
  async function kirim(args){ // ulang maks 3x hanya bila jaringan gagal; eid mencegah catatan ganda
    for(let i=0;i<3;i++){
      try{ return await rpc("lapor_pelanggaran",args); }
      catch(e){ if(e.kode && PESAN[e.kode]) throw e; await tidur(i?8000:3000); }
    }
    return null;
  }
  lapor=async function(sensor, detail={}, diam=false){
    if(!aktif || !K(sensor)) return;
    const now=Date.now();
    if(jeda[sensor] && now-jeda[sensor]<4000){ gabung[sensor]=(gabung[sensor]||0)+1; return; } // gabungkan kejadian beruntun
    jeda[sensor]=now;
    let catat=false; detail={...detail};
    if(gabung[sensor]){ detail.digabung=gabung[sensor]; gabung[sensor]=0; }
    // Whitelist: aktivitas wajar hanya dicatat, tidak dihitung sebagai pelanggaran
    if(sensor==="keluar_tab"){
      if(detail.jenis==="tersembunyi" && now-terakhirSentuh>45000){ catat=true; detail.jenis="layar_mati_saat_diam"; detail.diam_detik=Math.round((now-terakhirSentuh)/1000); }
      if(detail.jenis==="blur"){ if(await tungguFokus(3000)){ catat=true; detail.jenis="notifikasi_sesaat"; } }
    }
    if(sensor==="gestur_hp" && detail.jari===2){ catat=true; detail.jenis="cubit_perbesar"; }
    try{
      const r=await kirim({p_token:token,p_hasil:U.hasil_id,p_sensor:sensor,p_detail:detail,p_eid:acakId(),p_catat_saja:catat});
      if(!r || r.diabaikan) return;
      perbaruiPel(r.pelanggaran);
      if(r.status==="dikeluarkan"){ aktif=false; lepasSensor(); tampilHasil("dikeluarkan"); return; }
      if(!diam){
        $("judulPeringatan").textContent=`Pelanggaran ${r.pelanggaran}/${r.maks}`;
        $("isiPeringatan").textContent=(NAMA_SENSOR[sensor]||sensor)+". Kejadian ini tercatat dan dilihat oleh guru Anda.";
        $("lapisPeringatan").classList.add("on");
      }
    }catch(err){ if(err.kode==="SESI_TIDAK_VALID") alert(err.message); }
  };

  // --- Antrean jawaban saat sinyal putus (jawaban terbaru per soal saja) ---
  const rpcAsli=rpc; let antri=new Map(), kunciLS=()=>U&&("ru_antri_"+U.hasil_id), mengirim=false;
  const simpanLS=()=>{ try{ const k=kunciLS(); if(!k) return; antri.size?localStorage.setItem(k,JSON.stringify([...antri])):localStorage.removeItem(k); }catch{} };
  const pulihLS=()=>{ try{ const k=kunciLS(); const v=k&&localStorage.getItem(k); if(v){ antri=new Map(JSON.parse(v)); } }catch{} };
  const status=t=>{ const s=document.getElementById("statusSimpan"); if(s){ s.textContent=t; } };
  const sementara=e=>!(e&&e.kode&&PESAN[e.kode]);
  async function kuras(){
    if(mengirim||!antri.size) return; mengirim=true;
    try{
      for(const [soal,args] of [...antri]){
        try{ await rpcAsli("simpan_jawaban",args); antri.delete(soal); }
        catch(e){ if(sementara(e)) break; antri.delete(soal); }
      }
      simpanLS();
      status(antri.size?`📶 ${antri.size} jawaban menunggu sinyal`:"✓ tersimpan");
    } finally{ mengirim=false; }
  }
  rpc=async function(fn,args){
    if(fn==="simpan_jawaban"){
      try{ const r=await rpcAsli(fn,args); if(antri.delete(args.p_soal)) simpanLS(); return r; }
      catch(e){
        if(!sementara(e)) throw e;
        antri.set(args.p_soal,args); simpanLS();
        setTimeout(()=>status(`📶 ${antri.size} jawaban disimpan di HP, dikirim otomatis`),0);
        return {ok:true,antri:true};
      }
    }
    if(fn==="selesai_ujian" && antri.size){ // kirim sisa jawaban dulu sebelum mengakhiri
      for(let i=0;i<4 && antri.size;i++){ await kuras(); if(antri.size) await tidur(2000); }
    }
    if(fn==="mulai_ujian"){ const r=await rpcAsli(fn,args); setTimeout(()=>{ pulihLS(); kuras(); },0); return r; }
    return rpcAsli(fn,args);
  };
  setInterval(kuras,5000);
  window.addEventListener("online",kuras);
}

/* ======================= PANEL GURU ======================= */
if(typeof tabMonitor==="function"){
  let MON=null, berjalan=false;
  const rpcP=rpc;
  rpc=async function(fn,args={}){ const r=await rpcP(fn,args); if(fn==="p_monitor"&&r) MON=r; return r; };
  const st=document.createElement("style");
  st.textContent=`.radarKartu{border-left:3px solid var(--kuning)}.radarKartu .nm{display:inline-block;margin:3px 6px 3px 0}`;
  document.head.appendChild(st);
  const asli=tabMonitor;
  tabMonitor=async function(){
    if(berjalan) return; berjalan=true; // cegah permintaan menumpuk saat sinyal lambat
    try{ await asli(); } finally{ berjalan=false; }
    if(!MON||tabKini!=="monitor") return;
    const peta={}; MON.peserta.forEach(p=>peta[p.hasil_id]=p);
    document.querySelectorAll('#tabIsi [data-a="login"]').forEach(b=>{
      const p=peta[b.dataset.h]; if(!p||!(p.radar>=3)) return;
      const sel=b.closest("tr")&&b.closest("tr").children[1]; if(!sel||sel.querySelector(".chipRadar")) return;
      const c=document.createElement("span"); c.className="chip chipRadar "+(p.radar>=6?"merah":"kuning");
      c.textContent=p.radar>=6?"radar: tinggi":"radar: perlu dicek"; c.title="Skor risiko 15 menit terakhir: "+p.radar;
      sel.append(" ",c);
    });
    const daftar=MON.peserta.filter(p=>p.radar>=3).sort((a,b)=>b.radar-a.radar);
    const lama=document.getElementById("radarRingkas"); if(lama) lama.remove();
    if(daftar.length){
      const k=document.createElement("div"); k.id="radarRingkas"; k.className="kartu radarKartu";
      k.innerHTML=`<b>📡 Radar: ${daftar.length} siswa perlu dicek</b> <span class="redup">— bukan vonis; cek langsung ke siswa. Aktivitas wajar (layar mati saat diam, notifikasi sesaat, cubit perbesar) tidak dihitung.</span>
        <div style="margin-top:6px">${daftar.slice(0,12).map(p=>`<span class="chip ${p.radar>=6?"merah":"kuning"} nm">${esc(p.nama)} • ${esc(p.kelas)}</span>`).join("")}${daftar.length>12?`<span class="redup">+${daftar.length-12} lainnya</span>`:""}</div>`;
      const isi=document.getElementById("tabIsi"); if(isi) isi.prepend(k);
    }
  };
}
})();

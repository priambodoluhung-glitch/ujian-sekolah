/* Admin: menu Perawatan — unduh cadangan data, simulasi 900 siswa ON/OFF */
(function(){
const tampilAsli=tampilApp;
tampilApp=function(){
  const admin=SAYA&&SAYA.peran==="admin";
  if(admin&&halaman==="perawatan"){
    const m=hlmMapel; hlmMapel=hlmPerawatan; halaman="mapel";
    try{ tampilAsli(); } finally{ hlmMapel=m; halaman="perawatan"; }
    document.querySelectorAll("nav [data-h]").forEach(b=>b.classList.toggle("on",b.dataset.h==="perawatan"));
  } else tampilAsli();
  if(admin){
    const nav=document.querySelector("nav");
    if(nav&&!nav.querySelector('[data-h="perawatan"]')){
      const b=document.createElement("button"); b.dataset.h="perawatan"; b.textContent="Perawatan";
      if(halaman==="perawatan") b.className="on";
      b.onclick=()=>{ halaman="perawatan"; ujianKini=null; clearInterval(timerMonitor); tampilApp(); };
      nav.append(b);
    }
  }
};
async function hlmPerawatan(){
  const s=await coba(()=>rpc("p_simulasi_status",{}))||{aktif:false,akun:0};
  const link=location.href.replace(/panel\.html.*$/,"beban.html");
  $("#isi").innerHTML=`<h1>Perawatan</h1>
  <div class="kartu"><h2>💾 Cadangan data</h2>
    <div class="redup">Mengunduh satu file berisi akun, mapel, ujian, soal, bank soal, link, hasil & nilai, dan pengaturan. Simpan file ini di Google Drive/laptop. Sebaiknya unduh setelah setiap ujian besar.</div>
    <button class="utama" id="btnCadangan" style="margin-top:12px">Unduh cadangan sekarang</button>
    <div class="redup" id="infoCadangan" style="margin-top:8px"></div></div>
  <div class="kartu"><h2>🧪 Simulasi 900 siswa</h2>
    <div class="redup">Menguji apakah server kuat dipakai banyak siswa sekaligus, memakai ${s.akun} akun palsu (kelas ZZ-BEBAN) yang tidak muncul di daftar siswa, ujian, maupun rekap.<br>
    Status: ${s.aktif?'<span class="chip kuning">ON — akun simulasi bisa login</span>':'<span class="chip hijau">OFF — akun simulasi terkunci</span>'}</div>
    <div class="baris" style="margin-top:12px;gap:8px;flex-wrap:wrap">
      <button class="${s.aktif?"":"utama"}" id="btnSim">${s.aktif?"Matikan (OFF)":"Nyalakan (ON)"}</button>
      ${s.aktif?`<a href="${esc(link)}" target="_blank"><button class="utama">Buka halaman simulasi ›</button></a>`:""}</div>
    <div class="redup" style="margin-top:8px">Cara pakai: Nyalakan → Buka halaman simulasi → tekan Mulai, tunggu ±4 menit → lihat kolom <b>gagal</b> (harus 0) dan <b>p95</b> (di bawah 1000 ms = lancar) → Matikan lagi. Setiap ON/OFF, data simulasi lama otomatis dibersihkan.</div></div>`;
  $("#btnCadangan").onclick=()=>coba(async()=>{
    $("#infoCadangan").textContent="Menyiapkan…";
    const d=await rpc("p_cadangan",{p_token:token});
    const tgl=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16).replace(/[T:]/g,"-");
    const blob=new Blob([JSON.stringify(d)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`cadangan-ujian-${tgl}.json`; a.click();
    $("#infoCadangan").textContent=`Selesai: ${d.akun.length} akun, ${d.ujian.length} ujian, ${d.soal.length} soal, ${d.hasil.length} hasil (${Math.round(blob.size/1024)} KB).`;
  });
  $("#btnSim").onclick=()=>coba(async()=>{
    if(!s.aktif&&!confirm("Nyalakan simulasi? Akun palsu bisa login sampai dimatikan lagi.")) return;
    await rpc("p_simulasi",{p_token:token,p_aktif:!s.aktif}); notif(s.aktif?"Simulasi dimatikan":"Simulasi dinyalakan"); hlmPerawatan();
  });
}
window.hlmPerawatan=hlmPerawatan;
})();

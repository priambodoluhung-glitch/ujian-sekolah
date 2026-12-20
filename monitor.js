/* Monitor per kelas: ringkasan tiap kelas, angka ikut kelas terpilih, CSV per kelas */
(function(){
const st=document.createElement("style");
st.textContent=`.kelasGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.kelasK{text-align:left;display:flex;flex-direction:column;gap:2px;padding:10px 12px;font-size:12px;color:var(--redup)}
.kelasK b{font-size:16px;color:var(--teks)}.kelasK.on{border-color:var(--aksen);background:#0c2b36}`;
document.head.appendChild(st);
})();
tabMonitor = async function(){
  const M = await coba(()=>rpc("p_monitor",{p_token:token,p_ujian:ujianKini})); if(!M) return;
  const P = M.peserta.filter(p=>!filterKelas||p.kelas===filterKelas);
  if(urutMon==="nilai") P.sort((a,b)=>(b.nilai??-1)-(a.nilai??-1)); if(urutMon==="pel") P.sort((a,b)=>b.pelanggaran-a.pelanggaran);
  const D=M.peserta.filter(p=>!filterKelas||p.kelas===filterKelas); const hitung = s=>D.filter(p=>p.status===s).length, nilai=D.filter(p=>p.nilai!=null).map(p=>+p.nilai);
  if(urutMon==="kelas") P.sort((a,b)=>String(a.kelas).localeCompare(String(b.kelas),"id",{numeric:true})||String(a.nama).localeCompare(String(b.nama),"id"));
  const kelasAda=[...new Set(M.peserta.map(p=>p.kelas))].sort((a,b)=>String(a).localeCompare(String(b),"id",{numeric:true}));
  const ringkas=kelasAda.map(k=>{ const q=M.peserta.filter(p=>p.kelas===k), n=q.filter(p=>p.nilai!=null).map(p=>+p.nilai), c=s=>q.filter(p=>p.status===s).length, pel=q.filter(p=>p.pelanggaran>0).length;
    return `<button class="kelasK ${k===filterKelas?"on":""}" data-k="${esc(k)}"><b>${esc(k)}</b><span>${q.length} siswa</span><span style="color:var(--aksen)">${c("mengerjakan")} mengerjakan</span><span>${c("selesai")} selesai</span>${c("dikeluarkan")?`<span style="color:var(--merah)">${c("dikeluarkan")} dikeluarkan</span>`:""}${pel?`<span style="color:var(--kuning)">${pel} melanggar</span>`:""}<span>rata ${n.length?(n.reduce((x,y)=>x+y,0)/n.length).toFixed(1):"-"}</span></button>`; }).join("");
  $("#tabIsi").innerHTML = `<div class="statis"><div><span class="redup">Peserta${filterKelas?" "+esc(filterKelas):""}</span><b>${D.length}</b></div>
    <div><span class="redup">Mengerjakan</span><b style="color:var(--aksen)">${hitung("mengerjakan")}</b></div><div><span class="redup">Selesai</span><b>${hitung("selesai")}</b></div>
    <div><span class="redup">Dikeluarkan</span><b style="color:var(--merah)">${hitung("dikeluarkan")}</b></div>
    <div><span class="redup">Rata-rata</span><b>${nilai.length?(nilai.reduce((a,b)=>a+b,0)/nilai.length).toFixed(1):"-"}</b></div></div>
    ${kelasAda.length>1?`<div class="kartu"><div class="baris" style="justify-content:space-between;margin-bottom:8px"><b>Per kelas</b><span class="redup">Klik kelas untuk menampilkan siswanya saja</span></div><div class="kelasGrid">${ringkas}</div></div>`:""}
    <div class="kartu"><div class="baris" style="justify-content:space-between;margin-bottom:10px">
      <div class="baris"><select id="mKelas" style="width:auto"><option value="">Semua kelas</option>${kelasAda.map(k=>`<option ${k===filterKelas?"selected":""}>${esc(k)}</option>`).join("")}</select>
      <select id="mUrut" style="width:auto"><option value="kelas">Urut kelas & nama</option><option value="nilai" ${urutMon==="nilai"?"selected":""}>Nilai tertinggi</option><option value="pel" ${urutMon==="pel"?"selected":""}>Pelanggaran terbanyak</option></select></div>
      <div class="baris"><span class="redup">Diperbarui tiap 5 detik</span><button class="kecil" id="btnCsv">Unduh CSV${filterKelas?" "+esc(filterKelas):""}</button></div></div>
    <div style="overflow-x:auto"><table><tr><th>Siswa</th><th>Status</th><th>Terjawab</th><th>Pelanggaran</th><th>Waktu</th><th>Nilai</th><th>Aksi</th></tr>
    ${P.map(p=>`<tr><td><span class="titik" style="background:${p.status==="mengerjakan"?(p.online?"var(--hijau)":"var(--redup)"):"transparent"}"></span><b>${esc(p.nama)}</b><div class="redup">${esc(p.nis)} • ${esc(p.kelas)}</div></td>
      <td><span class="chip ${p.status==="mengerjakan"?"biru":p.status==="dikeluarkan"?"merah":"hijau"}">${p.status}</span>${p.ditahan?` <span class="chip kuning" title="Nilai ditahan karena sensor pola waktu">ditahan</span>`:""}</td>
      <td>${p.terjawab}/${M.jumlah_soal}</td>
      <td><span class="chip ${p.pelanggaran?"merah":""}">${p.pelanggaran}/${M.maks}</span><div class="redup">${p.log.map(l=>esc(NAMA_SENSOR[l.sensor]||l.sensor)).slice(0,3).join(", ")}</div></td>
      <td>${p.status==="mengerjakan"?"sisa "+menit(p.sisa_detik):menit(p.durasi_detik)}</td><td><b>${p.nilai??"-"}</b></td>
      <td><div class="baris" style="gap:5px">
        ${p.status==="mengerjakan"?`<button class="kecil" data-a="waktu" data-h="${p.hasil_id}">+5 mnt</button>`:""}
        <button class="kecil" data-a="login" data-h="${p.hasil_id}" title="Izinkan pindah perangkat">Reset Login</button>
        ${M.admin&&p.pelanggaran?`<button class="kecil" data-a="pel" data-h="${p.hasil_id}">Reset Pelanggaran</button>`:""}
        ${M.admin&&p.ditahan?`<button class="kecil" data-a="terbit" data-h="${p.hasil_id}">Terbitkan Nilai</button>`:""}
        ${M.admin&&p.status!=="mengerjakan"?`<button class="kecil bahaya" data-a="hapus" data-h="${p.hasil_id}">Ujian Ulang</button>`:""}
      </div></td></tr>`).join("") || `<tr><td colspan="7" class="redup">Belum ada siswa yang masuk.</td></tr>`}</table></div></div>`;
  $("#mKelas").onchange = e=>{ filterKelas=e.target.value; tabMonitor(); };
  document.querySelectorAll(".kelasK").forEach(b=>b.onclick=()=>{ filterKelas = filterKelas===b.dataset.k?"":b.dataset.k; tabMonitor(); });
  $("#mUrut").onchange = e=>{ urutMon=e.target.value; tabMonitor(); };
  $("#btnCsv").onclick = ()=>{ const rows=[["Nama","NIS","Kelas","Status","Terjawab","Pelanggaran","Nilai"],...P.map(p=>[p.nama,p.nis,p.kelas,p.status,p.terjawab,p.pelanggaran,p.nilai??""])];
    const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv"})); a.download=`nilai-${filterKelas?filterKelas+"-":""}${(U.judul||"ujian").replace(/[^\w]+/g,"-")}.csv`; a.click(); };
  const AKSI = {waktu:["p_tambah_waktu",{p_menit:5},null],login:["reset_login",{},null],pel:["reset_pelanggaran",{},"Reset pelanggaran siswa ini ke 0? Log tetap tersimpan."],
    terbit:["p_terbitkan_nilai",{},"Terbitkan nilai yang ditahan?"],hapus:["p_hapus_nilai",{},"Hapus nilai & jawaban siswa ini agar bisa ujian ulang dari awal?"]};
  document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>coba(async()=>{ const [fn,ext,tanya]=AKSI[b.dataset.a]; if(tanya && !confirm(tanya)) return;
    await rpc(fn,{p_token:token,p_hasil:b.dataset.h,...ext}); notif("Berhasil"); tabMonitor(); }));
  clearInterval(timerMonitor); timerMonitor = setInterval(()=>{ if(tabKini==="monitor" && !document.hidden) tabMonitor(); },5000);
};

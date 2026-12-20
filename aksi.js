/* Panel: Cari siswa bermasalah, Izinkan lanjut, Lanjutkan semua, akun per orang (tambah/edit/sandi), Siswa per kelas */
(function(){
const st=document.createElement("style");
st.textContent=`.hasilCari{border:1px solid var(--garis);border-radius:12px;padding:10px 12px;margin-top:8px;background:var(--kartu2)}
.hasilCari .aksiC{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}`;
document.head.appendChild(st);
const urutKelas=(a,b)=>String(a).localeCompare(String(b),"id",{numeric:true});
let MON=null, AKUN=[];
const rpcAsli=rpc;
rpc=async function(fn,args={}){
  const r=await rpcAsli(fn,args);
  if(fn==="p_monitor"&&r) MON=r;
  if(fn==="p_akun_list"&&Array.isArray(r)) AKUN=r;
  return r;
};
const mintaMenit=(teks,awal)=>{ const v=prompt(teks,String(awal)); if(v===null) return null; const n=parseInt(v,10); if(!(n>=1&&n<=120)){ notif("Isi menit 1–120."); return null; } return n; };
async function lanjut(hasil,setelah){ const m=mintaMenit("Izinkan siswa melanjutkan. Jawaban lama tetap tersimpan.\nTambah berapa menit ke sisa waktunya?",10); if(m===null) return;
  await rpc("p_izin_lanjut",{p_token:token,p_hasil:hasil,p_menit:m}); notif(`Siswa boleh melanjutkan (+${m} menit). Minta siswa membuka link ujian lagi.`); setelah&&setelah(); }

/* ---------- Monitor: Izinkan lanjut + Lanjutkan semua ---------- */
const monAsli=tabMonitor;
tabMonitor=async function(){
  await monAsli();
  if(!MON) return;
  const peta={}; MON.peserta.forEach(p=>peta[p.hasil_id]=p);
  document.querySelectorAll('#tabIsi [data-a="login"]').forEach(b=>{
    const p=peta[b.dataset.h]; if(!p) return; const wadah=b.parentElement;
    if(p.status!=="mengerjakan"){
      const x=document.createElement("button"); x.className="kecil"; x.textContent="Izinkan lanjut";
      x.title="Buka kembali untuk siswa ini (jawaban tetap), dengan tambahan waktu"; x.onclick=()=>coba(()=>lanjut(p.hasil_id,tabMonitor)); wadah.prepend(x);
      if(p.alasan==="ditutup"){ const c=document.createElement("span"); c.className="chip kuning"; c.textContent="terhenti: ujian ditutup"; b.closest("tr").children[1].append(" ",c); }
    } else {
      const w=wadah.querySelector('[data-a="waktu"]'); if(w){ w.textContent="+ Waktu"; w.onclick=()=>coba(async()=>{ const m=mintaMenit("Tambah berapa menit?",5); if(m===null) return;
        await rpc("p_tambah_waktu",{p_token:token,p_hasil:p.hasil_id,p_menit:m}); notif(`+${m} menit — layar siswa ikut berubah dalam ±20 detik`); tabMonitor(); }); }
    }
  });
  const terhenti=MON.peserta.filter(p=>p.status==="selesai"&&p.alasan==="ditutup").length;
  if(terhenti&&!document.querySelector("#btnLanjutSemua")){
    const kartu=document.querySelector("#tabIsi .kartu:last-child .baris");
    if(kartu) kartu.insertAdjacentHTML("beforeend",`<button class="kecil" id="btnLanjutSemua">Lanjutkan semua yang terhenti (${terhenti})</button>`);
    const b=$("#btnLanjutSemua"); if(b) b.onclick=()=>coba(async()=>{ const m=mintaMenit(`${terhenti} siswa terhenti karena ujian ditutup.\nLanjutkan semuanya dengan tambahan berapa menit?`,10); if(m===null) return;
      const r=await rpc("p_lanjut_semua",{p_token:token,p_ujian:ujianKini,p_menit:m}); notif(`${r.jumlah} siswa boleh melanjutkan (+${m} menit)`); tabMonitor(); });
  }
};

/* ---------- Cari siswa bermasalah (di Daftar Ujian) ---------- */
function htmlCari(x){
  const st=x.status==="mengerjakan"?`<span class="chip biru">mengerjakan • sisa ${menit(x.sisa_detik)}</span>`:x.status==="dikeluarkan"?`<span class="chip merah">dikeluarkan</span>`:`<span class="chip hijau">selesai${x.alasan==="ditutup"?" (ujian ditutup)":""}</span>`;
  return `<div class="hasilCari"><b>${esc(x.nama)}</b> <span class="redup">${esc(x.nis||"")} • ${esc(x.kelas)}</span><div class="redup">${esc(x.ujian)} • ${x.terjawab} terjawab • pelanggaran ${x.pelanggaran}/${x.maks} • ${x.online?"🟢 online":"⚪ tidak aktif"}</div>${st}
  <div class="aksiC">
    <button class="kecil" data-c="login" data-h="${x.hasil_id}" title="Pindah HP/laptop">Reset Login</button>
    ${x.pelanggaran?`<button class="kecil" data-c="pel" data-h="${x.hasil_id}">Reset Pelanggaran</button>`:""}
    ${x.status==="mengerjakan"?`<button class="kecil" data-c="w5" data-h="${x.hasil_id}">+5 mnt</button><button class="kecil" data-c="w10" data-h="${x.hasil_id}">+10 mnt</button><button class="kecil" data-c="wx" data-h="${x.hasil_id}">+ menit…</button>`
      :`<button class="kecil utama" data-c="lanjut" data-h="${x.hasil_id}">Izinkan lanjut</button>`}
  </div></div>`;
}
const daftarAsli=hlmDaftarUjian;
hlmDaftarUjian=async function(){
  await daftarAsli();
  if(!SAYA||SAYA.peran==="siswa") return;
  const kotak=document.createElement("div"); kotak.className="kartu";
  kotak.innerHTML=`<div class="baris" style="justify-content:space-between"><b>🔎 Bantu siswa</b><span class="redup">Ketik nama atau NIS — semua tombol bantuan muncul di sini</span></div>
    <input id="cariS" placeholder="mis. Rizky atau 12089" style="margin-top:8px" autocomplete="off"><div id="cariHasil"></div>`;
  const statis=document.querySelector("#isi .statis"); if(statis) statis.after(kotak); else $("#isi").prepend(kotak);
  let t; const muat=async()=>{ const q=$("#cariS").value.trim(); if(q.length<2){ $("#cariHasil").innerHTML=""; return; }
    const r=await coba(()=>rpc("p_cari_siswa",{p_token:token,p_q:q}))||[];
    $("#cariHasil").innerHTML=r.map(htmlCari).join("")||`<div class="redup" style="margin-top:8px">Tidak ada siswa "${esc(q)}" di ujian yang Anda awasi.</div>`;
    document.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>coba(async()=>{ const h=b.dataset.h, c=b.dataset.c;
      if(c==="login"){ await rpc("reset_login",{p_token:token,p_hasil:h}); notif("Login direset — siswa bisa masuk dari perangkat lain"); }
      if(c==="pel"){ if(!confirm("Reset pelanggaran siswa ini ke 0? Jika dikeluarkan, siswa bisa lanjut lagi. Log tetap tersimpan.")) return; await rpc("reset_pelanggaran",{p_token:token,p_hasil:h}); notif("Pelanggaran direset"); }
      if(c==="w5"||c==="w10"||c==="wx"){ const m=c==="w5"?5:c==="w10"?10:mintaMenit("Tambah berapa menit?",15); if(m===null) return;
        await rpc("p_tambah_waktu",{p_token:token,p_hasil:h,p_menit:m}); notif(`+${m} menit — layar siswa ikut berubah dalam ±20 detik`); }
      if(c==="lanjut"){ await lanjut(h); }
      muat(); })); };
  $("#cariS").oninput=()=>{ clearTimeout(t); t=setTimeout(muat,300); };
};

/* ---------- Akun: per kelas, tambah satu, edit, ganti sandi ---------- */
function formAkun(siswa,a){
  const kelasAda=[...new Set(AKUN.map(x=>x.kelas).filter(Boolean))].sort(urutKelas);
  const baru=!a; a=a||{mapel:[]};
  const {el,tutup}=modal(baru?(siswa?"Tambah satu siswa":"Tambah satu guru"):`Edit ${siswa?"siswa":"guru"}: ${esc(a.nama)}`,
  `<div class="grid2">${siswa?`<div><label>Kelas</label><input id="fKelas" list="dlKls" value="${esc(a.kelas||"")}" placeholder="mis. X-1"><datalist id="dlKls">${kelasAda.map(k=>`<option value="${esc(k)}">`).join("")}</datalist></div>
    <div><label>NIS (dipakai untuk masuk)</label><input id="fNis" value="${esc(a.nis||"")}" inputmode="numeric"></div>`
    :`<div><label>Username (dipakai untuk masuk)</label><input id="fUser" value="${esc(a.username||"")}" autocomplete="off"></div><div></div>`}
    <div><label>Nama lengkap</label><input id="fNama" value="${esc(a.nama||"")}"></div>
    <div><label>${baru?"Kata sandi (min. 6 karakter)":"Kata sandi baru (kosongkan jika tidak diganti)"}</label><input id="fSandi" type="text" autocomplete="new-password"></div></div>
    ${siswa?"":`<label>Mapel yang diajar</label><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:4px">${SAYA.mapel.map(m=>`<label class="baris" style="margin:0;color:var(--teks)"><input type="checkbox" class="fMapel" value="${m.id}" ${(a.mapel||[]).includes(m.id)?"checked":""} style="width:auto"> ${esc(m.nama)}</label>`).join("")}</div>`}
    ${!baru?`<div class="redup" style="margin-top:8px">Mengganti kata sandi akan mengeluarkan akun ini dari semua perangkat.</div>`:""}
    <button class="utama" id="fSimpan" style="margin-top:14px">Simpan</button>`,560);
  el.querySelector("#fSimpan").onclick=()=>coba(async()=>{
    const v=id=>(el.querySelector(id)||{}).value?.trim()||"", sandi=v("#fSandi"), nama=v("#fNama");
    if(!nama) return notif("Nama wajib diisi.");
    if((baru&&sandi.length<6)||(sandi&&sandi.length<6)) return notif("Kata sandi minimal 6 karakter.");
    const mapel=[...el.querySelectorAll(".fMapel:checked")].map(c=>+c.value);
    if(siswa&&(!v("#fKelas")||!v("#fNis"))) return notif("Kelas dan NIS wajib diisi.");
    if(!siswa&&!v("#fUser")) return notif("Username wajib diisi.");
    if(baru){ await rpc("p_akun_simpan",{p_token:token,p_baris:[siswa?{peran:"siswa",kelas:v("#fKelas"),nis:v("#fNis"),nama,sandi}:{peran:"guru",username:v("#fUser"),nama,sandi,mapel}]}); }
    else { await rpc("p_akun_ubah",{p_token:token,p:siswa?{id:a.id,nama,kelas:v("#fKelas"),nis:v("#fNis"),sandi}:{id:a.id,nama,username:v("#fUser"),sandi,mapel}}); }
    notif("Tersimpan"); tutup(); hlmAkun(siswa?"siswa":"guru"); });
}
let kelasPilih="";
const akunAsli=hlmAkun;
hlmAkun=async function(peran){
  await akunAsli(peran);
  const siswa=peran==="siswa", tbl=$("#tAkun"), cari=$("#aCari"); if(!tbl||!cari) return;
  const bar=document.createElement("div"); bar.className="baris"; bar.style.marginBottom="10px";
  const kelasAda=[...new Set(AKUN.map(x=>x.kelas).filter(Boolean))].sort(urutKelas);
  bar.innerHTML=`${siswa?`<select id="aKelas" style="width:auto"><option value="">Semua kelas (${AKUN.length} siswa)</option>${kelasAda.map(k=>`<option ${k===kelasPilih?"selected":""}>${esc(k)}</option>`).join("")}</select><span class="redup" id="aJumlah"></span>`:""}
    <button class="utama" id="aSatu" style="margin-left:auto">+ Tambah satu ${siswa?"siswa":"guru"}</button>`;
  cari.before(bar);
  const terap=()=>{ // pasang tombol Edit + saring kelas setelah tabel digambar ulang
    let n=0;
    tbl.querySelectorAll("[data-id]").forEach(b=>{ const a=AKUN.find(x=>x.id===b.dataset.id), tr=b.closest("tr");
      if(siswa&&kelasPilih&&a&&a.kelas!==kelasPilih){ tr.style.display="none"; return; } tr.style.display=""; n++;
      if(!b.parentElement.querySelector(".bEdit")){ const e=document.createElement("button"); e.className="kecil bEdit"; e.textContent="Edit / sandi"; e.style.marginRight="5px"; e.onclick=()=>formAkun(siswa,a); b.before(e); } });
    const j=$("#aJumlah"); if(j) j.textContent=kelasPilih?`${n} siswa di ${kelasPilih}`:"";
  };
  cari.addEventListener("input",()=>setTimeout(terap,0));
  if($("#aKelas")) $("#aKelas").onchange=e=>{ kelasPilih=e.target.value; terap(); };
  $("#aSatu").onclick=()=>formAkun(siswa,null);
  terap();
};
})();

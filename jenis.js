/* Jenis ujian, semester, tahun ajaran: isian di Pengaturan, saring di Daftar Ujian & Rekap */
(function(){
const JENIS=["Ulangan Harian / Sumatif Lingkup Materi","Sumatif Tengah Semester (STS/PTS)","Sumatif Akhir Semester (SAS/PAS)",
 "Sumatif Akhir Tahun (SAT/PAT)","Ujian Sekolah (US)","Remedial","Pengayaan","Try Out / Latihan","Asesmen Diagnostik"];
const st=document.createElement("style");
st.textContent=`.chip.ungu{color:var(--ungu);border-color:#4a3a7a}.saringJ{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.saringJ select{width:auto}`;
document.head.appendChild(st);
const kini=new Date(), th=kini.getFullYear(), bl=kini.getMonth()+1;
const TA_DEF = bl>=7 ? `${th}/${th+1}` : `${th-1}/${th}`, SEM_DEF = bl>=7 ? "Ganjil" : "Genap";
let DAFTAR={}; // id -> data ujian dari p_ujian_list
const saring={jenis:"",semester:"",ta:""};
const label=u=>[u.jenis,u.semester&&("Smt "+u.semester),u.tahun_ajaran].filter(Boolean).join(" • ");

// Sisipkan jenis/semester/TA saat menyimpan, simpan daftar ujian untuk penyaring
const rpcAsli=rpc;
rpc=async function(fn,args={}){
  if(fn==="p_ujian_simpan" && document.querySelector("#pJenis") && args.p){
    args.p.jenis=$("#pJenis").value.trim(); args.p.semester=$("#pSem").value; args.p.tahun_ajaran=$("#pTA").value.trim(); }
  const r=await rpcAsli(fn,args);
  if(fn==="p_ujian_list" && Array.isArray(r)) r.forEach(u=>DAFTAR[u.id]=u);
  return r;
};

// Pengaturan ujian
const pengAsli=tabPengaturan;
tabPengaturan=function(){
  pengAsli();
  const g=document.querySelector("#tabIsi .grid2"); if(!g) return;
  const baru=ujianKini==="baru";
  const jenis=U.jenis||"", sem=U.semester||(baru?SEM_DEF:""), ta=U.tahun_ajaran||(baru?TA_DEF:"");
  const d=document.createElement("div"); d.className="grid2"; d.style.marginBottom="4px";
  d.innerHTML=`<div><label>Jenis ujian</label><input id="pJenis" list="dlJenis" value="${esc(jenis)}" placeholder="Pilih atau ketik sendiri">
    <datalist id="dlJenis">${JENIS.map(j=>`<option value="${esc(j)}">`).join("")}</datalist>
    <div class="redup">Istilah berubah? Ketik saja nama barunya.</div></div>
    <div class="grid2" style="gap:10px"><div><label>Semester</label><select id="pSem"><option value="">-</option>
      ${["Ganjil","Genap"].map(s=>`<option ${s===sem?"selected":""}>${s}</option>`).join("")}</select></div>
    <div><label>Tahun ajaran</label><input id="pTA" value="${esc(ta)}" placeholder="${TA_DEF}"></div></div>`;
  g.parentNode.insertBefore(d,g);
};

// Daftar ujian: label + penyaring
function pilihan(arr,nama,nilai,semua){ return `<select data-s="${nama}"><option value="">${semua}</option>${arr.map(v=>`<option ${v===nilai?"selected":""}>${esc(v)}</option>`).join("")}</select>`; }
function htmlSaring(){
  const all=Object.values(DAFTAR), uniq=k=>[...new Set(all.map(u=>u[k]).filter(Boolean))].sort();
  return `<div class="saringJ">${pilihan(uniq("jenis"),"jenis",saring.jenis,"Semua jenis")}${pilihan(uniq("semester"),"semester",saring.semester,"Semua semester")}${pilihan(uniq("tahun_ajaran"),"ta",saring.ta,"Semua tahun ajaran")}</div>`;
}
const cocok=u=>u && (!saring.jenis||u.jenis===saring.jenis)&&(!saring.semester||u.semester===saring.semester)&&(!saring.ta||u.tahun_ajaran===saring.ta);
function pasangSaring(root,terap){ root.querySelectorAll("[data-s]").forEach(s=>s.onchange=()=>{ saring[s.dataset.s]=s.value; terap(); }); }

const daftarAsli=hlmDaftarUjian;
hlmDaftarUjian=async function(){
  DAFTAR={}; await daftarAsli();
  const tbl=document.querySelector("#isi .kartu table"); if(!tbl) return;
  tbl.querySelectorAll("[data-u]").forEach(b=>{ const u=DAFTAR[b.dataset.u], td=b.closest("tr").querySelector("td");
    if(u&&label(u)) td.insertAdjacentHTML("beforeend",`<div style="margin-top:4px"><span class="chip ungu">${esc(label(u))}</span></div>`); });
  const box=document.createElement("div"); box.innerHTML=htmlSaring(); tbl.closest(".kartu").prepend(box);
  const terap=()=>tbl.querySelectorAll("[data-u]").forEach(b=>b.closest("tr").style.display=cocok(DAFTAR[b.dataset.u])?"":"none");
  pasangSaring(box,terap); terap();
};

// Rekap nilai: penyaring jenis ujian
const rekapAsli=lapRekap;
lapRekap=async function(){
  DAFTAR={}; await rekapAsli();
  const cek=[...document.querySelectorAll(".rU")]; if(!cek.length) return;
  cek.forEach(c=>{ const u=DAFTAR[c.value]; if(u&&label(u)) c.parentElement.insertAdjacentHTML("beforeend",` <span class="chip ungu">${esc(label(u))}</span>`); });
  const box=document.createElement("div"); box.innerHTML=htmlSaring(); cek[0].closest("div").before(box);
  const terap=()=>cek.forEach(c=>{ const ok=cocok(DAFTAR[c.value]); c.parentElement.style.display=ok?"":"none"; if(!ok) c.checked=false; });
  pasangSaring(box,terap); terap();
  $("#rSemua").onclick=()=>cek.forEach(c=>{ if(c.parentElement.style.display!=="none") c.checked=true; });
  $("#rSemua").textContent="Pilih semua yang tampil";
};
})();

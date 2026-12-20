/* Proktor (pengawas): akun proktor khusus ATAU guru yang ditugaskan. Tugas per kelas; kosong = semua kelas */
(function(){
const NAMA_AKSI={reset_login:"Reset Login",tambah_waktu:"Tambah waktu",reset_pelanggaran:"Reset Pelanggaran",buka_ujian:"Buka ujian",tutup_ujian:"Tutup ujian"};
const isProktor=()=>SAYA&&SAYA.peran==="proktor";
const tugas=()=>SAYA&&Array.isArray(SAYA.tugas_proktor)?SAYA.tugas_proktor:null; // null = bukan pengawas
const teksKelas=k=>k&&k.length?k.join(", "):"semua kelas";
let MAPEL_UJIAN={}, LAST_MON=null;
const milikSendiri=id=>SAYA.peran==="admin"||SAYA.mapel.some(m=>m.id==MAPEL_UJIAN[id]);

const rpcAsli=rpc;
rpc=async function(fn,args={}){
  const r=await rpcAsli(fn,args);
  if(fn==="p_ujian_list"&&Array.isArray(r)) r.forEach(u=>MAPEL_UJIAN[u.id]=u.mapel_id);
  if(fn==="p_monitor"&&r){ LAST_MON=r; if(r.proktor&&!r.admin){ r.admin=true; r._pengawas=true; } }
  return r;
};

tampilApp=function(){
  const admin=SAYA.peran==="admin", pro=isProktor();
  if(pro && halaman!=="ujian") halaman="ujian";
  const menu = pro ? [["ujian","Ujian"]] : [["ujian","Ujian"],["bank","Bank Soal"],["laporan","Laporan"],...(admin?[["siswa","Siswa"],["guru","Guru"],["proktor","Proktor"],["mapel","Mapel"]]:[])];
  const t=tugas();
  $("#app").innerHTML=`<div class="atas"><span class="logo">Ruang Ujian</span>
    <nav>${menu.map(([k,n])=>`<button data-h="${k}" class="${halaman===k?"on":""}">${n}</button>`).join("")}</nav>
    <span style="margin-left:auto" class="redup">${esc(SAYA.nama)} • ${admin?"Admin":pro?"Proktor":"Guru"}${!pro&&t?" + Pengawas":""}</span><button class="kecil" id="btnKeluar">Keluar</button></div>
    <div class="isi" id="isi"></div>`;
  document.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{ halaman=b.dataset.h; ujianKini=null; clearInterval(timerMonitor); tampilApp(); });
  $("#btnKeluar").onclick=keluar;
  ({ujian:()=>ujianKini?hlmUjian():hlmDaftarUjian(), laporan:hlmLaporan, bank:hlmBank, siswa:()=>hlmAkun("siswa"), guru:()=>hlmAkun("guru"), proktor:hlmProktor, mapel:hlmMapel})[halaman]();
};

const daftarAsli=hlmDaftarUjian;
hlmDaftarUjian=async function(){
  await daftarAsli();
  const t=tugas(); if(!t) return;
  if(isProktor()){ const b=$("#btnBaru"); if(b) b.remove(); }
  const k=document.querySelector("#isi h1+.redup");
  if(k) k.insertAdjacentHTML("afterend",`<div class="chip kuning" style="margin-top:6px">Tugas pengawas: ${esc(teksKelas(t))}</div>`);
  document.querySelectorAll("[data-u]").forEach(x=>{ if(!milikSendiri(x.dataset.u)) x.textContent="Pantau ›"; });
};

const ujianAsli=hlmUjian;
hlmUjian=async function(){
  if(ujianKini!=="baru" && (isProktor() || (tugas() && MAPEL_UJIAN[ujianKini]!==undefined && !milikSendiri(ujianKini)))) tabKini="monitor";
  await ujianAsli();
  if(!U||!U.proktor) return;
  document.querySelectorAll("[data-t]").forEach(b=>{ if(b.dataset.t!=="monitor") b.remove(); });
  const h=$("#btnHapus"); if(h) h.remove();
  if(!U.boleh_buka){ const a=$("#btnAktif"); if(a) a.remove(); }
};

const monAsli=tabMonitor;
tabMonitor=async function(){
  await monAsli();
  if(!LAST_MON||!LAST_MON._pengawas) return;
  document.querySelectorAll('[data-a="terbit"],[data-a="hapus"]').forEach(b=>b.remove());
  const kt=LAST_MON.kelas_tugas;
  if(kt&&kt.length&&!$("#catTugas")) $("#tabIsi").insertAdjacentHTML("afterbegin",`<div id="catTugas" class="chip kuning" style="margin-bottom:10px">Anda mengawasi kelas: ${esc(kt.join(", "))} — siswa kelas lain tidak ditampilkan.</div>`);
};

async function hlmProktor(){
  const [T,K]=await Promise.all([coba(()=>rpc("p_tugas_list",{p_token:token})),coba(()=>rpc("p_kelas_list",{p_token:token}))]);
  const daftar=T||[], kelas=K||[];
  const tingkat=[...new Set(kelas.map(k=>String(k).split(/[-\s]/)[0]))];
  const bertugas=daftar.filter(a=>a.ditugaskan||a.peran==="proktor");
  $("#isi").innerHTML=`<h1>Proktor (Pengawas)</h1><div class="redup" style="margin-bottom:14px">Pengawas bisa memantau ujian, Reset Login, tambah waktu, dan Reset Pelanggaran untuk siswa di kelas tugasnya. Pengawas <b>semua kelas</b> juga bisa buka/tutup ujian. Pengawas tidak bisa melihat soal & kunci atau mengubah nilai.</div>
  <div class="kartu"><h2>Tugaskan pengawas</h2>
    <label>Pilih guru (atau akun proktor)</label>
    <select id="tgAkun"><option value="">— pilih —</option>
      <optgroup label="Guru">${daftar.filter(a=>a.peran==="guru").map(a=>`<option value="${a.akun_id}">${esc(a.nama)}${a.ditugaskan?" ✓":""}</option>`).join("")}</optgroup>
      <optgroup label="Akun proktor">${daftar.filter(a=>a.peran==="proktor").map(a=>`<option value="${a.akun_id}">${esc(a.nama)}</option>`).join("")}</optgroup></select>
    <label>Kelas tugas <span class="redup">— tidak dicentang satu pun = semua kelas</span></label>
    <div class="baris" style="margin-bottom:6px">${tingkat.map(t=>`<button class="kecil" data-tk="${esc(t)}">Semua ${esc(t)}</button>`).join("")}<button class="kecil" id="tgBersih">Kosongkan (semua kelas)</button></div>
    <div id="tgKelas" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:4px">${kelas.map(k=>`<label class="baris" style="margin:0;color:var(--teks)"><input type="checkbox" value="${esc(k)}" style="width:auto"> ${esc(k)}</label>`).join("")}</div>
    <div class="baris" style="margin-top:12px"><button class="utama" id="tgSimpan">Simpan Tugas</button><span class="redup" id="tgInfo">Akses: semua kelas</span></div></div>
  <div class="kartu" style="overflow-x:auto"><h2>Daftar pengawas</h2><table><tr><th>Nama</th><th>Jenis akun</th><th>Kelas tugas</th><th></th></tr>
    ${bertugas.map(a=>`<tr><td>${esc(a.nama)}${a.aktif?"":' <span class="chip merah">nonaktif</span>'}</td><td>${a.peran==="guru"?"Guru":"Proktor khusus"}</td><td>${esc(teksKelas(a.kelas))}</td>
      <td><div class="baris" style="gap:5px"><button class="kecil" data-ed="${a.akun_id}">Ubah</button>${a.peran==="guru"?`<button class="kecil bahaya" data-cabut="${a.akun_id}">Cabut tugas</button>`:`<button class="kecil" data-nk="${a.akun_id}" data-akt="${a.aktif}">${a.aktif?"Nonaktifkan":"Aktifkan"}</button>`}</div></td></tr>`).join("")||'<tr><td colspan="4" class="redup">Belum ada pengawas.</td></tr>'}</table></div>
  <div class="kartu"><h2>Akun proktor khusus (bukan guru)</h2>
    <div class="redup">Untuk pengawas dari luar guru (staf TU, dll). Satu per baris: <code>Username, Nama, Kata sandi</code>. Kata sandi wajib untuk akun baru, minimal 6 karakter. Setelah dibuat, atur kelasnya di "Tugaskan pengawas".</div>
    <textarea id="pkTempel" placeholder="staf.tu1, Rahmat Hidayat, sandi123"></textarea>
    <button id="pkSimpan" style="margin-top:10px">Buat / perbarui akun</button></div>
  <div class="kartu" style="overflow-x:auto"><div class="baris" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">Catatan tindakan</h2><button class="kecil" id="pkCsv">Unduh CSV</button></div>
    <div class="redup" style="margin-bottom:8px">Reset Login, tambah waktu, Reset Pelanggaran, dan buka/tutup ujian oleh siapa pun tercatat di sini (300 terbaru).</div><table id="pkLog"><tr><td class="redup">Memuat…</td></tr></table></div>`;
  const cek=()=>[...document.querySelectorAll("#tgKelas input")];
  const info=()=>{ const v=cek().filter(c=>c.checked).map(c=>c.value); $("#tgInfo").textContent="Akses: "+teksKelas(v); };
  cek().forEach(c=>c.onchange=info);
  document.querySelectorAll("[data-tk]").forEach(b=>b.onclick=()=>{ const t=b.dataset.tk; const grp=cek().filter(c=>String(c.value).split(/[-\s]/)[0]===t); const semua=grp.every(c=>c.checked); grp.forEach(c=>c.checked=!semua); info(); });
  $("#tgBersih").onclick=()=>{ cek().forEach(c=>c.checked=false); info(); };
  $("#tgAkun").onchange=()=>{ const a=daftar.find(x=>x.akun_id===$("#tgAkun").value); cek().forEach(c=>c.checked=!!a&&(a.kelas||[]).includes(c.value)); info(); };
  $("#tgSimpan").onclick=()=>coba(async()=>{ const id=$("#tgAkun").value; if(!id) return notif("Pilih guru dulu.");
    const v=cek().filter(c=>c.checked).map(c=>c.value);
    await rpc("p_tugas_simpan",{p_token:token,p_akun:id,p_kelas:v}); notif("Tugas disimpan: "+teksKelas(v)); hlmProktor(); });
  document.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>{ $("#tgAkun").value=b.dataset.ed; $("#tgAkun").onchange(); $("#tgAkun").scrollIntoView({behavior:"smooth",block:"center"}); });
  document.querySelectorAll("[data-cabut]").forEach(b=>b.onclick=()=>coba(async()=>{ if(!confirm("Cabut tugas pengawas guru ini? Akun gurunya tetap ada.")) return;
    await rpc("p_tugas_hapus",{p_token:token,p_akun:b.dataset.cabut}); notif("Tugas dicabut"); hlmProktor(); }));
  document.querySelectorAll("[data-nk]").forEach(b=>b.onclick=()=>coba(async()=>{ await rpc("p_akun_nonaktif",{p_token:token,p_id:b.dataset.nk,p_aktif:b.dataset.akt!=="true"}); hlmProktor(); }));
  $("#pkSimpan").onclick=()=>coba(async()=>{
    const lama=new Set(daftar.filter(a=>a.peran==="proktor").map(a=>String(a.username).toLowerCase()));
    const data=$("#pkTempel").value.split("\n").map(l=>l.split(l.includes("\t")?"\t":",").map(x=>x.trim())).filter(r=>r.length>=2&&r[0]&&r[1])
      .map(r=>({peran:"proktor",username:r[0],nama:r[1],sandi:r[2]||""}));
    if(!data.length) return notif("Tidak ada baris yang terbaca.");
    const kurang=data.find(x=>(!lama.has(x.username.toLowerCase())&&!x.sandi)||(x.sandi&&x.sandi.length<6));
    if(kurang) return notif(`Kata sandi untuk ${kurang.username} wajib diisi, minimal 6 karakter.`);
    const r=await rpc("p_akun_simpan",{p_token:token,p_baris:data}); notif(`${r.disimpan} akun proktor disimpan`); hlmProktor(); });
  const L=await coba(()=>rpc("p_log_aksi",{p_token:token}))||[];
  const ket=l=>l.aksi==="tambah_waktu"?`+${(l.detail||{}).menit||""} menit`:"";
  $("#pkLog").innerHTML=`<tr><th>Waktu</th><th>Oleh</th><th>Tindakan</th><th>Siswa</th><th>Ujian</th></tr>`+
    (L.map(l=>`<tr><td class="redup">${new Date(l.waktu).toLocaleString("id-ID")}</td><td>${esc(l.nama)} <span class="chip">${esc(l.peran)}</span></td>
      <td>${esc(NAMA_AKSI[l.aksi]||l.aksi)} ${esc(ket(l))}</td><td>${esc(l.siswa||"-")}</td><td>${esc(l.ujian||"-")}</td></tr>`).join("")||'<tr><td colspan="5" class="redup">Belum ada tindakan tercatat.</td></tr>');
  $("#pkCsv").onclick=()=>unduhCsv("catatan-pengawas",[["Waktu","Oleh","Peran","Tindakan","Siswa","Ujian"],...L.map(l=>[new Date(l.waktu).toLocaleString("id-ID"),l.nama,l.peran,(NAMA_AKSI[l.aksi]||l.aksi)+" "+ket(l),l.siswa||"",l.ujian||""])]);
}
window.hlmProktor=hlmProktor;
})();

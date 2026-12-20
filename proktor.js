/* Peran Proktor (pengawas): hanya Daftar Ujian + Monitor. Admin: menu Proktor (akun + catatan tindakan) */
(function(){
const NAMA_AKSI={reset_login:"Reset Login",tambah_waktu:"Tambah waktu",reset_pelanggaran:"Reset Pelanggaran",buka_ujian:"Buka ujian",tutup_ujian:"Tutup ujian"};
const isProktor=()=>SAYA&&SAYA.peran==="proktor";

tampilApp=function(){
  const admin=SAYA.peran==="admin", pro=isProktor();
  if(pro && halaman!=="ujian") halaman="ujian";
  const menu = pro ? [["ujian","Ujian"]] : [["ujian","Ujian"],["bank","Bank Soal"],["laporan","Laporan"],...(admin?[["siswa","Siswa"],["guru","Guru"],["proktor","Proktor"],["mapel","Mapel"]]:[])];
  $("#app").innerHTML=`<div class="atas"><span class="logo">Ruang Ujian</span>
    <nav>${menu.map(([k,n])=>`<button data-h="${k}" class="${halaman===k?"on":""}">${n}</button>`).join("")}</nav>
    <span style="margin-left:auto" class="redup">${esc(SAYA.nama)} • ${admin?"Admin":pro?"Proktor":"Guru"}</span><button class="kecil" id="btnKeluar">Keluar</button></div>
    <div class="isi" id="isi"></div>`;
  document.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{ halaman=b.dataset.h; ujianKini=null; clearInterval(timerMonitor); tampilApp(); });
  $("#btnKeluar").onclick=keluar;
  ({ujian:()=>ujianKini?hlmUjian():hlmDaftarUjian(), laporan:hlmLaporan, bank:hlmBank, siswa:()=>hlmAkun("siswa"), guru:()=>hlmAkun("guru"), proktor:hlmProktor, mapel:hlmMapel})[halaman]();
};

const daftarAsli=hlmDaftarUjian;
hlmDaftarUjian=async function(){
  await daftarAsli();
  if(!isProktor()) return;
  const b=$("#btnBaru"); if(b) b.remove();
  const k=document.querySelector("#isi h1+.redup"); if(k) k.textContent="Anda masuk sebagai proktor: pilih ujian untuk memantau siswa, reset login, tambah waktu, atau reset pelanggaran.";
  document.querySelectorAll("[data-u]").forEach(x=>x.textContent="Pantau ›");
};

const ujianAsli=hlmUjian;
hlmUjian=async function(){
  if(isProktor()) tabKini="monitor";
  await ujianAsli();
  if(!isProktor()) return;
  document.querySelectorAll("[data-t]").forEach(b=>{ if(b.dataset.t!=="monitor") b.remove(); });
  const h=$("#btnHapus"); if(h) h.remove();
};

// Monitor: proktor boleh Reset Pelanggaran, tidak boleh Terbitkan Nilai / Ujian Ulang
const monAsli=tabMonitor;
tabMonitor=async function(){
  await monAsli();
  if(!isProktor()) return;
  document.querySelectorAll('[data-a="terbit"],[data-a="hapus"]').forEach(b=>b.remove());
};
const rpcAsli=rpc;
rpc=async function(fn,args={}){
  const r=await rpcAsli(fn,args);
  if(fn==="p_monitor" && r && r.proktor) r.admin=true; // tombol Reset Pelanggaran muncul; tombol lain dihapus di atas
  return r;
};

async function hlmProktor(){
  const d=await coba(()=>rpc("p_akun_list",{p_token:token,p_peran:"proktor"}))||[];
  $("#isi").innerHTML=`<h1>Proktor (Pengawas)</h1><div class="redup" style="margin-bottom:14px">Proktor bisa memantau semua ujian dan kelas, buka/tutup ujian, Reset Login, tambah waktu, dan Reset Pelanggaran. Proktor tidak bisa melihat soal & kunci, mengubah nilai, atau mengatur keamanan.</div>
    <div class="kartu"><h2>Tambah / perbarui proktor</h2>
      <div class="redup">Satu proktor per baris: <code>Username, Nama, Kata sandi</code> (pisah koma atau tab). Kata sandi wajib untuk akun baru, minimal 6 karakter; kosongkan untuk akun lama jika tidak diubah.</div>
      <textarea id="pkTempel" placeholder="pengawas1, Budi Santoso, sandi123"></textarea>
      <button class="utama" id="pkSimpan" style="margin-top:10px">Simpan</button></div>
    <div class="kartu" style="overflow-x:auto"><table><tr><th>Username</th><th>Nama</th><th>Status</th><th></th></tr>
      ${d.map(a=>`<tr><td>${esc(a.username)}</td><td>${esc(a.nama)}</td><td><span class="chip ${a.aktif?"hijau":"merah"}">${a.aktif?"aktif":"nonaktif"}</span></td>
        <td><button class="kecil" data-pk="${a.id}" data-akt="${a.aktif}">${a.aktif?"Nonaktifkan":"Aktifkan"}</button></td></tr>`).join("")||'<tr><td colspan="4" class="redup">Belum ada proktor.</td></tr>'}</table></div>
    <div class="kartu" style="overflow-x:auto"><div class="baris" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">Catatan tindakan pengawas & guru</h2><button class="kecil" id="pkCsv">Unduh CSV</button></div>
      <div class="redup" style="margin-bottom:8px">Semua Reset Login, tambah waktu, Reset Pelanggaran, dan buka/tutup ujian tercatat di sini (300 terbaru).</div><table id="pkLog"><tr><td class="redup">Memuat…</td></tr></table></div>`;
  $("#pkSimpan").onclick=()=>coba(async()=>{
    const lama=new Set(d.map(a=>a.username.toLowerCase()));
    const data=$("#pkTempel").value.split("\n").map(l=>l.split(l.includes("\t")?"\t":",").map(x=>x.trim())).filter(r=>r.length>=2&&r[0]&&r[1])
      .map(r=>({peran:"proktor",username:r[0],nama:r[1],sandi:r[2]||""}));
    if(!data.length) return notif("Tidak ada baris yang terbaca.");
    const kurang=data.find(x=>(!lama.has(x.username.toLowerCase())&&!x.sandi)||(x.sandi&&x.sandi.length<6));
    if(kurang) return notif(`Kata sandi untuk ${kurang.username} wajib diisi, minimal 6 karakter.`);
    const r=await rpc("p_akun_simpan",{p_token:token,p_baris:data}); notif(`${r.disimpan} proktor disimpan`); hlmProktor(); });
  document.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>coba(async()=>{ await rpc("p_akun_nonaktif",{p_token:token,p_id:b.dataset.pk,p_aktif:b.dataset.akt!=="true"}); hlmProktor(); }));
  const L=await coba(()=>rpc("p_log_aksi",{p_token:token}))||[];
  const ket=l=>l.aksi==="tambah_waktu"?`+${(l.detail||{}).menit||""} menit`:"";
  $("#pkLog").innerHTML=`<tr><th>Waktu</th><th>Oleh</th><th>Tindakan</th><th>Siswa</th><th>Ujian</th></tr>`+
    (L.map(l=>`<tr><td class="redup">${new Date(l.waktu).toLocaleString("id-ID")}</td><td>${esc(l.nama)} <span class="chip">${esc(l.peran)}</span></td>
      <td>${esc(NAMA_AKSI[l.aksi]||l.aksi)} ${esc(ket(l))}</td><td>${esc(l.siswa||"-")}</td><td>${esc(l.ujian||"-")}</td></tr>`).join("")||'<tr><td colspan="5" class="redup">Belum ada tindakan tercatat.</td></tr>');
  $("#pkCsv").onclick=()=>unduhCsv("catatan-pengawas",[["Waktu","Oleh","Peran","Tindakan","Siswa","Ujian"],...L.map(l=>[new Date(l.waktu).toLocaleString("id-ID"),l.nama,l.peran,(NAMA_AKSI[l.aksi]||l.aksi)+" "+ket(l),l.siswa||"",l.ujian||""])]);
}
window.hlmProktor=hlmProktor;
})();

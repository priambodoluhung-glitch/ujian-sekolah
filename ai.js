/* Tambahan panel: Papan Rumus (tanpa AI) + Asisten AI (GPT lewat Supabase) */
(function(){
const st=document.createElement("style");
st.textContent=`.papan{display:none;width:100%;background:var(--kartu2);border:1px solid var(--garis);border-radius:10px;padding:8px;margin-top:4px}
.papan.on{display:block}.papan .grp{font-size:11px;color:var(--redup);margin:6px 0 3px}
.papan button{padding:4px 8px;font-size:13px;margin:2px;min-width:38px}
.aiBtn{border-color:#5b4bb8!important;color:#c4b5fd!important}`;
document.head.appendChild(st);

const SIMBOL=[
 ["Dasar",[["a/b","\\frac{a}{b}"],["x²","x^{2}"],["xₙ","x_{n}"],["√","\\sqrt{x}"],["ⁿ√","\\sqrt[n]{x}"],["×","\\times"],["÷","\\div"],["±","\\pm"],["≠","\\neq"],["≤","\\leq"],["≥","\\geq"],["≈","\\approx"],["∞","\\infty"],["°","^{\\circ}"],["%","\\%"]]],
 ["Lanjut",[["∑","\\sum_{i=1}^{n}"],["∫","\\int_{a}^{b}"],["lim","\\lim_{x \\to a}"],["log","\\log_{a} b"],["sin","\\sin \\theta"],["cos","\\cos \\theta"],["tan","\\tan \\theta"],["π","\\pi"],["θ","\\theta"],["α","\\alpha"],["β","\\beta"],["Δ","\\Delta"],["λ","\\lambda"],["μ","\\mu"],["Ω","\\Omega"],["|x|","\\left| x \\right|"],["matriks","\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}"]]],
 ["Fisika",[["v=s/t","v = \\frac{s}{t}"],["F=ma","F = m \\cdot a"],["½mv²","E_k = \\frac{1}{2} m v^{2}"],["m/s²","\\text{m/s}^{2}"],["vektor","\\vec{F}"],["×10ⁿ","\\times 10^{n}"],["[M][L][T]","[M][L][T]^{-2}"]]],
 ["Kimia",[["H₂O","\\text{H}_2\\text{O}"],["H₂SO₄","\\text{H}_2\\text{SO}_4"],["→","\\rightarrow"],["⇌","\\rightleftharpoons"],["ion⁺","\\text{Na}^{+}"],["ion²⁻","\\text{SO}_4^{2-}"],["ΔH","\\Delta H"],["(aq)","_{(aq)}"],["(g)","_{(g)}"],["(s)","_{(s)}"],["(l)","_{(l)}"]]]
];

async function ai(body){
  const r=await fetch(`${SB_URL}/functions/v1/ai-soal`,{method:"POST",headers:{apikey:SB_KEY,Authorization:`Bearer ${SB_KEY}`,"Content-Type":"application/json"},body:JSON.stringify({token,...body})});
  const d=await r.json().catch(()=>({error:"GAGAL"}));
  if(!r.ok||d.error){
    const m={AI_BELUM_AKTIF:"Fitur AI belum aktif: kunci OpenAI belum disimpan di Supabase.",KUOTA_AI_HABIS:"Kuota hari ini sudah terpakai (Buat Soal AI: 1x per hari per guru). Coba lagi besok.",SESI_TIDAK_VALID:"Sesi berakhir, silakan masuk lagi.",OPENAI_GAGAL:"OpenAI menolak permintaan: "+(d.detail||"")};
    throw new Error(m[d.error]||"AI gagal: "+(d.detail||d.error||r.status));
  }
  return d;
}
window.aiPanggil=ai;

const asli=pasangKolom;
pasangKolom=function(ta){
  asli(ta);
  const alat=ta.nextElementSibling; if(!alat) return;
  const b1=document.createElement("button"); b1.type="button"; b1.className="kecil"; b1.textContent="⌨ Papan Rumus";
  const b2=document.createElement("button"); b2.type="button"; b2.className="kecil aiBtn"; b2.textContent="✨ Rapikan rumus (AI)";
  b2.title="Tulis rumus bebas (mis. 'x kuadrat', 'akar 2', 'H2O'), lalu klik: AI mengubahnya jadi rumus rapi";
  const papan=document.createElement("div"); papan.className="papan";
  papan.innerHTML=SIMBOL.map(([g,l])=>`<div class="grp">${g}</div>`+l.map(([t,x],i)=>`<button type="button" data-l="${esc(x)}">${esc(t)}</button>`).join("")).join("")+
    `<div class="redup" style="margin-top:6px">Klik simbol → rumus masuk di posisi kursor. Ganti huruf contoh (a, b, x, n) dengan angka Anda.</div>`;
  const pv=alat.querySelector(".pratinjau");
  alat.insertBefore(b1,pv); alat.insertBefore(b2,pv); alat.insertBefore(papan,pv);
  b1.onclick=()=>papan.classList.toggle("on");
  papan.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>sisip(ta,`$${b.dataset.l}$`));
  b2.onclick=async()=>{ const v=ta.value.trim(); if(!v) return notif("Tulis dulu teksnya.");
    const gbr=[]; const bersih=v.replace(/\[img:[^\]]*\]/g,m=>{gbr.push(m);return `[[GAMBAR${gbr.length-1}]]`;});
    b2.disabled=true; b2.textContent="⏳ AI bekerja…";
    try{ const r=await ai({mode:"rumus",teks:bersih});
      ta.value=r.teks.replace(/\[\[GAMBAR(\d+)\]\]/g,(m,i)=>gbr[+i]||""); ta.dispatchEvent(new Event("input")); notif("Rumus dirapikan — periksa pratinjaunya.");
    }catch(e){ notif(e.message); } b2.disabled=false; b2.textContent="✨ Rapikan rumus (AI)"; };
};

const bankAsli=hlmBank;
hlmBank=async function(){
  await bankAsli();
  const baris=document.querySelector("#bBaru")?.parentElement; if(!baris||baris.querySelector("#bAI")) return;
  const b=document.createElement("button"); b.id="bAI"; b.className="aiBtn"; b.textContent="✨ Buat Soal dengan AI";
  baris.insertBefore(b,baris.children[2]); b.onclick=buatAI;
};

function buatAI(){
  const mp=(SAYA.mapel.find(m=>m.id==bankMapel)||{}).nama||"";
  const {el,tutup}=modal("✨ Buat Soal dengan AI",`<div class="redup">AI membuat draf soal lengkap dengan kunci & pembahasan. <b>Periksa dulu</b> sebelum disimpan — AI bisa keliru.<br><b style="color:var(--kuning)">Kuota guru: 1x per hari, maksimal 20 soal sekali buat — manfaatkan sekaligus.</b></div>
    <label>Topik / materi (boleh tempel ringkasan materi atau tujuan pembelajaran)</label><textarea id="aTopik" rows="4" placeholder="mis. Hukum Newton tentang gerak; atau tempel paragraf materi"></textarea>
    <div class="grid2"><div><label>Jumlah soal</label><input id="aJml" type="number" min="1" max="20" value="20"></div>
    <div><label>Jenis</label><select id="aTipe"><option value="pg">Pilihan Ganda</option><option value="pgk">PG Kompleks</option><option value="bs">Benar/Salah</option><option value="campuran (pg, pgk, dan bs)">Campuran</option></select></div>
    <div><label>Tingkat</label><select id="aTkt"><option>mudah</option><option selected>sedang</option><option value="sulit (HOTS, analisis dan penalaran)">sulit (HOTS)</option></select></div></div>
    ${inputBab("","")}
    <div class="baris" style="margin-top:14px"><button class="utama aiBtn" id="aGo">✨ Buat</button><span class="redup" id="aInfo"></span></div><div id="aHasil" style="margin-top:12px"></div>`,780);
  let hasil=[];
  el.querySelector("#aGo").onclick=async()=>{ const topik=el.querySelector("#aTopik").value.trim(); if(!topik) return notif("Isi topiknya dulu.");
    const g=el.querySelector("#aGo"); g.disabled=true; el.querySelector("#aInfo").textContent="AI sedang menyusun soal (±30–90 detik untuk 20 soal)…";
    try{ const r=await ai({mode:"soal",topik,mapel:mp,jumlah:+el.querySelector("#aJml").value,tipe:el.querySelector("#aTipe").value,tingkat:el.querySelector("#aTkt").value});
      hasil=(r.soal||[]).map(s=>{ const tipe=["pg","pgk","bs"].includes(s.tipe)?s.tipe:"pg"; const opsi=tipe==="bs"?["Benar","Salah"]:(s.opsi||[]).map(String);
        let kunci=tipe==="pgk"?[].concat(s.kunci||[]).filter(k=>opsi.includes(k)):(opsi.includes(s.kunci)?s.kunci:""); if(tipe==="bs") kunci=/^b/i.test(String(s.kunci))?"Benar":"Salah";
        return {tipe,materi:s.materi||"",teks:s.teks||"",opsi,kunci,bobot:1,pembahasan:s.pembahasan||""}; }).filter(s=>s.teks&&s.opsi.length>=2&&(s.tipe==="pgk"?s.kunci.length:s.kunci));
      el.querySelector("#aInfo").textContent=`${hasil.length} soal siap. Centang yang ingin disimpan.`;
      el.querySelector("#aHasil").innerHTML=hasil.map((s,i)=>`<label class="baris" style="align-items:flex-start;color:var(--teks);margin:0"><input type="checkbox" class="aCek" data-i="${i}" checked style="width:auto;margin-top:16px"><div style="flex:1">${htmlSoalSiswa(s,i+1,true)}</div></label>`).join("")
        +(hasil.length?`<button class="utama" id="aSimpan">Simpan soal tercentang ke Bank</button>`:"");
      rumus(el.querySelector("#aHasil"));
      const sv=el.querySelector("#aSimpan"); if(sv) sv.onclick=()=>coba(async()=>{ const pilih=[...el.querySelectorAll(".aCek:checked")].map(c=>hasil[+c.dataset.i]); if(!pilih.length) return notif("Centang minimal satu.");
        const r2=await rpc("p_bank_impor",{p_token:token,p_mapel:bankMapel,p_bab:el.querySelector("#eBab").value.trim(),p_subbab:el.querySelector("#eSub").value.trim(),p_soal:pilih});
        notif(`${r2.jumlah} soal masuk bank`); tutup(); hlmBank(); });
    }catch(e){ el.querySelector("#aInfo").textContent=""; notif(e.message); }
    g.disabled=false; };
}
})();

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
    const m={AI_BELUM_AKTIF:"Fitur AI belum aktif: kunci OpenAI belum disimpan di Supabase.",KUOTA_AI_HABIS:"Kuota hari ini sudah terpakai (Buat Soal AI 1x/hari, Impor Word/PDF 1x/hari). Coba lagi besok.",SESI_TIDAK_VALID:"Sesi berakhir, silakan masuk lagi.",OPENAI_GAGAL:"OpenAI menolak permintaan: "+(d.detail||"")};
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
  const tbl=()=>{ if(/^\s*\|.*\|\s*$/m.test(ta.value)){ pv.style.display="block"; pv.innerHTML=konten(ta.value); rumus(pv); } };
  ta.addEventListener("input",tbl); tbl();
  const b3=document.createElement("button"); b3.type="button"; b3.className="kecil"; b3.textContent="⊞ Tabel";
  b3.onclick=()=>{ const u=prompt("Ukuran tabel: baris x kolom (termasuk baris judul)","3x3"); const m=(u||"").match(/(\d+)\s*[x×*]\s*(\d+)/i); if(!m) return;
    const R=Math.min(+m[1],30), C=Math.min(+m[2],10), b=k=>"| "+Array.from({length:C},(_,j)=>k===0?`Judul ${j+1}`:" ").join(" | ")+" |";
    const rows=[b(0),"|"+" --- |".repeat(C)]; for(let r=1;r<R;r++) rows.push(b(r)); sisip(ta,"\n"+rows.join("\n")+"\n"); notif("Tabel disisipkan. Isi tiap sel di antara tanda | ."); };
  alat.insertBefore(b1,pv); alat.insertBefore(b3,pv); alat.insertBefore(b2,pv); alat.insertBefore(papan,pv);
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
  const c=document.createElement("button"); c.id="bDok"; c.className="aiBtn"; c.textContent="📄 Impor Word/PDF (AI)";
  baris.insertBefore(c,b.nextSibling); c.onclick=imporDok;
};

function gambarTeks(t){ return String(t==null?"":t).replace(/\[\[GAMBAR(\d+)\]\]/g,(m,i)=>GAMBAR_SOAL[+i]?"[img:"+GAMBAR_SOAL[+i]+"]":""); }
function normal(r){ return (r.soal||[]).map(s=>{ s={...s,teks:gambarTeks(s.teks),pembahasan:gambarTeks(s.pembahasan),opsi:(s.opsi||[]).map(gambarTeks)}; const tipe=["pg","pgk","bs"].includes(s.tipe)?s.tipe:"pg"; const opsi=tipe==="bs"?["Benar","Salah"]:(s.opsi||[]).map(String);
  let kunci=tipe==="pgk"?[].concat(s.kunci||[]).filter(k=>opsi.includes(k)):(opsi.includes(s.kunci)?s.kunci:""); if(tipe==="bs") kunci=/^b/i.test(String(s.kunci))?"Benar":/^s/i.test(String(s.kunci))?"Salah":"";
  return {tipe,materi:s.materi||"",teks:s.teks||"",opsi,kunci,bobot:1,pembahasan:s.pembahasan||"",tebak:!!s.kunci_ditebak}; }).filter(s=>s.teks&&s.opsi.length>=2); }
function muatJS(url,cek){ return cek() ? Promise.resolve() : new Promise((ok,gagal)=>{ const x=document.createElement("script"); x.src=url; x.onload=ok; x.onerror=()=>gagal(new Error("Gagal memuat pembaca file")); document.head.appendChild(x); }); }
/* Rumus Word (OMML) -> LaTeX. mammoth membuang rumus, jadi diubah dulu jadi teks $...$ */
const OMML_NS="http://schemas.openxmlformats.org/officeDocument/2006/math", W_NS="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const OMML_CHR={"∑":"\\sum","∏":"\\prod","∫":"\\int","∬":"\\iint","∮":"\\oint","̂":"\\hat","̅":"\\bar","⃗":"\\vec","̃":"\\tilde","̇":"\\dot","¯":"\\overline"};
const OMML_SYM={"≤":"\\le ","≥":"\\ge ","≠":"\\ne ","×":"\\times ","·":"\\cdot ","∞":"\\infty ","→":"\\to ","∈":"\\in ","∪":"\\cup ","∩":"\\cap ","−":"-","°":"^\\circ ","%":"\\%","#":"\\#","&":"\\&","±":"\\pm ","π":"\\pi "};

const OMML_FN=["sin","cos","tan","cot","sec","csc","log","ln","lim","max","min","det"];
const OMML_KURUNG={"(":["(",")"],"[":["[","]"],"{":["\\{","\\}"],"|":["|","|"],"‖":["\\|","\\|"],"⟨":["\\langle","\\rangle"],"":[".","."]};
function ommlTeks(n){ let s=""; [...n.childNodes].forEach(c=>{ if(c.nodeType===1&&c.localName==="t") s+=c.textContent; }); return s; }
function ommlTeksFormat(t){ return t.split(/(\s+)/).map(tk=>{ if(/^\s+$/.test(tk)) return " ";
  if(/^[A-Za-z]{2,}$/.test(tk)) return OMML_FN.includes(tk)?"\\"+tk+" ":"\\text{"+tk+"}";
  return [...tk].map(ch=>OMML_SYM[ch]!==undefined?OMML_SYM[ch]:ch).join(""); }).join(""); }
function ommlAnak(n,nama){ return [...n.children].filter(c=>c.localName===nama); }
function ommlArg(n,nama){ const c=ommlAnak(n,nama)[0]; return c?ommlKonv(c):""; }
function ommlKonv(n){
  const k=n.localName;
  if(["oMath","oMathPara","e","num","den","sub","sup","deg","fName","lim","box","phant","groupChr","borderBox"].includes(k))
    return [...n.children].map(c=>ommlKonv(c)).join("");
  if(k==="r") return ommlTeksFormat(ommlTeks(n));
  if(k==="f") return "\\frac{"+ommlArg(n,"num")+"}{"+ommlArg(n,"den")+"}";
  if(k==="sSup") return "{"+ommlArg(n,"e")+"}^{"+ommlArg(n,"sup")+"}";
  if(k==="sSub") return "{"+ommlArg(n,"e")+"}_{"+ommlArg(n,"sub")+"}";
  if(k==="sSubSup") return "{"+ommlArg(n,"e")+"}_{"+ommlArg(n,"sub")+"}^{"+ommlArg(n,"sup")+"}";
  if(k==="sPre") return "{}_{"+ommlArg(n,"sub")+"}^{"+ommlArg(n,"sup")+"}{"+ommlArg(n,"e")+"}";
  if(k==="rad"){ const d=ommlArg(n,"deg"), e=ommlArg(n,"e"); return d?"\\sqrt["+d+"]{"+e+"}":"\\sqrt{"+e+"}"; }
  if(k==="d"){ const pr=ommlAnak(n,"dPr")[0]; const get=(nm,bw)=>{ const x=pr&&ommlAnak(pr,nm)[0]; const v=x?x.getAttributeNS(OMML_NS,"val"):null; return v===null?bw:v; };
    const b=get("begChr","("), en=get("endChr",")"), sep=get("sepChr",",");
    const isi=ommlAnak(n,"e").map(c=>ommlKonv(c)).join(sep===""?"":sep);
    const kb=OMML_KURUNG[b]||[b,b], ka=OMML_KURUNG[en]||[en,en];
    return "\\left"+kb[0]+" "+isi+" \\right"+ka[1]; }
  if(k==="func"){ const nm=ommlArg(n,"fName").trim(); const pn=OMML_FN.includes(nm)?"\\"+nm:"\\operatorname{"+nm+"}";
    return pn+" "+ommlArg(n,"e"); }
  if(k==="nary"){ const pr=ommlAnak(n,"naryPr")[0]; const chr=pr&&ommlAnak(pr,"chr")[0]; const c=chr?chr.getAttributeNS(OMML_NS,"val"):"∫";
    const op=OMML_CHR[c]||"\\int"; const sub=ommlArg(n,"sub"), sup=ommlArg(n,"sup");
    return op+(sub?"_{"+sub+"}":"")+(sup?"^{"+sup+"}":"")+" "+ommlArg(n,"e"); }
  if(k==="limLow"){ const e=ommlArg(n,"e"), lim=ommlArg(n,"lim"); return e==="\\lim"||e==="lim"?"\\lim_{"+lim+"}":e+"_{"+lim+"}"; }
  if(k==="limUpp") return ommlArg(n,"e")+"^{"+ommlArg(n,"lim")+"}";
  if(k==="bar") return "\\overline{"+ommlArg(n,"e")+"}";
  if(k==="acc"){ const pr=ommlAnak(n,"accPr")[0]; const ch=pr&&ommlAnak(pr,"chr")[0]; const c=ch?ch.getAttributeNS(OMML_NS,"val"):"̂"; return (OMML_CHR[c]||"\\hat")+"{"+ommlArg(n,"e")+"}"; }
  if(k==="eqArr") return "\\begin{aligned}"+ommlAnak(n,"e").map(c=>ommlKonv(c)).join(" \\\\ ")+"\\end{aligned}";
  if(k==="m") return "\\begin{pmatrix}"+ommlAnak(n,"mr").map(r=>ommlAnak(r,"e").map(c=>ommlKonv(c)).join(" & ")).join(" \\\\ ")+"\\end{pmatrix}";
  return "";
}
/* Nomor otomatis Word (1., A., a., i.) dijadikan teks biasa agar terbaca pembaca impor */
function ommlFmt(n,f){ if(f==="upperLetter") return String.fromCharCode(64+((n-1)%26+1)); if(f==="lowerLetter") return String.fromCharCode(96+((n-1)%26+1));
  if(f==="upperRoman"||f==="lowerRoman"){ const r=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]]; let x=n,o=""; r.forEach(([v,t])=>{ while(x>=v){o+=t;x-=v;} }); return f==="lowerRoman"?o.toLowerCase():o; }
  return String(n); }
async function ommlLabelDaftar(zip,dom){
  const nf=zip.file("word/numbering.xml"); if(!nf) return;
  const nd=new DOMParser().parseFromString(await nf.async("string"),"application/xml");
  const abs={}; [...nd.getElementsByTagNameNS(W_NS,"abstractNum")].forEach(a=>{ const lv={}; [...a.getElementsByTagNameNS(W_NS,"lvl")].forEach(l=>{ const g=(t)=>{ const x=l.getElementsByTagNameNS(W_NS,t)[0]; return x?x.getAttributeNS(W_NS,"val"):null; };
    lv[+l.getAttributeNS(W_NS,"ilvl")]={fmt:g("numFmt")||"decimal",start:+(g("start")||1),text:g("lvlText")||""}; }); abs[a.getAttributeNS(W_NS,"abstractNumId")]=lv; });
  const numAbs={}; [...nd.getElementsByTagNameNS(W_NS,"num")].forEach(n=>{ const a=n.getElementsByTagNameNS(W_NS,"abstractNumId")[0]; numAbs[n.getAttributeNS(W_NS,"numId")]=a?a.getAttributeNS(W_NS,"val"):null; });
  const cnt={};
  [...dom.getElementsByTagNameNS(W_NS,"p")].forEach(p=>{ const np=p.getElementsByTagNameNS(W_NS,"numPr")[0]; if(!np) return;
    const idv=np.getElementsByTagNameNS(W_NS,"numId")[0], ilv=np.getElementsByTagNameNS(W_NS,"ilvl")[0];
    const id=idv?idv.getAttributeNS(W_NS,"val"):null; if(!id||id==="0") return; const lvl=ilv?+ilv.getAttributeNS(W_NS,"val"):0;
    const lv=(abs[numAbs[id]]||{})[lvl]; if(!lv||lv.fmt==="bullet"||lv.fmt==="none") return;
    const c=cnt[id]=cnt[id]||[]; c[lvl]=(c[lvl]??lv.start-1)+1; for(let j=lvl+1;j<9;j++) c[j]=undefined;
    let label=lv.text.replace(/%(\d)/g,(m,k)=>{ const L=(abs[numAbs[id]]||{})[+k-1]||{fmt:"decimal",start:1}; return ommlFmt(c[+k-1]??L.start,L.fmt); });
    const r=dom.createElementNS(W_NS,"w:r"), t=dom.createElementNS(W_NS,"w:t"); t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve"); t.textContent=label+" ";
    r.appendChild(t); const pPr=p.getElementsByTagNameNS(W_NS,"pPr")[0]; if(pPr&&pPr.parentNode===p) pPr.parentNode.insertBefore(r,pPr.nextSibling); else p.insertBefore(r,p.firstChild);
    np.parentNode.removeChild(np); });
}
/* Gambar dalam soal Word: disimpan di GAMBAR_SOAL (data URL), di teks diberi penanda [[GAMBARn]] */
var GAMBAR_SOAL=[];
const GAMBAR_JENIS={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif"};
function ommlBytesKeURL(bytes,mime){ let bin=""; const ukr=0x8000; for(let i=0;i<bytes.length;i+=ukr) bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+ukr)); return "data:"+mime+";base64,"+btoa(bin); }
async function ommlGambarDocx(zip,dom){
  GAMBAR_SOAL=[];
  const rf=zip.file("word/_rels/document.xml.rels"); const rel={};
  if(rf){ const rd=new DOMParser().parseFromString(await rf.async("string"),"application/xml");
    [...rd.getElementsByTagName("Relationship")].forEach(r=>rel[r.getAttribute("Id")]=r.getAttribute("Target")); }
  const RNS="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const cari=[...dom.getElementsByTagNameNS(W_NS,"drawing"),...dom.getElementsByTagNameNS(W_NS,"pict")].filter(e=>{ for(let a=e.parentNode;a;a=a.parentNode) if(a.localName==="Fallback") return false; return true; });
  for(const e of cari){
    let rid=null; const blip=e.getElementsByTagNameNS("http://schemas.openxmlformats.org/drawingml/2006/main","blip")[0];
    if(blip) rid=blip.getAttributeNS(RNS,"embed"); else { const iv=e.getElementsByTagNameNS("urn:schemas-microsoft-com:vml","imagedata")[0]; if(iv) rid=iv.getAttributeNS(RNS,"id"); }
    const target=rid&&rel[rid]; const ekst=(target||"").split(".").pop().toLowerCase(); const mime=GAMBAR_JENIS[ekst];
    const berkas=target&&zip.file("word/"+target);
    const t=dom.createElementNS(W_NS,"w:t"); t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve");
    if(berkas&&mime){ const bytes=await berkas.async("uint8array");
      GAMBAR_SOAL.push(ommlBytesKeURL(bytes,mime)); t.textContent="[[GAMBAR"+(GAMBAR_SOAL.length-1)+"]]"; }
    else t.textContent="";
    e.parentNode.replaceChild(t,e);
  }
}
async function ommlKeDocx(buf){
  await muatJS("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",()=>window.JSZip);
  const zip=await JSZip.loadAsync(buf); const berkas=zip.file("word/document.xml"); if(!berkas) return buf;
  const dom=new DOMParser().parseFromString(await berkas.async("string"),"application/xml");
  const daftar=[...dom.getElementsByTagNameNS(OMML_NS,"oMathPara"), ...dom.getElementsByTagNameNS(OMML_NS,"oMath")]
    .filter(e=>e.localName==="oMathPara"||e.parentNode.namespaceURI!==OMML_NS);
  daftar.forEach(e=>{ const tex=ommlKonv(e).trim(); const r=dom.createElementNS(W_NS,"w:r"), t=dom.createElementNS(W_NS,"w:t");
    t.setAttributeNS("http://www.w3.org/XML/1998/namespace","xml:space","preserve"); t.textContent="$"+tex+"$"; r.appendChild(t); e.parentNode.replaceChild(r,e); });
  await ommlLabelDaftar(zip,dom);
  await ommlGambarDocx(zip,dom);
  zip.file("word/document.xml",new XMLSerializer().serializeToString(dom));
  return await zip.generateAsync({type:"arraybuffer"});
}
async function bacaFile(f){
  const n=f.name.toLowerCase();
  if(n.endsWith(".docx")){ await muatJS("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js",()=>window.mammoth);
    const html=(await mammoth.convertToHtml({arrayBuffer:await ommlKeDocx(await f.arrayBuffer())})).value;
    const doc=new DOMParser().parseFromString(html,"text/html"), out=[];
    const tks=n=>n.textContent.replace(/\s+/g," ").trim();
    doc.body.childNodes.forEach(n=>{ if(n.nodeName==="TABLE"){ const rows=[...n.querySelectorAll("tr")].map(tr=>"| "+[...tr.children].map(c=>tks(c).replace(/\|/g,"/")).join(" | ")+" |");
        if(rows.length){ const k=(rows[0].match(/\|/g).length-1); rows.splice(1,0,"|"+" --- |".repeat(k)); out.push(rows.join("\n")); } }
      else if(n.nodeName==="OL"||n.nodeName==="UL"){ const daftar=(l,d)=>[...l.children].forEach((li,i)=>{ const k=li.cloneNode(true); k.querySelectorAll("ol,ul").forEach(x=>x.remove());
          out.push((d===0?(i+1)+". ":String.fromCharCode(65+i)+". ")+tks(k)); li.querySelectorAll(":scope>ol,:scope>ul").forEach(x=>daftar(x,d+1)); }); daftar(n,0); }
      else { const t=tks(n); if(t) out.push(t); } });
    return out.join("\n"); }
  if(n.endsWith(".pdf")){ await muatJS("https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",()=>window.pdfjsLib);
    pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise; let t="";
    for(let i=1;i<=pdf.numPages;i++){ const c=await (await pdf.getPage(i)).getTextContent(); let y=null;
      c.items.forEach(it=>{ const yy=it.transform[5]; if(y!==null&&Math.abs(yy-y)>2) t+="\n"; t+=it.str; y=yy; }); t+="\n"; }
    return t; }
  if(n.endsWith(".txt")) return await f.text();
  throw new Error("Format belum didukung. Pakai .docx, .pdf, atau .txt (file .doc lama: simpan ulang sebagai .docx).");
}
function tampilHasil(el,hasil,tutup){
  const tebak=hasil.filter(s=>s.tebak||(s.tipe==="pgk"?!s.kunci.length:!s.kunci)).length;
  el.querySelector("#aInfo").innerHTML=`${hasil.length} soal terbaca.`+(tebak?` <b style="color:var(--kuning)">${tebak} soal kuncinya tidak ada di file — ditandai ⚠, periksa sebelum menyimpan.</b>`:"")+" Centang yang ingin disimpan.";
  el.querySelector("#aHasil").innerHTML=hasil.map((s,i)=>{ const kosong=s.tipe==="pgk"?!s.kunci.length:!s.kunci;
    return `<label class="baris" style="align-items:flex-start;color:var(--teks);margin:0"><input type="checkbox" class="aCek" data-i="${i}" ${kosong?"":"checked"} style="width:auto;margin-top:16px"><div style="flex:1">${(s.tebak||kosong)?`<div class="chip kuning" style="margin-bottom:4px">⚠ ${kosong?"kunci kosong — edit setelah disimpan":"kunci ditebak AI"}</div>`:""}${htmlSoalSiswa(s,i+1,true)}</div></label>`; }).join("")
    +(hasil.length?`<button class="utama" id="aSimpan">Simpan soal tercentang ke Bank</button>`:"");
  rumus(el.querySelector("#aHasil"));
  const sv=el.querySelector("#aSimpan"); if(sv) sv.onclick=()=>coba(async()=>{ const pilih=[...el.querySelectorAll(".aCek:checked")].map(c=>hasil[+c.dataset.i]); if(!pilih.length) return notif("Centang minimal satu.");
    if(pilih.some(s=>s.tipe==="pgk"?!s.kunci.length:!s.kunci)) return notif("Ada soal tercentang yang belum punya kunci. Hilangkan centangnya atau buat ulang.");
    const r2=await rpc("p_bank_impor",{p_token:token,p_mapel:bankMapel,p_bab:el.querySelector("#eBab").value.trim(),p_subbab:el.querySelector("#eSub").value.trim(),p_soal:pilih.map(({tebak,...x})=>x)});
    notif(`${r2.jumlah} soal masuk bank`); tutup(); hlmBank(); });
}
function imporDok(){
  const {el,tutup}=modal("📄 Impor Soal dari Word / PDF (AI)",`<div class="redup">Unggah file soal (.docx, .pdf, atau .txt). AI membaca dan menyusunnya jadi soal lengkap: teks, opsi, kunci, dan pembahasan bila ada. Kunci diambil dari file (tanda *, huruf tebal tidak terbaca — tulis "Kunci: B" atau tabel kunci di akhir file). Bila kunci tidak ada, AI menebak dan memberi tanda ⚠.<br><b style="color:var(--kuning)">Kuota guru: 1x per hari, maksimal 40 soal per file.</b> Tabel di file Word ikut tersusun jadi tabel; tabel di PDF disusun ulang oleh AI (periksa). Gambar (PNG/JPG/GIF) di file Word ikut terbaca; gambar di PDF belum ikut — tambahkan lewat Edit setelah disimpan.</div>
    <label>File soal</label><input type="file" id="dFile" accept=".docx,.pdf,.txt">
    ${inputBab("","")}
    <div class="baris" style="margin-top:14px"><button class="utama aiBtn" id="aGo">📄 Proses</button><span class="redup" id="aInfo"></span></div><div id="aHasil" style="margin-top:12px"></div>`,780);
  el.querySelector("#aGo").onclick=async()=>{ const f=el.querySelector("#dFile").files[0]; if(!f) return notif("Pilih file dulu.");
    const g=el.querySelector("#aGo"); g.disabled=true; const info=el.querySelector("#aInfo");
    try{ info.textContent="Membaca file…"; const teks=(await bacaFile(f)).trim();
      if(teks.length<30) throw new Error("Teks di file tidak terbaca. Jika PDF hasil scan/foto, ketik ulang atau simpan dari Word sebagai PDF.");
      info.textContent="AI sedang menyusun soal (±30–120 detik)…";
      const mp=(SAYA.mapel.find(m=>m.id==bankMapel)||{}).nama||"";
      const r=await ai({mode:"impor",teks,mapel:mp}); tampilHasil(el,normal(r),tutup);
    }catch(e){ info.textContent=""; notif(e.message); }
    g.disabled=false; };
}

function buatAI(){
  const mp=(SAYA.mapel.find(m=>m.id==bankMapel)||{}).nama||"";
  const {el,tutup}=modal("✨ Buat Soal dengan AI",`<div class="redup">AI membuat draf soal lengkap dengan kunci & pembahasan. <b>Periksa dulu</b> sebelum disimpan — AI bisa keliru.<br><b style="color:var(--kuning)">Kuota guru: 1x per hari, maksimal 20 soal sekali buat — manfaatkan sekaligus.</b></div>
    <label>Topik / materi (boleh tempel ringkasan materi atau tujuan pembelajaran)</label><textarea id="aTopik" rows="4" placeholder="mis. Hukum Newton tentang gerak; atau tempel paragraf materi"></textarea>
    <div class="grid2"><div><label>Jumlah soal</label><input id="aJml" type="number" min="1" max="20" value="20"></div>
    <div><label>Jenis</label><select id="aTipe"><option value="pg">Pilihan Ganda</option><option value="pgk">PG Kompleks</option><option value="bs">Benar/Salah</option><option value="campuran (pg, pgk, dan bs)">Campuran</option></select></div>
    <div><label>Tingkat</label><select id="aTkt"><option>mudah</option><option selected>sedang</option><option value="sulit (HOTS, analisis dan penalaran)">sulit (HOTS)</option></select></div></div>
    ${inputBab("","")}
    <div class="baris" style="margin-top:14px"><button class="utama aiBtn" id="aGo">✨ Buat</button><span class="redup" id="aInfo"></span></div><div id="aHasil" style="margin-top:12px"></div>`,780);
  el.querySelector("#aGo").onclick=async()=>{ const topik=el.querySelector("#aTopik").value.trim(); if(!topik) return notif("Isi topiknya dulu.");
    const g=el.querySelector("#aGo"); g.disabled=true; el.querySelector("#aInfo").textContent="AI sedang menyusun soal (±30–90 detik untuk 20 soal)…";
    try{ const r=await ai({mode:"soal",topik,mapel:mp,jumlah:+el.querySelector("#aJml").value,tipe:el.querySelector("#aTipe").value,tingkat:el.querySelector("#aTkt").value});
      tampilHasil(el,normal(r),tutup);
    }catch(e){ el.querySelector("#aInfo").textContent=""; notif(e.message); }
    g.disabled=false; };
}
})();

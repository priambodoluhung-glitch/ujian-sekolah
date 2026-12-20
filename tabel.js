/* Dukungan tabel di soal: format teks | a | b | menjadi tabel HTML (dipakai halaman siswa & panel) */
(function(){
const st=document.createElement("style");
st.textContent=`.tblWrap{overflow-x:auto;margin:8px 0;max-width:100%}
.tblSoal{border-collapse:collapse;font-size:.95em;white-space:normal;min-width:50%}
.tblSoal th,.tblSoal td{border:1px solid #3a4770;padding:6px 10px;text-align:left;vertical-align:top}
.tblSoal th{background:#1b2440;font-weight:700}`;
document.head.appendChild(st);
function sel(baris){ let s=baris.trim(); if(s.startsWith("|")) s=s.slice(1); if(s.endsWith("|")) s=s.slice(0,-1); return s.split("|").map(x=>x.trim()); }
function jadikanTabel(html){
  const L=html.split("\n"), out=[]; let i=0;
  while(i<L.length){
    if(/^\s*\|.*\|\s*$/.test(L[i])){
      const blok=[]; while(i<L.length && /^\s*\|.*\|\s*$/.test(L[i])) blok.push(L[i++]);
      if(blok.length>=2){
        const rows=blok.filter(b=>!/^\s*\|[\s:\-|]+\|\s*$/.test(b)).map(sel);
        const adaJudul=blok.length>1 && /^\s*\|[\s:\-|]+\|\s*$/.test(blok[1]);
        let h='<div class="tblWrap"><table class="tblSoal">';
        rows.forEach((r,k)=>{ const t=(adaJudul&&k===0)?"th":"td"; h+="<tr>"+r.map(c=>`<${t}>${c}</${t}>`).join("")+"</tr>"; });
        out.push(h+"</table></div>"); continue;
      }
      out.push(...blok); continue;
    }
    out.push(L[i++]);
  }
  return out.join("\n").replace(/\n?(<div class="tblWrap">)/g,"$1").replace(/(<\/table><\/div>)\n?/g,"$1");
}
if(typeof konten==="function"){ const asli=konten; konten=function(t){ return jadikanTabel(asli(t)); }; }
window.jadikanTabel=jadikanTabel;
})();

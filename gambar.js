/* Gambar soal: kompres pintar (tetap tajam) di panel + ketuk untuk memperbesar di halaman siswa */
(function(){
if(typeof kompres==="function"){
  // Gambar yang sudah kecil tidak diproses ulang (tidak ada penurunan kualitas).
  // Gambar besar: lebar maks 1280px, mutu mulai 0.92 lalu turun bertahap hanya bila file masih > 300 KB (tidak pernah di bawah 0.8).
  const BATAS=300*1024, LEBAR=1280;
  const bacaURL=f=>new Promise((ok,gagal)=>{ const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=()=>gagal(new Error("Gambar tidak bisa dibaca")); r.readAsDataURL(f); });
  kompres=function(file){
    return new Promise((ok,gagal)=>{
      if(!file || !/^image\//.test(file.type)) return gagal(new Error("Bukan file gambar"));
      const img=new Image(), url=URL.createObjectURL(file);
      img.onload=async()=>{
        URL.revokeObjectURL(url);
        try{
          if(file.size<=BATAS && img.width<=LEBAR && /^image\/(png|jpeg|webp|gif)$/.test(file.type)){ ok(await bacaURL(file)); return; }
          let lebar=Math.min(LEBAR,img.width), hasil=null;
          for(let putaran=0; putaran<3 && !hasil; putaran++){
            const sk=lebar/img.width, c=document.createElement("canvas");
            c.width=Math.round(img.width*sk); c.height=Math.round(img.height*sk);
            const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height);
            g.imageSmoothingEnabled=true; g.imageSmoothingQuality="high"; g.drawImage(img,0,0,c.width,c.height);
            for(const q of [0.92,0.88,0.84,0.8]){
              let d=c.toDataURL("image/webp",q); if(!d.startsWith("data:image/webp")) d=c.toDataURL("image/jpeg",q);
              if(d.length*0.75<=BATAS){ hasil=d; break; }
            }
            lebar=Math.round(lebar*0.8);
          }
          if(!hasil) return gagal(new Error("Gambar terlalu besar. Coba potong (crop) bagian yang penting saja."));
          ok(hasil);
        }catch(e){ gagal(e); }
      };
      img.onerror=()=>{ URL.revokeObjectURL(url); gagal(new Error("Gambar tidak bisa dibaca")); };
      img.src=url;
    });
  };
}
// Halaman siswa: ketuk gambar untuk memperbesar / mengecilkan (tetap di dalam kotak soal)
if(document.getElementById("areaSoal")){
  const st=document.createElement("style");
  st.textContent=`#areaSoal .gbr{pointer-events:auto;cursor:zoom-in}
  #areaSoal .gbr.besar{max-width:none;width:220%;cursor:zoom-out}
  #areaSoal .teksSoal,#areaSoal .materi,#areaSoal .opsi span{overflow-x:auto;max-width:100%}
  .petunjukGbr{font-size:12px;color:var(--redup);margin:-4px 0 6px}`;
  document.head.appendChild(st);
  document.getElementById("areaSoal").addEventListener("click",e=>{
    const g=e.target.closest(".gbr"); if(!g) return;
    e.stopPropagation(); e.preventDefault(); g.classList.toggle("besar");
  },true);
}
})();

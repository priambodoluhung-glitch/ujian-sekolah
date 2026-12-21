const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, GET, OPTIONS"};
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const SRV = () => ({ apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`, "Content-Type": "application/json" });
const rpc = (fn: string, body: unknown) => fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/${fn}`, { method: "POST", headers: SRV(), body: JSON.stringify(body) });

const ATURAN = `Format penulisan WAJIB:
- Rumus matematika ditulis LaTeX di antara tanda $...$ (contoh: $\\frac{a}{b}$, $x^2$, $\\sqrt{3}$, $v = \\frac{s}{t}$).
- Rumus kimia pakai LaTeX: $\\text{H}_2\\text{SO}_4$, panah reaksi $\\rightarrow$ atau $\\rightleftharpoons$.
- Satuan boleh teks biasa atau LaTeX (contoh: $9{,}8\\ \\text{m/s}^2$).
- TABEL ditulis format Markdown, tiap baris di baris baru: "| Kolom A | Kolom B |\\n| --- | --- |\\n| isi | isi |". Baris pertama = judul kolom. Jangan pakai tanda | di dalam isi sel.
- Bahasa Indonesia baku, sesuai Kurikulum Merdeka SMA.`;
const FORMAT = `Keluarkan JSON: {"soal":[{"tipe":"pg"|"pgk"|"bs","materi":"","teks":"...","opsi":["..."],"kunci":"teks opsi benar" atau ["teks","teks"] untuk pgk,"pembahasan":"...","kunci_ditebak":false}]}. Kunci harus sama persis dengan salah satu teks opsi. Jangan beri huruf A/B/C di depan teks opsi.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const KEY = Deno.env.get("OPENAI_API_KEY");
  if (req.method === "GET") {
    if (!KEY) return J({ aktif: false, alasan: "kunci belum tersimpan" });
    const r = await fetch("https://api.openai.com/v1/models/" + (Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini"), { headers: { Authorization: `Bearer ${KEY}` } });
    const d = await r.json().catch(() => ({}));
    return J({ aktif: r.ok, status: r.status, alasan: r.ok ? "kunci valid" : (d?.error?.message || "ditolak") });
  }
  let token = "", mode = "", tercatat = false;
  try {
    const b = await req.json();
    token = b.token; mode = b.mode;
    const { teks, topik, jumlah, tipe, tingkat, mapel } = b;
    if (!KEY) return J({ error: "AI_BELUM_AKTIF" }, 400);
    if (!["rumus", "soal", "impor"].includes(mode)) return J({ error: "MODE_TIDAK_DIKENAL" }, 400);
    const cek = await rpc("p_ai_cek", { p_token: token, p_jenis: mode });
    if (!cek.ok) { const t = await cek.text(); return J({ error: /KUOTA_AI_HABIS/.test(t) ? "KUOTA_AI_HABIS" : "SESI_TIDAK_VALID" }, 403); }
    tercatat = true;

    let sistem = "", pengguna = "", json = false;
    if (mode === "rumus") {
      sistem = `Kamu mengubah tulisan guru menjadi teks soal yang rapi. Ubah semua rumus/simbol (ditulis bebas, misalnya \"x kuadrat\", \"akar 2\", \"H2O\", \"1/2 m v^2\") menjadi LaTeX di antara $...$. Baris tabel Markdown (diawali |) biarkan tetap tabel. Jangan mengubah isi, makna, atau kalimat selain bagian rumus. Jangan menambah penjelasan. Keluarkan HANYA teks hasilnya.\n${ATURAN}`;
      pengguna = String(teks || "").slice(0, 4000);
    } else if (mode === "impor") {
      json = true;
      sistem = `Kamu menyusun ulang naskah soal ujian yang diekstrak dari file Word/PDF menjadi data terstruktur. ATURAN PENTING:
- SALIN isi soal dan opsi apa adanya. Jangan mengarang soal baru, jangan mengubah makna, jangan menghapus soal. Hanya rapikan spasi/pemenggalan baris yang rusak akibat ekstraksi.
- Ambil maksimal 40 soal pertama, urut sesuai nomor di file.
- Hapus nomor soal (\"1.\") dan huruf opsi (\"A.\", \"a)\") dari teks.
- TABEL: baris yang sudah berformat Markdown (diawali |) WAJIB disalin utuh sama persis ke teks/materi soal yang memakainya. Bila naskah (misalnya dari PDF) berisi data yang jelas berbentuk tabel tetapi tidak berformat |, susun ulang menjadi tabel Markdown dengan isi sel yang sama persis.
- Bila beberapa soal memakai satu bacaan/wacana/tabel yang sama, taruh teks bacaan/tabel itu di field \"materi\" pada setiap soal tersebut.
- Tipe: 1 jawaban benar = pg; lebih dari satu jawaban benar atau perintah \"pilih lebih dari satu\" = pgk; pernyataan benar/salah = bs dengan opsi [\"Benar\",\"Salah\"].
- KUNCI: cari di file (tanda *, tulisan \"Kunci: B\", \"Jawaban: B\", atau tabel/daftar kunci di akhir naskah). Bila ditemukan, pakai itu dan kunci_ditebak=false. Bila TIDAK ada di file, tentukan sendiri jawaban yang benar dan set kunci_ditebak=true.
- Pembahasan: salin bila ada di file; bila tidak ada, kosongkan.
- Ubah rumus/simbol menjadi LaTeX sesuai aturan berikut.
${ATURAN}
${FORMAT}`;
      pengguna = `Mapel: ${mapel || "-"}\n\nNASKAH:\n${String(teks || "").slice(0, 60000)}`;
    } else {
      json = true;
      const n = Math.min(Math.max(+jumlah || 20, 1), 20);
      sistem = `Kamu guru SMA berpengalaman yang membuat soal ujian berkualitas (HOTS bila diminta). Boleh memakai tabel data bila membantu soal analisis. ${ATURAN}
${FORMAT}
Aturan: buat TEPAT sejumlah yang diminta. pg = 5 opsi, tepat 1 benar. pgk = 5 opsi, 2-3 benar, kunci berupa array. bs = opsi ["Benar","Salah"]. Opsi pengecoh masuk akal. Pembahasan singkat.`;
      pengguna = `Mapel: ${mapel || "-"}\nTopik/materi: ${String(topik || "").slice(0, 3000)}\nJumlah soal: ${n}\nJenis: ${tipe || "pg"}\nTingkat kesulitan: ${tingkat || "sedang"}`;
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini", temperature: mode === "soal" ? 0.7 : 0, max_tokens: 16000,
        ...(json ? { response_format: { type: "json_object" } } : {}),
        messages: [{ role: "system", content: sistem }, { role: "user", content: pengguna }] }),
    });
    const d = await r.json();
    if (!r.ok) { await rpc("p_ai_batal", { p_token: token, p_jenis: mode }); return J({ error: "OPENAI_GAGAL", detail: d?.error?.message || "" }, 502); }
    const isi = d.choices?.[0]?.message?.content || "";
    return J(json ? JSON.parse(isi) : { teks: isi.trim() });
  } catch (e) {
    if (tercatat) await rpc("p_ai_batal", { p_token: token, p_jenis: mode }).catch(() => {});
    return J({ error: "GAGAL", detail: String(e) }, 500);
  }
});

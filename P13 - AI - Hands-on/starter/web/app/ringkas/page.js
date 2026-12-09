"use client";

import { useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const [kategori, setKategori] = useState("");
  const [sudahAdaHasil, setSudahAdaHasil] = useState(false);

  const controllerRef = useRef(null);

  async function tanganiRingkas(e) {
    e.preventDefault();
    setGalat("");
    setStatus("Memproses ringkasan (perkiraan waktu 2-10 detik)...");
    setMemuat(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const pesanDetail = typeof data.detail === "string" ? data.detail : "Gagal memproses ringkasan";
        setGalat(res.status === 502 ? `Galat 502: ${pesanDetail}` : pesanDetail);
        setStatus("");
        return;
      }

      const gabunganPoin = Array.isArray(data.poin)
        ? data.poin.map((item, idx) => `${idx + 1}. ${item}`).join("\n")
        : "";
      setHasilEdit(gabunganPoin);
      setKategori(data.kategori || "");
      setSudahAdaHasil(true);
      setStatus("Selesai diringkas.");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Proses dibatalkan oleh pengguna.");
        setGalat("");
      } else {
        setStatus("");
        setGalat("Gagal terhubung ke server API. Pastikan server FastAPI sedang berjalan.");
      }
    } finally {
      setMemuat(false);
      controllerRef.current = null;
    }
  }

  function tanganiBatal() {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={tanganiRingkas}>
        <label htmlFor="teks-input">Teks (50 - 4100 karakter)</label>
        <textarea
          id="teks-input"
          rows={7}
          style={{ width: "100%", marginTop: 6, marginBottom: 12 }}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          disabled={memuat}
          placeholder="Tempel pengumuman atau catatan di sini..."
        />

        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={memuat}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={tanganiBatal}>
              Batal
            </button>
          )}
        </div>
      </form>

      {status && <p style={{ marginTop: 12 }}>{status}</p>}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "crimson" }}>
          {galat}
        </p>
      )}

      {sudahAdaHasil && (
        <section style={{ marginTop: 20 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <strong>Dibuat AI</strong>
            {kategori && <span>(Kategori: {kategori})</span>}
          </div>
          <textarea
            rows={6}
            style={{ width: "100%" }}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
            aria-label="Hasil ringkasan yang bisa diedit"
          />
        </section>
      )}
    </main>
  );
}
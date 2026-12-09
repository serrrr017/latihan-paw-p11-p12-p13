"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://127.0.0.1:8000/matkul";

function ekstrakArrayMatkul(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.matkul)) return data.matkul;
  return [];
}

export default function Beranda() {
  const [daftarMatkul, setDaftarMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");

  // State fitur KRS (ambil matkul & total SKS)
  const [diambil, setDiambil] = useState([]);
  const batasSks = 20;

  // State formulir tambah mata kuliah
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [pesanForm, setPesanForm] = useState("");
  const [mengirim, setMengirim] = useState(false);

  async function muatMatkul() {
    setMemuat(true);
    setErrorFetch("");
    try {
      const res = await fetch(API_URL);
      if (!res.ok) {
        throw new Error(`Gagal memuat data mata kuliah (status ${res.status})`);
      }
      const data = await res.json();
      setDaftarMatkul(ekstrakArrayMatkul(data));
    } catch (err) {
      setErrorFetch(err.message || "Gagal terhubung ke server FastAPI.");
      setDaftarMatkul([]);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  const totalSks = diambil.reduce((acc, item) => acc + Number(item.sks || 0), 0);

  function toggleAmbil(item) {
    const sudahAda = diambil.some(
      (m) => m.kode.toLowerCase() === item.kode.toLowerCase()
    );
    if (sudahAda) {
      setDiambil(
        diambil.filter((m) => m.kode.toLowerCase() !== item.kode.toLowerCase())
      );
      setPesanForm("");
      return;
    }

    if (totalSks + Number(item.sks) > batasSks) {
      setPesanForm(`Batas maksimal ${batasSks} SKS tercapai.`);
      return;
    }

    setDiambil([...diambil, item]);
    setPesanForm("");
  }

  async function handleTambahMatkul(e) {
    e.preventDefault();
    setMengirim(true);
    setFieldErrors({});
    setPesanForm("");

    // Kirim sks sebagai number jika bisa dikonversi, atau biarkan mentah jika string agar FastAPI memvalidasi 422
    const sksAngka = sks.trim() === "" ? "" : Number(sks);
    const payload = {
      kode,
      nama,
      sks: Number.isNaN(sksAngka) ? sks : sksAngka,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 201) {
        setDaftarMatkul((prev) => [...prev, data]);
        setKode("");
        setNama("");
        setSks("");
        setPesanForm(`Mata kuliah ${data.kode} berhasil ditambahkan.`);
        return;
      }

      if (res.status === 422 && Array.isArray(data?.detail)) {
        const mappedErrors = {};
        for (const errItem of data.detail) {
          const loc = Array.isArray(errItem.loc) ? errItem.loc : [];
          const namaField = loc[loc.length - 1];
          if (namaField && !mappedErrors[namaField]) {
            mappedErrors[namaField] = errItem.msg;
          }
        }
        setFieldErrors(mappedErrors);
        return;
      }

      if (res.status === 409) {
        setFieldErrors({ kode: data?.detail || "Kode mata kuliah sudah ada." });
        return;
      }

      setPesanForm(data?.detail || `Gagal menambah mata kuliah (${res.status}).`);
    } catch {
      setPesanForm("Tidak dapat terhubung ke backend FastAPI.");
    } finally {
      setMengirim(false);
    }
  }

  const listAman = Array.isArray(daftarMatkul) ? daftarMatkul : [];

  return (
    <main style={{ maxWidth: 800, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Mata kuliah</h1>
      <p>
        Total SKS diambil: <strong>{totalSks}</strong> / {batasSks} SKS
      </p>

      {/* Formulir Tambah Mata Kuliah */}
      <section
        style={{
          border: "1px solid #ccc",
          padding: "1rem",
          borderRadius: 8,
          marginBottom: "1.5rem",
        }}
      >
        <h2>Tambah Mata Kuliah</h2>
        <form onSubmit={handleTambahMatkul} noValidate>
          <div style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="kode">Kode</label>
            <br />
            <input
              id="kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="Contoh: IF25-99001"
            />
            {fieldErrors.kode && (
              <p style={{ color: "crimson", margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
                {fieldErrors.kode}
              </p>
            )}
          </div>

          <div style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="nama">Nama Mata Kuliah</label>
            <br />
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Pemrograman Web"
            />
            {fieldErrors.nama && (
              <p style={{ color: "crimson", margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
                {fieldErrors.nama}
              </p>
            )}
          </div>

          <div style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="sks">SKS</label>
            <br />
            <input
              id="sks"
              type="text"
              value={sks}
              onChange={(e) => setSks(e.target.value)}
              placeholder="Contoh: 3"
            />
            {fieldErrors.sks && (
              <p style={{ color: "crimson", margin: "0.25rem 0 0", fontSize: "0.9rem" }}>
                {fieldErrors.sks}
              </p>
            )}
          </div>

          <button type="submit" disabled={mengirim}>
            {mengirim ? "Mengirim..." : "Tambah Matkul"}
          </button>

          {pesanForm && <p style={{ marginTop: "0.75rem" }}>{pesanForm}</p>}
        </form>
      </section>

      {/* Daftar Mata Kuliah dari FastAPI */}
      {memuat && <p>Memuat daftar mata kuliah...</p>}
      {!memuat && errorFetch && <p style={{ color: "crimson" }}>{errorFetch}</p>}

      {!memuat && !errorFetch && (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {listAman.map((item) => {
            const sudahDiambil = diambil.some(
              (m) => m.kode.toLowerCase() === item.kode.toLowerCase()
            );
            return (
              <div key={item.kode}>
                <KartuMatkul
                  kode={item.kode}
                  nama={item.nama}
                  sks={item.sks}
                />
                <button type="button" onClick={() => toggleAmbil(item)}>
                  {sudahDiambil ? "Batal Ambil" : "Ambil mata kuliah"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
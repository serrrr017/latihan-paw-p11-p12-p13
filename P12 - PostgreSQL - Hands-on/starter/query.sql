-- 1. Tambah data mahasiswa (nim CHAR(9), jadi pastikan 9 karakter, misalnya '124140150')
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140150', 'Sere Sri Rezeki Sinaga')
ON CONFLICT (nim) DO NOTHING;

-- 2. Ambil 3 mata kuliah ke tabel krs untuk semester 3
-- (Ganti kode matkul di bawah kalau di seed.sql kodenya berbeda)
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa m
JOIN matkul mk ON mk.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020')
WHERE m.nim = '124140150'
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;
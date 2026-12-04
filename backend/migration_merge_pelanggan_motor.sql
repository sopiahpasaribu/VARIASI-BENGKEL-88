-- ============================================================
-- MIGRATION: Merge tabel motor ke dalam tabel pelanggan
-- Database: variasi_88 (PostgreSQL)
-- Jalankan SEKALI di pgAdmin / psql
-- ============================================================

-- LANGKAH 1: Tambah kolom jenis_kendaraan ke tabel pelanggan
ALTER TABLE pelanggan ADD COLUMN IF NOT EXISTS jenis_kendaraan VARCHAR(255) NULL;

-- LANGKAH 2: Migrasi data jenis_kendaraan dari tabel motor ke pelanggan
-- (mengisi jenis_kendaraan di baris pelanggan berdasarkan relasi id_pelanggan)
UPDATE pelanggan p
SET jenis_kendaraan = m.jenis_kendaraan
FROM motor m
WHERE m.id_pelanggan = p.id;

-- LANGKAH 3: Hapus kolom yang tidak terpakai dari pelanggan
ALTER TABLE pelanggan DROP COLUMN IF EXISTS no_hp;
ALTER TABLE pelanggan DROP COLUMN IF EXISTS alamat;

-- LANGKAH 4: Hapus kolom id_motor dari transaksi_service
-- (perlu drop constraint FK dulu)
ALTER TABLE transaksi_service DROP CONSTRAINT IF EXISTS "transaksi_service_id_motor_fkey";
ALTER TABLE transaksi_service DROP COLUMN IF EXISTS id_motor;

-- LANGKAH 5: Hapus tabel motor (sudah tidak diperlukan)
DROP TABLE IF EXISTS motor CASCADE;

-- ============================================================
-- VERIFIKASI (jalankan setelah migration untuk memastikan)
-- ============================================================
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'pelanggan';
-- SELECT column_name FROM information_schema.columns WHERE table_name = 'transaksi_service';
-- SELECT * FROM pelanggan LIMIT 5;

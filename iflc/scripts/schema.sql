CREATE DATABASE IF NOT EXISTS iflc_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE iflc_db;

CREATE TABLE IF NOT EXISTS jemaat (
  id VARCHAR(64) PRIMARY KEY,
  nij VARCHAR(64) UNIQUE NOT NULL,
  nik VARCHAR(64) NOT NULL,
  namaLengkap VARCHAR(255) NOT NULL,
  namaPanggilan VARCHAR(100) NOT NULL,
  gender ENUM('Pria', 'Wanita') NOT NULL,
  tempatLahir VARCHAR(100) NOT NULL,
  tanggalLahir DATE NOT NULL,
  alamat TEXT NOT NULL,
  sektor VARCHAR(100) NOT NULL,
  noWhatsApp VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  kontakDarurat VARCHAR(255) NOT NULL,
  statusKeanggotaan ENUM('Aktif', 'Pasif', 'Pindah', 'Meninggal') NOT NULL,
  statusPernikahan ENUM('Lajang', 'Menikah', 'Janda/Duda') NOT NULL,
  posisiKeluarga ENUM('Kepala Keluarga', 'Istri', 'Anak') NOT NULL,
  isBaptisAir TINYINT(1) DEFAULT 0,
  tanggalBaptis DATE NULL,
  tempatBaptis VARCHAR(150) NULL,
  namaPendetaBaptis VARCHAR(150) NULL,
  suratBaptisUrl TEXT NULL,
  isSidi TINYINT(1) DEFAULT 0,
  tanggalSidi DATE NULL,
  tempatSidi VARCHAR(150) NULL,
  fotoUrl TEXT NULL,
  isDeleted TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS keuangan_transaksi (
  id VARCHAR(64) PRIMARY KEY,
  kodeTransaksi VARCHAR(64) UNIQUE NOT NULL,
  tanggal DATE NOT NULL,
  tipe ENUM('MASUK', 'KELUAR') NOT NULL,
  parentKategori ENUM('Pemasukan', 'Pengeluaran') NOT NULL,
  subKategori VARCHAR(150) NOT NULL,
  nominal DECIMAL(15, 2) NOT NULL,
  metodePembayaran ENUM('Tunai', 'Bank Transfer', 'QRIS') NOT NULL,
  keterangan TEXT NOT NULL,
  attributionJemaatId VARCHAR(64) NULL,
  buktiNotaUrl TEXT NULL,
  statusApproval ENUM('APPROVED', 'PENDING', 'REJECTED') DEFAULT 'APPROVED',
  sessioIbadahName VARCHAR(150) NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS aset_inventaris (
  id VARCHAR(64) PRIMARY KEY,
  kodeAset VARCHAR(64) UNIQUE NOT NULL,
  namaBarang VARCHAR(255) NOT NULL,
  merek VARCHAR(100) NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  spesifikasi TEXT NOT NULL,
  tanggalPembelian DATE NOT NULL,
  hargaPerolehan DECIMAL(15, 2) NOT NULL,
  lokasiPenyimpanan VARCHAR(150) NOT NULL,
  statusKondisi ENUM('Baik', 'Perlu Perbaikan', 'Rusak Berat', 'Dipinjam') DEFAULT 'Baik',
  qrCodeData TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS peminjaman_aset (
  id VARCHAR(64) PRIMARY KEY,
  asetId VARCHAR(64) NOT NULL,
  kodeAset VARCHAR(64) NOT NULL,
  namaBarang VARCHAR(255) NOT NULL,
  namaPeminjam VARCHAR(255) NOT NULL,
  noWhatsAppPeminjam VARCHAR(50) NOT NULL,
  tanggalPinjam DATE NOT NULL,
  rencanaKembali DATE NOT NULL,
  tanggalKembaliActual DATE NULL,
  status ENUM('DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT') DEFAULT 'DIPINJAM',
  catatanKondisiKembali TEXT NULL
);

CREATE TABLE IF NOT EXISTS log_perbaikan_aset (
  id VARCHAR(64) PRIMARY KEY,
  asetId VARCHAR(64) NOT NULL,
  kodeAset VARCHAR(64) NOT NULL,
  namaBarang VARCHAR(255) NOT NULL,
  tanggalPerbaikan DATE NOT NULL,
  deskripsiMasalah TEXT NOT NULL,
  biaya DECIMAL(15, 2) NOT NULL,
  vendorPerbaikan VARCHAR(255) NOT NULL,
  status ENUM('DALAM_PROSES', 'SELESAI') DEFAULT 'DALAM_PROSES',
  linkedKasTransaksiId VARCHAR(64) NULL
);

CREATE TABLE IF NOT EXISTS purchase_request_aset (
  id VARCHAR(64) PRIMARY KEY,
  namaBarang VARCHAR(255) NOT NULL,
  kategori VARCHAR(100) NOT NULL,
  jumlah INT NOT NULL,
  estimasiHarga DECIMAL(15, 2) NOT NULL,
  alasanPengajuan TEXT NOT NULL,
  pemohon VARCHAR(255) NOT NULL,
  tanggalPengajuan DATE NOT NULL,
  statusApproval ENUM('APPROVED', 'PENDING', 'REJECTED') DEFAULT 'PENDING',
  disetujuiOleh VARCHAR(255) NULL
);

CREATE TABLE IF NOT EXISTS presensi_record (
  id VARCHAR(64) PRIMARY KEY,
  jemaatId VARCHAR(64) NOT NULL,
  namaJemaat VARCHAR(255) NOT NULL,
  nij VARCHAR(64) NOT NULL,
  sektor VARCHAR(100) NOT NULL,
  waktuCheckIn DATETIME NOT NULL,
  kategoriPresensi VARCHAR(100) NOT NULL,
  metode ENUM('DYNAMIC_QR', 'STATIC_EVENT_QR', 'MANUAL_NIJ') NOT NULL,
  tanggal DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS early_warning_pastoral (
  id VARCHAR(64) PRIMARY KEY,
  jemaatId VARCHAR(64) NOT NULL,
  namaJemaat VARCHAR(255) NOT NULL,
  nij VARCHAR(64) NOT NULL,
  noWhatsApp VARCHAR(50) NOT NULL,
  sektor VARCHAR(100) NOT NULL,
  mingguTidakHadir INT NOT NULL,
  terakhirHadir DATE NOT NULL,
  statusFollowUp ENUM('BUTUH_PERHATIAN', 'DIHUBUNGI', 'DIKUNJUNGI', 'SELESAI') DEFAULT 'BUTUH_PERHATIAN',
  catatanPastoral TEXT NULL
);

CREATE TABLE IF NOT EXISTS service_schedule (
  id VARCHAR(64) PRIMARY KEY,
  tanggal DATE NOT NULL,
  waktuMulai VARCHAR(20) NOT NULL,
  waktuSelesai VARCHAR(20) NOT NULL,
  namaSesi VARCHAR(150) NOT NULL,
  tema VARCHAR(255) NOT NULL,
  subTema VARCHAR(255) NOT NULL,
  pengkhotbah VARCHAR(255) NOT NULL,
  linkLiveStreaming TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS servant_assignment (
  id VARCHAR(64) PRIMARY KEY,
  serviceId VARCHAR(64) NOT NULL,
  namaSesi VARCHAR(150) NOT NULL,
  tanggal DATE NOT NULL,
  waktu VARCHAR(20) NOT NULL,
  jemaatId VARCHAR(64) NOT NULL,
  namaPelayan VARCHAR(255) NOT NULL,
  timKategori ENUM('Musik', 'Multimedia', 'Usher') NOT NULL,
  role VARCHAR(100) NOT NULL,
  statusKonfirmasi ENUM('PENDING', 'HADIR', 'HALANGAN') DEFAULT 'PENDING',
  pengajuanTukarDenganId VARCHAR(64) NULL,
  catatanHalangan TEXT NULL
);

CREATE TABLE IF NOT EXISTS warta_digital (
  id VARCHAR(64) PRIMARY KEY,
  edisiTanggal VARCHAR(100) NOT NULL,
  judul VARCHAR(255) NOT NULL,
  temaMingguan VARCHAR(255) NOT NULL,
  ayatMingguan TEXT NOT NULL,
  isiRingkasanKhotbah TEXT NOT NULL,
  pengumumanUmum JSON NULL,
  dukaCita JSON NULL,
  ucapanSyukur JSON NULL,
  posterUrl TEXT NULL,
  pdfDownloadUrl TEXT NULL,
  isPublished TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS broadcast_notification (
  id VARCHAR(64) PRIMARY KEY,
  judul VARCHAR(255) NOT NULL,
  pesan TEXT NOT NULL,
  channel ENUM('WHATSAPP', 'WEB_PUSH', 'EMAIL', 'ALL') NOT NULL,
  waktuKirim DATETIME NOT NULL,
  penerimaCount INT NOT NULL,
  status ENUM('SENT', 'SCHEDULED') DEFAULT 'SENT'
);

CREATE TABLE IF NOT EXISTS pelayan (
  id VARCHAR(64) PRIMARY KEY,
  nij VARCHAR(64) UNIQUE NOT NULL,
  nik VARCHAR(64) NOT NULL,
  namaLengkap VARCHAR(255) NOT NULL,
  namaPanggilan VARCHAR(100) NOT NULL,
  gender ENUM('Pria', 'Wanita') NOT NULL,
  tempatLahir VARCHAR(100) NOT NULL,
  tanggalLahir DATE NOT NULL,
  alamat TEXT NOT NULL,
  noWhatsApp VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  kontakDarurat VARCHAR(255) NOT NULL,
  statusKeanggotaan ENUM('Aktif', 'Pasif', 'Pindah', 'Meninggal') NOT NULL,
  statusPernikahan ENUM('Lajang', 'Menikah', 'Janda/Duda') NOT NULL,
  posisiKeluarga ENUM('Kepala Keluarga', 'Istri', 'Anak', 'Anggota') NOT NULL,
  isBaptisAir TINYINT(1) DEFAULT 0,
  tanggalBaptis DATE NULL,
  tempatBaptis VARCHAR(150) NULL,
  namaPendetaBaptis VARCHAR(150) NULL,
  fotoUrl TEXT NULL,
  isDeleted TINYINT(1) DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  cabang_id VARCHAR(50) NOT NULL DEFAULT 'cabang_0',
  tim_pelayanan ENUM('Musik', 'Multimedia', 'Diakonia', 'Usher', 'Hospitality', 'Perlengkapan', 'Lighting') NOT NULL,
  role_pelayanan ENUM('HEAD_PIC', 'PIC', 'MEMBER') NOT NULL,
  FOREIGN KEY (cabang_id) REFERENCES cabang(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


const mysql = require('mysql2/promise');

const INITIAL_JEMAAT = [
  {
    id: 'jem-1',
    nij: 'IFLC-2022-0001',
    nik: '3171011508850001',
    namaLengkap: 'Pdm. Thomas Candra Susento',
    namaPanggilan: 'Thomas',
    gender: 'Pria',
    tempatLahir: 'Jakarta',
    tanggalLahir: '1978-08-05',
    alamat: 'Jl. Boulevard Raya No. 45, Sektor 1 Center',
    sektor: 'Sektor 1 - Center',
    noWhatsApp: '081298765432',
    email: 'thomas.candra@iflc.org',
    kontakDarurat: '081298765433 (Istri - Maria)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Kepala Keluarga',
    isBaptisAir: 1,
    tanggalBaptis: '1995-04-16',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdt. Johanes P',
    isSidi: 1,
    tanggalSidi: '1996-05-12',
    fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    isDeleted: 0
  },
  {
    id: 'jem-2',
    nij: 'IFLC-2022-0002',
    nik: '3171015508880002',
    namaLengkap: 'Maria Hendra, S.E.',
    namaPanggilan: 'Maria',
    gender: 'Wanita',
    tempatLahir: 'Bandung',
    tanggalLahir: '1982-08-03',
    alamat: 'Jl. Boulevard Raya No. 45, Sektor 1 Center',
    sektor: 'Sektor 1 - Center',
    noWhatsApp: '081298765433',
    email: 'maria.hendra@iflc.org',
    kontakDarurat: '081298765432 (Suami)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Istri',
    isBaptisAir: 1,
    tanggalBaptis: '1998-11-20',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdt. Johanes P',
    isSidi: 1,
    tanggalSidi: '1999-06-06',
    fotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    isDeleted: 0
  },
  {
    id: 'jem-3',
    nij: 'IFLC-2023-0045',
    nik: '3171021203010005',
    namaLengkap: 'Daniel Jonathan Setiawan',
    namaPanggilan: 'Daniel',
    gender: 'Pria',
    tempatLahir: 'Surabaya',
    tanggalLahir: '2001-03-12',
    alamat: 'Apartemen Kelapa Gading Tower B-12',
    sektor: 'Sektor 2 - Utara',
    noWhatsApp: '081311223344',
    email: 'daniel.j.setiawan@gmail.com',
    kontakDarurat: '081399887766 (Ayah)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Lajang',
    posisiKeluarga: 'Anak',
    isBaptisAir: 1,
    tanggalBaptis: '2016-08-14',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdt. Andreas Hendra',
    isSidi: 1,
    tanggalSidi: '2017-10-29',
    fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    isDeleted: 0
  }
];

const INITIAL_KEUANGAN = [
  {
    id: 'tx-1',
    kodeTransaksi: 'TX-202607-001',
    tanggal: '2026-07-28',
    tipe: 'MASUK',
    parentKategori: 'Pemasukan',
    subKategori: 'Persembahan Rutin/Mingguan',
    nominal: 18500000.00,
    metodePembayaran: 'Tunai',
    keterangan: 'Kolekte Ibadah Raya Minggu Sesi 1 & 2',
    statusApproval: 'APPROVED'
  },
  {
    id: 'tx-2',
    kodeTransaksi: 'TX-202607-002',
    tanggal: '2026-07-29',
    tipe: 'MASUK',
    parentKategori: 'Pemasukan',
    subKategori: 'Perpuluhan',
    nominal: 25000000.00,
    metodePembayaran: 'Bank Transfer',
    keterangan: 'Transfer Perpuluhan Hamba Tuhan & Jemaat Sektor 1',
    statusApproval: 'APPROVED'
  },
  {
    id: 'tx-3',
    kodeTransaksi: 'TX-202607-003',
    tanggal: '2026-07-30',
    tipe: 'KELUAR',
    parentKategori: 'Pengeluaran',
    subKategori: 'Operasional (Listrik/Air/ATK)',
    nominal: 4200000.00,
    metodePembayaran: 'Bank Transfer',
    keterangan: 'Pembayaran Tagihan Listrik PLN Gedung Gereja Juli 2026',
    statusApproval: 'APPROVED'
  }
];

const INITIAL_ASET = [
  {
    id: 'ast-1',
    kodeAset: 'AST-2024-001',
    namaBarang: 'Digital Audio Mixer Behringer X32',
    merek: 'Behringer',
    kategori: 'Multimedia & Sound',
    spesifikasi: '32-Channel, 16-Bus Digital Mixing Console',
    tanggalPembelian: '2024-02-15',
    hargaPerolehan: 35000000.00,
    lokasiPenyimpanan: 'Ruang Operator FOH Main Hall',
    statusKondisi: 'Baik',
    qrCodeData: 'AST-2024-001|Digital Audio Mixer Behringer X32'
  },
  {
    id: 'ast-2',
    kodeAset: 'AST-2024-002',
    namaBarang: 'Grand Piano Digital Yamaha Clavinova CVP-809',
    merek: 'Yamaha',
    kategori: 'Alat Musik',
    spesifikasi: 'GrandTouch Keys, CFX & Bösendorfer Imperial Samples',
    tanggalPembelian: '2024-05-10',
    hargaPerolehan: 78000000.00,
    lokasiPenyimpanan: 'Panggung Utama',
    statusKondisi: 'Baik',
    qrCodeData: 'AST-2024-002|Yamaha Clavinova CVP-809'
  }
];

async function seed() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'iflc_db'
  });

  console.log('Seeding Jemaat...');
  for (const j of INITIAL_JEMAAT) {
    await connection.execute(`
      INSERT IGNORE INTO jemaat (
        id, nij, nik, namaLengkap, namaPanggilan, gender, tempatLahir, tanggalLahir,
        alamat, sektor, noWhatsApp, email, kontakDarurat, statusKeanggotaan,
        statusPernikahan, posisiKeluarga, isBaptisAir, tanggalBaptis, tempatBaptis,
        namaPendetaBaptis, isSidi, tanggalSidi, fotoUrl, isDeleted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      j.id, j.nij, j.nik, j.namaLengkap, j.namaPanggilan, j.gender, j.tempatLahir, j.tanggalLahir,
      j.alamat, j.sektor, j.noWhatsApp, j.email, j.kontakDarurat, j.statusKeanggotaan,
      j.statusPernikahan, j.posisiKeluarga, j.isBaptisAir, j.tanggalBaptis, j.tempatBaptis,
      j.namaPendetaBaptis, j.isSidi, j.tanggalSidi, j.fotoUrl, j.isDeleted
    ]);
  }

  console.log('Seeding Keuangan...');
  for (const k of INITIAL_KEUANGAN) {
    await connection.execute(`
      INSERT IGNORE INTO keuangan_transaksi (
        id, kodeTransaksi, tanggal, tipe, parentKategori, subKategori, nominal,
        metodePembayaran, keterangan, statusApproval
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      k.id, k.kodeTransaksi, k.tanggal, k.tipe, k.parentKategori, k.subKategori, k.nominal,
      k.metodePembayaran, k.keterangan, k.statusApproval
    ]);
  }

  console.log('Seeding Aset...');
  for (const a of INITIAL_ASET) {
    await connection.execute(`
      INSERT IGNORE INTO aset_inventaris (
        id, kodeAset, namaBarang, merek, kategori, spesifikasi, tanggalPembelian,
        hargaPerolehan, lokasiPenyimpanan, statusKondisi, qrCodeData
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      a.id, a.kodeAset, a.namaBarang, a.merek, a.kategori, a.spesifikasi, a.tanggalPembelian,
      a.hargaPerolehan, a.lokasiPenyimpanan, a.statusKondisi, a.qrCodeData
    ]);
  }

  console.log('Seeding Completed Successfully!');
  await connection.end();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});

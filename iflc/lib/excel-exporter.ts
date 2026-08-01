import * as XLSX from 'xlsx';
import { Jemaat, KeuanganTransaksi, AsetInventaris, PresensiRecord } from './types';

export class ExcelExporter {
  static exportJemaatToExcel(list: Jemaat[]) {
    const rows = list.map((j, idx) => ({
      'No': idx + 1,
      'NIJ': j.nij,
      'NIK': j.nik,
      'Nama Lengkap': j.namaLengkap,
      'Nama Panggilan': j.namaPanggilan,
      'Gender': j.gender,
      'Tempat Lahir': j.tempatLahir,
      'Tanggal Lahir': j.tanggalLahir,
      'Alamat': j.alamat,
      'Sektor / Rayon': j.sektor,
      'No. WhatsApp': j.noWhatsApp,
      'Email': j.email,
      'Kontak Darurat': j.kontakDarurat,
      'Status Keanggotaan': j.statusKeanggotaan,
      'Status Pernikahan': j.statusPernikahan,
      'Posisi Keluarga': j.posisiKeluarga,
      'Baptis Air': j.isBaptisAir ? 'Sudah' : 'Belum',
      'Tanggal Baptis': j.tanggalBaptis || '-',
      'Sidi': j.isSidi ? 'Sudah' : 'Belum',
      'Tanggal Sidi': j.tanggalSidi || '-',
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Jemaat');
    XLSX.writeFile(workbook, `Data_Jemaat_IFLC_${new Date().toISOString().substring(0, 10)}.xlsx`);
  }

  static exportKeuanganToExcel(list: KeuanganTransaksi[]) {
    const rows = list.map((t, idx) => ({
      'No': idx + 1,
      'Kode Transaksi': t.kodeTransaksi,
      'Tanggal': t.tanggal,
      'Tipe': t.tipe,
      'Parent Kategori': t.parentKategori,
      'Sub Kategori': t.subKategori,
      'Nominal (IDR)': t.nominal,
      'Metode Pembayaran': t.metodePembayaran,
      'Keterangan': t.keterangan,
      'Status Approval': t.statusApproval,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Kas Keuangan');
    XLSX.writeFile(workbook, `Arus_Kas_IFLC_${new Date().toISOString().substring(0, 10)}.xlsx`);
  }

  static exportAsetToExcel(list: AsetInventaris[]) {
    const rows = list.map((a, idx) => ({
      'No': idx + 1,
      'Kode Aset': a.kodeAset,
      'Nama Barang': a.namaBarang,
      'Merek': a.merek,
      'Kategori': a.kategori,
      'Spesifikasi': a.spesifikasi,
      'Tanggal Pembelian': a.tanggalPembelian,
      'Harga Perolehan (IDR)': a.hargaPerolehan,
      'Lokasi': a.lokasiPenyimpanan,
      'Status Kondisi': a.statusKondisi,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventaris Aset');
    XLSX.writeFile(workbook, `Inventaris_Aset_IFLC_${new Date().toISOString().substring(0, 10)}.xlsx`);
  }

  static exportPresensiToExcel(list: PresensiRecord[]) {
    const rows = list.map((p, idx) => ({
      'No': idx + 1,
      'NIJ': p.nij,
      'Nama Jemaat': p.namaJemaat,
      'Sektor': p.sektor,
      'Waktu Check-In': p.waktuCheckIn,
      'Kategori Presensi': p.kategoriPresensi,
      'Metode Scan': p.metode,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Presensi Kehadiran');
    XLSX.writeFile(workbook, `Presensi_Kehadiran_IFLC_${new Date().toISOString().substring(0, 10)}.xlsx`);
  }
}

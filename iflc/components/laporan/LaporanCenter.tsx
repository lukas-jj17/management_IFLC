'use client';

import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  FileText, 
  Printer, 
  Download, 
  Users, 
  Wallet, 
  Package, 
  UserCheck,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { DataStore } from '@/lib/data-store';
import { PDFExporter } from '@/lib/pdf-exporter';
import { ExcelExporter } from '@/lib/excel-exporter';

export const LaporanCenter: React.FC = () => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const jemaatList = DataStore.getJemaatList();
  const keuanganList = DataStore.getKeuanganList();
  const asetList = DataStore.getAsetList();
  const presensiList = DataStore.getPresensiList();

  const handleExportPDF = (type: 'JEMAAT' | 'KEUANGAN' | 'ASET') => {
    if (type === 'JEMAAT') PDFExporter.exportJemaatPDF(jemaatList);
    if (type === 'KEUANGAN') PDFExporter.exportKeuanganPDF(keuanganList);
    if (type === 'ASET') PDFExporter.exportAsetPDF(asetList);

    setDownloadSuccess(`Laporan ${type} (Format PDF Kop Surat Resmi IFLC) Berhasil Di-download!`);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  const handleExportExcel = (type: 'JEMAAT' | 'KEUANGAN' | 'ASET' | 'PRESENSI') => {
    if (type === 'JEMAAT') ExcelExporter.exportJemaatToExcel(jemaatList);
    if (type === 'KEUANGAN') ExcelExporter.exportKeuanganToExcel(keuanganList);
    if (type === 'ASET') ExcelExporter.exportAsetToExcel(asetList);
    if (type === 'PRESENSI') ExcelExporter.exportPresensiToExcel(presensiList);

    setDownloadSuccess(`Dataset ${type} (Format Excel .XLSX Clean Audit) Berhasil Di-download!`);
    setTimeout(() => setDownloadSuccess(null), 4000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-wide">Pusat Laporan Executive &amp; Audit Center</h2>
          <p className="text-xs text-blue-200 mt-1">
            Ekspor laporan resmi berstandardized PDF Kop Surat INTERNATIONAL FATHER'S LOVE CHURCH (IFLC) &amp; Excel Data Mentah
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleExportPDF('KEUANGAN')}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-amber-500 text-slate-950 shadow hover:bg-amber-400"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Arus Kas Full PDF</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-900 border border-emerald-200 flex items-center space-x-3 font-semibold text-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Grid of Report Generators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Data Jemaat */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Laporan Master Data Jemaat</h3>
              <p className="text-xs text-slate-500">Demografi, Sakramen, &amp; Sektor</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Menampilkan data rekapitulasi jemaat aktif ({jemaatList.length} orang), status baptis/sidi, alamat, dan nomor kontak darurat.
          </p>

          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => handleExportPDF('JEMAAT')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
            >
              <FileText className="w-4 h-4" />
              <span>PDF Kop Surat</span>
            </button>
            <button
              onClick={() => handleExportExcel('JEMAAT')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Excel XLSX</span>
            </button>
          </div>
        </div>

        {/* Card 2: Keuangan */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Laporan Keuangan &amp; Arus Kas</h3>
              <p className="text-xs text-slate-500">Pemasukan, Pengeluaran, &amp; Kas Net</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Laporan lengkap ledger keuangan, rincian persembahan per sesi ibadah, perpuluhan, dan pengeluaran operasional.
          </p>

          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => handleExportPDF('KEUANGAN')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
            >
              <FileText className="w-4 h-4" />
              <span>PDF Kop Surat</span>
            </button>
            <button
              onClick={() => handleExportExcel('KEUANGAN')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Excel XLSX</span>
            </button>
          </div>
        </div>

        {/* Card 3: Inventaris Aset */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Laporan Audit Inventaris &amp; Aset</h3>
              <p className="text-xs text-slate-500">Daftar Barang, Kondisi, &amp; Peminjaman</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Statistik nilai perolehan aset ({asetList.length} unit), lokasi penyimpanan, log peminjaman, dan status perbaikan.
          </p>

          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => handleExportPDF('ASET')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
            >
              <FileText className="w-4 h-4" />
              <span>PDF Kop Surat</span>
            </button>
            <button
              onClick={() => handleExportExcel('ASET')}
              className="flex-1 flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Excel XLSX</span>
            </button>
          </div>
        </div>

        {/* Card 4: Presensi Kehadiran */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Laporan Presensi Kehadiran</h3>
              <p className="text-xs text-slate-500">Statistik Kehadiran Sesi &amp; Pastoral</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Data log presensi check-in QR Code, rekapitulasi kehadiran per sesi ibadah minggu, dan laporan early warning pastoral.
          </p>

          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => handleExportExcel('PRESENSI')}
              className="w-full flex items-center justify-center space-x-1.5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 shadow"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Raw Excel Presensi (.XLSX)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

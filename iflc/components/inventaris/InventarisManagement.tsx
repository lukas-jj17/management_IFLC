'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  PlusCircle, 
  QrCode, 
  Wrench, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  X,
  UserCheck,
  ShoppingCart
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DataStore } from '@/lib/data-store';
import { ExcelExporter } from '@/lib/excel-exporter';
import { PDFExporter } from '@/lib/pdf-exporter';
import { AsetInventaris, PeminjamanAset, LogPerbaikanAset, PurchaseRequestAset, StatusKondisiAset } from '@/lib/types';

export const InventarisManagement: React.FC = () => {
  const [asetList, setAsetList] = useState<AsetInventaris[]>([]);
  const [peminjamanList, setPeminjamanList] = useState<PeminjamanAset[]>([]);
  const [perbaikanList, setPerbaikanList] = useState<LogPerbaikanAset[]>([]);
  const [purchaseReqs, setPurchaseReqs] = useState<PurchaseRequestAset[]>([]);

  const [activeTab, setActiveTab] = useState<'ASET' | 'PEMINJAMAN' | 'PERBAIKAN' | 'PURCHASE_REQ'>('ASET');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [selectedQRItem, setSelectedQRItem] = useState<AsetInventaris | null>(null);

  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isRepairModalOpen, setIsRepairModalOpen] = useState(false);
  const [isPRModalOpen, setIsPRModalOpen] = useState(false);

  // Add Asset State
  const [newAset, setNewAset] = useState<Partial<AsetInventaris>>({
    namaBarang: '',
    merek: '',
    kategori: 'Multimedia & Sound',
    spesifikasi: '',
    tanggalPembelian: new Date().toISOString().substring(0, 10),
    hargaPerolehan: 5000000,
    lokasiPenyimpanan: 'Sanctuary Utama',
    statusKondisi: 'Baik',
  });

  // Loan State
  const [loanForm, setLoanForm] = useState({
    asetId: '',
    namaPeminjam: '',
    noWhatsApp: '',
    rencanaKembali: new Date().toISOString().substring(0, 10),
  });

  // Repair State
  const [repairForm, setRepairForm] = useState({
    asetId: '',
    deskripsiMasalah: '',
    biaya: 1000000,
    vendorPerbaikan: 'Vendor Service Center',
  });

  // Purchase Request State
  const [prForm, setPrForm] = useState({
    namaBarang: '',
    kategori: 'Multimedia & Sound',
    jumlah: 1,
    estimasiHarga: 15000000,
    alasanPengajuan: '',
  });

  const loadData = () => {
    setAsetList(DataStore.getAsetList());
    setPeminjamanList(DataStore.getPeminjamanList());
    setPerbaikanList(DataStore.getPerbaikanList());
    setPurchaseReqs(DataStore.getPurchaseRequests());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  const handleSaveAset = (e: React.FormEvent) => {
    e.preventDefault();
    const kode = DataStore.generateKodeAset();
    const item: AsetInventaris = {
      id: `ast-${Date.now()}`,
      kodeAset: kode,
      namaBarang: newAset.namaBarang || 'Aset Baru',
      merek: newAset.merek || 'Standard',
      kategori: newAset.kategori as any,
      spesifikasi: newAset.spesifikasi || '-',
      tanggalPembelian: newAset.tanggalPembelian || new Date().toISOString().substring(0, 10),
      hargaPerolehan: Number(newAset.hargaPerolehan) || 0,
      lokasiPenyimpanan: newAset.lokasiPenyimpanan || 'Gudang',
      statusKondisi: newAset.statusKondisi as StatusKondisiAset,
      qrCodeData: `${kode}|${newAset.namaBarang}|${newAset.lokasiPenyimpanan}`,
    };

    DataStore.saveAset(item);
    setIsAddModalOpen(false);
    loadData();
  };

  const handleSaveLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const aset = asetList.find(a => a.id === loanForm.asetId);
    if (!aset) return;

    const loan: PeminjamanAset = {
      id: `pinjam-${Date.now()}`,
      asetId: aset.id,
      kodeAset: aset.kodeAset,
      namaBarang: aset.namaBarang,
      namaPeminjam: loanForm.namaPeminjam,
      noWhatsAppPeminjam: loanForm.noWhatsApp,
      tanggalPinjam: new Date().toISOString().substring(0, 10),
      rencanaKembali: loanForm.rencanaKembali,
      status: 'DIPINJAM',
    };

    // Update asset condition to Dipinjam
    aset.statusKondisi = 'Dipinjam';
    DataStore.saveAset(aset);
    DataStore.savePeminjaman(loan);

    setIsLoanModalOpen(false);
    loadData();
  };

  const handleReturnAsset = (loanItem: PeminjamanAset) => {
    const aset = asetList.find(a => a.id === loanItem.asetId);
    if (aset) {
      aset.statusKondisi = 'Baik';
      DataStore.saveAset(aset);
    }
    loanItem.status = 'DIKEMBALIKAN';
    loanItem.tanggalKembaliActual = new Date().toISOString().substring(0, 10);
    DataStore.savePeminjaman(loanItem);
    loadData();
  };

  const handleSaveRepair = (e: React.FormEvent) => {
    e.preventDefault();
    const aset = asetList.find(a => a.id === repairForm.asetId);
    if (!aset) return;

    // Create repair log
    const repair: LogPerbaikanAset = {
      id: `repair-${Date.now()}`,
      asetId: aset.id,
      kodeAset: aset.kodeAset,
      namaBarang: aset.namaBarang,
      tanggalPerbaikan: new Date().toISOString().substring(0, 10),
      deskripsiMasalah: repairForm.deskripsiMasalah,
      biaya: repairForm.biaya,
      vendorPerbaikan: repairForm.vendorPerbaikan,
      status: 'DALAM_PROSES',
    };

    // Automatically create a Financial Expense record linked to this maintenance!
    DataStore.saveKeuangan({
      id: `trx-repair-${Date.now()}`,
      kodeTransaksi: DataStore.generateKodeTransaksi(),
      tanggal: new Date().toISOString().substring(0, 10),
      tipe: 'KELUAR',
      parentKategori: 'Pengeluaran',
      subKategori: 'Service/Aset',
      nominal: repairForm.biaya,
      metodePembayaran: 'Bank Transfer',
      keterangan: `Biaya Service Aset (${aset.kodeAset} - ${aset.namaBarang}): ${repairForm.deskripsiMasalah}`,
      statusApproval: repairForm.biaya > 5000000 ? 'PENDING' : 'APPROVED',
      createdAt: new Date().toISOString(),
    });

    aset.statusKondisi = 'Perlu Perbaikan';
    DataStore.saveAset(aset);
    DataStore.savePerbaikan(repair);

    setIsRepairModalOpen(false);
    loadData();
  };

  const handleSavePR = (e: React.FormEvent) => {
    e.preventDefault();
    const pr: PurchaseRequestAset = {
      id: `pr-${Date.now()}`,
      namaBarang: prForm.namaBarang,
      kategori: prForm.kategori,
      jumlah: prForm.jumlah,
      estimasiHarga: prForm.estimasiHarga,
      alasanPengajuan: prForm.alasanPengajuan,
      pemohon: 'Tim Operasional / Secretariat',
      tanggalPengajuan: new Date().toISOString().substring(0, 10),
      statusApproval: 'PENDING',
    };

    DataStore.savePurchaseRequest(pr);
    setIsPRModalOpen(false);
    loadData();
  };

  const handleUpdatePRStatus = (pr: PurchaseRequestAset, newStatus: 'APPROVED' | 'PENDING' | 'REJECTED') => {
    const updated: PurchaseRequestAset = {
      ...pr,
      statusApproval: newStatus,
      disetujuiOleh: newStatus === 'APPROVED' ? 'Majelis Keuangan' : undefined,
    };

    DataStore.savePurchaseRequest(updated);

    // If approved, automatically create a corresponding expenditure transaction in Keuangan!
    if (newStatus === 'APPROVED') {
      DataStore.saveKeuangan({
        id: `trx-pr-${pr.id}-${Date.now()}`,
        kodeTransaksi: DataStore.generateKodeTransaksi(),
        tanggal: new Date().toISOString().substring(0, 10),
        tipe: 'KELUAR',
        parentKategori: 'Pengeluaran',
        subKategori: 'Service/Aset',
        nominal: pr.estimasiHarga * pr.jumlah,
        metodePembayaran: 'Bank Transfer',
        keterangan: `Pembelian Aset Baru (Disetujui): ${pr.namaBarang} (${pr.jumlah} Unit)`,
        statusApproval: 'APPROVED',
        createdAt: new Date().toISOString(),
      });
    }

    loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Manajemen Inventaris &amp; Aset Gereja</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total {asetList.length} Barang terdaftar dengan QR Code Tagging
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => ExcelExporter.exportAsetToExcel(asetList)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => PDFExporter.exportAsetPDF(asetList)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white shadow hover:bg-blue-500 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Tambah Aset Baru</span>
          </button>
        </div>
      </div>

      {/* Module Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <button
          onClick={() => setActiveTab('ASET')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'ASET' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Daftar Aset ({asetList.length})
        </button>
        <button
          onClick={() => setActiveTab('PEMINJAMAN')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'PEMINJAMAN' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Modul Peminjaman ({peminjamanList.length})
        </button>
        <button
          onClick={() => setActiveTab('PERBAIKAN')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'PERBAIKAN' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Log Perbaikan ({perbaikanList.length})
        </button>
        <button
          onClick={() => setActiveTab('PURCHASE_REQ')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'PURCHASE_REQ' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Pengajuan Beli Aset Baru ({purchaseReqs.length})
        </button>
      </div>

      {/* Tab 1: Asset Grid */}
      {activeTab === 'ASET' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {asetList.map((item) => (
            <div key={item.id} className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                  {item.kodeAset}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {item.kategori}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">{item.namaBarang}</h3>
                <p className="text-xs text-slate-500">Merek: {item.merek}</p>
                <p className="text-[11px] text-slate-400 mt-1 italic">Lokasi: {item.lokasiPenyimpanan}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  item.statusKondisi === 'Baik' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {item.statusKondisi}
                </span>

                <button
                  onClick={() => {
                    setSelectedQRItem(item);
                    setIsQRModalOpen(true);
                  }}
                  className="flex items-center space-x-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 hover:bg-blue-100"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Show QR</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Peminjaman */}
      {activeTab === 'PEMINJAMAN' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setIsLoanModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 text-white shadow"
            >
              <UserCheck className="w-4 h-4" />
              <span>+ Form Peminjaman Barang</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 font-bold uppercase border-b">
                <tr>
                  <th className="p-3.5 pl-4">Aset</th>
                  <th className="p-3.5">Nama Peminjam</th>
                  <th className="p-3.5">Tgl Pinjam</th>
                  <th className="p-3.5">Rencana Kembali</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right pr-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {peminjamanList.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 pl-4 font-bold text-slate-900 dark:text-white">
                      {p.kodeAset} - {p.namaBarang}
                    </td>
                    <td className="p-3.5">
                      <p className="font-semibold">{p.namaPeminjam}</p>
                      <p className="text-[10px] text-slate-400">WA: {p.noWhatsAppPeminjam}</p>
                    </td>
                    <td className="p-3.5">{p.tanggalPinjam}</td>
                    <td className="p-3.5">{p.rencanaKembali}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'DIPINJAM' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-4">
                      {p.status === 'DIPINJAM' && (
                        <button
                          onClick={() => handleReturnAsset(p)}
                          className="px-3 py-1 text-[11px] font-bold rounded-lg bg-emerald-600 text-white"
                        >
                          Proses Kembalikan
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Perbaikan */}
      {activeTab === 'PERBAIKAN' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setIsRepairModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-amber-600 text-white shadow"
            >
              <Wrench className="w-4 h-4" />
              <span>+ Catat Log Perbaikan &amp; Kas</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 font-bold uppercase border-b">
                <tr>
                  <th className="p-3.5 pl-4">Aset</th>
                  <th className="p-3.5">Tanggal</th>
                  <th className="p-3.5">Kerusakan / Masalah</th>
                  <th className="p-3.5">Vendor</th>
                  <th className="p-3.5">Biaya (Rp)</th>
                  <th className="p-3.5 text-right pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {perbaikanList.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3.5 pl-4 font-bold text-slate-900 dark:text-white">{r.kodeAset} - {r.namaBarang}</td>
                    <td className="p-3.5">{r.tanggalPerbaikan}</td>
                    <td className="p-3.5 max-w-xs truncate">{r.deskripsiMasalah}</td>
                    <td className="p-3.5">{r.vendorPerbaikan}</td>
                    <td className="p-3.5 font-bold text-rose-600">Rp {r.biaya.toLocaleString('id-ID')}</td>
                    <td className="p-3.5 text-right pr-4 font-bold text-amber-600">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Purchase Requests */}
      {activeTab === 'PURCHASE_REQ' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setIsPRModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white shadow"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>+ Pengajuan Pembelian Barang Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {purchaseReqs.map((pr) => (
              <div key={pr.id} className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-purple-50 text-purple-750 dark:bg-purple-950 dark:text-purple-300">
                      {pr.kategori}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      pr.statusApproval === 'APPROVED' 
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                        : pr.statusApproval === 'REJECTED' 
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' 
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                      {pr.statusApproval}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{pr.namaBarang}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Estimasi: <span className="font-bold text-slate-800 dark:text-slate-200">Rp {(pr.estimasiHarga * pr.jumlah).toLocaleString('id-ID')}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">
                    ({pr.jumlah} Unit x Rp {pr.estimasiHarga.toLocaleString('id-ID')})
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-450 italic">" {pr.alasanPengajuan} "</p>
                  <p className="text-[9px] text-slate-400">Diajukan: {pr.tanggalPengajuan} oleh {pr.pemohon}</p>
                </div>

                {/* Approval buttons */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-1">
                  <span className="text-[9px] text-slate-400 font-semibold">Aksi Keuangan:</span>
                  <div className="flex gap-1">
                    {pr.statusApproval !== 'PENDING' && (
                      <button
                        onClick={() => handleUpdatePRStatus(pr, 'PENDING')}
                        className="px-2 py-0.5 text-[9px] font-bold rounded bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/30"
                      >
                        Pending
                      </button>
                    )}
                    {pr.statusApproval !== 'APPROVED' && (
                      <button
                        onClick={() => handleUpdatePRStatus(pr, 'APPROVED')}
                        className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-600 text-white shadow-sm"
                      >
                        Setujui
                      </button>
                    )}
                    {pr.statusApproval !== 'REJECTED' && (
                      <button
                        onClick={() => handleUpdatePRStatus(pr, 'REJECTED')}
                        className="px-2 py-0.5 text-[9px] font-bold rounded bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border border-rose-200/50 dark:border-rose-800/30"
                      >
                        Tolak
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QR Code Tag Modal */}
      {isQRModalOpen && selectedQRItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">QR Tagging Barcode System</h3>
              <button onClick={() => setIsQRModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4 bg-white rounded-2xl border flex flex-col items-center justify-center">
              <QRCodeSVG value={selectedQRItem.qrCodeData} size={150} />
              <p className="font-mono text-xs font-bold text-slate-900 mt-3">{selectedQRItem.kodeAset}</p>
              <p className="text-xs text-slate-600">{selectedQRItem.namaBarang}</p>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full py-2 text-xs font-bold rounded-xl bg-blue-600 text-white"
            >
              Cetak QR Code Sticker
            </button>
          </div>
        </div>
      )}

      {/* Add Asset Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Tambah Inventaris Aset Baru</h3>
              <button onClick={() => setIsAddModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveAset} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Nama Barang *</label>
                <input
                  type="text"
                  required
                  value={newAset.namaBarang}
                  onChange={(e) => setNewAset({ ...newAset, namaBarang: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  placeholder="Contoh: Digital Mixer Behringer X32"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Merek</label>
                  <input
                    type="text"
                    value={newAset.merek}
                    onChange={(e) => setNewAset({ ...newAset, merek: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Kategori</label>
                  <select
                    value={newAset.kategori}
                    onChange={(e) => setNewAset({ ...newAset, kategori: e.target.value as any })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  >
                    <option value="Aset Tetap">Aset Tetap</option>
                    <option value="Alat Musik">Alat Musik</option>
                    <option value="Perlengkapan Ibadah">Perlengkapan Ibadah</option>
                    <option value="Perabotan">Perabotan</option>
                    <option value="Multimedia & Sound">Multimedia &amp; Sound</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Harga Perolehan (Rp)</label>
                  <input
                    type="number"
                    value={newAset.hargaPerolehan}
                    onChange={(e) => setNewAset({ ...newAset, hargaPerolehan: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Lokasi Penyimpanan</label>
                  <input
                    type="text"
                    value={newAset.lokasiPenyimpanan}
                    onChange={(e) => setNewAset({ ...newAset, lokasiPenyimpanan: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-blue-600 text-white">
                Simpan &amp; Generate Barcode Tag
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Form Peminjaman Modal */}
      {isLoanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Catat Peminjaman Barang</h3>
              <button onClick={() => setIsLoanModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveLoan} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Pilih Barang Aset</label>
                <select
                  value={loanForm.asetId}
                  onChange={(e) => setLoanForm({ ...loanForm, asetId: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  required
                >
                  <option value="">-- Pilih Barang --</option>
                  {asetList.map((a) => (
                    <option key={a.id} value={a.id}>{a.kodeAset} - {a.namaBarang} ({a.statusKondisi})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Nama Peminjam *</label>
                <input
                  type="text"
                  required
                  value={loanForm.namaPeminjam}
                  onChange={(e) => setLoanForm({ ...loanForm, namaPeminjam: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">No. WhatsApp</label>
                  <input
                    type="text"
                    value={loanForm.noWhatsApp}
                    onChange={(e) => setLoanForm({ ...loanForm, noWhatsApp: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Rencana Kembali</label>
                  <input
                    type="date"
                    value={loanForm.rencanaKembali}
                    onChange={(e) => setLoanForm({ ...loanForm, rencanaKembali: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-indigo-600 text-white">
                Simpan Transaksi Peminjaman
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Repair Modal */}
      {isRepairModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Log Perbaikan &amp; Pengeluaran Kas</h3>
              <button onClick={() => setIsRepairModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveRepair} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Pilih Barang Aset</label>
                <select
                  value={repairForm.asetId}
                  onChange={(e) => setRepairForm({ ...repairForm, asetId: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  required
                >
                  <option value="">-- Pilih Barang --</option>
                  {asetList.map((a) => (
                    <option key={a.id} value={a.id}>{a.kodeAset} - {a.namaBarang}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Deskripsi Kerusakan</label>
                <textarea
                  rows={2}
                  value={repairForm.deskripsiMasalah}
                  onChange={(e) => setRepairForm({ ...repairForm, deskripsiMasalah: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Biaya Service (Rp)</label>
                  <input
                    type="number"
                    value={repairForm.biaya}
                    onChange={(e) => setRepairForm({ ...repairForm, biaya: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Vendor Service</label>
                  <input
                    type="text"
                    value={repairForm.vendorPerbaikan}
                    onChange={(e) => setRepairForm({ ...repairForm, vendorPerbaikan: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-amber-600 text-white">
                Simpan &amp; Link ke Kas Pengeluaran
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Purchase Request Modal */}
      {isPRModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Pengajuan Pembelian Barang Baru</h3>
              <button onClick={() => setIsPRModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSavePR} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Nama Barang Pengajuan</label>
                <input
                  type="text"
                  required
                  value={prForm.namaBarang}
                  onChange={(e) => setPrForm({ ...prForm, namaBarang: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  placeholder="Contoh: Camera PTZ Live Stream"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Jumlah Unit</label>
                  <input
                    type="number"
                    value={prForm.jumlah}
                    onChange={(e) => setPrForm({ ...prForm, jumlah: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Estimasi Harga (Rp)</label>
                  <input
                    type="number"
                    value={prForm.estimasiHarga}
                    onChange={(e) => setPrForm({ ...prForm, estimasiHarga: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Alasan Pengajuan</label>
                <textarea
                  rows={2}
                  value={prForm.alasanPengajuan}
                  onChange={(e) => setPrForm({ ...prForm, alasanPengajuan: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-purple-600 text-white">
                Kirim Pengajuan Purchase Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

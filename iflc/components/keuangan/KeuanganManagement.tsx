'use client';

import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  PlusCircle, 
  ArrowDownRight, 
  ArrowUpRight, 
  CheckCircle2, 
  XCircle, 
  QrCode, 
  FileSpreadsheet, 
  FileText, 
  Clock, 
  DollarSign, 
  ShieldAlert,
  X,
  Edit3
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DataStore } from '@/lib/data-store';
import { ExcelExporter } from '@/lib/excel-exporter';
import { PDFExporter } from '@/lib/pdf-exporter';
import { KeuanganTransaksi, ParentKategori, SubKategoriPemasukan, SubKategoriPengeluaran, MetodePembayaran } from '@/lib/types';

export const KeuanganManagement: React.FC = () => {
  const [list, setList] = useState<KeuanganTransaksi[]>([]);
  const [activeTab, setActiveTab] = useState<'SEMUA' | 'MASUK' | 'KELUAR' | 'PENDING_APPROVAL'>('SEMUA');

  // Modal Input Transaksi
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [isQRISModalOpen, setIsQRISModalOpen] = useState(false);
  const [qrisAmount, setQrisAmount] = useState<number>(100000);

  const [formData, setFormData] = useState<Partial<KeuanganTransaksi>>({
    tanggal: new Date().toISOString().substring(0, 10),
    tipe: 'MASUK',
    parentKategori: 'Pemasukan',
    subKategori: 'Persembahan Rutin/Mingguan',
    nominal: 500000,
    metodePembayaran: 'Tunai',
    keterangan: '',
    sessioIbadahName: 'Ibadah Raya Sesi 1',
    statusApproval: 'APPROVED',
  });

  const [editingId, setEditingId] = useState<string | null>(null);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      tanggal: new Date().toISOString().substring(0, 10),
      tipe: 'MASUK',
      parentKategori: 'Pemasukan',
      subKategori: 'Persembahan Rutin/Mingguan',
      nominal: 500000,
      metodePembayaran: 'Tunai',
      keterangan: '',
      sessioIbadahName: 'Ibadah Raya Sesi 1',
      statusApproval: 'APPROVED',
    });
    setIsInputModalOpen(true);
  };

  const handleOpenEdit = (item: KeuanganTransaksi) => {
    setEditingId(item.id);
    setFormData(item);
    setIsInputModalOpen(true);
  };

  const loadData = () => {
    setList(DataStore.getKeuanganList());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  // Compute Cash Summary
  let totalMasuk = 0;
  let totalKeluar = 0;
  let pendingCount = 0;

  list.forEach(t => {
    if (t.statusApproval === 'APPROVED') {
      if (t.tipe === 'MASUK') totalMasuk += t.nominal;
      if (t.tipe === 'KELUAR') totalKeluar += t.nominal;
    }
    if (t.statusApproval === 'PENDING') pendingCount++;
  });

  const saldoKasNet = totalMasuk - totalKeluar;

  const filteredList = list.filter(t => {
    if (activeTab === 'MASUK') return t.tipe === 'MASUK';
    if (activeTab === 'KELUAR') return t.tipe === 'KELUAR';
    if (activeTab === 'PENDING_APPROVAL') return t.statusApproval === 'PENDING';
    return true;
  });

  const handleApprove = (id: string) => {
    DataStore.approveKeuangan(id);
    loadData();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const isHighAmountExpense = formData.tipe === 'KELUAR' && (formData.nominal || 0) > 5000000;
    const defaultStatus = isHighAmountExpense ? 'PENDING' : 'APPROVED';

    const trx: KeuanganTransaksi = {
      id: editingId || `trx-${Date.now()}`,
      kodeTransaksi: formData.kodeTransaksi || DataStore.generateKodeTransaksi(),
      tanggal: formData.tanggal || new Date().toISOString().substring(0, 10),
      tipe: formData.tipe as 'MASUK' | 'KELUAR',
      parentKategori: formData.parentKategori as ParentKategori,
      subKategori: formData.subKategori as any,
      nominal: Number(formData.nominal) || 0,
      metodePembayaran: formData.metodePembayaran as MetodePembayaran,
      keterangan: formData.keterangan || 'Catatan transaksi kas',
      statusApproval: formData.statusApproval || defaultStatus,
      sessioIbadahName: formData.sessioIbadahName,
      createdAt: formData.createdAt || new Date().toISOString(),
    };

    DataStore.saveKeuangan(trx);
    setIsInputModalOpen(false);
    loadData();
  };

  const handleSimulateQRISPayment = () => {
    const trx: KeuanganTransaksi = {
      id: `trx-qris-${Date.now()}`,
      kodeTransaksi: DataStore.generateKodeTransaksi(),
      tanggal: new Date().toISOString().substring(0, 10),
      tipe: 'MASUK',
      parentKategori: 'Pemasukan',
      subKategori: 'Donasi/Diakonia',
      nominal: qrisAmount,
      metodePembayaran: 'QRIS',
      keterangan: 'Persembahan QRIS via Gateway Midtrans/Xendit',
      statusApproval: 'APPROVED',
      createdAt: new Date().toISOString(),
    };

    DataStore.saveKeuangan(trx);
    setIsQRISModalOpen(false);
    alert(`Pembayaran QRIS sebesar Rp ${qrisAmount.toLocaleString('id-ID')} Berhasil Diterima!`);
    loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">Total Pemasukan</span>
          <h3 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            Rp {totalMasuk.toLocaleString('id-ID')}
          </h3>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <span className="text-xs font-semibold text-slate-500">Total Pengeluaran</span>
          <h3 className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
            Rp {totalKeluar.toLocaleString('id-ID')}
          </h3>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white shadow-md">
          <span className="text-xs font-semibold text-blue-200">Saldo Kas Aktif Net</span>
          <h3 className="text-xl font-bold text-amber-400 mt-1">
            Rp {saldoKasNet.toLocaleString('id-ID')}
          </h3>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">Pending Approval</span>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>
          <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-200 mt-1">{pendingCount}</h3>
          <p className="text-[10px] text-amber-700 dark:text-amber-400">Pengeluaran &gt; Rp 5.000.000</p>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div className="flex items-center space-x-2">
          <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Buku Kas Transaksi Keuangan
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsQRISModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white shadow hover:bg-purple-500 transition-all"
          >
            <QrCode className="w-4 h-4" />
            <span>QRIS Midtrans Gateway</span>
          </button>
          <button
            onClick={() => ExcelExporter.exportKeuanganToExcel(list)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => PDFExporter.exportKeuanganPDF(list)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white shadow hover:bg-blue-500 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Catat Transaksi</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <button
          onClick={() => setActiveTab('SEMUA')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'SEMUA' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Semua Transaksi ({list.length})
        </button>
        <button
          onClick={() => setActiveTab('MASUK')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'MASUK' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Pemasukan
        </button>
        <button
          onClick={() => setActiveTab('KELUAR')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'KELUAR' ? 'bg-rose-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Pengeluaran
        </button>
        <button
          onClick={() => setActiveTab('PENDING_APPROVAL')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === 'PENDING_APPROVAL' ? 'bg-amber-500 text-slate-950' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Pending Approval ({pendingCount})
        </button>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-bold uppercase border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-3.5 pl-4">Kode &amp; Tanggal</th>
                <th className="p-3.5">Tipe &amp; Kategori</th>
                <th className="p-3.5">Keterangan</th>
                <th className="p-3.5">Metode</th>
                <th className="p-3.5">Nominal (Rp)</th>
                <th className="p-3.5">Status Approval</th>
                <th className="p-3.5 text-right pr-4">Aksi Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {filteredList.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors">
                  <td className="p-3.5 pl-4 font-mono">
                    <span className="font-bold text-slate-900 dark:text-white">{item.kodeTransaksi}</span>
                    <p className="text-[10px] text-slate-400">{item.tanggal}</p>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        item.tipe === 'MASUK' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {item.tipe === 'MASUK' ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                      <span>{item.subKategori}</span>
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-800 dark:text-slate-200 max-w-xs truncate">
                    {item.keterangan}
                  </td>
                  <td className="p-3.5 font-semibold text-slate-600 dark:text-slate-300">
                    {item.metodePembayaran}
                  </td>
                  <td className="p-3.5 font-bold text-sm">
                    <span className={item.tipe === 'MASUK' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {item.tipe === 'MASUK' ? '+' : '-'} Rp {item.nominal.toLocaleString('id-ID')}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        item.statusApproval === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 animate-pulse'
                      }`}
                    >
                      {item.statusApproval}
                    </span>
                  </td>
                  <td className="p-3.5 text-right pr-4 space-x-1.5 whitespace-nowrap">
                    {item.statusApproval === 'PENDING' && (
                      <button
                        onClick={() => handleApprove(item.id)}
                        className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-all shadow inline-block align-middle"
                      >
                        Approve Majelis
                      </button>
                    )}
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors inline-block align-middle"
                      title="Edit Data"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Input Transaksi Modal */}
      {isInputModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Transaksi Kas' : 'Pencatatan Transaksi Kas'}
              </h3>
              <button onClick={() => setIsInputModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Tipe Transaksi</label>
                  <select
                    value={formData.tipe}
                    onChange={(e) => {
                      const tipe = e.target.value as 'MASUK' | 'KELUAR';
                      setFormData({
                        ...formData,
                        tipe,
                        parentKategori: tipe === 'MASUK' ? 'Pemasukan' : 'Pengeluaran',
                        subKategori: tipe === 'MASUK' ? 'Persembahan Rutin/Mingguan' : 'Operasional (Listrik/Air/ATK)'
                      });
                    }}
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                  >
                    <option value="MASUK">Pemasukan (Income)</option>
                    <option value="KELUAR">Pengeluaran (Expense)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={formData.tanggal}
                    onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Kategori Transaksi</label>
                <select
                  value={formData.subKategori}
                  onChange={(e) => setFormData({ ...formData, subKategori: e.target.value as any })}
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                >
                  {formData.tipe === 'MASUK' ? (
                    <>
                      <option value="Persembahan Rutin/Mingguan">Persembahan Rutin / Mingguan</option>
                      <option value="Perpuluhan">Perpuluhan Jemaat</option>
                      <option value="Pembangunan">Pembangunan Gedung</option>
                      <option value="Donasi/Diakonia">Donasi / Diakonia</option>
                      <option value="Janji Iman">Janji Iman Misi</option>
                      <option value="Lainnya">Lain-lain</option>
                    </>
                  ) : (
                    <>
                      <option value="Operasional (Listrik/Air/ATK)">Operasional (Listrik/Air/ATK)</option>
                      <option value="Pelayanan/Ibadah">Pelayanan &amp; Acara Ibadah</option>
                      <option value="Gaji/Kesejahteraan Staff">Gaji Staff &amp; Pastori</option>
                      <option value="Diakonia">Diakonia Bantuan Sosial</option>
                      <option value="Service/Aset">Service &amp; Perbaikan Aset</option>
                    </>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.nominal}
                    onChange={(e) => setFormData({ ...formData, nominal: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Metode Pembayaran</label>
                  <select
                    value={formData.metodePembayaran}
                    onChange={(e) => setFormData({ ...formData, metodePembayaran: e.target.value as any })}
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                  >
                    <option value="Tunai">Tunai / Cash</option>
                    <option value="Bank Transfer">Bank Transfer BCA</option>
                    <option value="QRIS">QRIS E-Wallet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Keterangan / Atribusi</label>
                <textarea
                  rows={2}
                  value={formData.keterangan}
                  onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                  placeholder="Contoh: Persembahan Sesi 1 / Tagihan Listrik"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Status Approval</label>
                <select
                  value={formData.statusApproval || 'APPROVED'}
                  onChange={(e) => setFormData({ ...formData, statusApproval: e.target.value as any })}
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border"
                >
                  <option value="APPROVED">Disetujui Langsung (APPROVED)</option>
                  <option value="PENDING">Menunggu Persetujuan (PENDING)</option>
                  <option value="REJECTED">Ditolak (REJECTED)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold bg-blue-600 text-white shadow-md hover:bg-blue-500"
              >
                Simpan Ke Ledger Kas
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QRIS Gateway Simulator Modal */}
      {isQRISModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">QRIS Persembahan Digital</h3>
              <button onClick={() => setIsQRISModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4 bg-white rounded-2xl border flex flex-col items-center justify-center shadow-inner">
              <QRCodeSVG value={`qris://iflc/donasi?amount=${qrisAmount}`} size={160} />
              <span className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-wider">NMID: ID10203040506</span>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Masukkan Nominal Persembahan (Rp)</label>
              <input
                type="number"
                value={qrisAmount}
                onChange={(e) => setQrisAmount(Number(e.target.value))}
                className="w-full p-2 text-center text-base font-bold rounded-xl border bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <button
              onClick={handleSimulateQRISPayment}
              className="w-full py-2.5 text-xs font-bold rounded-xl bg-emerald-600 text-white shadow-md hover:bg-emerald-500"
            >
              Simulasikan Scan &amp; Bayar QRIS
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

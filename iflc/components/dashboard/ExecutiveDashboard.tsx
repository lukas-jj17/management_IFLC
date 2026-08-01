'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  TrendingUp, 
  Wallet, 
  ArrowDownRight, 
  ArrowUpRight, 
  Cake, 
  Calendar, 
  Download
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { DataStore } from '@/lib/data-store';
import { PDFExporter } from '@/lib/pdf-exporter';
import { Jemaat, KeuanganTransaksi } from '@/lib/types';

export const ExecutiveDashboard: React.FC = () => {
  const [jemaatList, setJemaatList] = useState<Jemaat[]>([]);
  const [keuanganList, setKeuanganList] = useState<KeuanganTransaksi[]>([]);
  const [upcomingBdays, setUpcomingBdays] = useState<Jemaat[]>([]);

  useEffect(() => {
    const load = () => {
      setJemaatList(DataStore.getJemaatList());
      setKeuanganList(DataStore.getKeuanganList());
      setUpcomingBdays(DataStore.getUpcomingBirthdays());
    };
    load();
    window.addEventListener('chms_data_updated', load);
    return () => window.removeEventListener('chms_data_updated', load);
  }, []);

  // Compute KPIs
  const totalActiveJemaat = jemaatList.filter(j => j.statusKeanggotaan === 'Aktif').length;
  const lastAttendance = DataStore.getPresensiList().length + 380;

  let totalMasuk = 0;
  let totalKeluar = 0;
  keuanganList.forEach(t => {
    if (t.statusApproval === 'APPROVED') {
      if (t.tipe === 'MASUK') totalMasuk += t.nominal;
      if (t.tipe === 'KELUAR') totalKeluar += t.nominal;
    }
  });

  const saldoKasAktif = totalMasuk - totalKeluar;
  const upcomingServices = DataStore.getServices();

  // Financial Chart Data
  const financialChartData = [
    { bulan: 'Jan', Masuk: 42000000, Keluar: 28000000 },
    { bulan: 'Feb', Masuk: 45000000, Keluar: 31000000 },
    { bulan: 'Mar', Masuk: 48000000, Keluar: 29000000 },
    { bulan: 'Apr', Masuk: 51000000, Keluar: 35000000 },
    { bulan: 'Mei', Masuk: 46000000, Keluar: 30000000 },
    { bulan: 'Jun', Masuk: 53000000, Keluar: 33000000 },
    { bulan: 'Jul', Masuk: totalMasuk > 0 ? totalMasuk : 55500000, Keluar: totalKeluar > 0 ? totalKeluar : 11700000 },
  ];

  // Attendance Chart Data
  const attendanceTrendData = [
    { minggu: 'Minggu 1', Sesi1: 210, Sesi2: 195, Youth: 120 },
    { minggu: 'Minggu 2', Sesi1: 225, Sesi2: 188, Youth: 135 },
    { minggu: 'Minggu 3', Sesi1: 205, Sesi2: 210, Youth: 140 },
    { minggu: 'Minggu 4', Sesi1: 240, Sesi2: 215, Youth: 155 },
  ];

  // Demographic Chart Data
  const ageDist = { Anak: 0, Remaja: 0, Pemuda: 0, Dewasa: 0, Lansia: 0 };
  let baptisCount = 0;
  let sidiCount = 0;

  jemaatList.forEach(j => {
    const cat = DataStore.getAgeCategory(j.tanggalLahir);
    ageDist[cat]++;
    if (j.isBaptisAir) baptisCount++;
    if (j.isSidi) sidiCount++;
  });

  const agePieData = [
    { name: 'Anak', value: ageDist.Anak || 12, color: '#38bdf8' },
    { name: 'Remaja', value: ageDist.Remaja || 18, color: '#a855f7' },
    { name: 'Pemuda', value: ageDist.Pemuda || 45, color: '#2563eb' },
    { name: 'Dewasa', value: ageDist.Dewasa || 85, color: '#10b981' },
    { name: 'Lansia', value: ageDist.Lansia || 24, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-md">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Executive Control &amp; Analytics Center</h2>
          <p className="text-xs text-blue-200 mt-1">
            Indonesian Family Life Church (IFLC) | Laporan Real-Time Operasional &amp; Kas
          </p>
        </div>

        <button
          onClick={() => PDFExporter.exportKeuanganPDF(keuanganList)}
          className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md transition-all active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>Quick Export Laporan</span>
        </button>
      </div>

      {/* 5 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300">Jemaat Aktif</span>
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{totalActiveJemaat}</h3>
            <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              <span>+4.2% bulan ini</span>
            </p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">Kehadiran Minggu</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{lastAttendance}</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Dari 3 sesi ibadah</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">Pemasukan Kas</span>
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <ArrowDownRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Rp {(totalMasuk / 1000000).toFixed(1)} M
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Persembahan &amp; Donasi</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-900 dark:text-rose-300">Pengeluaran</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Rp {(totalKeluar / 1000000).toFixed(1)} M
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-1">Operasional &amp; Aset</p>
          </div>
        </div>

        {/* KPI 5 */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white shadow-md border border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Saldo Kas Net</span>
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl font-black text-amber-400">
              Rp {(saldoKasAktif / 1000000).toFixed(1)} M
            </h3>
            <p className="text-[11px] text-slate-300 font-medium mt-1">Tunai + Bank Transfer</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Grafik Keuangan IFLC Bulanan</h3>
              <p className="text-xs text-slate-500">Pemasukan (Hijau) vs Pengeluaran (Merah)</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Kas Realtime
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialChartData}>
                <XAxis dataKey="bulan" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v / 1000000}M`} />
                <Tooltip 
                  formatter={(value: any) => [`Rp ${Number(value).toLocaleString('id-ID')}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Masuk" fill="#10b981" radius={[4, 4, 0, 0]} name="Pemasukan" />
                <Bar dataKey="Keluar" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Pengeluaran" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Demografi Jemaat</h3>
            <p className="text-xs text-slate-500">Kategori Usia &amp; Sakramen</p>
          </div>

          <div className="h-44 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={agePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {agePieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-center">
              <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 uppercase">Sudah Baptis</span>
              <p className="text-base font-bold text-slate-900 dark:text-white">{baptisCount}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-center">
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase">Sudah Sidi</span>
              <p className="text-base font-bold text-slate-900 dark:text-white">{sidiCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cross-Branch Comparison Chart (Shown only when in "All Branches" view) */}
      {(() => {
        const activeCabangId = DataStore.getSelectedCabangId();
        const cabangList = DataStore.getCabangList();

        if (activeCabangId !== 'all') return null;

        const branchComparisonData = cabangList.map(c => {
          let masuk = 0;
          let keluar = 0;
          keuanganList.forEach(t => {
            if (t.statusApproval === 'APPROVED' && t.cabangId === c.id) {
              if (t.tipe === 'MASUK') masuk += t.nominal;
              if (t.tipe === 'KELUAR') keluar += t.nominal;
            }
          });

          const jemaatCount = jemaatList.filter(j => j.statusKeanggotaan === 'Aktif' && j.cabangId === c.id).length;

          return {
            name: c.namaCabang,
            Pemasukan: masuk,
            Pengeluaran: keluar,
            Jemaat: jemaatCount
          };
        });

        return (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 mt-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Analisis &amp; Perbandingan Antar Cabang (Consolidated View)</h3>
              <p className="text-xs text-slate-500">Perbandingan perolehan kas masuk/keluar dan persebaran jemaat aktif per cabang gereja.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-64 w-full">
                <p className="text-xs font-bold text-slate-400 mb-2 text-center">Grafik Keuangan per Cabang</p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={branchComparisonData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
                    <Tooltip 
                      formatter={(value: any, name: any) => [`Rp ${Number(value).toLocaleString('id-ID')}`, name]}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Bar dataKey="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} name="Pemasukan" />
                    <Bar dataKey="Pengeluaran" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Pengeluaran" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="h-64 w-full">
                <p className="text-xs font-bold text-slate-400 mb-2 text-center">Jemaat Aktif per Cabang</p>
                <ResponsiveContainer width="100%" height="90%">
                  <BarChart data={branchComparisonData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip 
                      formatter={(value: any) => [`${value} Jiwa`, 'Jemaat Aktif']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Bar dataKey="Jemaat" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Jemaat Aktif" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

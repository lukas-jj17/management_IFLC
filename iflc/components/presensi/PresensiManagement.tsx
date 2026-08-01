'use client';

import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  UserCheck, 
  AlertTriangle, 
  Camera, 
  Search, 
  CheckCircle2, 
  Clock, 
  PhoneCall, 
  FileSpreadsheet, 
  Send,
  X
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DataStore } from '@/lib/data-store';
import { ExcelExporter } from '@/lib/excel-exporter';
import { PresensiRecord, EarlyWarningPastoral, AttendanceCategory, Jemaat } from '@/lib/types';

export const PresensiManagement: React.FC = () => {
  const [presensiList, setPresensiList] = useState<PresensiRecord[]>([]);
  const [pastoralWarnings, setPastoralWarnings] = useState<EarlyWarningPastoral[]>([]);
  const [jemaatList, setJemaatList] = useState<Jemaat[]>([]);

  const [activeTab, setActiveTab] = useState<'LIVE' | 'PASTORAL_WARN' | 'STATIC_EVENT_QR'>('LIVE');
  const [selectedSession, setSelectedSession] = useState<AttendanceCategory>('Ibadah Minggu Sesi 1');

  // Usher Manual / QR Input
  const [inputNIJ, setInputNIJ] = useState('');
  const [isScannerSimOpen, setIsScannerSimOpen] = useState(false);

  const loadData = () => {
    setPresensiList(DataStore.getPresensiList());
    setPastoralWarnings(DataStore.getPastoralWarnings());
    setJemaatList(DataStore.getJemaatList());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  const handleManualCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const jemaat = jemaatList.find(j => j.nij.toLowerCase() === inputNIJ.toLowerCase() || j.namaLengkap.toLowerCase().includes(inputNIJ.toLowerCase()));
    
    if (!jemaat) {
      alert('Jemaat tidak ditemukan! Pastikan NIJ atau Nama benar.');
      return;
    }

    const record: PresensiRecord = {
      id: `pres-${Date.now()}`,
      jemaatId: jemaat.id,
      namaJemaat: jemaat.namaLengkap,
      nij: jemaat.nij,
      sektor: jemaat.sektor,
      waktuCheckIn: new Date().toISOString(),
      kategoriPresensi: selectedSession,
      metode: 'MANUAL_NIJ',
      tanggal: new Date().toISOString().substring(0, 10),
    };

    DataStore.savePresensi(record);
    setInputNIJ('');
    alert(`Check-in BERHASIL for ${jemaat.namaLengkap} (${jemaat.nij})`);
    loadData();
  };

  const handlePastoralFollowUp = (item: EarlyWarningPastoral, status: EarlyWarningPastoral['statusFollowUp']) => {
    DataStore.updatePastoralStatus(item.id, status, `Followed up on ${new Date().toLocaleDateString('id-ID')}`);
    loadData();
  };

  const handleSendWAAlert = (item: EarlyWarningPastoral) => {
    const text = encodeURIComponent(`Shalom ${item.namaJemaat}, kami merindukan kehadiran Bapak/Ibu di ibadah INTERNATIONAL FATHER'S LOVE CHURCH (IFLC). Semoga Bapak/Ibu dalam keadaan sehat. Ada yang bisa kami bantu dalam doa?`);
    window.open(`https://wa.me/${item.noWhatsApp.replace(/^0/, '62')}?text=${text}`, '_blank');
  };

  const currentSessionCount = presensiList.filter(p => p.kategoriPresensi === selectedSession).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Live Counter Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-200 uppercase tracking-wider">
              Real-time Live Counter
            </span>
            <h2 className="text-3xl font-black mt-1">{currentSessionCount} Jemaat</h2>
            <p className="text-xs text-blue-200 mt-1">Presensi {selectedSession} Hari Ini</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
            <UserCheck className="w-7 h-7 text-white" />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Pilih Sesi Active Scanner</span>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value as AttendanceCategory)}
              className="mt-1 block w-full p-2 text-xs font-bold rounded-xl border bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="Ibadah Minggu Sesi 1">Ibadah Minggu Sesi 1 (07:30)</option>
              <option value="Ibadah Minggu Sesi 2">Ibadah Minggu Sesi 2 (10:30)</option>
              <option value="Ibadah Youth">Ibadah Youth &amp; Young Adult (16:30)</option>
              <option value="Sekolah Minggu">Sekolah Minggu Kids</option>
              <option value="Komsel">Komsel Kelompok Kecil</option>
              <option value="Event Special">Retreat &amp; Event Special</option>
            </select>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-900 dark:text-amber-300">Early Warning Pastoral</span>
            <h3 className="text-2xl font-bold text-amber-900 dark:text-amber-200 mt-0.5">
              {pastoralWarnings.filter(w => w.statusFollowUp === 'BUTUH_PERHATIAN').length} Jemaat
            </h3>
            <p className="text-[11px] text-amber-700 dark:text-amber-400">Tidak hadir 3 minggu berturut-turut</p>
          </div>
          <AlertTriangle className="w-8 h-8 text-amber-600" />
        </div>
      </div>

      {/* Usher Check-in Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <QrCode className="w-5 h-5 text-blue-600" />
          <span>Usher Check-in Station (Scan QR / Manual Input NIJ)</span>
        </h3>

        <form onSubmit={handleManualCheckIn} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Scan Dynamic QR Jemaat atau Ketik NIJ / Nama (cth: IFLC-2022-0001)..."
            value={inputNIJ}
            onChange={(e) => setInputNIJ(e.target.value)}
            className="flex-1 px-4 py-2.5 text-xs font-mono rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white shadow hover:bg-blue-500 transition-all"
          >
            Check-In Jemaat
          </button>
          <button
            type="button"
            onClick={() => setIsScannerSimOpen(true)}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-purple-600 text-white hover:bg-purple-500"
          >
            <Camera className="w-4 h-4" />
            <span>Kamera Live Scanner</span>
          </button>
        </form>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <button
          onClick={() => setActiveTab('LIVE')}
          className={`px-4 py-2 text-xs font-bold rounded-xl ${
            activeTab === 'LIVE' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Histori Log Presensi ({presensiList.length})
        </button>
        <button
          onClick={() => setActiveTab('PASTORAL_WARN')}
          className={`px-4 py-2 text-xs font-bold rounded-xl ${
            activeTab === 'PASTORAL_WARN' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Early Warning Pastoral ({pastoralWarnings.length})
        </button>
        <button
          onClick={() => setActiveTab('STATIC_EVENT_QR')}
          className={`px-4 py-2 text-xs font-bold rounded-xl ${
            activeTab === 'STATIC_EVENT_QR' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Generate Static Event QR Banner
        </button>
      </div>

      {/* Tab 1: Live Log */}
      {activeTab === 'LIVE' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              onClick={() => ExcelExporter.exportPresensiToExcel(presensiList)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Presensi Excel</span>
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 font-bold uppercase border-b">
                <tr>
                  <th className="p-3.5 pl-4">NIJ &amp; Jemaat</th>
                  <th className="p-3.5">Sektor</th>
                  <th className="p-3.5">Kategori Presensi</th>
                  <th className="p-3.5">Waktu Check-In</th>
                  <th className="p-3.5 text-right pr-4">Metode Scan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {presensiList.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 pl-4 font-bold text-slate-900 dark:text-white">
                      <span className="font-mono text-blue-600">{p.nij}</span> - {p.namaJemaat}
                    </td>
                    <td className="p-3.5">{p.sektor}</td>
                    <td className="p-3.5 font-semibold text-slate-700 dark:text-slate-300">{p.kategoriPresensi}</td>
                    <td className="p-3.5">{new Date(p.waktuCheckIn).toLocaleTimeString('id-ID')}</td>
                    <td className="p-3.5 text-right pr-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">
                        {p.metode}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Pastoral Alert */}
      {activeTab === 'PASTORAL_WARN' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pastoralWarnings.map((w) => (
            <div key={w.id} className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-amber-900 dark:text-amber-200">{w.nij}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                  {w.mingguTidakHadir} Minggu Absen
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{w.namaJemaat}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">{w.sektor} | WA: {w.noWhatsApp}</p>
                <p className="text-[11px] text-slate-500 mt-1">Terakhir Hadir: {w.terakhirHadir}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-amber-200/60 dark:border-amber-900/40">
                <button
                  onClick={() => handleSendWAAlert(w)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Pesan Pastoral WA</span>
                </button>

                <select
                  value={w.statusFollowUp}
                  onChange={(e) => handlePastoralFollowUp(w, e.target.value as any)}
                  className="px-2 py-1 text-xs rounded-xl border bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="BUTUH_PERHATIAN">Butuh Perhatian</option>
                  <option value="DIHUBUNGI">Sudah Dihubungi</option>
                  <option value="DIKUNJUNGI">Sudah Dikunjungi</option>
                  <option value="SELESAI">Selesai</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Static Event QR Banner */}
      {activeTab === 'STATIC_EVENT_QR' && (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 text-center space-y-4 max-w-md mx-auto shadow-md">
          <h3 className="text-base font-bold">Static Event QR Banner for Display</h3>
          <p className="text-xs text-slate-500">Cetak QR ini di banner pintu masuk gereja. Jemaat dapat melakukan self scan melalui Member Portal HP.</p>
          <div className="p-6 bg-white rounded-2xl border inline-block shadow-inner">
            <QRCodeSVG value={`gbifl://checkin?event=${encodeURIComponent(selectedSession)}`} size={200} />
            <p className="font-bold text-xs text-slate-900 mt-3">{selectedSession}</p>
          </div>
          <button onClick={() => window.print()} className="w-full py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white">
            Cetak Banner Standee Presensi
          </button>
        </div>
      )}

      {/* Camera Live Scanner Simulation Modal */}
      {isScannerSimOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Live Camera QR Scanner</h3>
              <button onClick={() => setIsScannerSimOpen(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="w-full h-56 bg-slate-950 rounded-2xl flex flex-col items-center justify-center text-white relative overflow-hidden border-2 border-dashed border-blue-500">
              <div className="w-40 h-40 border-2 border-emerald-400 rounded-xl animate-pulse flex items-center justify-center">
                <span className="text-[10px] text-emerald-400 font-mono">Arahkan QR Jemaat</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">Simulasikan Deteksi Scan QR Dynamic Jemaat:</p>
            <div className="grid grid-cols-2 gap-2">
              {jemaatList.slice(0, 4).map(j => (
                <button
                  key={j.id}
                  onClick={() => {
                    DataStore.savePresensi({
                      id: `pres-${Date.now()}`,
                      jemaatId: j.id,
                      namaJemaat: j.namaLengkap,
                      nij: j.nij,
                      sektor: j.sektor,
                      waktuCheckIn: new Date().toISOString(),
                      kategoriPresensi: selectedSession,
                      metode: 'DYNAMIC_QR',
                      tanggal: new Date().toISOString().substring(0, 10),
                    });
                    setIsScannerSimOpen(false);
                    alert(`Scan Berhasil: ${j.namaLengkap} (${j.nij})`);
                    loadData();
                  }}
                  className="p-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white font-bold transition-all text-left truncate"
                >
                  Scan {j.namaPanggilan} ({j.nij})
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

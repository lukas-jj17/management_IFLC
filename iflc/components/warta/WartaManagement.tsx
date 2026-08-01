'use client';

import React, { useState, useEffect } from 'react';
import { 
  Newspaper, 
  PlusCircle, 
  Send, 
  Download, 
  Bell, 
  Mail, 
  MessageSquare, 
  FileText,
  X
} from 'lucide-react';
import { DataStore } from '@/lib/data-store';
import { WartaDigital, BroadcastNotification } from '@/lib/types';

export const WartaManagement: React.FC = () => {
  const [wartaList, setWartaList] = useState<WartaDigital[]>([]);
  const [notifList, setNotifList] = useState<BroadcastNotification[]>([]);

  const [activeTab, setActiveTab] = useState<'BULLETIN' | 'BROADCAST'>('BULLETIN');
  const [isWartaModalOpen, setIsWartaModalOpen] = useState(false);
  const [isNotifModalOpen, setIsNotifModalOpen] = useState(false);

  // Form Warta
  const [wartaForm, setWartaForm] = useState<Partial<WartaDigital>>({
    edisiTanggal: 'Minggu, 09 Agustus 2026',
    judul: 'Warta Jemaat Edisi No. 32 / VIII / 2026',
    temaMingguan: 'Setia Dalam Perkara Kecil',
    ayatMingguan: 'Maka kata tuannya itu kepadanya: Baik sekali perbuatanmu itu, hai hambaku yang baik dan setia. (Matius 25:21a)',
    isiRingkasanKhotbah: 'Kesetiaan kita diuji bukan pada saat perkara besar datang, melainkan pada ketekunan kita melakukan hal-hal kecil setiap hari dengan penuh tanggung jawab.',
    pengumumanUmum: ['Pendaftaran Ibadah Padang Remaja-Youth dibuka sampai 15 Agustus.'],
    dukaCita: ['Berita Duka Cita: Telah dipanggil Bpk. Yohanes di Sektor 4.'],
    ucapanSyukur: ['Ucapan Syukur atas HUT ke-15 Persekutuan Doa Ibu.'],
    posterUrl: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80&w=800',
  });

  // Form Broadcast
  const [notifForm, setNotifForm] = useState({
    judul: '',
    pesan: '',
    channel: 'WHATSAPP' as 'WHATSAPP' | 'WEB_PUSH' | 'EMAIL' | 'ALL',
  });

  const loadData = () => {
    setWartaList(DataStore.getWartaList());
    setNotifList(DataStore.getNotifications());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  const handleSaveWarta = (e: React.FormEvent) => {
    e.preventDefault();
    const item: WartaDigital = {
      id: `warta-${Date.now()}`,
      edisiTanggal: wartaForm.edisiTanggal || 'Minggu ini',
      judul: wartaForm.judul || 'Warta Jemaat',
      temaMingguan: wartaForm.temaMingguan || 'Tema',
      ayatMingguan: wartaForm.ayatMingguan || '',
      isiRingkasanKhotbah: wartaForm.isiRingkasanKhotbah || '',
      pengumumanUmum: wartaForm.pengumumanUmum || [],
      dukaCita: wartaForm.dukaCita || [],
      ucapanSyukur: wartaForm.ucapanSyukur || [],
      posterUrl: wartaForm.posterUrl,
      isPublished: true,
    };

    DataStore.saveWarta(item);
    setIsWartaModalOpen(false);
    loadData();
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    const notif: BroadcastNotification = {
      id: `notif-${Date.now()}`,
      judul: notifForm.judul,
      pesan: notifForm.pesan,
      channel: notifForm.channel,
      waktuKirim: new Date().toISOString(),
      penerimaCount: 340,
      status: 'SENT',
    };

    DataStore.saveNotification(notif);
    setIsNotifModalOpen(false);
    alert(`Broadcast Notification via ${notifForm.channel} BERHASIL dikirim ke 340 Jemaat!`);
    loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Newspaper className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Pengumuman &amp; E-Bulletin Warta Digital</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Pusat penerbitan warta mingguan dan multi-channel notification broadcast
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsNotifModalOpen(true)}
            className="flex items-center space-x-2 px-3 py-2 text-xs font-bold rounded-xl bg-purple-600 text-white shadow hover:bg-purple-500"
          >
            <Send className="w-4 h-4" />
            <span>+ Broadcast Multi-Channel</span>
          </button>
          <button
            onClick={() => setIsWartaModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white shadow hover:bg-blue-500"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Terbitkan Warta Baru</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <button
          onClick={() => setActiveTab('BULLETIN')}
          className={`px-4 py-2 text-xs font-bold rounded-xl ${
            activeTab === 'BULLETIN' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          E-Bulletin Mingguan ({wartaList.length})
        </button>
        <button
          onClick={() => setActiveTab('BROADCAST')}
          className={`px-4 py-2 text-xs font-bold rounded-xl ${
            activeTab === 'BROADCAST' ? 'bg-purple-600 text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          History Broadcast Notifications ({notifList.length})
        </button>
      </div>

      {/* Tab 1: Bulletin Reader */}
      {activeTab === 'BULLETIN' && (
        <div className="space-y-6">
          {wartaList.map((item) => (
            <div key={item.id} className="p-6 rounded-3xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-700 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {item.edisiTanggal}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{item.judul}</h3>
                </div>
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 self-start sm:self-auto"
                >
                  <Download className="w-4 h-4" />
                  <span>Cetak / Download PDF</span>
                </button>
              </div>

              {item.posterUrl && (
                <img
                  src={item.posterUrl}
                  alt={item.judul}
                  className="w-full h-48 sm:h-64 object-cover rounded-2xl border"
                />
              )}

              {/* Theme & Bible Verse */}
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 space-y-1">
                <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                  TEMA MINGGUAN: {item.temaMingguan}
                </span>
                <p className="text-xs text-blue-800 dark:text-blue-300 italic font-serif">&quot;{item.ayatMingguan}&quot;</p>
              </div>

              {/* Sermon Summary */}
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Ringkasan Renungan / Khotbah
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.isiRingkasanKhotbah}
                </p>
              </div>

              {/* Announcement Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 space-y-1">
                  <h5 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase">Pengumuman Umum</h5>
                  <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    {item.pengumumanUmum.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 space-y-1">
                  <h5 className="text-[11px] font-bold text-rose-900 dark:text-rose-300 uppercase">Berita Duka Cita</h5>
                  <ul className="list-disc list-inside text-xs text-rose-800 dark:text-rose-300 space-y-1">
                    {item.dukaCita.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 space-y-1">
                  <h5 className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 uppercase">Ucapan Syukur</h5>
                  <ul className="list-disc list-inside text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                    {item.ucapanSyukur.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Broadcast Notifications History */}
      {activeTab === 'BROADCAST' && (
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 font-bold uppercase border-b">
              <tr>
                <th className="p-3.5 pl-4">Judul Broadcast</th>
                <th className="p-3.5">Pesan Content</th>
                <th className="p-3.5">Channel</th>
                <th className="p-3.5">Penerima Count</th>
                <th className="p-3.5 text-right pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
              {notifList.map((n) => (
                <tr key={n.id}>
                  <td className="p-3.5 pl-4 font-bold text-slate-900 dark:text-white">{n.judul}</td>
                  <td className="p-3.5 max-w-xs truncate text-slate-600">{n.pesan}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                      {n.channel}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-blue-600">{n.penerimaCount} Jemaat</td>
                  <td className="p-3.5 text-right pr-4 font-bold text-emerald-600">{n.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Broadcast Modal */}
      {isNotifModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Multi-Channel Notification Broadcast</h3>
              <button onClick={() => setIsNotifModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSendBroadcast} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Judul Pengumuman Broadcast</label>
                <input
                  type="text"
                  required
                  value={notifForm.judul}
                  onChange={(e) => setNotifForm({ ...notifForm, judul: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  placeholder="Contoh: Pengingat Ibadah Minggu Besok Pkl 07:30"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Pilih Multi-Channel</label>
                <select
                  value={notifForm.channel}
                  onChange={(e) => setNotifForm({ ...notifForm, channel: e.target.value as any })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                >
                  <option value="WHATSAPP">WhatsApp Gateway API Blast</option>
                  <option value="WEB_PUSH">Web Push Notification (Browser / HP)</option>
                  <option value="EMAIL">Email Newsletter Broadcast</option>
                  <option value="ALL">ALL CHANNELS (WA + Push + Email)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Isi Pesan Broadcast</label>
                <textarea
                  rows={3}
                  required
                  value={notifForm.pesan}
                  onChange={(e) => setNotifForm({ ...notifForm, pesan: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-purple-600 text-white shadow">
                Kirim Blast Ke Seluruh Jemaat
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Warta Modal */}
      {isWartaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Terbitkan E-Warta Jemaat</h3>
              <button onClick={() => setIsWartaModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveWarta} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Edisi Tanggal Minggu</label>
                <input
                  type="text"
                  value={wartaForm.edisiTanggal}
                  onChange={(e) => setWartaForm({ ...wartaForm, edisiTanggal: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Judul Warta</label>
                <input
                  type="text"
                  value={wartaForm.judul}
                  onChange={(e) => setWartaForm({ ...wartaForm, judul: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Tema Mingguan &amp; Ayat Bible</label>
                <input
                  type="text"
                  value={wartaForm.temaMingguan}
                  onChange={(e) => setWartaForm({ ...wartaForm, temaMingguan: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  placeholder="Tema"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Ringkasan Renungan Khotbah</label>
                <textarea
                  rows={3}
                  value={wartaForm.isiRingkasanKhotbah}
                  onChange={(e) => setWartaForm({ ...wartaForm, isiRingkasanKhotbah: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-blue-600 text-white shadow">
                Terbitkan Warta Digital
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  PlusCircle, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Send, 
  Clock, 
  Video, 
  Shuffle,
  X
} from 'lucide-react';
import { DataStore } from '@/lib/data-store';
import { ServiceSchedule, ServantAssignment, TeamCategory, DutyRole, Jemaat } from '@/lib/types';

export const JadwalManagement: React.FC = () => {
  const [services, setServices] = useState<ServiceSchedule[]>([]);
  const [assignments, setAssignments] = useState<ServantAssignment[]>([]);
  const [jemaatList, setJemaatList] = useState<Jemaat[]>([]);

  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Form Service
  const [serviceForm, setServiceForm] = useState<Partial<ServiceSchedule>>({
    tanggal: '2026-08-09',
    waktuMulai: '07:30',
    waktuSelesai: '09:30',
    namaSesi: 'Ibadah Raya Sesi 1',
    tema: 'Setia Dalam Perkara Kecil',
    subTema: 'Matius 25:21',
    pengkhotbah: 'Pdt. Andreas Hendra, M.Th',
    linkLiveStreaming: 'https://youtube.com/live/gbifl-live',
  });

  // Form Assignment
  const [assignForm, setAssignForm] = useState({
    jemaatId: '',
    timKategori: 'Musik' as TeamCategory,
    role: 'Worship Leader' as DutyRole,
  });

  const [conflictError, setConflictError] = useState<string | null>(null);

  const loadData = () => {
    const srvs = DataStore.getServices();
    setServices(srvs);
    setAssignments(DataStore.getAssignments());
    setJemaatList(DataStore.getJemaatList());

    if (srvs.length > 0 && !selectedServiceId) {
      setSelectedServiceId(srvs[0].id);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  const selectedService = services.find(s => s.id === selectedServiceId);
  const currentServiceAssignments = assignments.filter(a => a.serviceId === selectedServiceId);

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    const item: ServiceSchedule = {
      id: `srv-${Date.now()}`,
      tanggal: serviceForm.tanggal || '2026-08-09',
      waktuMulai: serviceForm.waktuMulai || '07:30',
      waktuSelesai: serviceForm.waktuSelesai || '09:30',
      namaSesi: serviceForm.namaSesi || 'Ibadah Raya',
      tema: serviceForm.tema || 'Tema Minggu Ini',
      subTema: serviceForm.subTema || '',
      pengkhotbah: serviceForm.pengkhotbah || 'Pendeta',
      linkLiveStreaming: serviceForm.linkLiveStreaming || '',
    };

    DataStore.saveService(item);
    setIsServiceModalOpen(false);
    setSelectedServiceId(item.id);
    loadData();
  };

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);
    if (!selectedService) return;

    const jemaat = jemaatList.find(j => j.id === assignForm.jemaatId);
    if (!jemaat) return;

    // ANTI-CONFLICT DETECTOR
    const hasConflict = DataStore.checkScheduleConflict(
      jemaat.id,
      selectedService.tanggal,
      selectedService.waktuMulai
    );

    if (hasConflict) {
      setConflictError(`[BENTROK DETECTED] Pelayan ${jemaat.namaLengkap} sudah bertugas pada jam ${selectedService.waktuMulai} di sesi ibadah lain!`);
      return;
    }

    const assignment: ServantAssignment = {
      id: `assign-${Date.now()}`,
      serviceId: selectedService.id,
      namaSesi: selectedService.namaSesi,
      tanggal: selectedService.tanggal,
      waktu: selectedService.waktuMulai,
      jemaatId: jemaat.id,
      namaPelayan: jemaat.namaLengkap,
      timKategori: assignForm.timKategori,
      role: assignForm.role,
      statusKonfirmasi: 'PENDING',
    };

    DataStore.saveAssignment(assignment);
    setIsAssignModalOpen(false);
    loadData();
  };

  const handleSendWAReminder = (a: ServantAssignment) => {
    const text = encodeURIComponent(`Shalom ${a.namaPelayan}, pengingat tugas pelayanan ${a.role} pada ${a.namaSesi} (${a.tanggal} Pkl ${a.waktu} WIB). Mohon konfirmasi di Member Portal.`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <CalendarDays className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Manajemen Schedule Ibadah &amp; Anti-Conflict Tim Pelayan</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sistem otomatis mendeteksi bentrok jadwal petugas Musik, Multimedia, dan Usher
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsServiceModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 text-white shadow hover:bg-blue-500 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Buat Jadwal Ibadah Baru</span>
          </button>
        </div>
      </div>

      {/* Select Service Dropdown */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <label className="block text-[10px] uppercase font-bold text-blue-300">Pilih Sesi Ibadah</label>
          <select
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(e.target.value)}
            className="mt-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 text-white border border-slate-700 focus:outline-none"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.namaSesi} - {s.tanggal} (Pkl {s.waktuMulai})</option>
            ))}
          </select>
        </div>

        {selectedService && (
          <div className="text-right text-xs">
            <p className="font-bold text-amber-400">Pengkhotbah: {selectedService.pengkhotbah}</p>
            <p className="text-slate-300 text-[11px]">Tema: "{selectedService.tema}"</p>
          </div>
        )}
      </div>

      {/* Duty Assignment Table divided by Teams */}
      {selectedService && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Daftar Petugas Pelayanan ({selectedService.namaSesi})
            </h3>
            <button
              onClick={() => {
                setConflictError(null);
                setIsAssignModalOpen(true);
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 text-white shadow"
            >
              <Users className="w-4 h-4" />
              <span>+ Assign Pelayan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Team 1: Musik */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-700">
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Tim Musik &amp; Praise</span>
                <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                  {currentServiceAssignments.filter(a => a.timKategori === 'Musik').length} Pelayan
                </span>
              </div>

              <div className="space-y-2">
                {currentServiceAssignments.filter(a => a.timKategori === 'Musik').map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.role}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.statusKonfirmasi === 'HADIR' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {item.statusKonfirmasi}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.namaPelayan}</p>
                    <button
                      onClick={() => handleSendWAReminder(item)}
                      className="text-[10px] text-blue-600 hover:underline flex items-center space-x-1 pt-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kirim WA Reminder (H-2)</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Team 2: Multimedia */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-700">
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400">Tim Multimedia &amp; Sound</span>
                <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded">
                  {currentServiceAssignments.filter(a => a.timKategori === 'Multimedia').length} Pelayan
                </span>
              </div>

              <div className="space-y-2">
                {currentServiceAssignments.filter(a => a.timKategori === 'Multimedia').map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.role}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.statusKonfirmasi === 'HADIR' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {item.statusKonfirmasi}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.namaPelayan}</p>
                    <button
                      onClick={() => handleSendWAReminder(item)}
                      className="text-[10px] text-blue-600 hover:underline flex items-center space-x-1 pt-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kirim WA Reminder (H-2)</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Team 3: Usher */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-700">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Tim Usher &amp; Hospitality</span>
                <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
                  {currentServiceAssignments.filter(a => a.timKategori === 'Usher').length} Pelayan
                </span>
              </div>

              <div className="space-y-2">
                {currentServiceAssignments.filter(a => a.timKategori === 'Usher').map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{item.role}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.statusKonfirmasi === 'HADIR' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {item.statusKonfirmasi}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{item.namaPelayan}</p>
                    <button
                      onClick={() => handleSendWAReminder(item)}
                      className="text-[10px] text-blue-600 hover:underline flex items-center space-x-1 pt-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kirim WA Reminder (H-2)</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Pelayan Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Assign Petugas Pelayanan</h3>
              <button onClick={() => setIsAssignModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            {conflictError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 text-xs flex items-start space-x-2 font-semibold">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{conflictError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Pilih Jemaat / Pelayan *</label>
                <select
                  value={assignForm.jemaatId}
                  onChange={(e) => setAssignForm({ ...assignForm, jemaatId: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  required
                >
                  <option value="">-- Pilih Jemaat --</option>
                  {jemaatList.map((j) => (
                    <option key={j.id} value={j.id}>{j.namaLengkap} ({j.sektor})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Kategori Tim</label>
                <select
                  value={assignForm.timKategori}
                  onChange={(e) => setAssignForm({ ...assignForm, timKategori: e.target.value as TeamCategory })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                >
                  <option value="Musik">Tim Musik &amp; Praise</option>
                  <option value="Multimedia">Tim Multimedia &amp; Sound</option>
                  <option value="Usher">Tim Usher &amp; Hospitality</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Role Pelayanan</label>
                <select
                  value={assignForm.role}
                  onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value as DutyRole })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                >
                  <option value="Worship Leader">Worship Leader</option>
                  <option value="Singer">Singer</option>
                  <option value="Pianis">Pianis</option>
                  <option value="Gitaris">Gitaris</option>
                  <option value="Bassis">Bassis</option>
                  <option value="Drummer">Drummer</option>
                  <option value="Operator Sound">Operator Sound</option>
                  <option value="Operator Slide/ProPresenter">Operator Slide / ProPresenter</option>
                  <option value="Tim Kamera">Tim Kamera Stream</option>
                  <option value="Penerima Tamu">Penerima Tamu</option>
                  <option value="Petugas Kolekte">Petugas Kolekte</option>
                  <option value="Pendoa Konseling">Pendoa Konseling</option>
                </select>
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-blue-600 text-white shadow">
                Assign &amp; Validasi Anti-Conflict
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Service Schedule Modal */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold">Buat Schedule Ibadah Baru</h3>
              <button onClick={() => setIsServiceModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveService} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Nama Sesi Ibadah</label>
                <input
                  type="text"
                  required
                  value={serviceForm.namaSesi}
                  onChange={(e) => setServiceForm({ ...serviceForm, namaSesi: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={serviceForm.tanggal}
                    onChange={(e) => setServiceForm({ ...serviceForm, tanggal: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Jam Mulai</label>
                  <input
                    type="text"
                    value={serviceForm.waktuMulai}
                    onChange={(e) => setServiceForm({ ...serviceForm, waktuMulai: e.target.value })}
                    className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                    placeholder="07:30"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Tema Ibadah</label>
                <input
                  type="text"
                  value={serviceForm.tema}
                  onChange={(e) => setServiceForm({ ...serviceForm, tema: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Pengkhotbah</label>
                <input
                  type="text"
                  value={serviceForm.pengkhotbah}
                  onChange={(e) => setServiceForm({ ...serviceForm, pengkhotbah: e.target.value })}
                  className="w-full p-2 rounded-xl border bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <button type="submit" className="w-full py-2.5 font-bold rounded-xl bg-blue-600 text-white">
                Simpan Jadwal Ibadah
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

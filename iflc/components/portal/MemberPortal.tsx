'use client';

import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  QrCode, 
  CalendarDays, 
  Newspaper, 
  Clock, 
  User, 
  Camera, 
  CheckCircle2, 
  XCircle, 
  Video, 
  LogOut,
  Bell,
  Sparkles,
  Download,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  AlertTriangle,
  UserCheck
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { DataStore } from '@/lib/data-store';
import { Jemaat, ServantAssignment, ServiceSchedule, WartaDigital, PresensiRecord, BroadcastNotification } from '@/lib/types';
import { PDFExporter } from '@/lib/pdf-exporter';

export const MemberPortal: React.FC = () => {
  const [jemaatList, setJemaatList] = useState<Jemaat[]>(() => DataStore.getJemaatList());
  const [currentUser, setCurrentUser] = useState<Jemaat | null>(() => {
    const list = DataStore.getJemaatList();
    const savedMemberId = typeof window !== 'undefined' ? localStorage.getItem('iflc_logged_in_member_id') : null;
    return list.find(j => j.id === savedMemberId) || list.find(j => j.id === 'jem-3') || list[0] || null;
  });
  
  // Auth state
  const [authMode, setAuthMode] = useState<'WA' | 'EMAIL'>('WA');
  const [inputContact, setInputContact] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // OTP Modal state
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(60);
  const [pendingLoginUser, setPendingLoginUser] = useState<Jemaat | null>(null);

  // App Tab state
  const [activeTab, setActiveTab] = useState<'CARD' | 'SCHEDULE' | 'WARTA' | 'HISTORY' | 'PROFILE'>('CARD');

  // Scanner modal for event banner QR
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanSuccessMsg, setScanSuccessMsg] = useState<string | null>(null);

  // Data state
  const [personalAssignments, setPersonalAssignments] = useState<ServantAssignment[]>(() => {
    const list = DataStore.getJemaatList();
    const savedMemberId = typeof window !== 'undefined' ? localStorage.getItem('iflc_logged_in_member_id') : null;
    const active = list.find(j => j.id === savedMemberId) || list.find(j => j.id === 'jem-3') || list[0];
    return active ? DataStore.getAssignments().filter(a => a.jemaatId === active.id || a.namaPelayan === active.namaLengkap) : [];
  });
  const [services, setServices] = useState<ServiceSchedule[]>(() => DataStore.getServices());
  const [wartaList, setWartaList] = useState<WartaDigital[]>(() => DataStore.getWartaList());
  const [history, setHistory] = useState<PresensiRecord[]>(() => {
    const list = DataStore.getJemaatList();
    const savedMemberId = typeof window !== 'undefined' ? localStorage.getItem('iflc_logged_in_member_id') : null;
    const active = list.find(j => j.id === savedMemberId) || list.find(j => j.id === 'jem-3') || list[0];
    return active ? DataStore.getPresensiList().filter(p => p.jemaatId === active.id || p.nij === active.nij) : [];
  });
  const [notifications, setNotifications] = useState<BroadcastNotification[]>(() => DataStore.getNotifications());
  const [wartaSubTab, setWartaSubTab] = useState<'WARTA' | 'FEED'>('WARTA');

  // Streaming modal
  const [streamingModal, setStreamingModal] = useState<ServiceSchedule | null>(null);

  // Duty Decline Reason Modal
  const [dutyReasonModal, setDutyReasonModal] = useState<{ isOpen: boolean; assignmentId: string | null }>({
    isOpen: false,
    assignmentId: null
  });
  const [catatanHalangan, setCatatanHalangan] = useState('');

  // Self-service profile edit
  const [profileForm, setProfileForm] = useState(() => {
    const list = DataStore.getJemaatList();
    const savedMemberId = typeof window !== 'undefined' ? localStorage.getItem('iflc_logged_in_member_id') : null;
    const active = list.find(j => j.id === savedMemberId) || list.find(j => j.id === 'jem-3') || list[0];
    return {
      noWhatsApp: active?.noWhatsApp || '',
      email: active?.email || '',
      alamat: active?.alamat || '',
      kontakDarurat: active?.kontakDarurat || '',
      fotoUrl: active?.fotoUrl || '',
    };
  });

  const refreshData = () => {
    const list = DataStore.getJemaatList();
    setJemaatList(list);

    const savedMemberId = typeof window !== 'undefined' ? localStorage.getItem('iflc_logged_in_member_id') : null;
    const active = list.find(j => j.id === savedMemberId) || (currentUser ? list.find(j => j.id === currentUser.id) : list.find(j => j.id === 'jem-3') || list[0]);

    if (active) {
      setCurrentUser(active);
      setProfileForm({
        noWhatsApp: active.noWhatsApp || '',
        email: active.email || '',
        alamat: active.alamat || '',
        kontakDarurat: active.kontakDarurat || '',
        fotoUrl: active.fotoUrl || '',
      });

      setPersonalAssignments(DataStore.getAssignments().filter(a => a.jemaatId === active.id || a.namaPelayan === active.namaLengkap));
      setHistory(DataStore.getPresensiList().filter(p => p.jemaatId === active.id || p.nij === active.nij));
    }

    setServices(DataStore.getServices());
    setWartaList(DataStore.getWartaList());
    setNotifications(DataStore.getNotifications());
  };

  useEffect(() => {
    const handleDataUpdate = () => {
      const updatedList = DataStore.getJemaatList();
      setJemaatList(updatedList);
      setServices(DataStore.getServices());
      setWartaList(DataStore.getWartaList());
      setNotifications(DataStore.getNotifications());
    };

    window.addEventListener('chms_data_updated', handleDataUpdate);
    return () => window.removeEventListener('chms_data_updated', handleDataUpdate);
  }, []);

  // OTP Countdown timer tick
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    if (isOtpModalOpen && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isOtpModalOpen, otpCountdown]);

  // Login via WA / OTP or Password
  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanInput = inputContact.trim();
    if (!cleanInput) {
      setAuthError('Nomor WhatsApp atau Email tidak boleh kosong.');
      return;
    }

    // Find jemaat by WA or Email
    const target = jemaatList.find(
      (j) => j.noWhatsApp.replace(/\D/g, '') === cleanInput.replace(/\D/g, '') || j.email.toLowerCase() === cleanInput.toLowerCase()
    );

    if (!target) {
      setAuthError('Nomor WhatsApp / Email tidak terdaftar dalam database jemaat.');
      return;
    }

    if (authMode === 'WA') {
      // Fixed 6-digit OTP code for simulation verification
      const mockOtp = '888999';
      setGeneratedOtp(mockOtp);
      setInputOtp(mockOtp); // Auto-prefill for easy testing!
      setPendingLoginUser(target);
      setOtpCountdown(60);
      setIsOtpModalOpen(true);
    } else {
      // Email + Password direct check
      handleDirectLogin(target);
    }
  };

  const handleVerifyOtp = () => {
    if (inputOtp === generatedOtp && pendingLoginUser) {
      handleDirectLogin(pendingLoginUser);
      setIsOtpModalOpen(false);
    } else {
      alert('Kode OTP tidak valid. Silakan periksa kembali!');
    }
  };

  const handleDirectLogin = (user: Jemaat) => {
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      localStorage.setItem('iflc_logged_in_member_id', user.id);
    }
    setProfileForm({
      noWhatsApp: user.noWhatsApp || '',
      email: user.email || '',
      alamat: user.alamat || '',
      kontakDarurat: user.kontakDarurat || '',
      fotoUrl: user.fotoUrl || '',
    });
    setPersonalAssignments(DataStore.getAssignments().filter(a => a.jemaatId === user.id || a.namaPelayan === user.namaLengkap));
    setHistory(DataStore.getPresensiList().filter(p => p.jemaatId === user.id || p.nij === user.nij));
    setAuthError(null);
    confetti({ particleCount: 60, spread: 60 });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('iflc_logged_in_member_id');
    }
  };

  const handleConfirmDuty = (assignmentId: string, status: 'HADIR' | 'HALANGAN') => {
    if (status === 'HALANGAN') {
      setDutyReasonModal({ isOpen: true, assignmentId });
      return;
    }

    const assignments = DataStore.getAssignments();
    const item = assignments.find(a => a.id === assignmentId);
    if (item) {
      item.statusKonfirmasi = 'HADIR';
      item.catatanHalangan = undefined;
      DataStore.saveAssignment(item);
      refreshData();
      confetti({ particleCount: 70, spread: 70 });
    }
  };

  const handleSaveDutyReason = () => {
    if (!dutyReasonModal.assignmentId) return;
    const assignments = DataStore.getAssignments();
    const item = assignments.find(a => a.id === dutyReasonModal.assignmentId);
    if (item) {
      item.statusKonfirmasi = 'HALANGAN';
      item.catatanHalangan = catatanHalangan || 'Ada keperluan mendadak';
      DataStore.saveAssignment(item);
      refreshData();
    }
    setDutyReasonModal({ isOpen: false, assignmentId: null });
    setCatatanHalangan('');
  };

  const handleSimulateEventScan = (eventName: string) => {
    if (!currentUser) return;
    const record: PresensiRecord = {
      id: `pres-${Date.now()}`,
      jemaatId: currentUser.id,
      namaJemaat: currentUser.namaLengkap,
      nij: currentUser.nij,
      sektor: currentUser.sektor,
      waktuCheckIn: new Date().toISOString(),
      kategoriPresensi: eventName as PresensiRecord['kategoriPresensi'],
      metode: 'STATIC_EVENT_QR',
      tanggal: new Date().toISOString().substring(0, 10),
    };

    DataStore.savePresensi(record);
    setIsScannerOpen(false);
    confetti({ particleCount: 90, spread: 80 });
    setScanSuccessMsg(`Presensi &apos;${eventName}&apos; Berhasil Recorded!`);
    setTimeout(() => setScanSuccessMsg(null), 4000);
    refreshData();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const updated: Jemaat = {
      ...currentUser,
      noWhatsApp: profileForm.noWhatsApp,
      email: profileForm.email,
      alamat: profileForm.alamat,
      kontakDarurat: profileForm.kontakDarurat,
      fotoUrl: profileForm.fotoUrl || currentUser.fotoUrl,
    };
    DataStore.saveJemaat(updated);
    setCurrentUser(updated);
    alert('Profil Pribadi Berhasil Diperbarui!');
    refreshData();
  };

  // Preset avatar selector
  const avatarPresets = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
  ];

  // If user is not logged in, show Member Login Screen
  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto min-h-[85vh] bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border border-slate-800 flex flex-col justify-between relative overflow-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl -z-10" />

        {/* Header */}
        <div className="text-center space-y-3 pt-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 via-blue-600 to-indigo-600 mx-auto flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Smartphone className="w-8 h-8 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Portal Jemaat IFLC</span>
            <h2 className="text-xl font-bold text-white mt-0.5">Selamat Datang Jemaat</h2>
            <p className="text-xs text-slate-400">Masuk untuk melihat Kartu Digital, Jadwal, & Warta</p>
          </div>
        </div>

        {/* Login Form */}
        <div className="space-y-4 my-6">
          {/* Auth mode selector tabs */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-800 border border-slate-700/80 text-xs font-bold">
            <button
              onClick={() => setAuthMode('WA')}
              className={`py-2 rounded-xl transition-all ${
                authMode === 'WA' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              WhatsApp (OTP)
            </button>
            <button
              onClick={() => setAuthMode('EMAIL')}
              className={`py-2 rounded-xl transition-all ${
                authMode === 'EMAIL' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Email & Password
            </button>
          </div>

          <form onSubmit={handleRequestOtp} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {authMode === 'WA' ? 'Nomor WhatsApp Terdaftar' : 'Email Jemaat'}
              </label>
              <input
                type={authMode === 'WA' ? 'tel' : 'email'}
                placeholder={authMode === 'WA' ? 'Contoh: 081298765432' : 'Contoh: daniel@gmail.com'}
                value={inputContact}
                onChange={(e) => setInputContact(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {authMode === 'EMAIL' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Kata Sandi</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={inputPassword}
                  onChange={(e) => setInputPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {authError && (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[11px] font-medium flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-3 rounded-xl text-xs font-bold text-white shadow-lg transition-all active:scale-95 flex items-center justify-center space-x-2 ${
                authMode === 'WA' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{authMode === 'WA' ? 'Kirim Kode OTP WhatsApp' : 'Masuk ke Portal'}</span>
            </button>
          </form>

          {/* Quick Demo Login Preset Selector */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block text-center">
              ⚡ Quick Demo Login (Sampel Akun Jemaat):
            </span>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {jemaatList.slice(0, 4).map((j) => (
                <button
                  key={j.id}
                  onClick={() => handleDirectLogin(j)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-left flex items-center space-x-2 transition-all"
                >
                  <img src={j.fotoUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                  <div className="truncate">
                    <p className="font-bold truncate">{j.namaPanggilan}</p>
                    <p className="text-[9px] text-slate-400">{j.nij}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-[10px] text-center text-slate-500">
          IFLC Digital Member System • Version 2.4.0
        </p>

        {/* OTP Simulation Modal */}
        {isOtpModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Simulasi WhatsApp OTP</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Kode verifikasi 6 digit telah dikirimkan ke WhatsApp <span className="font-mono text-amber-400">{pendingLoginUser?.noWhatsApp}</span>
                </p>
              </div>

              {/* Simulated WA Message Banner */}
              <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-200 text-xs font-mono space-y-1 text-left">
                <div className="flex items-center justify-between text-[10px] font-sans text-emerald-400">
                  <span>💬 Pesan WhatsApp IFLC Bot</span>
                  <span>Baru Saja</span>
                </div>
                <p className="font-bold">Kode OTP Anda: <span className="text-amber-300 text-sm tracking-widest">{generatedOtp}</span></p>
                <p className="text-[9px] text-emerald-400 font-sans">Jangan bagikan kode ini kepada siapapun.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Masukkan Kode OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  value={inputOtp}
                  onChange={(e) => setInputOtp(e.target.value)}
                  className="w-full text-center tracking-widest text-lg font-mono py-2 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Kirim ulang ({otpCountdown}s)</span>
                <button onClick={() => setIsOtpModalOpen(false)} className="text-slate-400 hover:text-white">Batal</button>
              </div>

              <button
                onClick={handleVerifyOtp}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all"
              >
                Verifikasi & Masuk Portal
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // MAIN AUTHENTICATED MEMBER PORTAL UI
  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white pb-24 shadow-2xl rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden relative">
      {/* Mobile App Header */}
      <div className="p-5 bg-gradient-to-r from-blue-950 via-indigo-900 to-slate-900 text-white rounded-b-3xl shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-amber-400" />
            <h2 className="text-xs font-bold tracking-wider uppercase text-amber-400">PORTAL JEMAAT IFLC</h2>
          </div>

          <div className="flex items-center space-x-2">
            {/* Switch Account Selector */}
            <select
              value={currentUser.id}
              onChange={(e) => {
                const selected = jemaatList.find(j => j.id === e.target.value);
                if (selected) handleDirectLogin(selected);
              }}
              className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none"
            >
              {jemaatList.map((j) => (
                <option key={j.id} value={j.id} className="text-slate-900">{j.namaPanggilan} ({j.nij})</option>
              ))}
            </select>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-all"
              title="Keluar dari Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Member Profile Quick Card */}
        <div className="flex items-center space-x-3.5 pt-1">
          <img
            src={currentUser.fotoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400'}
            alt={currentUser.namaLengkap}
            className="w-12 h-12 rounded-full object-cover border-2 border-amber-400 shadow-md shrink-0"
          />
          <div className="truncate flex-1">
            <h3 className="font-bold text-sm leading-tight truncate">{currentUser.namaLengkap}</h3>
            <p className="text-[11px] text-blue-200 font-mono">NIJ: {currentUser.nij}</p>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                {currentUser.sektor}
              </span>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {currentUser.statusKeanggotaan}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {scanSuccessMsg && (
        <div className="m-4 p-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center space-x-2 shadow-lg animate-bounce">
          <Sparkles className="w-5 h-5 shrink-0" />
          <span>{scanSuccessMsg}</span>
        </div>
      )}

      {/* Main Tab Content */}
      <div className="p-4 space-y-4">
        {/* TAB 1: DIGITAL ID CARD & SCANNER */}
        {activeTab === 'CARD' && (
          <div className="space-y-4 text-center">
            {/* Digital ID Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-tr from-slate-950 via-blue-950 to-indigo-900 text-white shadow-2xl space-y-4 border border-blue-800/40 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-blue-800/60 pb-3">
                <div className="text-left">
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest">KARTU ANGGOTA DIGITAL</span>
                  <p className="text-xs font-bold text-white">INTERNATIONAL FATHER'S LOVE CHURCH (IFLC)</p>
                </div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500 text-slate-950 shadow">
                  {currentUser.statusKeanggotaan}
                </span>
              </div>

              {/* Dynamic QR Display */}
              <div className="p-4 bg-white rounded-2xl inline-block shadow-2xl border-4 border-amber-400/80">
                <QRCodeSVG value={`IFLC-JEMAAT|${currentUser.nij}|${currentUser.namaLengkap}`} size={160} />
              </div>

              <div>
                <p className="font-mono text-base font-bold tracking-widest text-amber-400">{currentUser.nij}</p>
                <p className="text-xs text-slate-200 font-bold mt-0.5">{currentUser.namaLengkap}</p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                  Tunjukkan QR Code ini kepada Usher di Pintu Gereja untuk melakukan Presensi Ibadah.
                </p>
              </div>
            </div>

            {/* Scan Event Banner Button */}
            <button
              onClick={() => setIsScannerOpen(true)}
              className="w-full py-3.5 px-4 text-xs font-bold rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg flex items-center justify-center space-x-2 transition-all active:scale-95"
            >
              <Camera className="w-5 h-5" />
              <span>Scan QR Code Standee / Banner Event</span>
            </button>
          </div>
        )}

        {/* TAB 2: PERSONAL SCHEDULE & DUTY */}
        {activeTab === 'SCHEDULE' && (
          <div className="space-y-4">
            {/* Sunday Services Info */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
                <CalendarDays className="w-4 h-4 text-blue-500" />
                <span>Jadwal Ibadah Minggu Ini</span>
              </h4>
              {services.map((s) => (
                <div key={s.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{s.namaSesi}</span>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/80 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900">
                      {s.waktuMulai} - {s.waktuSelesai} WIB
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">Pembicara: <span className="font-bold">{s.pengkhotbah}</span></p>
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 italic">&quot;{s.tema}&quot; ({s.subTema})</p>
                  
                  {s.linkLiveStreaming && (
                    <button
                      onClick={() => setStreamingModal(s)}
                      className="w-full mt-1 py-2 px-3 text-[11px] font-bold rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 flex items-center justify-center space-x-1.5 transition-all"
                    >
                      <Video className="w-4 h-4" />
                      <span>Tonton Live Streaming</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Personal Duty Assignment */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span>Jadwal Pelayanan Saya</span>
              </h4>

              {personalAssignments.length > 0 ? (
                personalAssignments.map((a) => (
                  <div key={a.id} className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 to-indigo-50/80 dark:from-slate-900 dark:to-slate-900/80 border border-blue-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900 dark:text-blue-200 bg-blue-100 dark:bg-blue-950 px-2.5 py-1 rounded-lg">
                        {a.role} ({a.timKategori})
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        a.statusKonfirmasi === 'HADIR' 
                          ? 'bg-emerald-500 text-white' 
                          : a.statusKonfirmasi === 'HALANGAN'
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-500 text-slate-950'
                      }`}>
                        {a.statusKonfirmasi}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {a.namaSesi} • {a.tanggal} Pkl {a.waktu} WIB
                    </p>

                    {a.catatanHalangan && (
                      <p className="text-[11px] text-rose-600 dark:text-rose-400 italic bg-rose-50 dark:bg-rose-950/40 p-2 rounded-xl border border-rose-200 dark:border-rose-900">
                        Catatan Halangan: &quot;{a.catatanHalangan}&quot;
                      </p>
                    )}

                    <div className="flex items-center space-x-2 pt-1">
                      <button
                        onClick={() => handleConfirmDuty(a.id, 'HADIR')}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center space-x-1 transition-all ${
                          a.statusKonfirmasi === 'HADIR' ? 'bg-emerald-600 text-white ring-2 ring-emerald-400' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Bisa Hadir</span>
                      </button>
                      <button
                        onClick={() => handleConfirmDuty(a.id, 'HALANGAN')}
                        className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center space-x-1 transition-all ${
                          a.statusKonfirmasi === 'HALANGAN' ? 'bg-rose-600 text-white ring-2 ring-rose-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
                        }`}
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Halangan</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-1">
                  <p className="text-xs text-slate-500 italic">Anda tidak memiliki jadwal tugas pelayanan minggu ini.</p>
                  <p className="text-[10px] text-slate-400">Hubungi sekretariat tim pelayanan jika Anda ingin bersedia melayani.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: WARTA & ANNOUNCEMENT FEED */}
        {activeTab === 'WARTA' && (
          <div className="space-y-4">
            {/* Sub-tab toggle */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-200 dark:bg-slate-900 text-xs font-bold">
              <button
                onClick={() => setWartaSubTab('WARTA')}
                className={`py-2 rounded-xl transition-all ${
                  wartaSubTab === 'WARTA' ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Warta Minggu Digital
              </button>
              <button
                onClick={() => setWartaSubTab('FEED')}
                className={`py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 ${
                  wartaSubTab === 'FEED' ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Feed Pengumuman</span>
                {notifications.length > 0 && (
                  <span className="w-4 h-4 text-[9px] font-bold bg-amber-500 text-slate-950 rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
            </div>

            {wartaSubTab === 'WARTA' ? (
              <div className="space-y-4">
                {wartaList.map((w) => (
                  <div key={w.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">{w.edisiTanggal}</span>
                      <button
                        onClick={() => PDFExporter.exportWartaPDF(w)}
                        className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 flex items-center space-x-1 hover:bg-emerald-600 hover:text-white transition-all"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download PDF</span>
                      </button>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{w.judul}</h3>
                    
                    {w.posterUrl && (
                      <img src={w.posterUrl} alt={w.judul} className="w-full h-40 object-cover rounded-xl shadow-inner" />
                    )}

                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-xs italic text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-900">
                      &quot;{w.ayatMingguan}&quot;
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">Ringkasan Khotbah</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{w.isiRingkasanKhotbah}</p>
                    </div>

                    {w.pengumumanUmum && w.pengumumanUmum.length > 0 && (
                      <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <h4 className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">Pengumuman Gereja</h4>
                        <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                          {w.pengumumanUmum.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                        CHANNEL: {n.channel}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(n.waktuKirim).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{n.judul}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{n.pesan}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ATTENDANCE HISTORY */}
        {activeTab === 'HISTORY' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900 to-indigo-900 text-white space-y-2 shadow-lg">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Statistik Kehadiran Saya</span>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold font-mono">{history.length}</p>
                  <p className="text-[11px] text-blue-200">Total Ibadah Diikuti</p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-slate-950 shadow">
                    Tingkat Kehadiran: 100%
                  </span>
                </div>
              </div>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-2">
              Histori Presensi Check-In
            </h4>

            {history.length > 0 ? (
              history.map((h) => (
                <div key={h.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-sm">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{h.kategoriPresensi}</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {h.tanggal} | Pkl {new Date(h.waktuCheckIn).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {h.metode}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic p-4 bg-white dark:bg-slate-900 rounded-2xl text-center border">
                Belum ada histori presensi check-in terdaftar.
              </p>
            )}
          </div>
        )}

        {/* TAB 5: SELF-SERVICE PROFILE */}
        {activeTab === 'PROFILE' && (
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Self-Service Profil Jemaat
              </h4>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                Edit Mandiri
              </span>
            </div>

            {/* Photo Avatar Preset Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Pilih / Ubah Foto Profil</label>
              <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                {avatarPresets.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt=""
                    onClick={() => setProfileForm({ ...profileForm, fotoUrl: url })}
                    className={`w-10 h-10 rounded-full object-cover cursor-pointer border-2 transition-all ${
                      profileForm.fotoUrl === url ? 'border-amber-400 scale-110 shadow-lg' : 'border-slate-300 opacity-60 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">URL Foto Profil Custom</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={profileForm.fotoUrl}
                  onChange={(e) => setProfileForm({ ...profileForm, fotoUrl: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">No. WhatsApp</label>
                <input
                  type="text"
                  value={profileForm.noWhatsApp}
                  onChange={(e) => setProfileForm({ ...profileForm, noWhatsApp: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Alamat Tempat Tinggal</label>
                <textarea
                  rows={2}
                  value={profileForm.alamat}
                  onChange={(e) => setProfileForm({ ...profileForm, alamat: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Kontak Darurat</label>
                <input
                  type="text"
                  value={profileForm.kontakDarurat}
                  onChange={(e) => setProfileForm({ ...profileForm, kontakDarurat: e.target.value })}
                  className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                />
              </div>

              <button type="submit" className="w-full py-3 font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition-all active:scale-95">
                Simpan Perubahan Profil
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom Mobile Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-2 px-3 flex items-center justify-around z-30 shadow-2xl">
        <button
          onClick={() => setActiveTab('CARD')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold ${
            activeTab === 'CARD' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <QrCode className="w-5 h-5" />
          <span>ID Card</span>
        </button>

        <button
          onClick={() => setActiveTab('SCHEDULE')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold ${
            activeTab === 'SCHEDULE' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          <span>Jadwal</span>
        </button>

        <button
          onClick={() => setActiveTab('WARTA')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold ${
            activeTab === 'WARTA' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <Newspaper className="w-5 h-5" />
          <span>Warta</span>
        </button>

        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold ${
            activeTab === 'HISTORY' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span>Histori</span>
        </button>

        <button
          onClick={() => setActiveTab('PROFILE')}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold ${
            activeTab === 'PROFILE' ? 'text-blue-600 dark:text-blue-400 scale-105' : 'text-slate-400'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Profil</span>
        </button>
      </div>

      {/* Event QR Camera Scanner Simulation Modal */}
      {isScannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Scanner QR Event & Banner</h3>
            <p className="text-xs text-slate-500">Pilih Event Banner yang di-scan oleh smartphone Jemaat:</p>

            <div className="space-y-2">
              <button
                onClick={() => handleSimulateEventScan('Ibadah Minggu Sesi 1')}
                className="w-full p-3 text-xs font-bold rounded-xl bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-200 hover:bg-blue-600 hover:text-white transition-all text-left flex items-center justify-between"
              >
                <span>Scan Standee &apos;Ibadah Minggu Sesi 1&apos;</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSimulateEventScan('Ibadah Youth & Young Adult')}
                className="w-full p-3 text-xs font-bold rounded-xl bg-purple-50 text-purple-900 dark:bg-purple-950 dark:text-purple-200 hover:bg-purple-600 hover:text-white transition-all text-left flex items-center justify-between"
              >
                <span>Scan Standee &apos;Youth Service&apos;</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleSimulateEventScan('Retreat Pemuda IFLC 2026')}
                className="w-full p-3 text-xs font-bold rounded-xl bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 hover:bg-emerald-600 hover:text-white transition-all text-left flex items-center justify-between"
              >
                <span>Scan Banner &apos;Retreat Pemuda&apos;</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button onClick={() => setIsScannerOpen(false)} className="text-xs text-slate-400 font-bold pt-2">
              Tutup Scanner
            </button>
          </div>
        </div>
      )}

      {/* Duty Halangan Reason Dialog Modal */}
      {dutyReasonModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Alasan Halangan Pelayanan</h3>
            <p className="text-xs text-slate-500">Berikan catatan alasan mengapa Anda belum bisa bertugas minggu ini:</p>

            <textarea
              rows={3}
              placeholder="Contoh: Ada tugas dinas di luar kota / sedang tidak fit..."
              value={catatanHalangan}
              onChange={(e) => setCatatanHalangan(e.target.value)}
              className="w-full p-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setDutyReasonModal({ isOpen: false, assignmentId: null })}
                className="flex-1 py-2 text-xs font-bold rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                onClick={handleSaveDutyReason}
                className="flex-1 py-2 text-xs font-bold rounded-xl bg-rose-600 text-white shadow"
              >
                Kirim Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Streaming Video Modal */}
      {streamingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 rounded-3xl p-5 space-y-4 shadow-2xl border border-slate-800 text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-rose-400 flex items-center space-x-1.5">
                <Video className="w-4 h-4" />
                <span>LIVE STREAMING YOUTUBE</span>
              </h3>
              <button onClick={() => setStreamingModal(null)} className="text-xs text-slate-400 font-bold">
                Tutup
              </button>
            </div>

            <h4 className="text-sm font-bold">{streamingModal.namaSesi}</h4>
            <p className="text-xs text-slate-300 italic">&quot;{streamingModal.tema}&quot;</p>

            {/* Video Player Placeholder / Embed Link */}
            <div className="w-full h-48 bg-slate-950 rounded-2xl flex flex-col items-center justify-center space-y-2 border border-slate-800 relative overflow-hidden">
              <div className="w-12 h-12 rounded-full bg-rose-600 flex items-center justify-center shadow-lg animate-pulse">
                <Video className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs font-bold text-slate-200">Saran: Klik tombol untuk membuka di YouTube App</p>
            </div>

            <a
              href={streamingModal.linkLiveStreaming}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg flex items-center justify-center space-x-2 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka Live Streaming di YouTube</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

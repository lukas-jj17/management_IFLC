'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { ExecutiveDashboard } from '@/components/dashboard/ExecutiveDashboard';
import { JemaatManagement } from '@/components/jemaat/JemaatManagement';
import { KeuanganManagement } from '@/components/keuangan/KeuanganManagement';
import { InventarisManagement } from '@/components/inventaris/InventarisManagement';
import { PresensiManagement } from '@/components/presensi/PresensiManagement';
import { JadwalManagement } from '@/components/jadwal/JadwalManagement';
import { WartaManagement } from '@/components/warta/WartaManagement';
import { LaporanCenter } from '@/components/laporan/LaporanCenter';
import { AdminManagement } from '@/components/admin/AdminManagement';
import { PelayanManagement } from '@/components/pelayan/PelayanManagement';
import { DataStore } from '@/lib/data-store';
import { AdminAccount, AdminModule } from '@/lib/types';
import { getModulesForRole } from '@/lib/permissions';
import { Smartphone, ShieldCheck, Flame, Lock, Mail, Key } from 'lucide-react';

export default function WebAdminPage() {
  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Web Auth & Session State
  const [adminUser, setAdminUser] = useState<AdminAccount | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    DataStore.syncWithMySQL();
    // Check persistent Web Admin session
    try {
      const savedSession = localStorage.getItem('iflc_web_admin_session');
      if (savedSession) {
        setAdminUser(JSON.parse(savedSession));
      }
    } catch {
      // Ignore storage error
    }
    setIsLoaded(true);
  }, []);

  // Redirect to first allowed module if the current one is not permitted
  useEffect(() => {
    if (adminUser) {
      const allowed = getModulesForRole(adminUser.role);
      if (allowed.length > 0 && !allowed.includes(activeModule)) {
        setActiveModule(allowed[0]);
      }
    }
  }, [adminUser, activeModule]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError(null);

    if (!emailInput || !passwordInput) {
      setLoginError('Harap isi Email dan Kata Sandi.');
      return;
    }

    const adminList = DataStore.getAdminList();
    const found = adminList.find(a => a.email.toLowerCase() === emailInput.trim().toLowerCase());
    
    if (found) {
      if (found.password && found.password !== passwordInput.trim()) {
        setLoginError('Kata sandi yang dimasukkan salah.');
        return;
      }
      loginAsAdmin(found);
    } else {
      setLoginError('Akun Administrator tidak ditemukan atau belum terdaftar.');
    }
  };

  const loginAsAdmin = (user: AdminAccount) => {
    setAdminUser(user);
    try {
      localStorage.setItem('iflc_web_admin_session', JSON.stringify(user));
    } catch {
      // Ignore
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('iflc_web_admin_session');
    } catch {
      // Ignore
    }
    setAdminUser(null);
    setEmailInput('');
    setPasswordInput('');
  };

  if (!isLoaded) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Memuat Sesi...</div>;
  }

  // -------------------------------------------------------------
  // RENDER WEB ADMIN LOGIN FORM IF NOT LOGGED IN
  // -------------------------------------------------------------
  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white font-sans flex flex-col justify-between relative overflow-hidden p-6">
        {/* Background Ambient Glows */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-indigo-600/30 rounded-full blur-[120px] pointer-events-none" />

        {/* Top Announcement Bar */}
        <div className="max-w-4xl mx-auto w-full bg-slate-900/80 border border-slate-800 rounded-2xl px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300">IFLC Church Web Management System Active</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-300 font-medium">
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Portal Jemaat Mandiri: Buka Aplikasi `iflc-mobile` via Expo Go</span>
          </div>
        </div>

        {/* Main Login Box */}
        <main className="max-w-md mx-auto w-full my-auto py-12 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center shadow-xl shadow-red-500/10 p-1">
              <img src="/logo.png" alt="IFLC Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              WEB ADMIN SYSTEM LOGIN
            </h1>
            <p className="text-xs text-slate-400">
              International Father&apos;s Love Church (IFLC)
            </p>
          </div>

          <form onSubmit={handleLogin} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl backdrop-blur-md">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center space-x-2">
                <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Email Administrator</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  placeholder="admin@iflc.org"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Kata Sandi</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 mt-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Masuk Sesi Web Admin</span>
            </button>
          </form>
        </main>

        <footer className="text-center text-xs text-slate-500 py-3 border-t border-slate-900">
          International Father&apos;s Love Church (IFLC) Web System • Persistent Web Session Active
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER WEB ADMIN MANAGEMENT SYSTEM IF AUTHENTICATED
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Top Mobile App Exclusive Notice Bar */}
      <div className="bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-slate-900/90 border-b border-blue-500/30 px-4 py-2 text-xs text-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold text-white">WEB CHURCH MANAGEMENT SYSTEM IFLC</span>
        </div>

        <div className="flex items-center space-x-2 bg-slate-950/60 px-3 py-1 rounded-full border border-blue-400/30 text-amber-300 font-medium">
          <Smartphone className="w-3.5 h-3.5 text-emerald-400 animate-bounce" />
          <span>Portal Jemaat Eksklusif di Aplikasi Mobile (`iflc-mobile` via Expo Go)</span>
        </div>
      </div>

      {/* Top Header Navigation with Logged-In User & Logout */}
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        adminUser={adminUser}
        onLogout={handleLogout}
      />

      {/* Admin Operations Main Body */}
      <div className="flex min-h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Admin Navigation Sidebar with Menu Items */}
        <Sidebar
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          adminUser={adminUser}
        />

        {/* Admin Operations Module Workspace */}
<<<<<<< HEAD
        <main className="flex-1 overflow-y-auto w-full p-6 md:p-8 max-w-7xl mx-auto">
          {(() => {
            const allowed = getModulesForRole(adminUser.role);
            if (!allowed.includes(activeModule)) {
              return (
                <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
                    <Lock className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold">Akses Dibatasi</h3>
                  <p className="text-sm text-slate-500 max-w-xs">
                    Anda tidak memiliki izin untuk mengakses modul ini.
                  </p>
                </div>
              );
            }
            return (
              <>
                {activeModule === 'dashboard' && <ExecutiveDashboard />}
                {activeModule === 'jemaat' && <JemaatManagement />}
                {activeModule === 'pelayan' && <PelayanManagement />}
                {activeModule === 'keuangan' && <KeuanganManagement />}
                {activeModule === 'inventaris' && <InventarisManagement />}
                {activeModule === 'presensi' && <PresensiManagement />}
                {activeModule === 'jadwal' && <JadwalManagement />}
                {activeModule === 'warta' && <WartaManagement />}
                {activeModule === 'laporan' && <LaporanCenter />}
                {activeModule === 'admin_users' && <AdminManagement />}
              </>
            );
          })()}
=======
        <main className="flex-1 overflow-y-auto w-full p-6 md:p-8">
          {activeModule === 'dashboard' && <ExecutiveDashboard />}
          {activeModule === 'jemaat' && <JemaatManagement />}
          {activeModule === 'pelayan' && <PelayanManagement />}
          {activeModule === 'keuangan' && <KeuanganManagement />}
          {activeModule === 'inventaris' && <InventarisManagement />}
          {activeModule === 'presensi' && <PresensiManagement />}
          {activeModule === 'jadwal' && <JadwalManagement />}
          {activeModule === 'warta' && <WartaManagement />}
          {activeModule === 'laporan' && <LaporanCenter />}
          {activeModule === 'admin_users' && <AdminManagement />}
>>>>>>> 5dd7e25682120cd891176bca5a508d6855fec705
        </main>
      </div>
    </div>
  );
}

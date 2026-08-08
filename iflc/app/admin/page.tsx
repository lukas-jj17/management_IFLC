'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { ExecutiveDashboard } from '@/components/dashboard/ExecutiveDashboard';
import { JemaatManagement } from '@/components/jemaat/JemaatManagement';
import { PelayanManagement } from '@/components/pelayan/PelayanManagement';
import { KeuanganManagement } from '@/components/keuangan/KeuanganManagement';
import { InventarisManagement } from '@/components/inventaris/InventarisManagement';
import { PresensiManagement } from '@/components/presensi/PresensiManagement';
import { JadwalManagement } from '@/components/jadwal/JadwalManagement';
import { WartaManagement } from '@/components/warta/WartaManagement';
import { LaporanCenter } from '@/components/laporan/LaporanCenter';
import { AdminManagement } from '@/components/admin/AdminManagement';
import { DataStore } from '@/lib/data-store';
import { AdminAccount, AdminModule } from '@/lib/types';
import { getModulesForRole } from '@/lib/permissions';
import { Lock } from 'lucide-react';

export default function AdminPage() {
  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Web Auth & Session State
  const [adminUser, setAdminUser] = useState<AdminAccount | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    DataStore.syncWithMySQL();
    try {
      const savedSession = localStorage.getItem('iflc_web_admin_session');
      if (savedSession) {
        setAdminUser(JSON.parse(savedSession));
      } else {
        // Redirect to homepage login if no session is active
        window.location.href = '/';
      }
    } catch {
      window.location.href = '/';
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Redirect to first allowed module if the current one is not permitted
  useEffect(() => {
    if (adminUser) {
      const allowed = getModulesForRole(adminUser.role);
      if (allowed.length > 0 && !allowed.includes(activeModule)) {
        setActiveModule(allowed[0]);
      }
    }
  }, [adminUser, activeModule]);

  const handleLogout = () => {
    try {
      localStorage.removeItem('iflc_web_admin_session');
    } catch {
      // Ignore
    }
    window.location.href = '/';
  };

  if (!isLoaded || !adminUser) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Memuat Sesi...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      {/* Top Header Navigation */}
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
        {/* Admin Navigation Sidebar */}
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

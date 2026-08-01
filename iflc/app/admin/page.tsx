'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar, AdminModule } from '@/components/layout/Sidebar';
import { ExecutiveDashboard } from '@/components/dashboard/ExecutiveDashboard';
import { JemaatManagement } from '@/components/jemaat/JemaatManagement';
import { KeuanganManagement } from '@/components/keuangan/KeuanganManagement';
import { InventarisManagement } from '@/components/inventaris/InventarisManagement';
import { PresensiManagement } from '@/components/presensi/PresensiManagement';
import { JadwalManagement } from '@/components/jadwal/JadwalManagement';
import { WartaManagement } from '@/components/warta/WartaManagement';
import { LaporanCenter } from '@/components/laporan/LaporanCenter';
import { AdminManagement } from '@/components/admin/AdminManagement';
import { DataStore } from '@/lib/data-store';

export default function AdminPage() {
  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    DataStore.syncWithMySQL();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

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
      />

      {/* Admin Operations Main Body */}
      <div className="flex min-h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Admin Navigation Sidebar */}
        <Sidebar
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Admin Operations Module Workspace */}
        <main className="flex-1 overflow-y-auto w-full p-6 md:p-8 max-w-7xl mx-auto">
          {activeModule === 'dashboard' && <ExecutiveDashboard />}
          {activeModule === 'jemaat' && <JemaatManagement />}
          {activeModule === 'keuangan' && <KeuanganManagement />}
          {activeModule === 'inventaris' && <InventarisManagement />}
          {activeModule === 'presensi' && <PresensiManagement />}
          {activeModule === 'jadwal' && <JadwalManagement />}
          {activeModule === 'warta' && <WartaManagement />}
          {activeModule === 'laporan' && <LaporanCenter />}
          {activeModule === 'admin_users' && <AdminManagement />}
        </main>
      </div>
    </div>
  );
}

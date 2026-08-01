'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminModule } from '@/components/layout/Sidebar';
import { 
  Bell, 
  Sun, 
  Moon, 
  Search, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Smartphone,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { DataStore } from '@/lib/data-store';
import { AdminAccount } from '@/lib/types';

interface HeaderProps {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  activeModule?: AdminModule;
  setActiveModule?: (module: AdminModule) => void;
  adminUser?: AdminAccount | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isDarkMode,
  setIsDarkMode,
  searchTerm,
  setSearchTerm,
  adminUser,
  onLogout,
}) => {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [counts, setCounts] = useState({ pendingApprovals: 0, upcomingBirthdays: 0, pastoralAlerts: 0 });

  useEffect(() => {
    setIsMounted(true);
    const loadCounts = () => {
      setCounts({
        pendingApprovals: DataStore.getKeuanganList().filter(t => t.statusApproval === 'PENDING').length,
        upcomingBirthdays: DataStore.getUpcomingBirthdays().length,
        pastoralAlerts: DataStore.getPastoralWarnings().filter(w => w.statusFollowUp === 'BUTUH_PERHATIAN').length,
      });
    };
    loadCounts();
    window.addEventListener('chms_data_updated', loadCounts);
    return () => window.removeEventListener('chms_data_updated', loadCounts);
  }, []);

  const pendingApprovals = isMounted ? counts.pendingApprovals : 0;
  const upcomingBirthdays = isMounted ? counts.upcomingBirthdays : 0;
  const pastoralAlerts = isMounted ? counts.pastoralAlerts : 0;
  const totalBadges = pendingApprovals + upcomingBirthdays + pastoralAlerts;

  const currentAdmin = adminUser || {
    name: 'Pdm. Thomas Candra',
    role: 'Super Administrator',
    email: 'admin@iflc.org',
    initials: 'TC'
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-14 px-6 border-b transition-colors bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-slate-200 dark:border-slate-800 shadow-sm">
      {/* Brand Title */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl overflow-hidden shadow-sm">
          <img src="/logo.png" alt="IFLC Logo" className="w-full h-full object-contain p-0.5" />
        </div>
        <div>
          <h1 className="text-xs font-bold tracking-wide uppercase text-blue-900 dark:text-white">
            IFLC Church System
          </h1>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            International Father&apos;s Love Church
          </p>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="hidden md:flex items-center relative max-w-sm w-full mx-8">
        <Search className="absolute left-3 w-3.5 h-3.5 text-blue-500" />
        <input
          type="text"
          placeholder="Cari Jemaat, NIJ, Transaksi, atau Aset..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Dynamic Branch Switcher Dropdown */}
      {isMounted && (
        <div className="flex items-center mr-auto">
          {(() => {
            const roleLower = (adminUser?.role || currentAdmin.role).toLowerCase();
            const isGlobal = 
              roleLower.includes('super') || 
              roleLower.includes('pastor') || 
              roleLower.includes('utama') || 
              roleLower === 'admin';
            
            const cabangList = DataStore.getCabangList();
            const userCabangId = adminUser?.cabangId || 'cabang_0';
            const myCabang = cabangList.find(c => c.id === userCabangId) || cabangList[0];
            const myCabangName = myCabang ? myCabang.namaCabang : 'IFLC Pusat';
            const activeCabangId = DataStore.getSelectedCabangId();

            if (isGlobal) {
              return (
                <select
                  value={activeCabangId}
                  onChange={(e) => DataStore.setSelectedCabangId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-bold text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all cursor-pointer shadow-sm outline-none"
                >
                  <option value="all">🌐 Semua Cabang</option>
                  {cabangList.map((c) => (
                    <option key={c.id} value={c.id}>
                      📍 {c.namaCabang}
                    </option>
                  ))}
                </select>
              );
            } else {
              return (
                <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 shadow-sm">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                  <span>📍 {myCabangName}</span>
                </div>
              );
            }
          })()}
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center space-x-3">
        {/* Info button directing to Mobile App info */}
        <Link
          href="/portal"
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white border border-emerald-500/30 transition-all shadow-sm"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Info App Mobile Jemaat</span>
        </Link>

        {/* Dark/Light Mode Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        {/* Notifications Center */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="relative p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {totalBadges > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[9px] font-bold text-white bg-rose-500 rounded-full animate-pulse">
                {totalBadges}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-4 z-50 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b pb-2 mb-3 border-slate-100 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Notifikasi Sistem
                </h3>
                <span className="text-[10px] font-semibold text-blue-600">IFLC Admin</span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {upcomingBirthdays > 0 && (
                  <div className="flex items-start space-x-2.5 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50">
                    <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                        {upcomingBirthdays} Jemaat Ulang Tahun
                      </p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-400">
                        Agenda 7 hari ke depan.
                      </p>
                    </div>
                  </div>
                )}

                {pendingApprovals > 0 && (
                  <div className="flex items-start space-x-2.5 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/50">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-blue-900 dark:text-blue-200">
                        {pendingApprovals} Pengajuan Kas Pending
                      </p>
                      <p className="text-[11px] text-blue-700 dark:text-blue-400">
                        Membutuhkan approval majelis.
                      </p>
                    </div>
                  </div>
                )}

                {pastoralAlerts > 0 && (
                  <div className="flex items-start space-x-2.5 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50">
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
                        Pastoral Warning ({pastoralAlerts})
                      </p>
                      <p className="text-[11px] text-rose-700 dark:text-rose-400">
                        Tidak hadir 3 minggu berturut-turut.
                      </p>
                    </div>
                  </div>
                )}

                {totalBadges === 0 && (
                  <p className="text-xs text-center text-slate-400 py-3">
                    Tidak ada notifikasi baru.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Badge & Logout */}
        <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow">
            {currentAdmin.initials}
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
              {currentAdmin.name}
            </p>
            <p className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
              {currentAdmin.role}
            </p>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-500/10 transition-colors ml-1"
              title="Keluar / Logout Sesi Web"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  Package, 
  QrCode, 
  CalendarDays, 
  Newspaper, 
  FileSpreadsheet,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  UserCheck
} from 'lucide-react';

import { AdminModule, AdminAccount } from '@/lib/types';
import { getModulesForRole } from '@/lib/permissions';

interface SidebarProps {
  activeModule: AdminModule;
  setActiveModule: (module: AdminModule) => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
  adminUser?: AdminAccount | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  isCollapsed,
  setIsCollapsed,
  adminUser,
}) => {
  const menuItems: { id: AdminModule; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'jemaat', label: 'Data Jemaat', icon: Users },
    { id: 'pelayan', label: 'Data Pelayan', icon: UserCheck },
    { id: 'keuangan', label: 'Keuangan & Kas', icon: Wallet },
    { id: 'inventaris', label: 'Inventaris & Aset', icon: Package },
    { id: 'presensi', label: 'Presensi QR Code', icon: QrCode },
    { id: 'jadwal', label: 'Jadwal & Tim Pelayan', icon: CalendarDays },
    { id: 'warta', label: 'Warta & Pengumuman', icon: Newspaper },
    { id: 'laporan', label: 'Pusat Laporan & Export', icon: FileSpreadsheet },
    { id: 'admin_users', label: 'Manajemen Admin', icon: ShieldCheck },
  ];

  // Filter menu items by admin role permissions
  const allowedModules = adminUser ? getModulesForRole(adminUser.role) : [
    'dashboard', 'jemaat', 'pelayan', 'keuangan', 'inventaris', 'presensi', 'jadwal', 'warta', 'laporan', 'admin_users'
  ];
  const visibleMenuItems = menuItems.filter((item) => allowedModules.includes(item.id));


  return (
    <aside
      className={`relative z-20 flex flex-col border-r transition-all duration-200 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Sidebar Collapse Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-5 z-30 flex items-center justify-center w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-md transition-transform"
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Navigation Links */}
      <div className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto">
        <p className={`px-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ${isCollapsed ? 'hidden' : 'block'}`}>
          Modul Web Admin System
        </p>

        {visibleMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-blue-600 dark:hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-medium text-slate-500 flex items-center justify-between">
          <span>IFLC Admin Web</span>
          <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400">v2.4.0</span>
        </div>
      )}
    </aside>
  );
};

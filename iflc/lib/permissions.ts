export type AdminModule = 
  | 'dashboard'
  | 'jemaat'
  | 'pelayan'
  | 'keuangan'
  | 'inventaris'
  | 'presensi'
  | 'jadwal'
  | 'warta'
  | 'laporan'
  | 'admin_users';

export type PredefinedRole =
  | 'Super Admin'
  | 'Admin Keuangan'
  | 'Admin Jemaat & Pelayan'
  | 'Admin Presensi'
  | 'Admin Penjadwalan'
  | 'Sekretaris';

export const PREDEFINED_ROLES: PredefinedRole[] = [
  'Super Admin',
  'Admin Keuangan',
  'Admin Jemaat & Pelayan',
  'Admin Presensi',
  'Admin Penjadwalan',
  'Sekretaris'
];

export function getModulesForRole(role: string): AdminModule[] {
  const roleLower = (role || '').toLowerCase();
  
  // Super Admin / Pastor / Utama / Administrator / Sistem
  if (
    roleLower.includes('super') || 
    roleLower.includes('pastor') || 
    roleLower.includes('utama') || 
    roleLower === 'admin' ||
    roleLower === 'administrator' ||
    roleLower.includes('system') ||
    roleLower.includes('sistem')
  ) {
    return [
      'dashboard',
      'jemaat',
      'pelayan',
      'keuangan',
      'inventaris',
      'presensi',
      'jadwal',
      'warta',
      'laporan',
      'admin_users'
    ];
  }

  // Admin Keuangan & Kas / Bendahara
  if (roleLower.includes('keuangan') || roleLower.includes('bendahara')) {
    return ['keuangan', 'inventaris'];
  }

  // Admin Jemaat, Pelayan, Laporan & Warta
  if (
    roleLower.includes('jemaat') || 
    roleLower.includes('pelayan') || 
    roleLower.includes('laporan')
  ) {
    return ['jemaat', 'pelayan', 'laporan', 'warta'];
  }

  // Sekretaris
  if (roleLower.includes('sekretaris') || roleLower.includes('secretary')) {
    return ['jemaat', 'pelayan', 'laporan', 'inventaris'];
  }

  // Admin Presensi / Usher
  if (roleLower.includes('presensi') || roleLower.includes('usher')) {
    return ['presensi'];
  }

  // Admin Penjadwalan (Jadwal & Tim Pelayan)
  if (roleLower.includes('jadwal') || roleLower.includes('penjadwalan')) {
    return ['jadwal'];
  }

  return [];
}

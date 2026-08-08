import { 
  AdminAccount,
  Jemaat, 
  KeuanganTransaksi, 
  AsetInventaris, 
  PeminjamanAset, 
  LogPerbaikanAset, 
  PurchaseRequestAset,
  PresensiRecord,
  EarlyWarningPastoral,
  ServiceSchedule,
  ServantAssignment,
  WartaDigital,
  BroadcastNotification,
  AgeCategory,
  Cabang,
  Pelayan
} from './types';

// Storage keys
const STORAGE_KEYS = {
  ADMINS: 'iflc_admins_v1',
  JEMAAT: 'iflc_jemaat_v1',
  KEUANGAN: 'iflc_keuangan_v1',
  ASET: 'iflc_aset_v1',
  PEMINJAMAN: 'iflc_peminjaman_v1',
  PERBAIKAN: 'iflc_perbaikan_v1',
  PURCHASE_REQ: 'iflc_purchase_req_v1',
  PRESENSI: 'iflc_presensi_v1',
  PASTORAL_WARN: 'iflc_pastoral_warn_v1',
  SERVICES: 'iflc_services_v1',
  ASSIGNMENTS: 'iflc_assignments_v1',
  WARTA: 'iflc_warta_v1',
  NOTIFS: 'iflc_notifs_v1',
  CABANG: 'iflc_cabang_v1',
  PELAYAN: 'iflc_pelayan_v1',
};

const INITIAL_CABANG: Cabang[] = [
  { id: 'cabang_0', kodeCabang: 'PUSAT', namaCabang: 'IFLC Pusat', alamat: 'Jl. Boulevard Raya No. 45, Sektor 1 Center', isPusat: true },
  { id: 'cabang_1', kodeCabang: 'NORTH', namaCabang: 'IFLC Utara', alamat: 'Apartemen Kelapa Gading Tower B-12', isPusat: false },
  { id: 'cabang_2', kodeCabang: 'SOUTH', namaCabang: 'IFLC Selatan', alamat: 'Kebayoran Baru, Jakarta Selatan', isPusat: false },
];

const INITIAL_ADMINS: AdminAccount[] = [
  {
    id: 'adm-1',
    name: 'Pdm. Thomas Candra',
    role: 'Super Administrator / Pastor',
    email: 'admin@iflc.org',
    password: 'admin',
    initials: 'TC',
    noWhatsApp: '081298765432',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'adm-2',
    name: 'Maria Hendra',
    role: 'Bendahara & Admin Keuangan',
    email: 'keuangan@iflc.org',
    password: 'admin',
    initials: 'MH',
    noWhatsApp: '081298765433',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'adm-3',
    name: 'Daniel Jonathan',
    role: 'Head Usher & Presensi',
    email: 'usher@iflc.org',
    password: 'admin',
    initials: 'DJ',
    noWhatsApp: '081311223344',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'adm-4',
    name: 'Siska Amelia',
    role: 'Sekretaris',
    email: 'sekretaris@iflc.org',
    password: 'admin',
    initials: 'SA',
    noWhatsApp: '081399881122',
    createdAt: '2026-01-01T00:00:00.000Z'
  }
];

// Seed Mock Jemaat Data for IFLC
const INITIAL_JEMAAT: Jemaat[] = [
  {
    id: 'jem-1',
    nij: 'IFLC-2022-0001',
    nik: '3171011508850001',
    namaLengkap: 'Pdm. Thomas Candra Susento',
    namaPanggilan: 'Thomas',
    gender: 'Pria',
    tempatLahir: 'Jakarta',
    tanggalLahir: '1978-08-05',
    alamat: 'Jl. Boulevard Raya No. 45, Sektor 1 Center',
    sektor: 'Sektor 1 - Center',
    noWhatsApp: '081298765432',
    email: 'thomas.candra@iflc.org',
    kontakDarurat: '081298765433 (Istri - Maria)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Kepala Keluarga',
    isBaptisAir: true,
    tanggalBaptis: '1995-04-16',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdt. Johanes P',
    isSidi: true,
    tanggalSidi: '1996-05-12',
    fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2022-01-10T08:00:00Z',
  },
  {
    id: 'jem-2',
    nij: 'IFLC-2022-0002',
    nik: '3171015508880002',
    namaLengkap: 'Maria Hendra, S.E.',
    namaPanggilan: 'Maria',
    gender: 'Wanita',
    tempatLahir: 'Bandung',
    tanggalLahir: '1982-08-03',
    alamat: 'Jl. Boulevard Raya No. 45, Sektor 1 Center',
    sektor: 'Sektor 1 - Center',
    noWhatsApp: '081298765433',
    email: 'maria.hendra@iflc.org',
    kontakDarurat: '081298765432 (Suami)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Istri',
    isBaptisAir: true,
    tanggalBaptis: '1998-11-20',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdt. Johanes P',
    isSidi: true,
    tanggalSidi: '1999-06-06',
    fotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2022-01-10T08:15:00Z',
  },
  {
    id: 'jem-3',
    nij: 'IFLC-2023-0045',
    nik: '3171021203010005',
    namaLengkap: 'Daniel Jonathan Setiawan',
    namaPanggilan: 'Daniel',
    gender: 'Pria',
    tempatLahir: 'Surabaya',
    tanggalLahir: '2001-03-12',
    alamat: 'Apartemen Kelapa Gading Tower B-12',
    sektor: 'Sektor 2 - Utara',
    noWhatsApp: '081311223344',
    email: 'daniel.j.setiawan@gmail.com',
    kontakDarurat: '081399887766 (Ayah)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Lajang',
    posisiKeluarga: 'Anak',
    isBaptisAir: true,
    tanggalBaptis: '2016-08-14',
    tempatBaptis: 'IFLC Church',
    namaPendetaBaptis: 'Pdm. Thomas Candra Susento',
    isSidi: true,
    tanggalSidi: '2017-10-29',
    fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2023-02-15T09:30:00Z',
  },
  {
    id: 'jem-4',
    nij: 'IFLC-2023-0089',
    nik: '3171032511950008',
    namaLengkap: 'Grace Nathaniel',
    namaPanggilan: 'Grace',
    gender: 'Wanita',
    tempatLahir: 'Medan',
    tanggalLahir: '1995-11-25',
    alamat: 'Jl. Sunter Garden Blok C1 No. 8',
    sektor: 'Sektor 2 - Utara',
    noWhatsApp: '081566778899',
    email: 'grace.nathaniel@outlook.com',
    kontakDarurat: '081511223344 (Ibu)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Lajang',
    posisiKeluarga: 'Anak',
    isBaptisAir: true,
    tanggalBaptis: '2012-07-22',
    tempatBaptis: 'IFLC Medan',
    namaPendetaBaptis: 'Pdt. Samuel T',
    isSidi: true,
    tanggalSidi: '2013-08-18',
    fotoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2023-05-10T14:20:00Z',
  },
  {
    id: 'jem-5',
    nij: 'IFLC-2024-0102',
    nik: '3171040409600003',
    namaLengkap: 'Opa Marcus Budiman',
    namaPanggilan: 'Marcus',
    gender: 'Pria',
    tempatLahir: 'Semarang',
    tanggalLahir: '1955-08-06',
    alamat: 'Jl. Danau Indah Raya No. 12, Sektor 3',
    sektor: 'Sektor 3 - Selatan',
    noWhatsApp: '081677889900',
    email: 'marcus.budiman@yahoo.com',
    kontakDarurat: '081699001122 (Anak - Budi)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Kepala Keluarga',
    isBaptisAir: true,
    tanggalBaptis: '1975-06-15',
    tempatBaptis: 'IFLC Semarang',
    namaPendetaBaptis: 'Pdt. Timothy S',
    isSidi: true,
    tanggalSidi: '1976-07-11',
    fotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2024-01-20T11:00:00Z',
  }
];

const INITIAL_PELAYAN: Pelayan[] = [
  {
    id: 'pl-1',
    nij: 'PL-2026-0001',
    nik: '3171011508850001',
    namaLengkap: 'Pdm. Thomas Candra Susento',
    namaPanggilan: 'Thomas',
    gender: 'Pria',
    tempatLahir: 'Jakarta',
    tanggalLahir: '1978-08-05',
    alamat: 'Jl. Boulevard Raya No. 45',
    noWhatsApp: '081298765432',
    email: 'thomas.candra@iflc.org',
    kontakDarurat: '081298765433 (Istri)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Kepala Keluarga',
    isBaptisAir: true,
    fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    cabangId: 'cabang_0',
    timPelayanan: 'Musik',
    rolePelayanan: 'HEAD_PIC'
  },
  {
    id: 'pl-2',
    nij: 'PL-2026-0002',
    nik: '3171015508880002',
    namaLengkap: 'Maria Hendra, S.E.',
    namaPanggilan: 'Maria',
    gender: 'Wanita',
    tempatLahir: 'Bandung',
    tanggalLahir: '1982-08-03',
    alamat: 'Jl. Boulevard Raya No. 45',
    noWhatsApp: '081298765433',
    email: 'maria.hendra@iflc.org',
    kontakDarurat: '081298765432 (Suami)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Menikah',
    posisiKeluarga: 'Istri',
    isBaptisAir: true,
    fotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    cabangId: 'cabang_0',
    timPelayanan: 'Musik',
    rolePelayanan: 'PIC'
  },
  {
    id: 'pl-3',
    nij: 'PL-2026-0003',
    nik: '3171021203010005',
    namaLengkap: 'Daniel Jonathan Setiawan',
    namaPanggilan: 'Daniel',
    gender: 'Pria',
    tempatLahir: 'Surabaya',
    tanggalLahir: '2001-03-12',
    alamat: 'Apartemen Kelapa Gading',
    noWhatsApp: '081311223344',
    email: 'daniel.j@gmail.com',
    kontakDarurat: '081399887766 (Ayah)',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Lajang',
    posisiKeluarga: 'Anak',
    isBaptisAir: true,
    fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    isDeleted: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    cabangId: 'cabang_0',
    timPelayanan: 'Multimedia',
    rolePelayanan: 'PIC'
  }
];

const INITIAL_KEUANGAN: KeuanganTransaksi[] = [
  {
    id: 'trx-1',
    kodeTransaksi: 'TRX-2026-0001',
    tanggal: '2026-07-26',
    tipe: 'MASUK',
    parentKategori: 'Pemasukan',
    subKategori: 'Persembahan Rutin/Mingguan',
    nominal: 18500000,
    metodePembayaran: 'Tunai',
    keterangan: 'Persembahan Ibadah Raya IFLC Sesi 1 & 2 Tanggal 26 Juli 2026',
    statusApproval: 'APPROVED',
    sessioIbadahName: 'Ibadah Raya IFLC 26 Jul',
    createdAt: '2026-07-26T12:00:00Z',
  },
  {
    id: 'trx-2',
    kodeTransaksi: 'TRX-2026-0002',
    tanggal: '2026-07-26',
    tipe: 'MASUK',
    parentKategori: 'Pemasukan',
    subKategori: 'Perpuluhan',
    nominal: 12000000,
    metodePembayaran: 'Bank Transfer',
    keterangan: 'Perpuluhan Jemaat Bulan Juli (Atribusi: Maria Hendra & Rekan)',
    attributionJemaatId: 'jem-2',
    statusApproval: 'APPROVED',
    createdAt: '2026-07-26T14:30:00Z',
  },
  {
    id: 'trx-3',
    kodeTransaksi: 'TRX-2026-0003',
    tanggal: '2026-07-28',
    tipe: 'KELUAR',
    parentKategori: 'Pengeluaran',
    subKategori: 'Operasional (Listrik/Air/ATK)',
    nominal: 4200000,
    metodePembayaran: 'Bank Transfer',
    keterangan: 'Pembayaran Rekening Listrik PLN & Air PAM Gedung IFLC Bulan Juli',
    buktiNotaUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400',
    statusApproval: 'APPROVED',
    createdAt: '2026-07-28T09:00:00Z',
  }
];

const INITIAL_ASET: AsetInventaris[] = [
  {
    id: 'ast-1',
    kodeAset: 'AST-2025-001',
    namaBarang: 'Digital Mixing Console Behringer X32',
    merek: 'Behringer',
    kategori: 'Multimedia & Sound',
    spesifikasi: '32-Channel, 16-Bus Digital Mixer with Programmable Midas Preamps',
    tanggalPembelian: '2025-03-15',
    hargaPerolehan: 38500000,
    lokasiPenyimpanan: 'Ruang Sound Control IFLC Sanctuary',
    statusKondisi: 'Baik',
    qrCodeData: 'AST-2025-001|Behringer X32|Sound Room',
  }
];

const INITIAL_PRESENSI: PresensiRecord[] = [
  {
    id: 'pres-1',
    jemaatId: 'jem-1',
    namaJemaat: 'Pdt. Andreas Hendra, M.Th',
    nij: 'IFLC-2022-0001',
    sektor: 'Sektor 1 - Center',
    waktuCheckIn: '2026-07-26T07:15:00Z',
    kategoriPresensi: 'Ibadah Minggu Sesi 1',
    metode: 'DYNAMIC_QR',
    tanggal: '2026-07-26',
  }
];

const INITIAL_PASTORAL_WARN: EarlyWarningPastoral[] = [
  {
    id: 'warn-1',
    jemaatId: 'jem-7',
    namaJemaat: 'Budi Santoso',
    nij: 'IFLC-2021-0023',
    noWhatsApp: '081899001122',
    sektor: 'Sektor 5 - Timur',
    mingguTidakHadir: 3,
    terakhirHadir: '2026-07-05',
    statusFollowUp: 'BUTUH_PERHATIAN',
    catatanPastoral: 'Tidak tercatat presensi dalam 3 ibadah minggu berturut-turut.',
  }
];

const INITIAL_SERVICES: ServiceSchedule[] = [
  {
    id: 'srv-1',
    tanggal: '2026-08-02',
    waktuMulai: '07:30',
    waktuSelesai: '09:30',
    namaSesi: 'IFLC Sunday Service Sesi 1',
    tema: 'Family Living in God Grace',
    subTema: 'Galatia 5:22-23 - Kesabaran dan Kemurahan',
    pengkhotbah: 'Pdm. Thomas Candra Susento',
    linkLiveStreaming: 'https://youtube.com/live/iflc-20260802-s1',
  }
];

const INITIAL_ASSIGNMENTS: ServantAssignment[] = [
  {
    id: 'assign-1',
    serviceId: 'srv-1',
    namaSesi: 'IFLC Sunday Service Sesi 1',
    tanggal: '2026-08-02',
    waktu: '07:30',
    jemaatId: 'jem-4',
    namaPelayan: 'Grace Nathaniel',
    timKategori: 'Musik',
    role: 'Worship Leader',
    statusKonfirmasi: 'HADIR',
  }
];

const INITIAL_WARTA: WartaDigital[] = [
  {
    id: 'warta-1',
    edisiTanggal: 'Minggu, 02 Agustus 2026',
    judul: 'Warta Jemaat IFLC Edisi No. 31 / VIII / 2026',
    temaMingguan: 'Family Living in God Grace',
    ayatMingguan: 'Tetapi buah Roh ialah: kasih, sukacita, damai sejahtera, kesabaran, kemurahan, kebaikan, kesetiaan, kelemahlembutan, penguasaan diri. (Galatia 5:22-23a)',
    isiRingkasanKhotbah: 'Sebagai keluarga yang hidup dalam Kristus, kita dipanggil untuk membawa dampak sukacita dan damai sejahtera dalam kehidupan bermasyarakat.',
    pengumumanUmum: [
      'Ibadah Doa Keluarga IFLC diadakan setiap hari Rabu pukul 19:00 WIB.',
      'Pendaftaran Baptisan Air edisi Bulan Agustus telah dibuka di Sekretariat IFLC.'
    ],
    dukaCita: [],
    ucapanSyukur: [
      'Ucapan syukur atas Pernikahan Sdr. Kevin & Sdri. Lisa.'
    ],
    posterUrl: 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&q=80&w=800',
    isPublished: true,
  }
];

const INITIAL_NOTIFS: BroadcastNotification[] = [
  {
    id: 'notif-1',
    judul: 'Pengingat Tugas Pelayanan IFLC',
    pesan: 'Shalom Pelayan IFLC, pengingat tugas Ibadah Raya 02 Agustus 2026.',
    channel: 'WHATSAPP',
    waktuKirim: '2026-07-31T08:00:00Z',
    penerimaCount: 18,
    status: 'SENT',
  }
];

// Custom Fetch Wrapper to automatically scope requests with Auth and Tenant headers
const fetch = async (url: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  if (typeof window === 'undefined') {
    return new Response(JSON.stringify({ success: false, error: 'SSR environment' }));
  }

  let user: AdminAccount | null = null;
  try {
    const stored = localStorage.getItem('iflc_web_admin_session');
    if (stored) user = JSON.parse(stored);
  } catch (err) {}

  const selectedCabangId = localStorage.getItem('iflc_selected_cabang_id') || 'cabang_0';

  const headers = new Headers(init?.headers || {});
  if (user) {
    headers.set('x-user-role', user.role || '');
    headers.set('x-user-cabang-id', user.cabangId || 'cabang_0');
  }
  headers.set('x-selected-cabang-id', selectedCabangId);

  return window.fetch(url, {
    ...init,
    headers,
  });
};

export class DataStore {
  private static getItem<T>(key: string, defaultVal: T): T {
    if (typeof window === 'undefined') return defaultVal;
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  private static setItem<T>(key: string, val: T): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(val));
      window.dispatchEvent(new Event('chms_data_updated'));
    } catch (e) {
      console.error('Failed to set localStorage', e);
    }
  }

  static getSelectedCabangId(): string {
    if (typeof window === 'undefined') return 'cabang_0';
    return localStorage.getItem('iflc_selected_cabang_id') || 'cabang_0';
  }

  static setSelectedCabangId(id: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('iflc_selected_cabang_id', id);
    window.dispatchEvent(new Event('chms_data_updated'));
    // Re-sync with MySQL for the selected branch's data scope
    this.syncWithMySQL().catch(() => {});
  }

  static getCabangList(): Cabang[] {
    return this.getItem<Cabang[]>(STORAGE_KEYS.CABANG, INITIAL_CABANG);
  }

  static saveCabang(cabang: Cabang): void {
    const list = this.getCabangList();
    const idx = list.findIndex(c => c.id === cabang.id);
    if (idx >= 0) {
      list[idx] = cabang;
    } else {
      list.push(cabang);
    }
    this.setItem(STORAGE_KEYS.CABANG, list);
    fetch('/api/cabang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cabang),
    }).catch(err => console.error('Failed to sync saveCabang to MySQL:', err));
  }

  static deleteCabang(id: string): void {
    const list = this.getCabangList().filter(c => c.id !== id);
    this.setItem(STORAGE_KEYS.CABANG, list);
    fetch(`/api/cabang?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(err => console.error('Failed to sync deleteCabang to MySQL:', err));
  }

  static async syncWithMySQL(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      // Sync Cabang
      const resCabang = await fetch('/api/cabang');
      const dataCabang = await resCabang.json();
      if (dataCabang.success && Array.isArray(dataCabang.data) && dataCabang.data.length > 0) {
        this.setItem(STORAGE_KEYS.CABANG, dataCabang.data);
      }

      // Sync Jemaat
      const resJemaat = await fetch('/api/jemaat');
      const dataJemaat = await resJemaat.json();
      if (dataJemaat.success && Array.isArray(dataJemaat.data)) {
        this.setItem(STORAGE_KEYS.JEMAAT, dataJemaat.data);
      }

      // Sync Keuangan
      const resKeuangan = await fetch('/api/keuangan');
      const dataKeuangan = await resKeuangan.json();
      if (dataKeuangan.success && Array.isArray(dataKeuangan.data)) {
        this.setItem(STORAGE_KEYS.KEUANGAN, dataKeuangan.data);
      }

      // Sync Aset
      const resAset = await fetch('/api/aset');
      const dataAset = await resAset.json();
      if (dataAset.success && dataAset.data) {
        if (dataAset.data.aset) {
          this.setItem(STORAGE_KEYS.ASET, dataAset.data.aset);
        }
        if (dataAset.data.peminjaman) {
          this.setItem(STORAGE_KEYS.PEMINJAMAN, dataAset.data.peminjaman);
        }
        if (dataAset.data.perbaikan) {
          this.setItem(STORAGE_KEYS.PERBAIKAN, dataAset.data.perbaikan);
        }
        if (dataAset.data.purchaseReq) {
          this.setItem(STORAGE_KEYS.PURCHASE_REQ, dataAset.data.purchaseReq);
        }
      }

      // Sync Admin Users
      const resAdmin = await fetch('/api/admin');
      const dataAdmin = await resAdmin.json();
      if (dataAdmin.success && Array.isArray(dataAdmin.data) && dataAdmin.data.length > 0) {
        this.setItem(STORAGE_KEYS.ADMINS, dataAdmin.data);
      } else if (dataAdmin.success && Array.isArray(dataAdmin.data) && dataAdmin.data.length === 0) {
        // Seed initial admins if database table is empty
        for (const adm of INITIAL_ADMINS) {
          fetch('/api/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(adm),
          }).catch(() => {});
        }
      }

      // Sync Presensi
      const resPresensi = await fetch('/api/presensi');
      const dataPresensi = await resPresensi.json();
      if (dataPresensi.success && Array.isArray(dataPresensi.data)) {
        this.setItem(STORAGE_KEYS.PRESENSI, dataPresensi.data);
      }

      // Sync Pelayan
      const resPelayan = await fetch('/api/pelayan');
      const dataPelayan = await resPelayan.json();
      if (dataPelayan.success && Array.isArray(dataPelayan.data)) {
        this.setItem(STORAGE_KEYS.PELAYAN, dataPelayan.data);
      }
    } catch (e) {
      console.warn('MySQL Sync offline or error:', e);
    }
  }

  static getAdminList(): AdminAccount[] {
    return this.getItem<AdminAccount[]>(STORAGE_KEYS.ADMINS, INITIAL_ADMINS);
  }

  static saveAdmin(admin: AdminAccount): void {
    const list = this.getAdminList();
    const idx = list.findIndex(a => a.id === admin.id);
    if (idx >= 0) {
      list[idx] = admin;
    } else {
      list.unshift(admin);
    }
    this.setItem(STORAGE_KEYS.ADMINS, list);
    fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(admin),
    }).catch(err => console.error('Failed to sync saveAdmin to MySQL:', err));
  }

  static deleteAdmin(id: string): void {
    const list = this.getAdminList().filter(a => a.id !== id);
    this.setItem(STORAGE_KEYS.ADMINS, list);
    fetch(`/api/admin?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(err => console.error('Failed to sync deleteAdmin to MySQL:', err));
  }

  static getJemaatList(): Jemaat[] {
    const list = this.getItem<Jemaat[]>(STORAGE_KEYS.JEMAAT, INITIAL_JEMAAT);
    return list.filter(j => !j.isDeleted);
  }

  static getJemaatWithDeleted(): Jemaat[] {
    return this.getItem<Jemaat[]>(STORAGE_KEYS.JEMAAT, INITIAL_JEMAAT);
  }

  static saveJemaat(jemaat: Jemaat): void {
    const list = this.getJemaatWithDeleted();
    const idx = list.findIndex(j => j.id === jemaat.id);
    if (idx >= 0) {
      list[idx] = jemaat;
    } else {
      list.unshift(jemaat);
    }
    this.setItem(STORAGE_KEYS.JEMAAT, list);
    fetch('/api/jemaat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jemaat),
    }).catch(err => console.error('Failed to sync saveJemaat to MySQL:', err));
  }

  static softDeleteJemaat(id: string): void {
    const list = this.getJemaatWithDeleted();
    const idx = list.findIndex(j => j.id === id);
    if (idx >= 0) {
      list[idx].isDeleted = true;
      this.setItem(STORAGE_KEYS.JEMAAT, list);
      fetch('/api/jemaat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(list[idx]),
      }).catch(err => console.error('Failed to sync softDeleteJemaat to MySQL:', err));
    }
  }

  static generateNIJ(): string {
    const year = new Date().getFullYear();
    const list = this.getJemaatWithDeleted();
    const count = list.length + 1;
    const seq = String(count).padStart(4, '0');
    return `IFLC-${year}-${seq}`;
  }

  static calculateAge(birthDateStr: string): number {
    const birthDate = new Date(birthDateStr);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  static getAgeCategory(birthDateStr: string): AgeCategory {
    const age = this.calculateAge(birthDateStr);
    if (age <= 12) return 'Anak';
    if (age <= 17) return 'Remaja';
    if (age <= 30) return 'Pemuda';
    if (age <= 59) return 'Dewasa';
    return 'Lansia';
  }

  static getKeuanganList(): KeuanganTransaksi[] {
    return this.getItem<KeuanganTransaksi[]>(STORAGE_KEYS.KEUANGAN, INITIAL_KEUANGAN);
  }

  static saveKeuangan(trx: KeuanganTransaksi): void {
    const list = this.getKeuanganList();
    const idx = list.findIndex(t => t.id === trx.id);
    if (idx >= 0) {
      list[idx] = trx;
    } else {
      list.unshift(trx);
    }
    this.setItem(STORAGE_KEYS.KEUANGAN, list);
    fetch('/api/keuangan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trx),
    }).catch(err => console.error('Failed to sync saveKeuangan to MySQL:', err));
  }

  static approveKeuangan(id: string): void {
    const list = this.getKeuanganList();
    const trx = list.find(t => t.id === id);
    if (trx) {
      trx.statusApproval = 'APPROVED';
      this.setItem(STORAGE_KEYS.KEUANGAN, list);
      fetch('/api/keuangan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trx),
      }).catch(err => console.error('Failed to sync approveKeuangan to MySQL:', err));
    }
  }

  static generateKodeTransaksi(): string {
    const year = new Date().getFullYear();
    const list = this.getKeuanganList();
    const count = list.length + 1;
    return `TRX-${year}-${String(count).padStart(4, '0')}`;
  }

  static getAsetList(): AsetInventaris[] {
    return this.getItem<AsetInventaris[]>(STORAGE_KEYS.ASET, INITIAL_ASET);
  }

  static saveAset(aset: AsetInventaris): void {
    const list = this.getAsetList();
    const idx = list.findIndex(a => a.id === aset.id);
    if (idx >= 0) {
      list[idx] = aset;
    } else {
      list.unshift(aset);
    }
    this.setItem(STORAGE_KEYS.ASET, list);
    fetch('/api/aset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SAVE_ASET', item: aset }),
    }).catch(err => console.error('Failed to sync saveAset to MySQL:', err));
  }

  static generateKodeAset(): string {
    const year = new Date().getFullYear();
    const list = this.getAsetList();
    const count = list.length + 1;
    return `AST-${year}-${String(count).padStart(3, '0')}`;
  }

  static getPeminjamanList(): PeminjamanAset[] {
    return this.getItem<PeminjamanAset[]>(STORAGE_KEYS.PEMINJAMAN, []);
  }

  static savePeminjaman(p: PeminjamanAset): void {
    const list = this.getPeminjamanList();
    list.unshift(p);
    this.setItem(STORAGE_KEYS.PEMINJAMAN, list);
    fetch('/api/aset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SAVE_PEMINJAMAN', item: p }),
    }).catch(err => console.error('Failed to sync savePeminjaman to MySQL:', err));
  }

  static getPerbaikanList(): LogPerbaikanAset[] {
    return this.getItem<LogPerbaikanAset[]>(STORAGE_KEYS.PERBAIKAN, []);
  }

  static savePerbaikan(r: LogPerbaikanAset): void {
    const list = this.getPerbaikanList();
    const idx = list.findIndex(item => item.id === r.id);
    if (idx >= 0) {
      list[idx] = r;
    } else {
      list.unshift(r);
    }
    this.setItem(STORAGE_KEYS.PERBAIKAN, list);
    fetch('/api/aset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SAVE_PERBAIKAN', item: r }),
    }).catch(err => console.error('Failed to sync savePerbaikan to MySQL:', err));
  }

  static getPurchaseRequests(): PurchaseRequestAset[] {
    return this.getItem<PurchaseRequestAset[]>(STORAGE_KEYS.PURCHASE_REQ, []);
  }

  static savePurchaseRequest(pr: PurchaseRequestAset): void {
    const list = this.getPurchaseRequests();
    const idx = list.findIndex(p => p.id === pr.id);
    if (idx >= 0) {
      list[idx] = pr;
    } else {
      list.unshift(pr);
    }
    this.setItem(STORAGE_KEYS.PURCHASE_REQ, list);
    fetch('/api/aset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'SAVE_PR', item: pr }),
    }).catch(err => console.error('Failed to sync savePurchaseRequest to MySQL:', err));
  }

  static getPresensiList(): PresensiRecord[] {
    return this.getItem<PresensiRecord[]>(STORAGE_KEYS.PRESENSI, INITIAL_PRESENSI);
  }

  static savePresensi(record: PresensiRecord): void {
    const list = this.getPresensiList();
    list.unshift(record);
    this.setItem(STORAGE_KEYS.PRESENSI, list);
    fetch('/api/presensi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    }).catch(err => console.error('Failed to sync savePresensi to MySQL:', err));
  }

  static getPastoralWarnings(): EarlyWarningPastoral[] {
    return this.getItem<EarlyWarningPastoral[]>(STORAGE_KEYS.PASTORAL_WARN, INITIAL_PASTORAL_WARN);
  }

  static updatePastoralStatus(id: string, status: EarlyWarningPastoral['statusFollowUp'], note?: string): void {
    const list = this.getPastoralWarnings();
    const item = list.find(w => w.id === id);
    if (item) {
      item.statusFollowUp = status;
      if (note) item.catatanPastoral = note;
      this.setItem(STORAGE_KEYS.PASTORAL_WARN, list);
    }
  }

  static getServices(): ServiceSchedule[] {
    return this.getItem<ServiceSchedule[]>(STORAGE_KEYS.SERVICES, INITIAL_SERVICES);
  }

  static saveService(srv: ServiceSchedule): void {
    const list = this.getServices();
    const idx = list.findIndex(s => s.id === srv.id);
    if (idx >= 0) {
      list[idx] = srv;
    } else {
      list.push(srv);
    }
    this.setItem(STORAGE_KEYS.SERVICES, list);
  }

  static getAssignments(): ServantAssignment[] {
    return this.getItem<ServantAssignment[]>(STORAGE_KEYS.ASSIGNMENTS, INITIAL_ASSIGNMENTS);
  }

  static saveAssignment(a: ServantAssignment): void {
    const list = this.getAssignments();
    const idx = list.findIndex(item => item.id === a.id);
    if (idx >= 0) {
      list[idx] = a;
    } else {
      list.push(a);
    }
    this.setItem(STORAGE_KEYS.ASSIGNMENTS, list);
  }

  static checkScheduleConflict(jemaatId: string, date: string, time: string, excludeAssignmentId?: string): boolean {
    const assignments = this.getAssignments();
    return assignments.some(a => 
      a.jemaatId === jemaatId && 
      a.tanggal === date && 
      a.waktu === time && 
      a.id !== excludeAssignmentId
    );
  }

  static getWartaList(): WartaDigital[] {
    return this.getItem<WartaDigital[]>(STORAGE_KEYS.WARTA, INITIAL_WARTA);
  }

  static saveWarta(w: WartaDigital): void {
    const list = this.getWartaList();
    const idx = list.findIndex(item => item.id === w.id);
    if (idx >= 0) {
      list[idx] = w;
    } else {
      list.unshift(w);
    }
    this.setItem(STORAGE_KEYS.WARTA, list);
  }

  static getNotifications(): BroadcastNotification[] {
    return this.getItem<BroadcastNotification[]>(STORAGE_KEYS.NOTIFS, INITIAL_NOTIFS);
  }

  static saveNotification(n: BroadcastNotification): void {
    const list = this.getNotifications();
    const idx = list.findIndex(item => item.id === n.id);
    if (idx >= 0) {
      list[idx] = n;
    } else {
      list.unshift(n);
    }
    this.setItem(STORAGE_KEYS.NOTIFS, list);
  }

  static getUpcomingBirthdays(): Jemaat[] {
    const jemaatList = this.getJemaatList();
    const today = new Date();
    const currentYear = today.getFullYear();

    return jemaatList.filter(j => {
      if (!j.tanggalLahir) return false;
      const bdate = new Date(j.tanggalLahir);
      const nextBdayThisYear = new Date(currentYear, bdate.getMonth(), bdate.getDate());
      
      let diffDays = (nextBdayThisYear.getTime() - today.getTime()) / (1000 * 3600 * 24);
      if (diffDays < -1) {
        const nextBdayNextYear = new Date(currentYear + 1, bdate.getMonth(), bdate.getDate());
        diffDays = (nextBdayNextYear.getTime() - today.getTime()) / (1000 * 3600 * 24);
      }
      
      return diffDays >= -1 && diffDays <= 7;
    });
  }

  static getPelayanList(): Pelayan[] {
    const list = this.getItem<Pelayan[]>(STORAGE_KEYS.PELAYAN, INITIAL_PELAYAN);
    return list.filter(p => !p.isDeleted);
  }

  static getPelayanWithDeleted(): Pelayan[] {
    return this.getItem<Pelayan[]>(STORAGE_KEYS.PELAYAN, INITIAL_PELAYAN);
  }

  static savePelayan(pelayan: Pelayan): void {
    const list = this.getPelayanWithDeleted();
    const idx = list.findIndex(p => p.id === pelayan.id);
    if (idx >= 0) {
      list[idx] = pelayan;
    } else {
      list.unshift(pelayan);
    }
    this.setItem(STORAGE_KEYS.PELAYAN, list);
    fetch('/api/pelayan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pelayan),
    }).catch(err => console.error('Failed to sync savePelayan to MySQL:', err));
  }

  static softDeletePelayan(id: string): void {
    const list = this.getPelayanWithDeleted();
    const idx = list.findIndex(p => p.id === id);
    if (idx >= 0) {
      list[idx].isDeleted = true;
      this.setItem(STORAGE_KEYS.PELAYAN, list);
      fetch('/api/pelayan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(list[idx]),
      }).catch(err => console.error('Failed to sync softDeletePelayan to MySQL:', err));
    }
  }

  static generatePelayanNIJ(): string {
    const year = new Date().getFullYear();
    const list = this.getPelayanWithDeleted();
    const count = list.length + 1;
    const seq = String(count).padStart(4, '0');
    return `PL-${year}-${seq}`;
  }
}

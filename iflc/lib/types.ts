export interface AdminAccount {
  id: string;
  name: string;
  role: string;
  email: string;
  password?: string;
  initials: string;
  noWhatsApp?: string;
  createdAt: string;
  cabangId?: string;
}

export type Gender = 'Pria' | 'Wanita';

export type StatusKeanggotaan = 'Aktif' | 'Pasif' | 'Pindah' | 'Meninggal';

export type StatusPernikahan = 'Lajang' | 'Menikah' | 'Janda/Duda';

export type PosisiKeluarga = 'Kepala Keluarga' | 'Istri' | 'Anak';

export type SektorRayon = 'Sektor 1 - Center' | 'Sektor 2 - Utara' | 'Sektor 3 - Selatan' | 'Sektor 4 - Barat' | 'Sektor 5 - Timur';

export type AgeCategory = 'Anak' | 'Remaja' | 'Pemuda' | 'Dewasa' | 'Lansia';

export interface Jemaat {
  id: string;
  nij: string; // IFLC-2026-0001
  nik: string;
  namaLengkap: string;
  namaPanggilan: string;
  gender: Gender;
  tempatLahir: string;
  tanggalLahir: string; // YYYY-MM-DD
  alamat: string;
  sektor: SektorRayon;
  noWhatsApp: string;
  email: string;
  kontakDarurat: string;
  statusKeanggotaan: StatusKeanggotaan;
  statusPernikahan: StatusPernikahan;
  posisiKeluarga: PosisiKeluarga;
  isBaptisAir: boolean;
  tanggalBaptis?: string;
  tempatBaptis?: string;
  namaPendetaBaptis?: string;
  suratBaptisUrl?: string;
  isSidi: boolean;
  tanggalSidi?: string;
  tempatSidi?: string;
  fotoUrl?: string;
  isDeleted: boolean;
  createdAt: string;
  cabangId?: string;
}

export type TipeTransaksi = 'MASUK' | 'KELUAR';

export type ParentKategori = 'Pemasukan' | 'Pengeluaran';

export type SubKategoriPemasukan = 
  | 'Persembahan Rutin/Mingguan'
  | 'Perpuluhan'
  | 'Pembangunan'
  | 'Donasi/Diakonia'
  | 'Janji Iman'
  | 'Lainnya';

export type SubKategoriPengeluaran = 
  | 'Operasional (Listrik/Air/ATK)'
  | 'Pelayanan/Ibadah'
  | 'Gaji/Kesejahteraan Staff'
  | 'Diakonia'
  | 'Service/Aset';

export type MetodePembayaran = 'Tunai' | 'Bank Transfer' | 'QRIS';

export type ApprovalStatus = 'APPROVED' | 'PENDING' | 'REJECTED';

export interface KeuanganTransaksi {
  id: string;
  kodeTransaksi: string;
  tanggal: string; // YYYY-MM-DD
  tipe: TipeTransaksi;
  parentKategori: ParentKategori;
  subKategori: SubKategoriPemasukan | SubKategoriPengeluaran;
  nominal: number;
  metodePembayaran: MetodePembayaran;
  keterangan: string;
  attributionJemaatId?: string;
  buktiNotaUrl?: string;
  statusApproval: ApprovalStatus;
  sessioIbadahName?: string; // e.g. "Ibadah Raya Sesi 1 - 03 Aug"
  createdAt: string;
  cabangId?: string;
}

export type StatusKondisiAset = 'Baik' | 'Perlu Perbaikan' | 'Rusak Berat' | 'Dipinjam';

export interface AsetInventaris {
  id: string;
  kodeAset: string; // AST-2026-001
  namaBarang: string;
  merek: string;
  kategori: 'Aset Tetap' | 'Alat Musik' | 'Perlengkapan Ibadah' | 'Perabotan' | 'Multimedia & Sound';
  spesifikasi: string;
  tanggalPembelian: string;
  hargaPerolehan: number;
  lokasiPenyimpanan: string;
  statusKondisi: StatusKondisiAset;
  qrCodeData: string;
  cabangId?: string;
}

export interface PeminjamanAset {
  id: string;
  asetId: string;
  kodeAset: string;
  namaBarang: string;
  namaPeminjam: string;
  noWhatsAppPeminjam: string;
  tanggalPinjam: string;
  rencanaKembali: string;
  tanggalKembaliActual?: string;
  status: 'DIPINJAM' | 'DIKEMBALIKAN' | 'TERLAMBAT';
  catatanKondisiKembali?: string;
  cabangId?: string;
}

export interface LogPerbaikanAset {
  id: string;
  asetId: string;
  kodeAset: string;
  namaBarang: string;
  tanggalPerbaikan: string;
  deskripsiMasalah: string;
  biaya: number;
  vendorPerbaikan: string;
  status: 'DALAM_PROSES' | 'SELESAI';
  linkedKasTransaksiId?: string;
  cabangId?: string;
}

export interface PurchaseRequestAset {
  id: string;
  namaBarang: string;
  kategori: string;
  jumlah: number;
  estimasiHarga: number;
  alasanPengajuan: string;
  pemohon: string;
  tanggalPengajuan: string;
  statusApproval: ApprovalStatus;
  disetujuiOleh?: string;
  cabangId?: string;
}

export type AttendanceCategory = 'Ibadah Minggu Sesi 1' | 'Ibadah Minggu Sesi 2' | 'Ibadah Youth' | 'Sekolah Minggu' | 'Komsel' | 'Event Special';

export interface PresensiRecord {
  id: string;
  jemaatId: string;
  namaJemaat: string;
  nij: string;
  sektor: string;
  waktuCheckIn: string; // ISO String
  kategoriPresensi: AttendanceCategory;
  metode: 'DYNAMIC_QR' | 'STATIC_EVENT_QR' | 'MANUAL_NIJ';
  tanggal: string; // YYYY-MM-DD
  cabangId?: string;
}

export interface EarlyWarningPastoral {
  id: string;
  jemaatId: string;
  namaJemaat: string;
  nij: string;
  noWhatsApp: string;
  sektor: string;
  mingguTidakHadir: number; // e.g. 3
  terakhirHadir: string; // YYYY-MM-DD
  statusFollowUp: 'BUTUH_PERHATIAN' | 'DIHUBUNGI' | 'DIKUNJUNGI' | 'SELESAI';
  catatanPastoral?: string;
  cabangId?: string;
}

export interface ServiceSchedule {
  id: string;
  tanggal: string; // YYYY-MM-DD
  waktuMulai: string; // 08:00
  waktuSelesai: string; // 10:00
  namaSesi: string; // e.g. Ibadah Raya 1
  tema: string;
  subTema: string;
  pengkhotbah: string;
  linkLiveStreaming: string;
  cabangId?: string;
}

export type TeamCategory = 'Musik' | 'Multimedia' | 'Usher';

export type DutyRole = 
  | 'Worship Leader' 
  | 'Singer' 
  | 'Pianis' 
  | 'Gitaris' 
  | 'Bassis' 
  | 'Drummer'
  | 'Operator Sound'
  | 'Operator Slide/ProPresenter'
  | 'Tim Kamera'
  | 'Penerima Tamu'
  | 'Petugas Kolekte'
  | 'Pendoa Konseling';

export interface ServantAssignment {
  id: string;
  serviceId: string;
  namaSesi: string;
  tanggal: string;
  waktu: string;
  jemaatId: string;
  namaPelayan: string;
  timKategori: TeamCategory;
  role: DutyRole;
  statusKonfirmasi: 'PENDING' | 'HADIR' | 'HALANGAN';
  pengajuanTukarDenganId?: string;
  catatanHalangan?: string;
  cabangId?: string;
}

export interface WartaDigital {
  id: string;
  edisiTanggal: string; // e.g. Minggu, 02 Agustus 2026
  judul: string;
  temaMingguan: string;
  ayatMingguan: string;
  isiRingkasanKhotbah: string;
  pengumumanUmum: string[];
  dukaCita: string[];
  ucapanSyukur: string[];
  posterUrl?: string;
  pdfDownloadUrl?: string;
  isPublished: boolean;
  cabangId?: string;
}

export interface BroadcastNotification {
  id: string;
  judul: string;
  pesan: string;
  channel: 'WHATSAPP' | 'WEB_PUSH' | 'EMAIL' | 'ALL';
  waktuKirim: string;
  penerimaCount: number;
  status: 'SENT' | 'SCHEDULED';
  cabangId?: string;
}

export interface Cabang {
  id: string;
  kodeCabang: string;
  namaCabang: string;
  alamat?: string;
  isPusat: boolean;
}

export type TimPelayanan = 'Musik' | 'Multimedia' | 'Diakonia' | 'Usher' | 'Hospitality' | 'Perlengkapan' | 'Lighting';

export type RolePelayanan = 'HEAD_PIC' | 'PIC' | 'MEMBER';

export interface Pelayan {
  id: string;
  nij: string;
  nik: string;
  namaLengkap: string;
  namaPanggilan: string;
  gender: Gender;
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  noWhatsApp: string;
  email: string;
  kontakDarurat: string;
  statusKeanggotaan: StatusKeanggotaan;
  statusPernikahan: StatusPernikahan;
  posisiKeluarga: PosisiKeluarga | 'Anggota';
  isBaptisAir: boolean;
  tanggalBaptis?: string;
  tempatBaptis?: string;
  namaPendetaBaptis?: string;
  fotoUrl?: string;
  isDeleted: boolean;
  createdAt: string;
  cabangId?: string;
  
  // Pelayanan fields
  timPelayanan: TimPelayanan;
  rolePelayanan: RolePelayanan;
}

export type { AdminModule } from './permissions';



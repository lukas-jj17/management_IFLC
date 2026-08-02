'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  FileSpreadsheet, 
  FileText, 
  Trash2, 
  Edit3, 
  X
} from 'lucide-react';
import { DataStore } from '@/lib/data-store';
import { ExcelExporter } from '@/lib/excel-exporter';
import { PDFExporter } from '@/lib/pdf-exporter';
import { Jemaat, Gender, StatusKeanggotaan, StatusPernikahan, PosisiKeluarga, SektorRayon } from '@/lib/types';

export const JemaatManagement: React.FC = () => {
  const [jemaatList, setJemaatList] = useState<Jemaat[]>([]);
  const [search, setSearch] = useState('');
  const [selectedBaptis, setSelectedBaptis] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState<Partial<Jemaat>>({
    namaLengkap: '',
    namaPanggilan: '',
    nik: '',
    gender: 'Pria',
    tempatLahir: '',
    tanggalLahir: '1995-01-01',
    alamat: '',
    sektor: 'Sektor 1 - Center',
    noWhatsApp: '',
    email: '',
    kontakDarurat: '',
    statusKeanggotaan: 'Aktif',
    statusPernikahan: 'Lajang',
    posisiKeluarga: 'Kepala Keluarga',
    isBaptisAir: false,
    tanggalBaptis: '',
    tempatBaptis: '',
    namaPendetaBaptis: '',
    isSidi: false,
    tanggalSidi: '',
    fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    cabangId: 'cabang_0',
  });

  const loadData = () => {
    setJemaatList(DataStore.getJemaatList());
  };

  useEffect(() => {
    loadData();
    window.addEventListener('chms_data_updated', loadData);
    return () => window.removeEventListener('chms_data_updated', loadData);
  }, []);

  const filteredList = jemaatList.filter(j => {
    const matchSearch = 
      j.namaLengkap.toLowerCase().includes(search.toLowerCase()) ||
      j.nij.toLowerCase().includes(search.toLowerCase()) ||
      j.noWhatsApp.includes(search);

    const matchBaptis = selectedBaptis === 'ALL' || (selectedBaptis === 'BAPTIS' ? j.isBaptisAir : !j.isBaptisAir);
    const matchGender = selectedGender === 'ALL' || j.gender === selectedGender;
    const matchStatus = selectedStatus === 'ALL' || j.statusKeanggotaan === selectedStatus;

    return matchSearch && matchBaptis && matchGender && matchStatus;
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    const activeCabangId = DataStore.getSelectedCabangId();
    setFormData({
      namaLengkap: '',
      namaPanggilan: '',
      nik: '',
      gender: 'Pria',
      tempatLahir: '',
      tanggalLahir: '1995-01-01',
      alamat: '',
      sektor: 'Sektor 1 - Center',
      noWhatsApp: '',
      email: '',
      kontakDarurat: '',
      statusKeanggotaan: 'Aktif',
      statusPernikahan: 'Lajang',
      posisiKeluarga: 'Kepala Keluarga',
      isBaptisAir: false,
      tanggalBaptis: '',
      tempatBaptis: '',
      namaPendetaBaptis: '',
      isSidi: false,
      tanggalSidi: '',
      fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      cabangId: activeCabangId === 'all' ? 'cabang_0' : activeCabangId,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Jemaat) => {
    setEditingId(item.id);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleSoftDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data jemaat ini? (Soft Delete)')) {
      DataStore.softDeleteJemaat(id);
      loadData();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrUpdated: Jemaat = {
      id: editingId || `jem-${Date.now()}`,
      nij: editingId ? (formData.nij || DataStore.generateNIJ()) : DataStore.generateNIJ(),
      nik: formData.nik || '3171000000000000',
      namaLengkap: formData.namaLengkap || 'Jemaat Baru',
      namaPanggilan: formData.namaPanggilan || formData.namaLengkap?.split(' ')[0] || 'Member',
      gender: (formData.gender as Gender) || 'Pria',
      tempatLahir: formData.tempatLahir || 'Jakarta',
      tanggalLahir: formData.tanggalLahir || '1995-01-01',
      alamat: formData.alamat || 'Alamat Jemaat',
      sektor: (formData.sektor as SektorRayon) || 'Sektor 1 - Center',
      noWhatsApp: formData.noWhatsApp || '081200000000',
      email: formData.email || 'jemaat@iflc.org',
      kontakDarurat: formData.kontakDarurat || '081200000001',
      statusKeanggotaan: (formData.statusKeanggotaan as StatusKeanggotaan) || 'Aktif',
      statusPernikahan: (formData.statusPernikahan as StatusPernikahan) || 'Lajang',
      posisiKeluarga: (formData.posisiKeluarga as PosisiKeluarga) || 'Kepala Keluarga',
      isBaptisAir: formData.isBaptisAir || false,
      tanggalBaptis: formData.tanggalBaptis || '',
      tempatBaptis: formData.tempatBaptis || '',
      namaPendetaBaptis: formData.namaPendetaBaptis || '',
      isSidi: false,
      tanggalSidi: '',
      fotoUrl: formData.fotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      isDeleted: false,
      createdAt: formData.createdAt || new Date().toISOString(),
      cabangId: formData.cabangId || 'cabang_0',
    };

    DataStore.saveJemaat(newOrUpdated);
    setIsModalOpen(false);
    loadData();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span>Manajemen Master Data Jemaat</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Total {filteredList.length} Jemaat Terdaftar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => ExcelExporter.exportJemaatToExcel(filteredList)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => PDFExporter.exportJemaatPDF(filteredList)}
            className="flex items-center space-x-1.5 px-3 py-2 text-xs font-bold rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Input Jemaat Baru</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative col-span-1 sm:col-span-2">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-blue-500" />
            <input
              type="text"
              placeholder="Cari Nama, NIJ, atau No WA..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <select
            value={selectedBaptis}
            onChange={(e) => setSelectedBaptis(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Status Baptis</option>
            <option value="BAPTIS">Sudah Baptis Air</option>
            <option value="BELUM">Belum Baptis Air</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <option value="ALL">Semua Status Keanggotaan</option>
            <option value="Aktif">Aktif</option>
            <option value="Pasif">Pasif</option>
            <option value="Pindah">Pindah</option>
            <option value="Meninggal">Meninggal</option>
          </select>
        </div>
      </div>

      {/* Clean Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1100px]">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr className="whitespace-nowrap">
                <th className="p-3.5 pl-4 w-12">Foto</th>
                <th className="p-3.5">NIJ</th>
                <th className="p-3.5">NIK</th>
                <th className="p-3.5">Nama Lengkap</th>
                <th className="p-3.5">No. WhatsApp</th>
                <th className="p-3.5">Cabang</th>
                <th className="p-3.5">Usia &amp; Gender</th>
                <th className="p-3.5">Baptis Air</th>
                <th className="p-3.5">Status Member</th>
                <th className="p-3.5 text-right pr-4">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.map((item) => {
                const age = DataStore.calculateAge(item.tanggalLahir);
                const ageCat = DataStore.getAgeCategory(item.tanggalLahir);

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors whitespace-nowrap">
                    <td className="p-3.5 pl-4">
                      <img
                        src={item.fotoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}
                        alt={item.namaLengkap}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-sm"
                      />
                    </td>
                    <td className="p-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {item.nij}
                    </td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-400">
                      {item.nik}
                    </td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                      {item.namaLengkap}
                    </td>
                    <td className="p-3.5 text-slate-700 dark:text-slate-300">
                      {item.noWhatsApp}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-block px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                        📍 {(() => {
                          const cList = DataStore.getCabangList();
                          const found = cList.find(c => c.id === item.cabangId);
                          return found ? found.namaCabang : 'IFLC Pusat';
                        })()}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold text-slate-900 dark:text-white">{age} Thn</span>
                      <span className="ml-1.5 px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {ageCat} ({item.gender})
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center space-x-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.isBaptisAir ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        <span className="font-medium">{item.isBaptisAir ? 'Sudah' : 'Belum'}</span>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.statusKeanggotaan === 'Aktif'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {item.statusKeanggotaan}
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-4 space-x-1">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
                        title="Edit Data"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleSoftDelete(item.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                        title="Soft Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Single Layout Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Jemaat' : 'Input Jemaat Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
              {/* Section 1: Informasi Pribadi */}
              <div className="space-y-3">
                <h4 className="font-bold text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-800 pb-1 uppercase tracking-wider text-[10px]">
                  1. Informasi Pribadi
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      value={formData.namaLengkap}
                      onChange={(e) => setFormData({ ...formData, namaLengkap: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Nama Panggilan</label>
                    <input
                      type="text"
                      value={formData.namaPanggilan || ''}
                      onChange={(e) => setFormData({ ...formData, namaPanggilan: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">NIK (16 Digit)</label>
                    <input
                      type="text"
                      maxLength={16}
                      value={formData.nik || ''}
                      onChange={(e) => setFormData({ ...formData, nik: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Jenis Kelamin</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    >
                      <option value="Pria">Pria</option>
                      <option value="Wanita">Wanita</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Tempat Lahir</label>
                    <input
                      type="text"
                      value={formData.tempatLahir || ''}
                      onChange={(e) => setFormData({ ...formData, tempatLahir: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Tanggal Lahir</label>
                    <input
                      type="date"
                      value={formData.tanggalLahir}
                      onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Status Pernikahan</label>
                    <select
                      value={formData.statusPernikahan || 'Lajang'}
                      onChange={(e) => setFormData({ ...formData, statusPernikahan: e.target.value as StatusPernikahan })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    >
                      <option value="Lajang">Lajang</option>
                      <option value="Menikah">Menikah</option>
                      <option value="Duda/Janda">Duda/Janda</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Posisi Keluarga</label>
                    <select
                      value={formData.posisiKeluarga || 'Anggota'}
                      onChange={(e) => setFormData({ ...formData, posisiKeluarga: e.target.value as PosisiKeluarga })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    >
                      <option value="Kepala Keluarga">Kepala Keluarga</option>
                      <option value="Istri">Istri</option>
                      <option value="Anak">Anak</option>
                      <option value="Anggota">Anggota</option>
                    </select>
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-semibold mb-1">Foto Profil URL</label>
                    <input
                      type="text"
                      value={formData.fotoUrl || ''}
                      onChange={(e) => setFormData({ ...formData, fotoUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Kontak & Penempatan */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-800 pb-1 uppercase tracking-wider text-[10px]">
                  2. Kontak &amp; Penempatan Cabang
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">No. WhatsApp *</label>
                    <input
                      type="text"
                      required
                      value={formData.noWhatsApp}
                      onChange={(e) => setFormData({ ...formData, noWhatsApp: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-semibold mb-1">Alamat Lengkap</label>
                    <textarea
                      value={formData.alamat || ''}
                      onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                      rows={2}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Kontak Darurat (Nama &amp; WA)</label>
                    <input
                      type="text"
                      value={formData.kontakDarurat || ''}
                      onChange={(e) => setFormData({ ...formData, kontakDarurat: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Status Keanggotaan</label>
                    <select
                      value={formData.statusKeanggotaan || 'Aktif'}
                      onChange={(e) => setFormData({ ...formData, statusKeanggotaan: e.target.value as StatusKeanggotaan })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Pasif">Pasif</option>
                      <option value="Pindah">Pindah</option>
                      <option value="Meninggal">Meninggal</option>
                    </select>
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <label className="block font-semibold mb-1">Penempatan Cabang Jemaat *</label>
                    <select
                      value={formData.cabangId || 'cabang_0'}
                      onChange={(e) => setFormData({ ...formData, cabangId: e.target.value })}
                      className="w-full p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-100 font-bold"
                    >
                      {DataStore.getCabangList().map(c => (
                        <option key={c.id} value={c.id}>{c.namaCabang}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Sakramen Baptis */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-blue-600 dark:text-blue-400 border-b border-slate-100 dark:border-slate-800 pb-1 uppercase tracking-wider text-[10px]">
                  3. Sakramen Baptis
                </h4>
                <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 space-y-3">
                  <label className="flex items-center space-x-2 font-bold text-blue-900 dark:text-blue-200">
                    <input
                      type="checkbox"
                      checked={formData.isBaptisAir}
                      onChange={(e) => setFormData({ ...formData, isBaptisAir: e.target.checked })}
                      className="w-4 h-4 rounded text-blue-600"
                    />
                    <span>Sudah Baptis Air</span>
                  </label>

                  {formData.isBaptisAir && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-blue-100/50 dark:border-blue-900/30">
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Tanggal Baptis</label>
                        <input
                          type="date"
                          value={formData.tanggalBaptis || ''}
                          onChange={(e) => setFormData({ ...formData, tanggalBaptis: e.target.value })}
                          className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Tempat Baptis</label>
                        <input
                          type="text"
                          value={formData.tempatBaptis || ''}
                          onChange={(e) => setFormData({ ...formData, tempatBaptis: e.target.value })}
                          className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Pendeta Baptis</label>
                        <input
                          type="text"
                          value={formData.namaPendetaBaptis || ''}
                          onChange={(e) => setFormData({ ...formData, namaPendetaBaptis: e.target.value })}
                          className="w-full p-2 rounded-lg border bg-white dark:bg-slate-800 text-slate-850 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-md transition-all active:scale-95"
                >
                  Simpan Data Jemaat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


import jsPDF from 'jspdf';
import { Jemaat, KeuanganTransaksi, AsetInventaris, WartaDigital } from './types';

export class PDFExporter {
  private static addKopSurat(doc: jsPDF, title: string) {
    // Top Border Accent
    doc.setFillColor(30, 58, 138); // Deep Navy
    doc.rect(0, 0, 210, 6, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text("IFLC (INTERNATIONAL FATHER'S LOVE CHURCH)", 105, 18, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Sekretariat: Jl. Boulevard Raya No. 45, Kelapa Gading, Jakarta Utara 14240', 105, 24, { align: 'center' });
    doc.text('Telp: (021) 555-7890 | Email: sekretariat@iflc.org | Web: iflc.org', 105, 29, { align: 'center' });

    // Double Line Divider
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(1);
    doc.line(15, 33, 195, 33);
    doc.setLineWidth(0.3);
    doc.line(15, 34.5, 195, 34.5);

    // Document Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(title.toUpperCase(), 105, 43, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const dateStr = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    doc.text(`Dicetak pada: ${dateStr}`, 105, 48, { align: 'center' });
  }

  private static addSignatureBlock(doc: jsPDF, startY: number) {
    const y = Math.min(startY + 15, 250);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);

    doc.text('Jakarta, ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }), 145, y);
    doc.text('Mengetahui / Menyetujui,', 25, y + 6);
    doc.text('Dibuat oleh,', 145, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.text('Pdm. Thomas Candra Susento', 25, y + 30);
    doc.setFont('helvetica', 'normal');
    doc.text('Gembala Sidang IFLC', 25, y + 35);

    doc.setFont('helvetica', 'bold');
    doc.text('Sekretariat / Bendahara', 145, y + 30);
    doc.setFont('helvetica', 'normal');
    doc.text('Tim Pengurus IFLC', 145, y + 35);
  }

  static exportJemaatPDF(list: Jemaat[]): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    this.addKopSurat(doc, 'Laporan Data Rekapitulasi Jemaat');

    let startY = 56;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, startY, 180, 7, 'F');
    doc.setTextColor(30, 41, 59);

    doc.text('NO', 18, startY + 5);
    doc.text('NIJ', 28, startY + 5);
    doc.text('NAMA LENGKAP', 58, startY + 5);
    doc.text('GENDER', 108, startY + 5);
    doc.text('SEKTOR', 125, startY + 5);
    doc.text('BAPTIS', 160, startY + 5);
    doc.text('SIDI', 178, startY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    startY += 8;

    list.slice(0, 22).forEach((item, index) => {
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, startY - 3.5, 180, 6, 'F');
      }
      doc.text(`${index + 1}`, 18, startY);
      doc.text(item.nij, 28, startY);
      doc.text(item.namaLengkap.substring(0, 25), 58, startY);
      doc.text(item.gender, 108, startY);
      doc.text(item.sektor.substring(0, 18), 125, startY);
      doc.text(item.isBaptisAir ? 'Sudah' : 'Belum', 160, startY);
      doc.text(item.isSidi ? 'Sudah' : 'Belum', 178, startY);
      startY += 6.5;
    });

    this.addSignatureBlock(doc, startY);
    doc.save(`Laporan_Jemaat_IFLC_${new Date().toISOString().substring(0, 10)}.pdf`);
  }

  static exportKeuanganPDF(list: KeuanganTransaksi[]): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    this.addKopSurat(doc, 'Laporan Arus Kas Keuangan IFLC');

    let startY = 56;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, startY, 180, 7, 'F');
    doc.setTextColor(30, 41, 59);

    doc.text('KODE', 18, startY + 5);
    doc.text('TANGGAL', 48, startY + 5);
    doc.text('TIPE', 70, startY + 5);
    doc.text('KATEGORI', 85, startY + 5);
    doc.text('METODE', 135, startY + 5);
    doc.text('NOMINAL (RP)', 160, startY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    startY += 8;

    let totalMasuk = 0;
    let totalKeluar = 0;

    list.slice(0, 22).forEach((item, index) => {
      if (item.tipe === 'MASUK') totalMasuk += item.nominal;
      if (item.tipe === 'KELUAR') totalKeluar += item.nominal;

      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, startY - 3.5, 180, 6, 'F');
      }
      doc.text(item.kodeTransaksi, 18, startY);
      doc.text(item.tanggal, 48, startY);
      doc.text(item.tipe, 70, startY);
      doc.text(item.subKategori.substring(0, 24), 85, startY);
      doc.text(item.metodePembayaran, 135, startY);
      doc.text(item.nominal.toLocaleString('id-ID'), 160, startY);
      startY += 6.5;
    });

    doc.setLineWidth(0.5);
    doc.line(15, startY, 195, startY);
    startY += 5;

    doc.setFont('helvetica', 'bold');
    doc.text(`Total Pemasukan: Rp ${totalMasuk.toLocaleString('id-ID')}`, 15, startY);
    doc.text(`Total Pengeluaran: Rp ${totalKeluar.toLocaleString('id-ID')}`, 85, startY);
    doc.text(`Saldo Kas Net: Rp ${(totalMasuk - totalKeluar).toLocaleString('id-ID')}`, 145, startY);

    this.addSignatureBlock(doc, startY + 10);
    doc.save(`Laporan_Keuangan_IFLC_${new Date().toISOString().substring(0, 10)}.pdf`);
  }

  static exportAsetPDF(list: AsetInventaris[]): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    this.addKopSurat(doc, 'Laporan Daftar Inventaris & Aset IFLC');

    let startY = 56;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setFillColor(241, 245, 249);
    doc.rect(15, startY, 180, 7, 'F');
    doc.setTextColor(30, 41, 59);

    doc.text('KODE ASET', 18, startY + 5);
    doc.text('NAMA BARANG', 45, startY + 5);
    doc.text('KATEGORI', 100, startY + 5);
    doc.text('LOKASI', 135, startY + 5);
    doc.text('KONDISI', 170, startY + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    startY += 8;

    list.slice(0, 22).forEach((item, index) => {
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, startY - 3.5, 180, 6, 'F');
      }
      doc.text(item.kodeAset, 18, startY);
      doc.text(item.namaBarang.substring(0, 28), 45, startY);
      doc.text(item.kategori, 100, startY);
      doc.text(item.lokasiPenyimpanan.substring(0, 20), 135, startY);
      doc.text(item.statusKondisi, 170, startY);
      startY += 6.5;
    });

    this.addSignatureBlock(doc, startY);
    doc.save(`Laporan_Aset_IFLC_${new Date().toISOString().substring(0, 10)}.pdf`);
  }

  static exportWartaPDF(warta: WartaDigital): void {
    const doc = new jsPDF('p', 'mm', 'a4');
    this.addKopSurat(doc, warta.judul || 'WARTA MINGGUAN IFLC');

    let startY = 58;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text(`Edisi: ${warta.edisiTanggal}`, 15, startY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    startY += 8;
    doc.text(`Tema Mingguan: ${warta.temaMingguan}`, 15, startY);

    startY += 8;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const splitVerse = doc.splitTextToSize(`"${warta.ayatMingguan}"`, 180);
    doc.text(splitVerse, 15, startY);

    startY += (splitVerse.length * 5) + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text('RINGKASAN KHOTBAH:', 15, startY);

    startY += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    const splitSermon = doc.splitTextToSize(warta.isiRingkasanKhotbah, 180);
    doc.text(splitSermon, 15, startY);

    startY += (splitSermon.length * 5) + 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text('PENGUMUMAN GEREJA:', 15, startY);

    startY += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    warta.pengumumanUmum.forEach((p, idx) => {
      doc.text(`${idx + 1}. ${p}`, 15, startY);
      startY += 6;
    });

    if (warta.ucapanSyukur && warta.ucapanSyukur.length > 0) {
      startY += 4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(16, 185, 129); // Emerald
      doc.text('BERITA UCAPAN SYUKUR:', 15, startY);
      startY += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      warta.ucapanSyukur.forEach(s => {
        doc.text(`• ${s}`, 15, startY);
        startY += 6;
      });
    }

    this.addSignatureBlock(doc, startY + 6);
    doc.save(`Warta_GBI_IFLC_${warta.edisiTanggal.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  }
}

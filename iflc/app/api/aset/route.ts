import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

export async function GET(req: Request) {
  try {
    const scope = getAuthScope(req);
    const aset = await query(`SELECT *, cabang_id AS cabangId FROM aset_inventaris WHERE ${scope.sqlFilter}`, scope.sqlParams);
    const peminjaman = await query(`SELECT *, cabang_id AS cabangId FROM peminjaman_aset WHERE ${scope.sqlFilter}`, scope.sqlParams);
    const perbaikan = await query(`SELECT *, cabang_id AS cabangId FROM log_perbaikan_aset WHERE ${scope.sqlFilter}`, scope.sqlParams);
    const purchaseReq = await query(`SELECT *, cabang_id AS cabangId FROM purchase_request_aset WHERE ${scope.sqlFilter}`, scope.sqlParams);

    return NextResponse.json({
      success: true,
      data: {
        aset: aset.map((r: any) => ({ ...r, hargaPerolehan: Number(r.hargaPerolehan), tanggalPembelian: r.tanggalPembelian ? String(r.tanggalPembelian).substring(0, 10) : '' })),
        peminjaman: peminjaman.map((r: any) => ({ ...r, tanggalPinjam: r.tanggalPinjam ? String(r.tanggalPinjam).substring(0, 10) : '', rencanaKembali: r.rencanaKembali ? String(r.rencanaKembali).substring(0, 10) : '' })),
        perbaikan: perbaikan.map((r: any) => ({ ...r, biaya: Number(r.biaya), tanggalPerbaikan: r.tanggalPerbaikan ? String(r.tanggalPerbaikan).substring(0, 10) : '' })),
        purchaseReq: purchaseReq.map((r: any) => ({ ...r, estimasiHarga: Number(r.estimasiHarga), tanggalPengajuan: r.tanggalPengajuan ? String(r.tanggalPengajuan).substring(0, 10) : '' })),
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const scope = getAuthScope(req);
    const { action, item } = await req.json();

    const targetCabangId = scope.isGlobal ? (item.cabangId || 'cabang_0') : scope.userCabangId;

    if (action === 'SAVE_ASET') {
      const sql = `
        INSERT INTO aset_inventaris (
          id, kodeAset, namaBarang, merek, kategori, spesifikasi, tanggalPembelian,
          hargaPerolehan, lokasiPenyimpanan, statusKondisi, qrCodeData, cabang_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          kodeAset=VALUES(kodeAset), namaBarang=VALUES(namaBarang), merek=VALUES(merek),
          kategori=VALUES(kategori), spesifikasi=VALUES(spesifikasi), tanggalPembelian=VALUES(tanggalPembelian),
          hargaPerolehan=VALUES(hargaPerolehan), lokasiPenyimpanan=VALUES(lokasiPenyimpanan),
          statusKondisi=VALUES(statusKondisi), qrCodeData=VALUES(qrCodeData), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [
        item.id, item.kodeAset, item.namaBarang, item.merek, item.kategori,
        item.spesifikasi, item.tanggalPembelian, item.hargaPerolehan,
        item.lokasiPenyimpanan, item.statusKondisi, item.qrCodeData, targetCabangId
      ]);
    } else if (action === 'SAVE_PEMINJAMAN') {
      const sql = `
        INSERT INTO peminjaman_aset (
          id, asetId, kodeAset, namaBarang, namaPeminjam, noWhatsAppPeminjam,
          tanggalPinjam, rencanaKembali, tanggalKembaliActual, status, catatanKondisiKembali, cabang_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          status=VALUES(status), tanggalKembaliActual=VALUES(tanggalKembaliActual),
          catatanKondisiKembali=VALUES(catatanKondisiKembali), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [
        item.id, item.asetId, item.kodeAset, item.namaBarang, item.namaPeminjam,
        item.noWhatsAppPeminjam, item.tanggalPinjam, item.rencanaKembali,
        item.tanggalKembaliActual || null, item.status, item.catatanKondisiKembali || null, targetCabangId
      ]);
    } else if (action === 'SAVE_PERBAIKAN') {
      const sql = `
        INSERT INTO log_perbaikan_aset (
          id, asetId, kodeAset, namaBarang, tanggalPerbaikan, deskripsiMasalah,
          biaya, vendorPerbaikan, status, linkedKasTransaksiId, cabang_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          status=VALUES(status), biaya=VALUES(biaya), vendorPerbaikan=VALUES(vendorPerbaikan),
          deskripsiMasalah=VALUES(deskripsiMasalah), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [
        item.id, item.asetId, item.kodeAset, item.namaBarang, item.tanggalPerbaikan,
        item.deskripsiMasalah, item.biaya, item.vendorPerbaikan, item.status,
        item.linkedKasTransaksiId || null, targetCabangId
      ]);
    } else if (action === 'SAVE_PR') {
      const sql = `
        INSERT INTO purchase_request_aset (
          id, namaBarang, kategori, jumlah, estimasiHarga, alasanPengajuan,
          pemohon, tanggalPengajuan, statusApproval, disetujuiOleh, cabang_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          statusApproval=VALUES(statusApproval), disetujuiOleh=VALUES(disetujuiOleh), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [
        item.id, item.namaBarang, item.kategori, item.jumlah, item.estimasiHarga,
        item.alasanPengajuan, item.pemohon, item.tanggalPengajuan, item.statusApproval,
        item.disetujuiOleh || null, targetCabangId
      ]);
    }

    return NextResponse.json({ success: true, message: 'Aset data saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

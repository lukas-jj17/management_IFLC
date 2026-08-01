import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

export async function GET(req: Request) {
  try {
    const scope = getAuthScope(req);
    const rows = await query(`SELECT *, cabang_id AS cabangId FROM keuangan_transaksi WHERE ${scope.sqlFilter} ORDER BY tanggal DESC`, scope.sqlParams);
    const formatted = rows.map((r: any) => ({
      ...r,
      nominal: Number(r.nominal),
      tanggal: r.tanggal ? String(r.tanggal).substring(0, 10) : '',
    }));
    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const scope = getAuthScope(req);
    const body = await req.json();
    const {
      id, kodeTransaksi, tanggal, tipe, parentKategori, subKategori, nominal,
      metodePembayaran, keterangan, attributionJemaatId, buktiNotaUrl, statusApproval,
      sessioIbadahName, createdAt, cabangId
    } = body;

    const targetCabangId = scope.isGlobal ? (cabangId || 'cabang_0') : scope.userCabangId;

    const sql = `
      INSERT INTO keuangan_transaksi (
        id, kodeTransaksi, tanggal, tipe, parentKategori, subKategori, nominal,
        metodePembayaran, keterangan, attributionJemaatId, buktiNotaUrl, statusApproval,
        sessioIbadahName, createdAt, cabang_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        kodeTransaksi=VALUES(kodeTransaksi), tanggal=VALUES(tanggal), tipe=VALUES(tipe),
        parentKategori=VALUES(parentKategori), subKategori=VALUES(subKategori), nominal=VALUES(nominal),
        metodePembayaran=VALUES(metodePembayaran), keterangan=VALUES(keterangan),
        attributionJemaatId=VALUES(attributionJemaatId), buktiNotaUrl=VALUES(buktiNotaUrl),
        statusApproval=VALUES(statusApproval), sessioIbadahName=VALUES(sessioIbadahName),
        cabang_id=VALUES(cabang_id)
    `;

    await query(sql, [
      id, kodeTransaksi, tanggal, tipe, parentKategori, subKategori, nominal,
      metodePembayaran, keterangan, attributionJemaatId || null, buktiNotaUrl || null,
      statusApproval, sessioIbadahName || null, createdAt || new Date(), targetCabangId
    ]);

    return NextResponse.json({ success: true, message: 'Keuangan saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

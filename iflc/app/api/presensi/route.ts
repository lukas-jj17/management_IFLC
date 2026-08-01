import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

export async function GET(req: Request) {
  try {
    const scope = getAuthScope(req);
    const rows = await query(`SELECT *, cabang_id AS cabangId FROM presensi_record WHERE ${scope.sqlFilter} ORDER BY waktuCheckIn DESC`, scope.sqlParams);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const scope = getAuthScope(req);
    const body = await req.json();
    const { id, jemaatId, namaJemaat, nij, sektor, waktuCheckIn, kategoriPresensi, metode, tanggal, cabangId } = body;

    const targetCabangId = scope.isGlobal ? (cabangId || 'cabang_0') : scope.userCabangId;

    const sql = `
      INSERT INTO presensi_record (id, jemaatId, namaJemaat, nij, sektor, waktuCheckIn, kategoriPresensi, metode, tanggal, cabang_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        namaJemaat=VALUES(namaJemaat), waktuCheckIn=VALUES(waktuCheckIn), kategoriPresensi=VALUES(kategoriPresensi),
        cabang_id=VALUES(cabang_id)
    `;

    await query(sql, [id, jemaatId, namaJemaat, nij, sektor, waktuCheckIn, kategoriPresensi, metode, tanggal, targetCabangId]);

    return NextResponse.json({ success: true, message: 'Presensi saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

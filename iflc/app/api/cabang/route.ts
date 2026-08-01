import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const rows = await query('SELECT * FROM cabang ORDER BY is_pusat DESC, nama_cabang ASC');
    const formatted = rows.map((r: any) => ({
      id: r.id,
      kodeCabang: r.kode_cabang,
      namaCabang: r.nama_cabang,
      alamat: r.alamat || '',
      isPusat: Boolean(r.is_pusat)
    }));
    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, kodeCabang, namaCabang, alamat, isPusat } = body;

    if (!id || !kodeCabang || !namaCabang) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const sql = `
      INSERT INTO cabang (id, kode_cabang, nama_cabang, alamat, is_pusat)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        kode_cabang=VALUES(kode_cabang),
        nama_cabang=VALUES(nama_cabang),
        alamat=VALUES(alamat),
        is_pusat=VALUES(is_pusat)
    `;

    await query(sql, [id, kodeCabang, namaCabang, alamat || null, isPusat ? 1 : 0]);

    return NextResponse.json({ success: true, message: 'Branch saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }

    // Do not allow deleting Pusat branch easily
    const check = await query('SELECT is_pusat FROM cabang WHERE id = ?', [id]);
    if (check.length > 0 && check[0].is_pusat) {
      return NextResponse.json({ success: false, error: 'Cannot delete the central branch' }, { status: 400 });
    }

    await query('DELETE FROM cabang WHERE id = ?', [id]);
    return NextResponse.json({ success: true, message: 'Branch deleted from MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

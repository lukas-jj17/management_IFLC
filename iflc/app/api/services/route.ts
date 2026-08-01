import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

export async function GET(req: Request) {
  try {
    const scope = getAuthScope(req);
    const services = await query(`SELECT *, cabang_id AS cabangId FROM service_schedule WHERE ${scope.sqlFilter} ORDER BY tanggal ASC`, scope.sqlParams);
    const assignments = await query(`SELECT *, cabang_id AS cabangId FROM servant_assignment WHERE ${scope.sqlFilter}`, scope.sqlParams);
    return NextResponse.json({
      success: true,
      data: {
        services: services.map((s: any) => ({ ...s, tanggal: s.tanggal ? String(s.tanggal).substring(0, 10) : '' })),
        assignments: assignments.map((a: any) => ({ ...a, tanggal: a.tanggal ? String(a.tanggal).substring(0, 10) : '' })),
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

    if (action === 'SAVE_SERVICE') {
      const sql = `
        INSERT INTO service_schedule (id, tanggal, waktuMulai, waktuSelesai, namaSesi, tema, subTema, pengkhotbah, linkLiveStreaming, cabang_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          tanggal=VALUES(tanggal), waktuMulai=VALUES(waktuMulai), waktuSelesai=VALUES(waktuSelesai),
          namaSesi=VALUES(namaSesi), tema=VALUES(tema), subTema=VALUES(subTema), pengkhotbah=VALUES(pengkhotbah),
          linkLiveStreaming=VALUES(linkLiveStreaming), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [item.id, item.tanggal, item.waktuMulai, item.waktuSelesai, item.namaSesi, item.tema, item.subTema, item.pengkhotbah, item.linkLiveStreaming, targetCabangId]);
    } else if (action === 'SAVE_ASSIGNMENT') {
      const sql = `
        INSERT INTO servant_assignment (id, serviceId, namaSesi, tanggal, waktu, jemaatId, namaPelayan, timKategori, role, statusKonfirmasi, pengajuanTukarDenganId, catatanHalangan, cabang_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          statusKonfirmasi=VALUES(statusKonfirmasi), pengajuanTukarDenganId=VALUES(pengajuanTukarDenganId),
          catatanHalangan=VALUES(catatanHalangan), cabang_id=VALUES(cabang_id)
      `;
      await query(sql, [item.id, item.serviceId, item.namaSesi, item.tanggal, item.waktu, item.jemaatId, item.namaPelayan, item.timKategori, item.role, item.statusKonfirmasi, item.pengajuanTukarDenganId || null, item.catatanHalangan || null, targetCabangId]);
    }

    return NextResponse.json({ success: true, message: 'Service data saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

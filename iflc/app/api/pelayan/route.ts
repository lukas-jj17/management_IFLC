import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

export async function GET(req: Request) {
  try {
    const scope = getAuthScope(req);
    const rows = await query(`SELECT *, cabang_id AS cabangId, tim_pelayanan AS timPelayanan, role_pelayanan AS rolePelayanan FROM pelayan WHERE ${scope.sqlFilter} ORDER BY createdAt DESC`, scope.sqlParams);
    const formatted = rows.map((r: any) => ({
      ...r,
      isBaptisAir: Boolean(r.isBaptisAir),
      isDeleted: Boolean(r.isDeleted),
      tanggalLahir: r.tanggalLahir ? String(r.tanggalLahir).substring(0, 10) : '',
      tanggalBaptis: r.tanggalBaptis ? String(r.tanggalBaptis).substring(0, 10) : undefined,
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
      id, nij, nik, namaLengkap, namaPanggilan, gender, tempatLahir, tanggalLahir,
      alamat, noWhatsApp, email, kontakDarurat, statusKeanggotaan,
      statusPernikahan, posisiKeluarga, isBaptisAir, tanggalBaptis, tempatBaptis,
      namaPendetaBaptis, fotoUrl, isDeleted, createdAt, cabangId, timPelayanan, rolePelayanan
    } = body;

    const targetCabangId = scope.isGlobal ? (cabangId || 'cabang_0') : scope.userCabangId;

    const sql = `
      INSERT INTO pelayan (
        id, nij, nik, namaLengkap, namaPanggilan, gender, tempatLahir, tanggalLahir,
        alamat, noWhatsApp, email, kontakDarurat, statusKeanggotaan,
        statusPernikahan, posisiKeluarga, isBaptisAir, tanggalBaptis, tempatBaptis,
        namaPendetaBaptis, fotoUrl, isDeleted, createdAt, cabang_id, tim_pelayanan, role_pelayanan
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        nij=VALUES(nij), nik=VALUES(nik), namaLengkap=VALUES(namaLengkap), namaPanggilan=VALUES(namaPanggilan),
        gender=VALUES(gender), tempatLahir=VALUES(tempatLahir), tanggalLahir=VALUES(tanggalLahir),
        alamat=VALUES(alamat), noWhatsApp=VALUES(noWhatsApp), email=VALUES(email),
        kontakDarurat=VALUES(kontakDarurat), statusKeanggotaan=VALUES(statusKeanggotaan),
        statusPernikahan=VALUES(statusPernikahan), posisiKeluarga=VALUES(posisiKeluarga),
        isBaptisAir=VALUES(isBaptisAir), tanggalBaptis=VALUES(tanggalBaptis), tempatBaptis=VALUES(tempatBaptis),
        namaPendetaBaptis=VALUES(namaPendetaBaptis), fotoUrl=VALUES(fotoUrl), isDeleted=VALUES(isDeleted),
        cabang_id=VALUES(cabang_id), tim_pelayanan=VALUES(tim_pelayanan), role_pelayanan=VALUES(role_pelayanan)
    `;

    await query(sql, [
      id, nij, nik, namaLengkap, namaPanggilan, gender, tempatLahir, tanggalLahir,
      alamat, noWhatsApp, email, kontakDarurat, statusKeanggotaan,
      statusPernikahan, posisiKeluarga, isBaptisAir ? 1 : 0, tanggalBaptis || null, tempatBaptis || null,
      namaPendetaBaptis || null, fotoUrl || null, isDeleted ? 1 : 0, createdAt || new Date(), targetCabangId, timPelayanan, rolePelayanan
    ]);

    return NextResponse.json({ success: true, message: 'Pelayan saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

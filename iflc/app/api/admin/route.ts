import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthScope } from '@/lib/auth-scope';

async function ensureTable() {
  const createSql = `
    CREATE TABLE IF NOT EXISTS admin_users (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      role VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(255) DEFAULT 'admin',
      initials VARCHAR(10) NOT NULL,
      noWhatsApp VARCHAR(50),
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  await query(createSql);
}

export async function GET(req: Request) {
  try {
    await ensureTable();
    const scope = getAuthScope(req);
    
    // Select admins, mapping cabang_id to cabangId for frontend compatibility
    const sql = `
      SELECT *, cabang_id AS cabangId 
      FROM admin_users 
      WHERE ${scope.sqlFilter} 
      ORDER BY createdAt ASC
    `;
    const rows = await query(sql, scope.sqlParams);
    return NextResponse.json({ success: true, data: rows });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureTable();
    const scope = getAuthScope(req);
    const body = await req.json();
    const { id, name, role, email, password, initials, noWhatsApp, createdAt, cabangId } = body;

    // Local admin cannot assign an admin to another branch
    const targetCabangId = scope.isGlobal ? (cabangId || 'cabang_0') : scope.userCabangId;

    const sql = `
      INSERT INTO admin_users (id, name, role, email, password, initials, noWhatsApp, createdAt, cabang_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name=VALUES(name),
        role=VALUES(role),
        email=VALUES(email),
        password=VALUES(password),
        initials=VALUES(initials),
        noWhatsApp=VALUES(noWhatsApp),
        cabang_id=VALUES(cabang_id)
    `;

    await query(sql, [
      id, name, role, email, password || 'admin', initials, noWhatsApp || null, createdAt || new Date(), targetCabangId
    ]);

    return NextResponse.json({ success: true, message: 'Admin user saved to MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await ensureTable();
    const scope = getAuthScope(req);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });
    }

    if (!scope.isGlobal) {
      await query('DELETE FROM admin_users WHERE id = ? AND cabang_id = ?', [id, scope.userCabangId]);
    } else {
      await query('DELETE FROM admin_users WHERE id = ?', [id]);
    }
    
    return NextResponse.json({ success: true, message: 'Admin user deleted from MySQL' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

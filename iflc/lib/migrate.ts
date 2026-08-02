export async function ensureMultiBranchSchema(queryFn: (sql: string, params?: any[]) => Promise<any>) {
  try {
    // 1. Create cabang table if not exists
    await queryFn(`
      CREATE TABLE IF NOT EXISTS cabang (
        id VARCHAR(50) PRIMARY KEY,
        kode_cabang VARCHAR(50) NOT NULL UNIQUE,
        nama_cabang VARCHAR(150) NOT NULL,
        alamat TEXT,
        is_pusat TINYINT(1) DEFAULT 0
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 2. Check if there are any branches seeded, if not seed them
    const branches = await queryFn('SELECT COUNT(*) as count FROM cabang');
    const count = branches[0]?.count || 0;
    if (count === 0) {
      await queryFn(`
        INSERT INTO cabang (id, kode_cabang, nama_cabang, alamat, is_pusat) VALUES
        ('cabang_0', 'PUSAT', 'IFLC Pusat', 'Jl. Boulevard Raya No. 45, Sektor 1 Center', 1),
        ('cabang_1', 'NORTH', 'IFLC Utara', 'Apartemen Kelapa Gading Tower B-12', 0),
        ('cabang_2', 'SOUTH', 'IFLC Selatan', 'Kebayoran Baru, Jakarta Selatan', 0)
      `);
      console.log('Seeded default branches: Pusat, Utara, Selatan');
    }

    // 3. Create pelayan table if not exists
    await queryFn(`
      CREATE TABLE IF NOT EXISTS pelayan (
        id VARCHAR(64) PRIMARY KEY,
        nij VARCHAR(64) UNIQUE NOT NULL,
        nik VARCHAR(64) NOT NULL,
        namaLengkap VARCHAR(255) NOT NULL,
        namaPanggilan VARCHAR(100) NOT NULL,
        gender VARCHAR(50) NOT NULL,
        tempatLahir VARCHAR(100) NOT NULL,
        tanggalLahir DATE NOT NULL,
        alamat TEXT NOT NULL,
        noWhatsApp VARCHAR(50) NOT NULL,
        email VARCHAR(150) NOT NULL,
        kontakDarurat VARCHAR(255) NOT NULL,
        statusKeanggotaan VARCHAR(50) NOT NULL,
        statusPernikahan VARCHAR(50) NOT NULL,
        posisiKeluarga VARCHAR(50) NOT NULL,
        isBaptisAir TINYINT(1) DEFAULT 0,
        tanggalBaptis DATE NULL,
        tempatBaptis VARCHAR(150) NULL,
        namaPendetaBaptis VARCHAR(150) NULL,
        fotoUrl TEXT NULL,
        isDeleted TINYINT(1) DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        tim_pelayanan VARCHAR(100) NOT NULL,
        role_pelayanan VARCHAR(100) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 4. Seed default servants if empty
    const servants = await queryFn('SELECT COUNT(*) as count FROM pelayan');
    const servantCount = servants[0]?.count || 0;
    if (servantCount === 0) {
      await queryFn(`
        INSERT INTO pelayan (id, nij, nik, namaLengkap, namaPanggilan, gender, tempatLahir, tanggalLahir, alamat, noWhatsApp, email, kontakDarurat, statusKeanggotaan, statusPernikahan, posisiKeluarga, isBaptisAir, fotoUrl, tim_pelayanan, role_pelayanan) VALUES
        ('pl-1', 'PL-2026-0001', '3171011508850001', 'Pdm. Thomas Candra Susento', 'Thomas', 'Pria', 'Jakarta', '1978-08-05', 'Jl. Boulevard Raya No. 45', '081298765432', 'thomas.candra@iflc.org', '081298765433 (Istri)', 'Aktif', 'Menikah', 'Kepala Keluarga', 1, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400', 'Musik', 'HEAD_PIC'),
        ('pl-2', 'PL-2026-0002', '3171015508880002', 'Maria Hendra, S.E.', 'Maria', 'Wanita', 'Bandung', '1982-08-03', 'Jl. Boulevard Raya No. 45', '081298765433', 'maria.hendra@iflc.org', '081298765432 (Suami)', 'Aktif', 'Menikah', 'Istri', 1, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400', 'Musik', 'PIC'),
        ('pl-3', 'PL-2026-0003', '3171021203010005', 'Daniel Jonathan Setiawan', 'Daniel', 'Pria', 'Surabaya', '2001-03-12', 'Apartemen Kelapa Gading', '081311223344', 'daniel.j@gmail.com', '081399887766 (Ayah)', 'Aktif', 'Lajang', 'Anak', 1, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400', 'Multimedia', 'PIC'),
        ('pl-4', 'PL-2026-0004', '3171032511950008', 'Grace Nathaniel', 'Grace', 'Wanita', 'Medan', '1995-11-25', 'Jl. Sunter Garden', '081566778899', 'grace.nathaniel@outlook.com', '081511223344 (Ibu)', 'Aktif', 'Lajang', 'Anak', 1, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400', 'Musik', 'MEMBER'),
        ('pl-5', 'PL-2026-0005', '3171040409600003', 'Budi Budiman', 'Budi', 'Pria', 'Semarang', '1985-08-06', 'Jl. Danau Indah', '081677889901', 'budi@yahoo.com', '081677889900 (Ayah)', 'Aktif', 'Menikah', 'Kepala Keluarga', 1, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400', 'Multimedia', 'MEMBER')
      `);
      console.log('Seeded default servants: Thomas (HEAD_PIC), Maria (PIC Musik), Daniel (PIC Multimedia), Grace (Member Musik), Budi (Member Multimedia)');
    }

    // 5. Define target tables to add cabang_id
    const tables = [
      'admin_users',
      'jemaat',
      'pelayan',
      'keuangan_transaksi',
      'aset_inventaris',
      'peminjaman_aset',
      'log_perbaikan_aset',
      'purchase_request_aset',
      'presensi_record',
      'early_warning_pastoral',
      'service_schedule',
      'servant_assignment',
      'warta_digital',
      'broadcast_notification'
    ];

    for (const tableName of tables) {
      // Check if table exists in current database
      const tableExists = await queryFn(`
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_SCHEMA = DATABASE() 
          AND TABLE_NAME = ?
      `, [tableName]);

      if (tableExists.length > 0) {
        // Check if cabang_id column exists
        const columnExists = await queryFn(`
          SELECT COLUMN_NAME 
          FROM INFORMATION_SCHEMA.COLUMNS 
          WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = ? 
            AND COLUMN_NAME = 'cabang_id'
        `, [tableName]);

        if (columnExists.length === 0) {
          console.log(`Adding cabang_id column to ${tableName} table...`);
          // Add cabang_id column with default 'cabang_0' (Pusat)
          await queryFn(`
            ALTER TABLE ${tableName} 
            ADD COLUMN cabang_id VARCHAR(50) NOT NULL DEFAULT 'cabang_0'
          `);

          // Add Foreign Key constraint to cabang.id
          try {
            await queryFn(`
              ALTER TABLE ${tableName}
              ADD CONSTRAINT fk_${tableName}_cabang 
              FOREIGN KEY (cabang_id) REFERENCES cabang(id)
            `);
            console.log(`Added FK constraint to ${tableName}`);
          } catch (fkErr: any) {
            console.error(`Failed to add foreign key to ${tableName}:`, fkErr.message);
          }
        }
      }
    }
  } catch (err: any) {
    console.error('Error ensuring multi-branch schema:', err);
  }
}

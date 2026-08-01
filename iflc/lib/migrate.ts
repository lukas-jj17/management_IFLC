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

    // 3. Define target tables to add cabang_id
    const tables = [
      'admin_users',
      'jemaat',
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

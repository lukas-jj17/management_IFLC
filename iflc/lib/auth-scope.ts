export interface AuthScope {
  isGlobal: boolean;
  userCabangId: string;
  selectedCabangId: string;
  sqlFilter: string; // e.g., "cabang_id = ?" or "1=1"
  sqlParams: any[];
}

export function getAuthScope(req: Request): AuthScope {
  // Read custom headers sent by client
  const userRole = req.headers.get('x-user-role') || '';
  const userCabangId = req.headers.get('x-user-cabang-id') || 'cabang_0';
  const selectedHeader = req.headers.get('x-selected-cabang-id') || '';
  
  // Read query params (fallback/alternative)
  const url = new URL(req.url);
  const paramCabangId = url.searchParams.get('cabang_id') || selectedHeader;

  // Determine if user has Global Scope
  const roleLower = userRole.toLowerCase();
  const isGlobal = 
    roleLower.includes('super') || 
    roleLower.includes('pastor') || 
    roleLower.includes('utama') || 
    roleLower === 'admin';

  if (!isGlobal) {
    // Local Scope (Admin Cabang / Gembala Lokasi): Automatically filtered to their own cabang_id
    return {
      isGlobal: false,
      userCabangId,
      selectedCabangId: userCabangId,
      sqlFilter: 'cabang_id = ?',
      sqlParams: [userCabangId]
    };
  }

  // Global Scope (Super Admin / Pendeta Utama): Can switch specific branch or view all
  if (paramCabangId === 'all' || !paramCabangId) {
    return {
      isGlobal: true,
      userCabangId,
      selectedCabangId: 'all',
      sqlFilter: '1=1',
      sqlParams: []
    };
  } else {
    return {
      isGlobal: true,
      userCabangId,
      selectedCabangId: paramCabangId,
      sqlFilter: 'cabang_id = ?',
      sqlParams: [paramCabangId]
    };
  }
}

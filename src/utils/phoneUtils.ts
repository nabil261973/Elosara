/**
 * Phone Number Utilities
 * Handles normalization, validation, and duplication detection across Clients and Vendors.
 */

export function normalizePhoneNumber(rawPhone: string | undefined | null): string {
  if (!rawPhone) return '';
  let cleaned = String(rawPhone).trim().replace(/[^\d+]/g, '');

  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  }
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.substring(2);
  }

  // Saudi number normalization:
  if (cleaned.startsWith('05') && cleaned.length === 10) {
    // 05xxxxxxxx -> 9665xxxxxxxx
    cleaned = '966' + cleaned.substring(1);
  } else if (cleaned.startsWith('5') && cleaned.length === 9) {
    // 5xxxxxxxx -> 9665xxxxxxxx
    cleaned = '966' + cleaned;
  } else if (cleaned.startsWith('01') && cleaned.length === 11) {
    // Egypt: 01xxxxxxxxx -> 201xxxxxxxxx
    cleaned = '20' + cleaned.substring(1);
  }

  return cleaned;
}

export function arePhonesEqual(
  phoneA: string | undefined | null,
  phoneB: string | undefined | null
): boolean {
  const normA = normalizePhoneNumber(phoneA);
  const normB = normalizePhoneNumber(phoneB);
  if (!normA || !normB) return false;
  return normA === normB;
}

export function isValidPhoneNumber(rawPhone: string | undefined | null): boolean {
  if (!rawPhone) return false;
  const normalized = normalizePhoneNumber(rawPhone);
  if (normalized.length < 9 || normalized.length > 15) return false;
  // Disallow all identical zeros like 000000000
  if (/^0+$/.test(normalized) || /^9660+$/.test(normalized)) return false;
  return true;
}

export function formatPhoneDisplay(rawPhone: string | undefined | null): string {
  if (!rawPhone) return '';
  const cleaned = String(rawPhone).trim();
  const normalized = normalizePhoneNumber(cleaned);
  if (normalized.startsWith('9665') && normalized.length === 12) {
    const local = '0' + normalized.substring(3);
    return `${local.substring(0, 3)} ${local.substring(3, 6)} ${local.substring(6)}`;
  }
  return cleaned;
}

export interface DuplicatePhoneCheckOptions {
  excludeUserId?: string;
  excludeVendorId?: string;
  context?: 'REGISTER_USER' | 'REGISTER_VENDOR' | 'UPDATE_VENDOR' | 'UPDATE_USER';
}

export interface DuplicatePhoneResult {
  isDuplicate: boolean;
  message?: string;
  conflictEntity?: 'USER' | 'VENDOR';
  conflictName?: string;
}

export function checkPhoneDuplication(
  candidatePhone: string | undefined | null,
  users: Array<{ id: string; phone?: string; name: string; role: string; vendorId?: string }>,
  vendors: Array<{ id: string; phone: string; name: string; ownerName: string }>,
  options: DuplicatePhoneCheckOptions = {}
): DuplicatePhoneResult {
  if (!candidatePhone || !candidatePhone.trim()) {
    return { isDuplicate: false };
  }

  const normCandidate = normalizePhoneNumber(candidatePhone);
  if (!normCandidate) {
    return { isDuplicate: false };
  }

  // 1. Check against Vendors
  for (const v of vendors) {
    if (options.excludeVendorId && v.id === options.excludeVendorId) {
      continue;
    }
    if (v.phone && normalizePhoneNumber(v.phone) === normCandidate) {
      return {
        isDuplicate: true,
        conflictEntity: 'VENDOR',
        conflictName: v.name,
        message: `رقم الجوال مسجل مسبقاً لمتجر مورد ("${v.name}"). لا يُسمح بتكرار أرقام الهواتف.`
      };
    }
  }

  // 2. Check against Users (Clients, Vendors, Admins)
  for (const u of users) {
    if (options.excludeUserId && u.id === options.excludeUserId) {
      continue;
    }
    // If updating a vendor and this user is the owner of this vendor, allow their own phone
    if (options.excludeVendorId && u.vendorId === options.excludeVendorId) {
      continue;
    }
    if (u.phone && normalizePhoneNumber(u.phone) === normCandidate) {
      const roleLabel = u.role === 'VENDOR' ? 'مورد' : u.role === 'ADMIN' ? 'مدير' : 'عميل';
      return {
        isDuplicate: true,
        conflictEntity: 'USER',
        conflictName: u.name,
        message: `رقم الجوال مسجل مسبقاً لحساب ${roleLabel} باسم ("${u.name}"). يرجى استخدام رقم جوال آخر.`
      };
    }
  }

  return { isDuplicate: false };
}

import { PaymentMethodType, SavedPaymentInfo } from '../types';

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatCardExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectCardBrand(
  cardNumber: string,
  method: PaymentMethodType
): 'VISA' | 'MASTERCARD' | 'MADA' {
  if (method === 'MADA') return 'MADA';
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('5') || digits.startsWith('2')) return 'MASTERCARD';
  return 'VISA';
}

export function maskCardNumber(cardNumber: string): { masked: string; last4: string } {
  const digits = cardNumber.replace(/\D/g, '');
  const last4 = digits.slice(-4);
  return {
    masked: `•••• •••• •••• ${last4}`,
    last4,
  };
}

export function validateCardInputs(
  cardNumber: string,
  holderName: string,
  expiry: string,
  cvv: string
): string | null {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length !== 16) {
    return 'يرجى إدخال رقم بطاقة صحيح مكون من 16 رقماً.';
  }
  if (!holderName.trim() || holderName.trim().length < 3) {
    return 'يرجى إدخال اسم حامل البطاقة كما هو مدون عليها.';
  }
  const expMatch = expiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!expMatch) {
    return 'يرجى إدخال تاريخ انتهاء صالح بصيغة MM/YY (مثال: 08/28).';
  }
  const month = parseInt(expMatch[1], 10);
  const year = 2000 + parseInt(expMatch[2], 10);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'تاريخ صلاحية البطاقة منتهي، يرجى استخدام بطاقة سارية المفعول.';
  }
  const cleanCvv = cvv.replace(/\D/g, '');
  if (cleanCvv.length < 3 || cleanCvv.length > 4) {
    return 'يرجى إدخال رمز الأمان (CVV) المكون من 3 أو 4 أرقام.';
  }
  return null;
}

export function validateApplePayInputs(emailOrPhone: string): string | null {
  const clean = emailOrPhone.trim();
  if (!clean || clean.length < 5) {
    return 'يرجى إدخال البريد الإلكتروني (Apple ID) أو رقم الجوال المرتبط بمحفظة Apple Pay.';
  }
  return null;
}

export function buildPaymentSummary(info?: SavedPaymentInfo, fallbackMethod?: PaymentMethodType): string {
  const method = info?.preferredMethod || fallbackMethod || 'MADA';
  if (method === 'CASH') {
    return 'الدفع عند الاستلام (نقداً / شبكة للمندوب)';
  }
  if (method === 'APPLE_PAY') {
    const account = info?.applePayEmailOrPhone ? ` (${info.applePayEmailOrPhone})` : '';
    return `Apple Pay${account}`;
  }
  if (method === 'MADA') {
    return info?.cardLast4 ? `مدى mada •••• ${info.cardLast4}` : 'بطاقة مدى mada';
  }
  const brandLabel = info?.cardBrand === 'MASTERCARD' ? 'Mastercard' : 'Visa';
  return info?.cardLast4 ? `${brandLabel} •••• ${info.cardLast4}` : `بطاقة بنكية (${brandLabel})`;
}

export function getPaymentMethodLabel(method: PaymentMethodType): string {
  switch (method) {
    case 'CARD':
      return 'بطاقة بنكية (Visa / Mastercard)';
    case 'MADA':
      return 'بطاقة مدى (mada)';
    case 'APPLE_PAY':
      return 'Apple Pay';
    case 'CASH':
      return 'الدفع عند الاستلام';
  }
}

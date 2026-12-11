/** "0803 123 4567" and "+234 803…" both become the international form WhatsApp needs. */
export function whatsappNumber(phone: string): string | null {
  let digits = phone.replace(/\D/g, '').replace(/^00/, '');
  if (digits.startsWith('2340')) digits = `234${digits.slice(4)}`;
  else if (/^0\d{10}$/.test(digits)) digits = `234${digits.slice(1)}`;
  else if (/^[789]\d{9}$/.test(digits)) digits = `234${digits}`;
  return digits.length >= 10 ? digits : null;
}

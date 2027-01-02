// Accept international numbers and Ukrainian local numbers from patient cards.
export function viberPhone(value: string | undefined): string | null {
  if (!value || !/^[+\d\s().-]+$/.test(value.trim())) return null;
  const compact = value.trim().replace(/[\s().-]/g, "");
  let number = compact;
  if (/^0\d{9}$/.test(number)) number = "+38" + number;
  else if (/^380\d{9}$/.test(number)) number = "+" + number;
  else if (/^00\d+$/.test(number)) number = "+" + number.slice(2);
  return /^\+[1-9]\d{7,14}$/.test(number) ? number : null;
}

export function viberChatLink(phone: string | undefined): string | null {
  const number = viberPhone(phone);
  return number ? "viber://chat?number=" + encodeURIComponent(number) : null;
}

import type { InvoiceItem } from "./types.js";

export function invoiceItemsError(items: unknown, primary: unknown): string | null {
  if (items === undefined) return null;
  if (!Array.isArray(items) || !items.length) return "Додайте хоча б одну послугу.";
  for (const item of items) {
    if (!item || typeof item.service !== "string" || !item.service.trim() ||
        typeof item.price !== "number" || !Number.isFinite(item.price) || item.price < 0 ||
        Math.abs(item.price * 100 - Math.round(item.price * 100)) > 0.000001)
      return "Перевірте послуги та їхню вартість.";
  }
  if (items[0].service !== primary) return "Основна послуга не збігається з першим рядком.";
  return null;
}

export function invoiceTotal(items: InvoiceItem[]) {
  return items.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100;
}

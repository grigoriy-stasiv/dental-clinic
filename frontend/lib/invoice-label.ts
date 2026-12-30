import { money, type Invoice } from "./types";

export function invoiceServicesLabel(invoice: Invoice) {
  return invoice.items?.length
    ? invoice.items.map(item => item.name || item.service).join(", ")
    : invoice.description;
}

export function invoiceServiceRows(invoice: Invoice): [string, string][] {
  return invoice.items?.length
    ? invoice.items.map(item => [item.name || item.service, money(item.price)])
    : [["Послуга", invoice.description]];
}

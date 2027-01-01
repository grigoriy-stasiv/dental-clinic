import type { ClinicRoom } from '@/lib/types';
import type { IconName } from '@/lib/icons';

export const nav: [string, IconName, string][] = [
  ["dashboard", "grid", "Огляд"],
  ["calendar", "calendar", "Календар"],
  ["patients", "users", "Пацієнти"],
  ["plans", "clipboard", "Плани лікування"],
  ["services", "tooth", "Послуги"],
  ["billing", "wallet", "Рахунки"],
  ["doctors", "doctor", "Лікарі"],
  ["stats", "chart", "Статистика"],
  ["inventory", "box", "Склад"],
  ["settings", "settings", "Налаштування"],
];

export type ModalState = {
  kind: string;
  id?: string;
  patient?: string;
  room?: ClinicRoom;
  doctor?: string;
  date?: string;
  time?: string;
  plan?: string;
  appointment?: string;
  manual?: boolean;
  tab?: string;
  title?: string;
  rows?: [string, string][];
};

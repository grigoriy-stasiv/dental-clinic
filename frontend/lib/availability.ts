import type { Appointment } from "./types";

export const bookingHours = { start: 9 * 60, end: 18 * 60, step: 15 };

function minutes(time: string) {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function availableTimes(
  appointments: Appointment[],
  selection: { date: string; doctor: string; room: string; duration: number; editingId?: string; existingTime?: string },
  now?: Date,
) {
  const { date, doctor, room, duration, editingId, existingTime } = selection;
  if (!date || !doctor || !room || !Number.isInteger(duration) || duration < 5 || duration > 480) return [];
  const localToday = now && `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (localToday && date < localToday) return [];
  const earliest = now && date === localToday ? now.getHours() * 60 + now.getMinutes() + (now.getSeconds() || now.getMilliseconds() ? 1 : 0) : 0;
  const busy = appointments.filter(a => a.id !== editingId && a.date === date && a.status !== "Скасовано" && (a.doctor === doctor || a.room === room));
  const candidates: number[] = [];
  for (let t = bookingHours.start; t + duration <= bookingHours.end; t += bookingHours.step) candidates.push(t);
  if (editingId && existingTime && /^\d{2}:\d{2}$/.test(existingTime)) candidates.push(minutes(existingTime));
  return [...new Set(candidates)].sort((a,b) => a-b).filter(t =>
    t >= bookingHours.start && t >= earliest && t + duration <= bookingHours.end &&
    !busy.some(a => t < minutes(a.time) + a.duration && t + duration > minutes(a.time))
  ).map(t => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
}

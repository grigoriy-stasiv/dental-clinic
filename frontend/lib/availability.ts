import type { Appointment } from "./types";

export const bookingHours = { start: 9 * 60, end: 20 * 60, step: 15 };

type Selection = {
  date: string;
  doctor: string;
  room: string;
  duration: number;
  editingId?: string;
  existingTime?: string;
};

type SlotStatus = "available" | "booked" | "past" | "outside" | "conflict";
function minutes(time: string) {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function bookingTimeSlots(appointments: Appointment[], selection: Selection, now?: Date) {
  const { date, doctor, room, duration, editingId, existingTime } = selection;
  if (!date || !doctor || !room || !Number.isInteger(duration) || duration < 5 || duration > 480) return [];
  const today = now && `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const earliest = now && date === today ? now.getHours() * 60 + now.getMinutes() + (now.getSeconds() || now.getMilliseconds() ? 1 : 0) : 0;
  const busy = appointments.filter(a => a.id !== editingId && a.date === date && a.status !== "Скасовано" && (a.doctor === doctor || a.room === room));
  const candidates: number[] = [];
  for (let t = bookingHours.start; t < bookingHours.end; t += bookingHours.step) candidates.push(t);
  if (editingId && existingTime && /^\d{2}:\d{2}$/.test(existingTime)) {
    const t = minutes(existingTime);
    if (t >= bookingHours.start && t < bookingHours.end) candidates.push(t);
  }
  return [...new Set(candidates)].sort((a,b) => a-b).map(t => {
    const overlaps = busy.some(a => t < minutes(a.time) + a.duration && t + duration > minutes(a.time));
    const occupied = busy.some(a => t >= minutes(a.time) && t < minutes(a.time) + a.duration);
    const status: SlotStatus = occupied ? "booked" : (today && date < today) || t < earliest ? "past" : overlaps ? "conflict" : t + duration > bookingHours.end ? "outside" : "available";
    return { time: `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`, status };
  });
}

export function availableTimes(appointments: Appointment[], selection: Selection, now?: Date) {
  return bookingTimeSlots(appointments, selection, now)
    .filter(slot => slot.status === "available").map(slot => slot.time);
}

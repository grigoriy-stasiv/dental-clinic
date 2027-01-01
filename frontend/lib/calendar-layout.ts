import { bookingHours } from "./availability";
import { dateKey, type Appointment } from "./types";

export const minuteOfDay = (time: string) => {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export function freeCalendarSlots(items: Appointment[], date: string, room: string, now: Date) {
  const today = dateKey(now);
  if (date < today) return [];
  const earliest = date === today ? now.getHours() * 60 + now.getMinutes() + (now.getSeconds() || now.getMilliseconds() ? 1 : 0) : 0;
  const busy = items.filter(a => a.date === date && a.room === room && a.status !== "Скасовано");
  const slots: { minute: number; time: string }[] = [];
  for (let minute = bookingHours.start; minute < bookingHours.end; minute += bookingHours.step) {
    if (minute < earliest || busy.some(a => {
      const start = minuteOfDay(a.time);
      return start !== null && minute < start + Math.max(5, a.duration || 45) && minute + bookingHours.step > start;
    })) continue;
    const time = String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
    slots.push({ minute, time });
  }
  return slots;
}

export function calendarBounds(items: Appointment[]) {
  let start = bookingHours.start;
  let end = bookingHours.end;
  for (const item of items) {
    const time = minuteOfDay(item.time);
    if (time === null) continue;
    start = Math.min(start, Math.floor(time / 60) * 60);
    end = Math.max(end, Math.ceil((time + Math.max(5, item.duration || 45)) / 60) * 60);
  }
  return { start, end: Math.min(1440, end) };
}

export function layoutAppointments(items: Appointment[]) {
  const sorted = items.flatMap(item => {
    const start = minuteOfDay(item.time);
    return start === null ? [] : [{ item, start, end: Math.min(1440, start + Math.max(5, item.duration || 45)) }];
  }).sort((a, b) => a.start - b.start || b.end - a.end);
  const result: { item: Appointment; start: number; end: number; lane: number; lanes: number }[] = [];
  let group: typeof result = [];
  let laneEnds: number[] = [];
  let groupEnd = -1;
  function finishGroup() {
    for (const entry of group) entry.lanes = laneEnds.length;
    result.push(...group);
    group = [];
    laneEnds = [];
  }
  for (const entry of sorted) {
    if (entry.start >= groupEnd) {
      finishGroup();
      groupEnd = -1;
    }
    const free = laneEnds.findIndex(end => end <= entry.start);
    const lane = free < 0 ? laneEnds.length : free;
    laneEnds[lane] = Math.max(entry.end, entry.start + 24);
    groupEnd = Math.max(groupEnd, laneEnds[lane]);
    group.push({ ...entry, lane, lanes: 1 });
  }
  finishGroup();
  return result;
}

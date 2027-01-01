import { AppointmentStatusDot } from "./AppointmentStatusDot";
import { useEffect, useRef } from "react";
import { calendarBounds, freeCalendarSlots, layoutAppointments } from "@/lib/calendar-layout";
import { clinicRooms, dateLabel, type Appointment } from "@/lib/types";
import type { WorkspaceContext } from "./controller";

const colors = ["blue", "green", "rose", "amber", "violet", "teal"];
const pixelsPerMinute = 1.5;
const clock = (minutes: number) => String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");

export function CalendarTimeline({ ctx, dates, roomFilter }: { ctx: WorkspaceContext; dates: string[]; roomFilter: string }) {
  const { data, doctor, showCancelled, patientName, doctorName, serviceName, isPaid, open, day, today, setDay, setMonth } = ctx;
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = scrollRef.current;
    const selected = container?.querySelector<HTMLElement>(".timeline-date.is-selected");
    if (!container || !selected) return;
    const left = selected.offsetLeft;
    const right = left + selected.offsetWidth;
    const gutter = 64;
    if (left < container.scrollLeft + gutter || right > container.scrollLeft + container.clientWidth) {
      container.scrollLeft = Math.max(0, left - gutter);
    }
  }, [day]);
  const rooms = [...clinicRooms, "Без кабінету"];
  const roomOf = (a: Appointment) => a.room || "Без кабінету";
  const items = data.appointments.filter(a => dates.includes(a.date) && (!doctor || a.doctor === doctor) && (showCancelled || a.status !== "Скасовано") && (!roomFilter || roomOf(a) === roomFilter));
  const visibleRooms = rooms.filter(room => (!roomFilter || room === roomFilter) && (room !== "Без кабінету" || roomFilter === room || items.some(a => !a.room)));
  const columns = dates.flatMap(date => visibleRooms.map(room => ({ date, room })));
  const { start, end } = calendarBounds(items);
  const height = (end - start) * pixelsPerMinute;
  const hours = Array.from({ length: (end - start) / 60 + 1 }, (_, i) => start + i * 60);
  const selectDate = (date: string) => { setDay(date); setMonth(date.slice(0, 7)); };
  return (
    <>
    <p className="timeline-hint">Натисніть на вільний час у потрібному кабінеті, щоб записати пацієнта.</p>
    <div ref={scrollRef} className="timeline-scroll" role="region" aria-label="Часова сітка прийомів" tabIndex={0}>
      <div className="timeline-board" style={{ gridTemplateColumns: `64px repeat(${columns.length}, minmax(140px, 1fr))`, minWidth: 64 + columns.length * 140 }}>
        <div className="timeline-corner">Час</div>
        {dates.map(date => (
          <button key={date} type="button" className={"timeline-date" + (date === today ? " is-today" : "") + (date === day ? " is-selected" : "")}
            style={{ gridColumn: `span ${visibleRooms.length}` }} onClick={() => selectDate(date)}>
            {dateLabel(date, { weekday: "short", day: "numeric", month: "short" })}
          </button>
        ))}
        <div className="timeline-room-corner" />
        {columns.map(({ date, room }) => <div className="timeline-room" key={date + room}>{room}</div>)}
        <div className="timeline-hours" style={{ height }}>
          {hours.map(hour => <span key={hour} style={{ top: (hour - start) * pixelsPerMinute }}>{clock(hour)}</span>)}
        </div>
        {columns.map(({ date, room }) => (
          <div className={"timeline-column" + (date === today ? " is-today" : "")} key={date + room} style={{ height }}>
            {clinicRooms.find(r => r === room) && freeCalendarSlots(data.appointments, date, room, new Date()).map((slot, index) => (
              <button key={slot.time} type="button" className="timeline-slot"
                style={{ top: (slot.minute - start) * pixelsPerMinute, height: 15 * pixelsPerMinute }}
                tabIndex={index === 0 ? 0 : -1} data-slot-index={index}
                aria-label={`Новий запис: ${dateLabel(date)}, ${room}, ${slot.time}`}
                onKeyDown={e => {
                  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                  e.preventDefault();
                  const next = index + (e.key === "ArrowDown" ? 1 : -1);
                  e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-slot-index="${next}"]`)?.focus();
                }}
                onClick={() => {
                  const selectedRoom = clinicRooms.find(r => r === room);
                  if (!selectedRoom) return;
                  selectDate(date);
                  open("appointment", { date, time: slot.time, room: selectedRoom, doctor: doctor || undefined });
                }}>
                <span>{slot.time} · + Запис</span>
              </button>
            ))}
            {layoutAppointments(items.filter(a => a.date === date && roomOf(a) === room)).map(({ item: a, start: from, end: to, lane, lanes }) => {
              const color = colors[Math.max(0, data.doctors.findIndex(d => d.id === a.doctor)) % colors.length];
              const label = `${a.time}–${clock(to)} · ${patientName(a.patient)} · ${doctorName(a.doctor)} · ${serviceName(a.service)} · ${room} · ${a.status}`;
              return (
                <button type="button" key={a.id} className={`timeline-event ${color}${a.status === "Скасовано" ? " cancelled" : ""}`}
                  style={{ top: (from - start) * pixelsPerMinute, height: Math.max(34, (to - from) * pixelsPerMinute - 2), left: `calc(${lane * 100 / lanes}% + 2px)`, width: `calc(${100 / lanes}% - 4px)` }}
                  title={label} aria-label={label} onClick={() => { selectDate(date); open("appointment", { id: a.id }); }}>
                  <span className="timeline-event-time"><AppointmentStatusDot status={a.status} />{a.time}–{clock(to)}{isPaid(a.id) ? " · ✓" : ""}</span>
                  <strong>{patientName(a.patient)}</strong>
                  <span>{doctorName(a.doctor)}</span>
                  <span>{serviceName(a.service)}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
    </>
  );
}

import { clinicRooms, dateLabel, money, shiftDate } from '@/lib/types';
import Icon from '../Icon';
import { AppointmentStatusDot } from "./AppointmentStatusDot";
import { CalendarTimeline } from "./CalendarTimeline";
import { useState } from 'react';
import type { WorkspaceContext } from './controller';
import { appointmentTable, cardTitle } from './tables';
import { Avatar, Btn, Heading, Stat } from './ui';

export function Dashboard({ ctx }: { ctx: WorkspaceContext }) {
  const { today, open, navigate, dayList, data, textLink, appointments } = ctx;
  return (
    <>
      <Heading
        title="Огляд клініки"
        subtitle={
          today
            ? dateLabel(today, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })
            : ""
        }
      >
        <Btn primary icon="plus" onClick={() => open("appointment")}>
          Новий запис
        </Btn>
      </Heading>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker">
            <Icon name="tooth" /> КАБІНЕТ КЛІНІКИ
          </span>
          <h2>Усе для роботи з пацієнтами</h2>
          <p>
            Розклад, картки та плани лікування в одному робочому просторі.
          </p>
          <Btn icon="calendar" onClick={() => navigate("calendar")}>
            Відкрити календар
          </Btn>
        </div>
        <div className="hero-art">
          <img src="/tooth-art.svg" alt="" />
        </div>
      </section>
      <div className="stats">
        <Stat
          title="Записи сьогодні"
          value={dayList.length}
          note="У розкладі клініки"
          icon="calendar"
        />
        <Stat
          title="Пацієнти"
          value={data.patients.filter((p) => !p.archivedAt).length}
          note="У базі клініки"
          icon="users"
        />
        <Stat
          title="Лікарі"
          value={data.doctors.length}
          note="У команді клініки"
          icon="doctor"
        />
        <Stat
          title="Оплати сьогодні"
          value={money(
            data.invoices
              .filter(
                (i) =>
                  i.status === "Сплачено" && (i.paidAt || i.date) === today,
              )
              .reduce((s, i) => s + i.amount, 0),
          )}
          note="За сплаченими рахунками"
          icon="wallet"
        />
      </div>
      <div className="dashboard-grid">
        <section className="card">
          {cardTitle(ctx, "Розклад на сьогодні", "Найближчі прийоми клініки", textLink("Календар", () => navigate("calendar")))}
          {appointmentTable(ctx, dayList, true)}
        </section>
        <section className="card">
          {cardTitle(ctx, "Команда лікарів", "Записи на сьогодні", textLink("", () => navigate("doctors")))}
          {data.doctors.map((d) => (
            <div className="doctor-row" key={d.id}>
              <Avatar name={d.name} />
              <div className="doctor-info">
                <b>{d.name}</b>
                <small>{d.specialty}</small>
              </div>
              <span className="count">
                {appointments(today, d.id).length}
              </span>
            </div>
          ))}
        </section>
      </div>
      <p className="footnote">Dental Clinic · Робочий простір клініки</p>
    </>
  );
}

export function Calendar({ ctx }: { ctx: WorkspaceContext }) {
  const { month, open, changeMonth, setDay, today, setMonth, doctor, setDoctor, data, appointments, day, patientName, isPaid, textLink, showCancelled, setShowCancelled } = ctx;
  const [roomFilter, setRoomFilter] = useState("");
  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">("week");
  if (!month || !day) return null;
  const rooms = [...clinicRooms, "Без кабінету"] as const;
  const roomOf = (room?: string) => room || "Без кабінету";
  const dayAppointments = appointments(day, doctor, showCancelled);
  const visibleRooms = roomFilter ? rooms.filter(room => room === roomFilter) : rooms.filter(room =>
    room !== "Без кабінету" || dayAppointments.some(a => !a.room)
  );
  const weekday = (new Date(day + "T12:00:00").getDay() + 6) % 7;
  const weekStart = shiftDate(day, -weekday);
  const timelineDates = calendarView === "day" ? [day] : Array.from({ length: 7 }, (_, i) => shiftDate(weekStart, i));
  const moveCalendar = (direction: number) => {
    if (calendarView === "month") { changeMonth(direction); return; }
    const next = shiftDate(day, direction * (calendarView === "week" ? 7 : 1));
    setDay(next);
    setMonth(next.slice(0, 7));
  };
  const first = new Date(month + "-01T12:00:00"),
    offset = (first.getDay() + 6) % 7,
    days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return (
    <>
      <Heading
        title="Календар прийомів"
        subtitle="Розклад за кабінетами, лікарями та днями."
      >
        <Btn primary icon="plus" onClick={() => open("appointment")}>
          Новий запис
        </Btn>
      </Heading>
      <section className="card">
        <div className="toolbar">
          <Btn icon="left" small onClick={() => moveCalendar(-1)}>
            Назад
          </Btn>
          <h2 style={{ flex: 1, textTransform: "capitalize" }}>
            {calendarView === "month"
              ? dateLabel(month + "-01", { month: "long", year: "numeric" })
              : calendarView === "day" ? dateLabel(day)
              : dateLabel(weekStart, { day: "numeric", month: "short" }) + " – " + dateLabel(shiftDate(weekStart, 6))}
          </h2>
          <Btn icon="right" small onClick={() => moveCalendar(1)}>
            Далі
          </Btn>
          <Btn
            small
            onClick={() => {
              setDay(today);
              setMonth(today.slice(0, 7));
            }}
          >
            Сьогодні
          </Btn>
          <div className="calendar-view-switch" aria-label="Вигляд календаря">
            {([["day", "День"], ["week", "Тиждень"], ["month", "Місяць"]] as const).map(([value, label]) => (
              <button type="button" key={value} aria-pressed={calendarView === value} onClick={() => setCalendarView(value)}>{label}</button>
            ))}
          </div>
          <select
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
            aria-label="Лікар"
          >
            <option value="">Усі лікарі</option>
            {data.doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select value={roomFilter} onChange={e => setRoomFilter(e.target.value)} aria-label="Кабінет">
            <option value="">Усі кабінети</option>
            {rooms.map(room => <option key={room} value={room}>{room}</option>)}
          </select>
        </div>
        <label className="stat-note">
          <input
            type="checkbox"
            checked={showCancelled}
            onChange={(e) => setShowCancelled(e.target.checked)}
          />{" "}
          Показати скасовані
        </label>
        <div className="calendar-status-legend" aria-label="Статуси записів">
          {["Підтверджено", "Скасовано", "Очікує", "Завершено"].map(status => (
            <span key={status}><AppointmentStatusDot status={status} />{status}</span>
          ))}
        </div>
        {calendarView !== "month" && <CalendarTimeline ctx={ctx} dates={timelineDates} roomFilter={roomFilter} />}
        {calendarView === "month" && <div className="calendar">
          {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d) => (
            <div className="weekday" key={d}>
              {d}
            </div>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <div className="calendar-blank" key={"empty" + i} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const d = month + "-" + String(i + 1).padStart(2, "0"),
              list = appointments(d, doctor, showCancelled).filter(a => !roomFilter || roomOf(a.room) === roomFilter);
            return (
              <button
                key={d}
                className={"cal-day " + (d === day ? "today" : "")}
                aria-pressed={d === day}
                onClick={() => setDay(d)}
              >
                <span className="cal-day-number">{i + 1}</span>
                <span className="cal-day-mobile">{dateLabel(d, { weekday: "short", day: "numeric", month: "short" })}</span>
                {!list.length && <span className="cal-no-appointments">Немає записів</span>}
                {rooms.map(room => {
                  const entries = list.filter(a => roomOf(a.room) === room);
                  if (!entries.length) return null;
                  return (
                    <span className="cal-room" key={room}>
                      <span className="cal-room-label">{room}</span>
                      <span className="cal-times">
                        {entries.map(a => (
                          <span
                            key={a.id}
                            className={"cal-time" + (a.status === "Скасовано" ? " cancelled" : "") + (isPaid(a.id) ? " paid" : "")}
                            title={a.time + " · " + patientName(a.patient) + " · " + room + " · " + a.status + (isPaid(a.id) ? " · Сплачено" : "")}
                          >
                            <AppointmentStatusDot status={a.status} />{a.time}
                            <span className="sr-only"> · {patientName(a.patient)} · {a.status}{isPaid(a.id) ? " · Сплачено" : ""}</span>
                          </span>
                        ))}
                      </span>
                    </span>
                  );
                })}
              </button>
            );
          })}
        </div>}
      </section>
      <section className="card section-block">
        {cardTitle(ctx, dateLabel(day), undefined, textLink("Додати", () => open("appointment")))}

      </section>
      <div className="room-schedules">
        {visibleRooms.map(room => {
          const list = dayAppointments.filter(a => roomOf(a.room) === room);
          const selectedRoom = clinicRooms.find(r => r === room);
          return (
            <section className="card room-schedule" key={room}>
              <div className="room-schedule-heading">
                <div>
                  <h2 className="room-title">{room}</h2>
                  <p className="room-subtitle">Записів: {list.length}</p>
                </div>
                {selectedRoom && textLink("Додати", () => open("appointment", { room: selectedRoom }))}
              </div>
              {appointmentTable(ctx, list)}
            </section>
          );
        })}
      </div>
    </>
  );
}

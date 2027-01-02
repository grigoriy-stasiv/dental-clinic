import { useState } from "react";
import { viberChatLink } from "@/lib/viber-link";
import { dateLabel, type Appointment } from "@/lib/types";
import type { WorkspaceContext } from "./controller";

export function reminderText(clinic: string, appointment: Appointment, doctor: string) {
  const clinicName = !clinic.trim() || clinic.trim() === "Dental Clinic" ? "Стоматологія Оксани Стасів" : clinic;
  return `Добрий день! Нагадуємо про ваш візит до клініки «${clinicName}».\nДата: ${dateLabel(appointment.date)}\nЧас: ${appointment.time}\nЛікар: ${doctor}\nЯкщо потрібно перенести візит, будь ласка, зв’яжіться з клінікою.`;
}

export function ViberReminderAction({ ctx, appointment }: { ctx: WorkspaceContext; appointment: Appointment }) {
  const [copyStatus, setCopyStatus] = useState("");
  const patient = ctx.data.patients.find(p => p.id === appointment.patient);
  const link = viberChatLink(patient?.phone);
  if (appointment.status === "Скасовано") return null;
  function openComposer() { ctx.open("reminder", { id: appointment.id }); }
  if (!link) return <button type="button" className="btn small" onClick={openComposer}>Нагадати у Viber</button>;
  async function copy() {
    try {
      await navigator.clipboard.writeText(reminderText(ctx.data.clinic, appointment, ctx.doctorName(appointment.doctor)));
      setCopyStatus("Текст скопійовано. Вставте його у Viber.");
    } catch {
      setCopyStatus("Не вдалося скопіювати текст.");
    }
  }
  return (
    <>
      <a className="btn small" href={link} onClick={() => void copy()}>Нагадати у Viber</a>
      {copyStatus && <span role="status" className="stat-note">{copyStatus}{" "}
        <button type="button" className="text-button" onClick={openComposer}>Переглянути текст</button>
      </span>}
    </>
  );
}

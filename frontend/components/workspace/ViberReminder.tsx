import { useState } from "react";
import { dateLabel } from "@/lib/types";
import type { WorkspaceContext } from "./controller";

export function ViberReminder({ ctx }: { ctx: WorkspaceContext }) {
  const { modal, data, patientName, doctorName } = ctx;
  const appointment = data.appointments.find(a => a.id === modal?.id);
  const patient = data.patients.find(p => p.id === appointment?.patient);
  const [message, setMessage] = useState(() => appointment
    ? `Добрий день! Нагадуємо про ваш візит до клініки «${data.clinic}».\nДата: ${dateLabel(appointment.date)}\nЧас: ${appointment.time}\nЛікар: ${doctorName(appointment.doctor)}\nЯкщо потрібно перенести візит, будь ласка, зв’яжіться з клінікою.`
    : "");
  const [copyStatus, setCopyStatus] = useState("");
  if (!appointment || appointment.status === "Скасовано") return <p className="notice">Запис недоступний для нагадування.</p>;
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus("Текст скопійовано.");
    } catch {
      setCopyStatus("Не вдалося скопіювати. Виділіть текст у полі та скопіюйте вручну.");
    }
  }
  return (
    <div className="reminder-compose">
      <p><strong>{patientName(appointment.patient)}</strong> · {patient?.phone || "Телефон не вказано"}</p>
      <p className="stat-note">Перевірте текст і виберіть потрібний контакт у Viber. Надсилання підтверджується у Viber.</p>
      <label className="full">Текст нагадування
        <textarea rows={8} value={message} onChange={e => { setMessage(e.target.value); setCopyStatus(""); }} />
      </label>
      <div className="form-actions">
        <a className="btn primary" href={message.trim() ? "viber://forward?text=" + encodeURIComponent(message) : undefined}
          aria-disabled={!message.trim()} onClick={e => { if (!message.trim()) e.preventDefault(); }}>Відкрити Viber</a>
        <button className="btn" type="button" onClick={() => void copyMessage()} disabled={!message.trim()}>Скопіювати текст</button>
      </div>
      {copyStatus && <p role="status" className="stat-note">{copyStatus}</p>}
      <p className="stat-note">Потрібен встановлений Viber. Кнопка відкриває вибір контакту, повідомлення автоматично не надсилається.</p>
    </div>
  );
}

import { useState } from "react";
import { viberChatLink, viberPhone } from "@/lib/viber-link";
import { reminderText } from "./ViberReminderAction";
import type { WorkspaceContext } from "./controller";

export function ViberReminder({ ctx }: { ctx: WorkspaceContext }) {
  const { modal, data, patientName, doctorName } = ctx;
  const appointment = data.appointments.find(a => a.id === modal?.id);
  const patient = data.patients.find(p => p.id === appointment?.patient);
  const [message, setMessage] = useState(() => appointment
    ? reminderText(data.clinic, appointment, doctorName(appointment.doctor))
    : "");
  const [copyStatus, setCopyStatus] = useState("");
  const chatLink = viberChatLink(patient?.phone);
  const phone = viberPhone(patient?.phone);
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
      <p className="stat-note">Скопіюйте текст і відкрийте чат пацієнта. Вставте повідомлення у Viber та перевірте номер перед надсиланням.</p>
      <label className="full">Текст нагадування
        <textarea rows={8} value={message} onChange={e => { setMessage(e.target.value); setCopyStatus(""); }} />
      </label>
      <div className="form-actions">
        {chatLink ? <a className="btn primary" href={chatLink}>Відкрити чат у Viber</a> :
          <span className="field-error" role="alert">Вкажіть коректний номер телефону в картці пацієнта у міжнародному форматі.</span>}
        <button className="btn" type="button" onClick={() => void copyMessage()} disabled={!message.trim()}>Скопіювати текст</button>
      </div>
      {copyStatus && <p role="status" className="stat-note">{copyStatus}</p>}
      <p className="stat-note">{phone ? "Номер для чату: " + phone + ". " : ""}Потрібен встановлений Viber. Вставте скопійований текст у чат і надішліть його вручну.</p>
    </div>
  );
}

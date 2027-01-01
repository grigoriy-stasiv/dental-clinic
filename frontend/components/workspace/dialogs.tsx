import { ViberReminder } from './ViberReminder';
import { previewType } from '@/lib/file-preview';
import { dateLabel } from '@/lib/types';
import type { WorkspaceContext } from './controller';
import { EntryForm } from './forms';
import { patientTable, PatientView } from './patients';
import { PerioView } from './treatment';
import { Btn, Empty } from './ui';

export function FilePreview({ ctx }: { ctx: WorkspaceContext }) {
  const { data, modal, open, previewError, setPreviewError } = ctx;
  const file = data.files.find(
    (f) => f.id === modal?.id && f.patient === modal?.patient,
  );
  if (!file) return <Empty>Файл не знайдено.</Empty>;
  const type = previewType(file.name, file.type),
    url = "/api/files/" + file.id + "/preview";
  return (
    <>
      <div className="actions preview-actions">
        <Btn
          small
          icon="left"
          onClick={() =>
            open("patient", { patient: file.patient, tab: "files" })
          }
        >
          До файлів
        </Btn>
        <a className="btn small" href={"/api/files/" + file.id}>
          Завантажити
        </a>
      </div>
      {!type || previewError ? (
        <div className="notice">
          Не вдалося показати файл. Спробуйте завантажити його.
        </div>
      ) : type === "application/pdf" ? (
        <iframe className="preview-pdf" title={file.name} src={url} />
      ) : (
        <div className="preview-image">
          <img
            src={url}
            alt={file.name}
            onError={() => setPreviewError(true)}
          />
        </div>
      )}
      {type === "application/pdf" && (
        <p className="footnote">
          Якщо PDF не відображається у браузері, завантажте файл.
        </p>
      )}
    </>
  );
}

export function ModalContent({ ctx }: { ctx: WorkspaceContext }) {
  const { modal, data, today, fieldsFor, setModal, submitEntry, busy, selectedAppointment, deleteAppointment } = ctx;
  if (!modal) return null;
  if (modal.kind === "reminder") return <ViberReminder key={modal.id} ctx={ctx} />;
  if (modal.kind === "patient") return <PatientView ctx={ctx} />;
  if (modal.kind === "file-preview") return <FilePreview ctx={ctx} />;
  if (modal.kind === "perio") return <PerioView ctx={ctx} />;
  if (modal.kind === "doctor-patients") {
    const ids = new Set(
      data.appointments
        .filter((a) => a.doctor === modal.id && a.status !== "Скасовано")
        .map((a) => a.patient),
    );
    return patientTable(ctx, data.patients.filter((p) => ids.has(p.id)));
  }
  if (modal.kind === "print")
    return (
      <>
        <div className="no-print actions" style={{ marginBottom: 15 }}>
          <Btn primary icon="print" onClick={() => window.print()}>
            Друкувати
          </Btn>
        </div>
        <div id="print-sheet">
          <h1 style={{ fontSize: 22 }}>{modal.title}</h1>
          <p className="footnote">
            {data.clinic} · {dateLabel(today)}
          </p>
          {modal.rows?.map(([a, b], i) => (
            <p key={i} style={{ margin: "12px 0", whiteSpace: "pre-wrap" }}>
              <b>{a}:</b> {b || "—"}
            </p>
          ))}
          <p style={{ marginTop: 30 }}>Підпис лікаря ____________________</p>
        </div>
      </>
    );
  const fields = fieldsFor(modal);
  if (!fields.length) return <Empty>Немає доступних полів.</Empty>;
  return (
    <>
      <EntryForm
        key={
          modal.kind + "-" + (modal.id || "") + "-" + (modal.patient || "")
        }
        fields={fields}
        onClose={() => setModal(null)}
        onSubmit={submitEntry}
        busy={busy}
        treatment={modal.kind === "record" ? {
          procedures: data.records.find(r => r.id === modal.id)?.procedures,
        } : undefined}
        invoice={modal.kind === "invoice" ? {
          services: data.services,
          items: data.invoices.find(i => i.id === modal.id)?.items,
        } : undefined}
        booking={modal.kind === "appointment" ? {
          appointments: data.appointments,
          editingId: selectedAppointment?.id,
          existingTime: selectedAppointment?.time,
        } : undefined}
        onChange={(name, value, update) => {
          if (modal.kind === "record" && name === "appointment" && value) {
            const visit = data.appointments.find(a => a.id === value);
            if (visit) update({
              doctor: visit.doctor,
              date: visit.date,
              title: data.services.find(s => s.id === visit.service)?.name || "",
            });
          }
          if (modal.kind !== "invoice") return;
          if (name === "appointment" && value) {
            const a = data.appointments.find((x) => x.id === value),
              s = data.services.find((x) => x.id === a?.service);
            if (a)
              update({
                patient: a.patient,
                doctor: a.doctor,
                service: a.service,
                ...(s
                  ? { amount: String(s.price), description: s.name }
                  : {}),
              });
          }
          if (name === "patient" || name === "doctor" || name === "service")
            update({ appointment: "" });
          if (name === "service") {
            const s = data.services.find((x) => x.id === value);
            if (s) update({ amount: String(s.price), description: s.name });
          }
        }}
      />
      {modal.kind === "appointment" && selectedAppointment && (
        <div className="form-actions">
          {selectedAppointment.status !== "Скасовано" && <Btn small onClick={() =>
            ctx.open("reminder", { id: selectedAppointment.id })
          }>Нагадати у Viber</Btn>}
          {selectedAppointment.status !== "Скасовано" && <Btn small onClick={() =>
            ctx.open("record", {
              patient: selectedAppointment.patient,
              appointment: selectedAppointment.id,
              doctor: selectedAppointment.doctor,
            })
          }>Додати лікування</Btn>}
          <button
            type="button"
            className="btn small danger"
            onClick={() => deleteAppointment(selectedAppointment)}
          >
            Видалити запис
          </button>
        </div>
      )}
    </>
  );
}

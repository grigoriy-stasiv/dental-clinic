import { dateLabel, money, type Appointment } from "@/lib/types";
import { invoiceServiceRows } from "@/lib/invoice-label";
import type { WorkspaceContext } from "./controller";

export function PatientVisitDetails({ ctx, visit }: { ctx: WorkspaceContext; visit: Appointment }) {
  const { data, doctorName, serviceName, open } = ctx;
  const records = data.records.filter(r => r.patient === visit.patient && r.appointment === visit.id);
  const invoices = data.invoices.filter(i => i.patient === visit.patient && i.appointment === visit.id);
  return (
    <details className="visit-details" open={visit.status === "Завершено"}>
      <summary>Повна інформація про прийом</summary>
      <div className="visit-details-body">
        <dl className="visit-details-grid">
          <div><dt>Дата</dt><dd>{dateLabel(visit.date)}</dd></div>
          <div><dt>Час</dt><dd>{visit.time}</dd></div>
          <div><dt>Тривалість</dt><dd>{visit.duration} хв</dd></div>
          <div><dt>Лікар</dt><dd>{doctorName(visit.doctor)}</dd></div>
          <div><dt>Послуга</dt><dd>{serviceName(visit.service)}</dd></div>
          <div><dt>Кабінет</dt><dd>{visit.room || "Не вказано"}</dd></div>
          <div><dt>Статус прийому</dt><dd>{visit.status}</dd></div>
        </dl>
        <section className="visit-detail-section">
          <h4>Проведене лікування</h4>
          {records.length ? records.map(record => (
            <div className="visit-detail-entry" key={record.id}>
              <strong>{record.title}</strong>
              <p>{dateLabel(record.date)} · {doctorName(record.doctor)}</p>
              {record.procedures && record.procedures.length > 0 && <ul>
                {record.procedures.map((procedure, index) => <li key={index}>
                  {procedure.title}{procedure.amount !== undefined ? " · " + money(procedure.amount) : ""}
                </li>)}
              </ul>}
              {record.text && <p><b>Опис</b> {record.text}</p>}
              {record.rx && <p><b>Рецепт</b> {record.rx}</p>}
              <button type="button" className="btn small action-edit" onClick={() => open("record", { id: record.id, patient: visit.patient })}>Редагувати лікування</button>
            </div>
          )) : <p className="muted">Лікування до цього прийому ще не додано.</p>}
        </section>
        <section className="visit-detail-section">
          <h4>Рахунки та оплата</h4>
          {invoices.length ? invoices.map(invoice => (
            <div className="visit-detail-entry" key={invoice.id}>
              <strong>Рахунок № {invoice.number}</strong>
              <p>{dateLabel(invoice.date)} · {invoice.status}</p>
              <ul>{invoiceServiceRows(invoice).map(([name, price], index) => <li key={index}>{name} · {price}</li>)}</ul>
              <p>Сума {money(invoice.amount)}</p>
              {invoice.paidAt && <p>Дата оплати {dateLabel(invoice.paidAt)}</p>}
            </div>
          )) : <p className="muted">Рахунок до цього прийому не прив’язано.</p>}
        </section>
      </div>
    </details>
  );
}

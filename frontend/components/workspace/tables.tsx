import { PaginatedList } from "./PaginatedList";
import { type Appointment } from '@/lib/types';
import { type ReactNode } from 'react';
import type { WorkspaceContext } from './controller';
import { Avatar, Btn, Empty, Pill } from './ui';


export function appointmentTable(ctx: WorkspaceContext, list: Appointment[], compact = false) {
  const { open, patientName, serviceName, doctorName, isPaid, deleteAppointment, markAppointmentPaid, paymentFor } = ctx;
  return (
    <PaginatedList items={list} resetKey={String(ctx.day) + ":" + ctx.doctor} pageSize={compact ? Math.max(1, list.length) : 10}>
      {(pageItems) => list.length ? (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Час</th>
            <th>Пацієнт</th>
            <th>{compact ? "Послуга" : "Лікар / послуга"}</th>
            <th>Статус прийому</th>
            <th>Оплата</th>
            {!compact && <th></th>}
          </tr>
        </thead>
        <tbody>
          {pageItems.map((a) => (
            <tr key={a.id}>
              <td>
                <button
                  className="link-name time"
                  onClick={() => open("appointment", { id: a.id })}
                >
                  {a.time}
                </button>
                <div className="stat-note">{a.duration} хв</div>
              </td>
              <td>
                <div className="person">
                  <Avatar name={patientName(a.patient)} />
                  <button
                    className="link-name"
                    onClick={() =>
                      open("patient", { patient: a.patient, tab: "history" })
                    }
                  >
                    {patientName(a.patient)}
                  </button>
                </div>
              </td>
              <td>
                <b style={{ fontSize: 12 }}>{serviceName(a.service)}</b>
                {!compact && (
                  <div className="stat-note">{doctorName(a.doctor)}</div>
                )}
              </td>
              <td>
                <Pill status={a.status} />
              </td>
              <td>
                {isPaid(a.id) ? (
                  <Pill status="Сплачено" />
                ) : (
                  <span className="pill pending">Не сплачено</span>
                )}
              </td>
              {!compact && (
                <td>
                  <div className="actions">
                    <Btn
                      small
                      onClick={() => open("appointment", { id: a.id })}
                    >
                      Редагувати
                    </Btn>
                    <button
                      type="button"
                      className="btn small danger"
                      onClick={() => deleteAppointment(a)}
                    >
                      Видалити
                    </button>
                    {a.status !== "Скасовано" && !isPaid(a.id) && (
                      <Btn
                        small
                        primary
                        onClick={() => markAppointmentPaid(a.id)}
                      >
                        Позначити сплаченим
                      </Btn>
                    )}
                    {a.status !== "Скасовано" && !paymentFor(a.id) && (
                      <Btn
                        small
                        icon="wallet"
                        onClick={() =>
                          open("invoice", {
                            appointment: a.id,
                            patient: a.patient,
                            doctor: a.doctor,
                          })
                        }
                      >
                        Створити рахунок
                      </Btn>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty>Записів за цей день немає.</Empty>
  )}
    </PaginatedList>
  );
}

export function cardTitle(ctx: WorkspaceContext, title: string, sub?: string, action?: ReactNode) {

  return (
    <div className="card-heading">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

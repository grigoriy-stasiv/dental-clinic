import { invoiceServicesLabel, invoiceServiceRows } from '@/lib/invoice-label';
import { PaginatedList } from "./PaginatedList";
import { dateLabel, money } from '@/lib/types';
import type { WorkspaceContext } from './controller';
import { cardTitle } from './tables';
import { Btn, Empty, Heading, Pill, Stat } from './ui';
import { json } from './utils';

export function Billing({ ctx }: { ctx: WorkspaceContext }) {
  const { open, data, patientName, editInvoice, deleteInvoice, mutate, today, doctorName } = ctx;
  return (
    <>
      <Heading
        title="Рахунки та послуги"
        subtitle="Вартість послуг і облік оплат."
      >
        <Btn primary icon="plus" onClick={() => open("invoice")}>
          Новий рахунок
        </Btn>
      </Heading>
      <div className="stats">
        <Stat
          title="Сплачено"
          value={money(
            data.invoices
              .filter((i) => i.status === "Сплачено")
              .reduce((s, i) => s + i.amount, 0),
          )}
          note="Усі рахунки"
          icon="wallet"
        />
        <Stat
          title="До оплати"
          value={money(
            data.invoices
              .filter((i) => i.status !== "Сплачено")
              .reduce((s, i) => s + i.amount, 0),
          )}
          note="Неоплачені рахунки"
          icon="clock"
        />
        <Stat
          title="Рахунки"
          value={data.invoices.length}
          note="Усього"
          icon="file"
        />
      </div>
      <section className="card">
        {cardTitle(ctx, "Рахунки")}
        {data.invoices.length ? (
          <PaginatedList items={data.invoices}>
            {(pageItems) => (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>№ / дата</th>
                  <th>Пацієнт</th>
                  <th>Послуга</th>
                  <th>Сума</th>
                  <th>Статус</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((i) => (
                  <tr key={i.id}>
                    <td>
                      {i.number}
                      <div className="stat-note">{dateLabel(i.date)}</div>
                    </td>
                    <td>{patientName(i.patient)}</td>
                    <td>{invoiceServicesLabel(i)}</td>
                    <td>{money(i.amount)}</td>
                    <td>
                      <Pill status={i.status} />
                    </td>
                    <td>
                      <div className="actions">
                        <Btn small tone="edit" onClick={() => editInvoice(i)}>
                          Редагувати
                        </Btn>
                        <button
                          type="button"
                          className="btn small action-delete"
                          onClick={() => deleteInvoice(i)}
                        >
                          Видалити
                        </button>
                        {!i.appointment && (
                          <Btn
                            small
                            tone="info"
                            onClick={() => open("link-invoice", { id: i.id })}
                          >
                            Прив’язати запис
                          </Btn>
                        )}
                        {i.status !== "Сплачено" && (
                          <Btn
                            small
                            tone="paid"
                            onClick={() =>
                              void mutate(
                                "invoices/" + i.id,
                                json("PATCH", {
                                  status: "Сплачено",
                                  paidAt: today,
                                }),
                              )
                            }
                          >
                            Сплачено
                          </Btn>
                        )}
                        <Btn
                          small
                          icon="print"
                          onClick={() =>
                            open("print", {
                              title: "Рахунок " + i.number,
                              rows: [
                                ["Пацієнт", patientName(i.patient)],
                                ["Дата", dateLabel(i.date)],
                                ["Лікар", doctorName(i.doctor)],
                                ...invoiceServiceRows(i),
                                ["Сума", money(i.amount)],
                                ["Статус", i.status],
                              ],
                            })
                          }
                        >
                          Друк
                        </Btn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            )}
          </PaginatedList>
        ) : (
          <Empty>Рахунків поки немає.</Empty>
        )}
      </section>
      <section className="card section-block">
        {cardTitle(ctx, "Прайс послуг", undefined, <Btn small icon="plus" onClick={() => open("service")}>
          Додати послугу
        </Btn>)}
        <PaginatedList items={data.services}>
          {(pageItems) => (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Послуга</th>
                <th>Вартість</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{money(s.price)}</td>
                  <td>
                    <Btn small tone="edit" onClick={() => open("service", { id: s.id })}>
                      Змінити
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          )}
        </PaginatedList>
      </section>
    </>
  );
}

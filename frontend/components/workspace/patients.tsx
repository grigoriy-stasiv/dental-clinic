import { PatientVisitDetails } from './PatientVisitDetails';
import { invoiceServicesLabel } from '@/lib/invoice-label';
import { PaginatedList } from "./PaginatedList";
import { previewType } from '@/lib/file-preview';
import { dateLabel, money, type Patient } from '@/lib/types';
import Icon from '../Icon';
import type { WorkspaceContext } from './controller';
import { cardTitle } from './tables';
import { planCards } from './treatment';
import { Avatar, Btn, Empty, Heading, Pill } from './ui';

export function patientTable(ctx: WorkspaceContext, list: Patient[], manage = false) {
  const { open, textLink, restorePatient, archivePatient } = ctx;
  return (
    <PaginatedList items={list} resetKey={manage ? ctx.search + ":" + ctx.showArchivedPatients : String(ctx.modal?.id || "")}>
      {(pageItems) => list.length ? (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Пацієнт</th>
            <th>Дата народження</th>
            <th>Телефон</th>
            {manage && <th className="patient-actions-cell"></th>}
          </tr>
        </thead>
        <tbody>
          {pageItems.map((p) => (
            <tr key={p.id}>
              <td>
                <div className="person">
                  <Avatar name={p.name} />
                  <button
                    className="link-name"
                    onClick={() =>
                      open("patient", { patient: p.id, tab: "history" })
                    }
                  >
                    {p.name}
                  </button>
                </div>
              </td>
              <td>{dateLabel(p.birth)}</td>
              <td>
                <div className="patient-phone">
                  <span>{p.phone}</span>
                  {textLink("Картка", () =>
                    open("patient", { patient: p.id, tab: "history" }),
                  )}
                </div>
              </td>
              {manage && (
                <td className="patient-actions-cell">
                  <div className="actions patient-actions">
                    {p.archivedAt ? (
                      <Btn small onClick={() => restorePatient(p)}>
                        Відновити
                      </Btn>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn small patient-edit-button"
                          onClick={() =>
                            open("patient-edit", { id: p.id, patient: p.id })
                          }
                        >
                          Редагувати
                        </button>
                        <button
                          type="button"
                          className="btn small patient-delete-button"
                          onClick={() => archivePatient(p)}
                        >
                          Видалити
                        </button>
                      </>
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
    <Empty>Пацієнтів не знайдено.</Empty>
  )}
    </PaginatedList>
  );
}

export function Patients({ ctx }: { ctx: WorkspaceContext }) {
  const { open, search, setSearch, showArchivedPatients, setShowArchivedPatients, data } = ctx;
  return (
    <>
      <Heading
        title="База пацієнтів"
        subtitle="Картки, історія лікування та документи."
      >
        <Btn primary icon="plus" onClick={() => open("patient-edit")}>
          Додати пацієнта
        </Btn>
      </Heading>
      <section className="card">
        <div className="toolbar">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук за ім’ям або телефоном"
          />
          <label className="stat-note">
            <input
              type="checkbox"
              checked={showArchivedPatients}
              onChange={(e) => setShowArchivedPatients(e.target.checked)}
            />{" "}
            Архів пацієнтів
          </label>
        </div>
        {patientTable(ctx, data.patients.filter(
          (p) =>
            Boolean(p.archivedAt) === showArchivedPatients &&
            (p.name + " " + p.phone)
              .toLowerCase()
              .includes(search.toLowerCase()),
        ), true)}
      </section>
    </>
  );
}

export function PatientView({ ctx }: { ctx: WorkspaceContext }) {
  const { selectedPatient, modal, open, data, doctorName, serviceName, deleteRecord, restorePatient, archivePatient, startPerio, uploadFiles, deleteFile, editInvoice, deleteInvoice } = ctx;
  if (!selectedPatient) return null;
  const p = selectedPatient,
    tab = modal?.tab || "history";
  const tabs = [
    ["history", "Історія"],
    ["plans", "Плани"],
    ["documents", "Документи"],
    ["files", "Файли"],
    ["finance", "Оплати"],
  ];
  return (
    <>
      <div className="tabs">
        {tabs.map(([v, n]) => (
          <button
            key={v}
            className={"tab " + (v === tab ? "active" : "")}
            onClick={() => open("patient", { patient: p.id, tab: v })}
          >
            {n}
          </button>
        ))}
      </div>
      {tab === "history" && (
        <>
          <div className="details-grid">
            <div className="detail">
              <small>Дата народження</small>
              <b>{dateLabel(p.birth)}</b>
            </div>
            <div className="detail">
              <small>Стать</small>
              <b>{p.sex || "Не вказано"}</b>
            </div>
            <div className="detail">
              <small>Телефон</small>
              <b>{p.phone}</b>
            </div>
            <div className="detail">
              <small>Домашня адреса</small>
              <b>{(p.address ?? p.form043?.address) || "Не вказано"}</b>
            </div>
          </div>
          <div className="section-block">
            <h3>Анамнез</h3>
            <p className="muted">{p.notes || "Не заповнено"}</p>
          </div>
          <div className="section-block">
            {cardTitle(ctx, "Прийоми лікарів")}
            <PaginatedList pageSize={5} alwaysShow controlsAtTop items={data.appointments.filter(a => a.patient === p.id).sort((a, b) =>
              (b.date + b.time).localeCompare(a.date + a.time)
            )} resetKey={p.id}>
              {visits => visits.length ? <div className="stack">
                {visits.map(a => <div className="record" key={a.id}>
                  <div className="record-head">
                    <b>{dateLabel(a.date)} · {a.time}</b>
                    <Pill status={a.status}/>
                  </div>
                  <p>{doctorName(a.doctor)} · {serviceName(a.service)}</p>
                  {a.room && <p className="muted">{a.room}</p>}
                  <PatientVisitDetails ctx={ctx} visit={a} />
                  {a.status !== "Скасовано" && <div className="actions">
                    <Btn small icon="plus" onClick={() => open("record", { patient: p.id, appointment: a.id, doctor: a.doctor })}>
                      Додати лікування
                    </Btn>
                  </div>}
                </div>)}
              </div> : <Empty>Прийомів ще немає.</Empty>}
            </PaginatedList>
          </div>
          <div className="section-block">
            {cardTitle(ctx, "Історія лікування", undefined, <div className="actions">
              <Btn small icon="plus" onClick={() => open("record", { patient: p.id })}>Додати запис</Btn>
              <Btn small primary onClick={() => open("record", { patient: p.id, manual: true })}>Ввести вручну</Btn>
            </div>)}
            <div className="stack">
              <PaginatedList pageSize={5} alwaysShow controlsAtTop items={data.records.filter((r) => r.patient === p.id)} resetKey={p.id}>
              {(pageItems) => pageItems.map((r) => (
                  <div className="record" key={r.id}>
                    <div className="record-head">
                      <small>
                        {dateLabel(r.date)} · {doctorName(r.doctor)}
                      </small>
                      <div className="actions">
                        <Btn small tone="edit" onClick={() => open("record", { id: r.id, patient: p.id })}>
                          Змінити
                        </Btn>
                        <button type="button" className="btn small action-delete" onClick={() => deleteRecord(r.id, p.id)}>
                          Видалити
                        </button>
                      </div>
                    </div>
                    <h3>{r.title}</h3>
                    {r.appointment && <small className="muted">Пов’язано з прийомом</small>}
                    {r.procedures && r.procedures.length > 1 && <ul>
                      {r.procedures.map((procedure, index) => <li key={index}>{procedure.title}{procedure.amount !== undefined ? " · " + money(procedure.amount) : ""}</li>)}
                    </ul>}
                    {r.text && <p>{r.text}</p>}
                    <p>Рецепт: {r.rx || "—"}</p>
                    <p>Вартість: {r.procedures && !r.procedures.some(p => p.amount !== undefined) ? "Не вказано" : money(r.amount)}</p>
                  </div>
                ))}
            </PaginatedList>
              {!data.records.some((r) => r.patient === p.id) && (
                <Empty>Записів лікування ще немає.</Empty>
              )}
            </div>
          </div>
          <div className="actions section-block">
            <Btn
              small
              onClick={() =>
                open("patient-edit", { id: p.id, patient: p.id })
              }
            >
              Редагувати картку
            </Btn>
            {p.archivedAt ? (
              <Btn small onClick={() => restorePatient(p)}>
                Відновити картку
              </Btn>
            ) : (
              <>
                <Btn
                  small
                  icon="calendar"
                  onClick={() => open("appointment", { patient: p.id })}
                >
                  Записати на прийом
                </Btn>
                <button
                  type="button"
                  className="btn small danger"
                  onClick={() => archivePatient(p)}
                >
                  Видалити пацієнта
                </button>
              </>
            )}
          </div>
        </>
      )}
      {tab === "plans" && (
        <>
          <div className="card-heading">
            <h3>Плани лікування</h3>
            <Btn
              small
              icon="plus"
              onClick={() => open("plan", { patient: p.id })}
            >
              Створити
            </Btn>
          </div>
          {planCards(ctx, p.id)}
        </>
      )}
      {tab === "documents" && (
        <div className="stack">
          <div className="record">
            <h3>Форма 043/о</h3>
            <p>Медична картка стоматологічного хворого · чернетка</p>
            <div className="section-block">
              <Btn
                small
                icon="print"
                onClick={() => open("form043", { patient: p.id })}
              >
                Заповнити та друкувати
              </Btn>
            </div>
          </div>
          <div className="record">
            <h3>Пародонтальна карта</h3>
            <p>Вимірювання за зубами та ділянками</p>
            <div className="section-block">
              <Btn small icon="print" onClick={() => startPerio(p.id)}>
                Заповнити та друкувати
              </Btn>
            </div>
          </div>
        </div>
      )}
      {tab === "files" && (
        <>
          <div className="card-heading">
            <h3>Прикріплені файли</h3>
            <label className="btn small">
              <Icon name="upload" /> Додати
              <input
                type="file"
                multiple
                className="file-input"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  void uploadFiles(p.id, files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <div className="stack">
            <PaginatedList pageSize={5} alwaysShow controlsAtTop items={data.files.filter((x) => x.patient === p.id)} resetKey={p.id}>
              {(pageItems) => pageItems.map((x) => (
                <div className="record record-head" key={x.id}>
                  <div>
                    <b>{x.name}</b>
                    <small style={{ display: "block" }}>{x.size} байт</small>
                  </div>
                  <div className="actions">
                    {previewType(x.name, x.type) && (
                      <Btn
                        small
                        icon="file"
                        onClick={() =>
                          open("file-preview", { id: x.id, patient: p.id })
                        }
                      >
                        Переглянути
                      </Btn>
                    )}
                    <a className="btn small" href={"/api/files/" + x.id}>
                      Завантажити
                    </a>
                    <Btn
                      small
                      onClick={() => {
                        if (confirm("Назавжди видалити файл із бази даних? Відновити його через застосунок буде неможливо."))
                          void deleteFile(x.id, p.id);
                      }}
                    >
                      Видалити
                    </Btn>
                  </div>
                </div>
              ))}
            </PaginatedList>
          </div>
          {!data.files.some((x) => x.patient === p.id) && (
            <Empty>Файлів ще немає.</Empty>
          )}
        </>
      )}
      {tab === "finance" && (
        <>
          <div className="card-heading">
            <h3>Рахунки</h3>
            <Btn
              small
              icon="plus"
              onClick={() => open("invoice", { patient: p.id })}
            >
              Новий рахунок
            </Btn>
          </div>
          <PaginatedList pageSize={5} alwaysShow controlsAtTop items={data.invoices.filter((i) => i.patient === p.id)} resetKey={p.id}>
              {(pageItems) => pageItems.map((i) => (
              <div className="record" key={i.id}>
                <div className="record-head">
                  <b>
                    {i.number} · {money(i.amount)}
                  </b>
                  <Pill status={i.status} />
                </div>
                <p>{invoiceServicesLabel(i)}</p>
                <div className="actions section-block">
                  <Btn small onClick={() => editInvoice(i, true)}>
                    Редагувати
                  </Btn>
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() => deleteInvoice(i, true)}
                  >
                    Видалити
                  </button>
                </div>
              </div>
            ))}
            </PaginatedList>
          {!data.invoices.some((i) => i.patient === p.id) && (
            <Empty>Рахунків немає.</Empty>
          )}
        </>
      )}
    </>
  );
}

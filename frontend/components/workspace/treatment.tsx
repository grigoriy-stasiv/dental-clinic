import { PaginatedList } from "./PaginatedList";
import { dateLabel, money } from '@/lib/types';
import type { WorkspaceContext } from './controller';
import { Btn, Empty, Heading } from './ui';


export function planCards(ctx: WorkspaceContext, patient?: string) {
  const { data, patientName, doctorName, open } = ctx;
  const list = data.plans.filter((p) => !patient || p.patient === patient);
  return (
    <PaginatedList items={list} resetKey={patient || "all"}
      pageSize={patient ? 5 : 10} alwaysShow={Boolean(patient)} controlsAtTop={Boolean(patient)}>
      {(pageItems) => list.length ? (
    <div className="stack">
      {pageItems.map((p) => (
        <article className="record" key={p.id}>
          <div className="record-head">
            <div>
              <h3>{patientName(p.patient)}</h3>
              <small>
                {dateLabel(p.date)} · {doctorName(p.doctor)}
              </small>
            </div>
            <b>{money(p.amount)}</b>
          </div>
          {p.exam && <p>{p.exam}</p>}
          <p>{p.description}</p>
          <div className="actions section-block">
            <Btn
              small
              onClick={() => open("plan", { id: p.id, patient: p.patient })}
            >
              Редагувати
            </Btn>
            <Btn
              small
              icon="wallet"
              onClick={() =>
                open("invoice", {
                  patient: p.patient,
                  doctor: p.doctor,
                  plan: p.id,
                })
              }
            >
              Створити рахунок
            </Btn>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <Empty>Планів ще немає.</Empty>
  )}
    </PaginatedList>
  );
}

export function Plans({ ctx }: { ctx: WorkspaceContext }) {
  const { open } = ctx;
  return (
    <>
      <Heading
        title="Плани лікування"
        subtitle="Етапи лікування та запланована вартість."
      >
        <Btn primary icon="plus" onClick={() => open("plan")}>
          Створити план
        </Btn>
      </Heading>
      <section className="card">{planCards(ctx)}</section>
    </>
  );
}

export function PerioView({ ctx }: { ctx: WorkspaceContext }) {
  const { perioDraft, perioTooth, setPerioTooth, toothNumbers, setToothField, savePerio } = ctx;
  const v = perioDraft[perioTooth] || {};
  return (
    <>
      <p className="muted">
        Вкажіть глибину зондування в мм для кожної ділянки зуба.
      </p>
      <div className="form-stack section-block">
        <label>
          Зуб (FDI)
          <select
            value={perioTooth}
            onChange={(e) => setPerioTooth(e.target.value)}
          >
            {toothNumbers.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <div className="perio-grid">
          {["ЩМ", "ЩЦ", "ЩД", "ЯМ", "ЯЦ", "ЯД"].map((n, i) => (
            <label key={n}>
              {n}
              <input
                type="number"
                min="0"
                max="20"
                value={v[i] ?? ""}
                onChange={(e) => setToothField(String(i), e.target.value)}
              />
            </label>
          ))}
        </div>
        <p className="footnote">
          Щ — щічна, Я — язикова / піднебінна. М — медіальна, Ц — центральна,
          Д — дистальна.
        </p>
        <div className="form-grid">
          <label>
            Рухомість (0–3)
            <input
              type="number"
              min="0"
              max="3"
              value={v.mobility || ""}
              onChange={(e) => setToothField("mobility", e.target.value)}
            />
          </label>
          <label>
            Кровоточивість
            <input
              value={v.bleeding || ""}
              onChange={(e) => setToothField("bleeding", e.target.value)}
            />
          </label>
        </div>
      </div>
      <div className="form-actions">
        <Btn icon="print" onClick={() => void savePerio(true)}>
          Друк
        </Btn>
        <Btn primary onClick={() => void savePerio()}>
          Зберегти
        </Btn>
      </div>
    </>
  );
}

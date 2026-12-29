import { appointmentTrend, inStatsPeriod, type StatsPeriod } from '@/lib/statistics';
import { dateLabel, money } from '@/lib/types';
import type { WorkspaceContext } from './controller';
import { cardTitle } from './tables';
import { Empty, Heading, Stat } from './ui';

export function Stats({ ctx }: { ctx: WorkspaceContext }) {
  const { statsDate, today, period, data, setPeriod, setStatsDate } = ctx;
  const anchor = statsDate || today;
  const inPeriod = (d: string) => inStatsPeriod(d, period, anchor);
  const ap = data.appointments.filter(
    (a) => inPeriod(a.date) && a.status !== "Скасовано",
  );
  const inv = data.invoices.filter(
    (i) => inPeriod(i.paidAt || i.date) && i.status === "Сплачено",
  );
  const planCount = data.plans.filter((p) => inPeriod(p.date)).length;
  const patientCount =
    period === "all"
      ? data.patients.filter((p) => !p.archivedAt).length
      : new Set(ap.map((a) => a.patient)).size;
  const counts = data.doctors.map((d) => ({
    id: d.id,
    name: d.name,
    count: ap.filter((a) => a.doctor === d.id).length,
    paid: inv
      .filter((i) => i.doctor === d.id)
      .reduce((s, i) => s + i.amount, 0),
  }));
  const max = Math.max(1, ...counts.map((d) => d.count));
  const trend = appointmentTrend(ap, period, anchor),
    maxTrend = Math.max(1, ...trend.map((b) => b.count));
  const caption =
    period === "all"
      ? "Увесь час"
      : period === "year"
        ? anchor.slice(0, 4) + " рік"
        : period === "month"
          ? dateLabel(anchor, { month: "long", year: "numeric" })
          : dateLabel(anchor);
  return (
    <>
      <Heading
        title="Статистика клініки"
        subtitle="Підсумки та динаміка роботи клініки."
      />
      <section className="card stats-controls">
        <label>
          Період
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as StatsPeriod)}
          >
            {(
              [
                ["all", "Увесь час"],
                ["year", "За рік"],
                ["month", "За місяць"],
                ["day", "За день"],
              ] as const
            ).map(([v, n]) => (
              <option key={v} value={v}>
                {n}
              </option>
            ))}
          </select>
        </label>
        {period !== "all" && (
          <label>
            Дата для вибору періоду
            <input
              type="date"
              value={anchor}
              onChange={(e) => {
                if (e.target.value) setStatsDate(e.target.value);
              }}
            />
          </label>
        )}
        <b className="stats-caption">{caption}</b>
      </section>
      <div className="stats">
        <Stat
          title="Прийоми"
          value={ap.length}
          note="Без скасованих"
          icon="calendar"
        />
        <Stat
          title="Пацієнти"
          value={patientCount}
          note={period === "all" ? "У базі" : "У записах за період"}
          icon="users"
        />
        <Stat
          title="Оплати"
          value={money(inv.reduce((s, i) => s + i.amount, 0))}
          note="За період"
          icon="wallet"
        />
        <Stat
          title="Плани"
          value={planCount}
          note="За період"
          icon="clipboard"
        />
      </div>
      <section className="card">
        {cardTitle(ctx, "Динаміка прийомів", caption)}
        {trend.length ? (
          <div className="stats-trend-scroll">
            <div
              className="trend stats-trend"
              style={{
                gridTemplateColumns:
                  "repeat(" + trend.length + ", minmax(0, 1fr))",
                minWidth: Math.max(1, trend.length) * 42,
              }}
            >
              {trend.map((b) => (
                <div key={b.key} title={b.detail + ": " + b.count}>
                  <b>{b.count}</b>
                  <span
                    style={{ height: Math.max(3, (b.count / maxTrend) * 90) }}
                  />
                  <small>{b.label}</small>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Empty>Прийомів за обраний період немає.</Empty>
        )}
      </section>
      <section className="card section-block">
        {cardTitle(ctx, "Активність лікарів", "Записи за обраний період")}
        {counts.map((c) => (
          <div className="chart-row" key={c.id}>
            <span>{c.name}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{ width: (c.count / max) * 100 + "%" }}
              />
            </div>
            <b>{c.count}</b>
          </div>
        ))}
      </section>
      <section className="card section-block">
        {cardTitle(ctx, "Фінанси за лікарями", caption)}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Лікар</th>
                <th>Записи</th>
                <th>Сплачено</th>
              </tr>
            </thead>
            <tbody>
              {counts.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.count}</td>
                  <td>{money(c.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

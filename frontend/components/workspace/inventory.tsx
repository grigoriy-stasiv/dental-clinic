import { PaginatedList } from "./PaginatedList";
import { dateLabel } from '@/lib/types';
import Icon from '../Icon';
import type { WorkspaceContext } from './controller';
import { cardTitle } from './tables';
import { Btn, Empty, Heading } from './ui';

export function Inventory({ ctx }: { ctx: WorkspaceContext }) {
  const { open, importStock, exportStock, data } = ctx;
  return (
    <>
      <Heading
        title="Склад матеріалів"
        subtitle="Залишки, надходження, списання та переміщення."
      >
        <Btn primary icon="plus" onClick={() => open("stock")}>
          Новий товар
        </Btn>
      </Heading>
      <section className="card">
        {cardTitle(ctx, "Залишки", undefined, <div className="actions">
          <label className="btn small">
            <Icon name="upload" /> Імпорт CSV
            <input
              className="file-input"
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void importStock(file);
                e.target.value = "";
              }}
            />
          </label>
          <Btn small onClick={exportStock}>
            Експорт CSV
          </Btn>
          <Btn small icon="plus" onClick={() => open("movement")}>
            Рух товару
          </Btn>
        </div>)}
        <PaginatedList items={data.stock}>
          {(pageItems) => (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Товар</th>
                <th>Склад</th>
                <th>Залишок</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.warehouse}</td>
                  <td>
                    {s.quantity} {s.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          )}
        </PaginatedList>
      </section>
      <section className="card section-block">
        {cardTitle(ctx, "Журнал руху")}
        <PaginatedList items={[...data.movements].reverse()}>
          {(pageItems) => data.movements.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Товар</th>
                  <th>Операція</th>
                  <th>Кількість</th>
                  <th>Склад</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((m) => (
                  <tr key={m.id}>
                    <td>{dateLabel(m.date)}</td>
                    <td>{m.name}</td>
                    <td>{m.type}</td>
                    <td>{m.quantity}</td>
                    <td>{m.warehouse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Операцій ще немає.</Empty>
          )}
        </PaginatedList>
      </section>
    </>
  );
}

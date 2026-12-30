import { PaginatedList } from "./PaginatedList";
import { money } from '@/lib/types';
import type { WorkspaceContext } from './controller';
import { Btn, Empty, Heading } from './ui';

export function Services({ ctx }: { ctx: WorkspaceContext }) {
  const { data, serviceSearch, open, setServiceSearch } = ctx;
  const list = data.services.filter((s) =>
    s.name
      .toLocaleLowerCase("uk-UA")
      .includes(serviceSearch.trim().toLocaleLowerCase("uk-UA")),
  );
  return (
    <>
      <Heading
        title="Послуги клініки"
        subtitle="Прайс стоматологічних послуг для записів і рахунків."
      >
        <Btn primary icon="plus" onClick={() => open("service")}>
          Додати послугу
        </Btn>
      </Heading>
      <section className="card">
        <div className="toolbar">
          <input
            type="search"
            aria-label="Пошук послуг"
            placeholder="Пошук послуги"
            value={serviceSearch}
            onChange={(e) => setServiceSearch(e.target.value)}
          />
        </div>
        <PaginatedList items={list} resetKey={serviceSearch}>
          {(pageItems) => list.length ? (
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
                      <Btn
                        small
                        tone="edit"
                        onClick={() => open("service", { id: s.id })}
                      >
                        Змінити
                      </Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>
            {serviceSearch
              ? "Послуг за цим запитом не знайдено."
              : "У прайсі ще немає послуг."}
          </Empty>
          )}
        </PaginatedList>
      </section>
    </>
  );
}

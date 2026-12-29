import { PaginatedList } from "./PaginatedList";
import type { WorkspaceContext } from './controller';
import { Avatar, Btn, Heading } from './ui';

export function Doctors({ ctx }: { ctx: WorkspaceContext }) {
  const { open, data, appointments, today, setDoctor, navigate } = ctx;
  return (
    <>
      <Heading
        title="Лікарі клініки"
        subtitle="Команда та індивідуальні календарі."
      >
        <Btn primary icon="plus" onClick={() => open("doctor")}>
          Додати лікаря
        </Btn>
      </Heading>
      <section className="card">
        <PaginatedList items={data.doctors}>
          {(pageItems) => pageItems.map((d) => (
          <div className="doctor-row" key={d.id}>
            <Avatar name={d.name} />
            <div className="doctor-info">
              <b>{d.name}</b>
              <small>
                {d.specialty} · {appointments(today, d.id).length} записів
                сьогодні
              </small>
            </div>
            <div className="actions">
              <Btn
                small
                onClick={() => open("doctor-patients", { id: d.id })}
              >
                Пацієнти
              </Btn>
              <Btn
                small
                icon="calendar"
                onClick={() => {
                  setDoctor(d.id);
                  navigate("calendar");
                }}
              >
                Календар
              </Btn>
              <Btn small onClick={() => open("doctor", { id: d.id })}>
                Змінити
              </Btn>
            </div>
          </div>
          ))}
        </PaginatedList>
      </section>
    </>
  );
}

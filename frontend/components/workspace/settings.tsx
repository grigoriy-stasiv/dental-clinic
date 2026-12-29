import type { WorkspaceContext } from './controller';
import { cardTitle } from './tables';
import { Btn, Heading } from './ui';

export function Settings({ ctx }: { ctx: WorkspaceContext }) {
  const { data, open } = ctx;
  return (
    <>
      <Heading title="Налаштування" subtitle="Дані робочого простору." />
      <section className="card">
        {cardTitle(ctx, "Клініка", data.clinic, <Btn small onClick={() => open("settings")}>
          Змінити
        </Btn>)}
        <div className="notice">
          Дані зберігаються в MongoDB. Перед використанням із реальними
          медичними даними потрібна окрема підготовка виробничої системи.
        </div>
      </section>
    </>
  );
}

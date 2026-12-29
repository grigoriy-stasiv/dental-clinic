import { Billing } from './billing';
import type { WorkspaceContext } from './controller';
import { Doctors } from './doctors';
import { Inventory } from './inventory';
import { Calendar, Dashboard } from './overview';
import { Patients } from './patients';
import { Services } from './services';
import { Settings } from './settings';
import { Stats } from './statistics';
import { Plans } from './treatment';

export function CurrentView({ ctx }: { ctx: WorkspaceContext }) {
  const { view } = ctx;
  switch (view) {
    case "dashboard":
      return <Dashboard ctx={ctx} />;
    case "calendar":
      return <Calendar ctx={ctx} />;
    case "patients":
      return <Patients ctx={ctx} />;
    case "plans":
      return <Plans ctx={ctx} />;
    case "services":
      return <Services ctx={ctx} />;
    case "billing":
      return <Billing ctx={ctx} />;
    case "doctors":
      return <Doctors ctx={ctx} />;
    case "stats":
      return <Stats ctx={ctx} />;
    case "inventory":
      return <Inventory ctx={ctx} />;
    case "settings":
      return <Settings ctx={ctx} />;
    default:
      return <Dashboard ctx={ctx} />;
  }
}

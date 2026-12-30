import type { ClinicData } from "./types";

export function withoutAppointment(data: ClinicData, id: string): ClinicData {
  return {
    ...data,
    appointments: data.appointments.filter(a => a.id !== id),
    records: data.records.map(record => {
      if (record.appointment !== id) return record;
      const { appointment: _appointment, ...unlinked } = record;
      return unlinked;
    }),
    invoices: data.invoices.map(invoice => {
      if (invoice.appointment !== id) return invoice;
      const { appointment: _appointment, ...unlinked } = invoice;
      return unlinked;
    }),
  };
}

import type { ClinicData } from "./types";

export function withoutAppointment(data: ClinicData, id: string): ClinicData {
  return {
    ...data,
    appointments: data.appointments.filter(a => a.id !== id),
    invoices: data.invoices.map(invoice => {
      if (invoice.appointment !== id) return invoice;
      const { appointment: _appointment, ...unlinked } = invoice;
      return unlinked;
    }),
  };
}

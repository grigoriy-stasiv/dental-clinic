import test from "node:test";
import assert from "node:assert/strict";
import { withoutAppointment } from "../../frontend/lib/appointment-state";
import { availableTimes } from "../../frontend/lib/availability";
import { emptyClinic, type Appointment } from "../../frontend/lib/types";

test("deleting a booking frees its time and preserves linked invoices", () => {
  const appointment: Appointment = {
    id: "a1", patient: "p1", doctor: "d1", room: "Кабінет 1",
    date: "2030-01-02", time: "10:00", duration: 30, service: "s1", status: "Підтверджено",
  };
  const data = { ...emptyClinic, appointments: [appointment], records: [{
    id: "r1", patient: "p1", doctor: "d1", date: appointment.date,
    title: "Лікування", text: "Опис", rx: "", amount: 100, appointment: "a1",
  }], invoices: [{
    id: "i1", number: "1", patient: "p1", doctor: "d1", service: "s1",
    date: appointment.date, amount: 100, description: "Послуга", status: "Сплачено", appointment: "a1",
  }] };
  const selection = { date: appointment.date, doctor: "d1", room: "Кабінет 1", duration: 30 };
  assert(!availableTimes(data.appointments, selection).includes("10:00"));
  const updated = withoutAppointment(data, "a1");
  assert(availableTimes(updated.appointments, selection).includes("10:00"));
  assert.equal(updated.invoices[0].appointment, undefined);
  assert.equal(updated.records[0].appointment, undefined);
  assert.equal(updated.records[0].text, "Опис");
  assert.equal(data.appointments.length, 1);
  assert.deepEqual(withoutAppointment(updated, "a1"), updated);
});

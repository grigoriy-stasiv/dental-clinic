import test from "node:test";
import assert from "node:assert/strict";
import { availableTimes, bookingTimeSlots } from "../../frontend/lib/availability";
import type { Appointment } from "../../frontend/lib/types";

const selection = { date: "2030-01-02", doctor: "d1", room: "Кабінет 1", duration: 45 };
const appointment: Appointment = {
  id: "a1", patient: "p1", doctor: "d1", room: "Кабінет 2",
  date: selection.date, time: "09:15", duration: 45, service: "s1", status: "Підтверджено",
};
test("free times exclude overlaps for either doctor or room", () => {
  const times = availableTimes([appointment, {...appointment, id: "a2", doctor: "d2", room: "Кабінет 1", time: "10:15"}], selection);
  assert(!times.includes("09:00"));
  assert(!times.includes("09:45"));
  assert(!times.includes("10:00"));
  assert(times.includes("11:00"));
  assert(times.includes("19:15"));
  assert(!times.includes("19:30"));
});
test("editing ignores the current booking and cancellations do not block slots", () => {
  assert(availableTimes([appointment], {...selection, editingId: "a1", existingTime: "09:15"}).includes("09:15"));
  assert(availableTimes([{...appointment, status: "Скасовано"}], selection).includes("09:15"));
});
test("new bookings exclude past times and require a complete selection", () => {
  assert.deepEqual(availableTimes([], {...selection, room: ""}), []);
  assert.deepEqual(availableTimes([], selection, new Date(2030, 0, 3)), []);
  assert.equal(availableTimes([], selection, new Date(2030, 0, 2, 10, 1))[0], "10:15");
});

test("the full day includes booked, past and available slots", () => {
  const slots = bookingTimeSlots([appointment], selection, new Date(2030, 0, 2, 9, 5));
  assert.equal(slots[0].time, "09:00");
  assert.equal(slots[0].status, "past");
  assert.equal(slots.find(s => s.time === "09:15")?.status, "booked");
  assert.equal(slots.find(s => s.time === "10:00")?.status, "available");
  assert.equal(slots.at(-1)?.time, "19:45");
  assert.equal(slots.at(-1)?.status, "outside");
});

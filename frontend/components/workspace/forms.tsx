import { validateFields, type Field } from '@/lib/form-validation';
import { dateKey, type Appointment } from '@/lib/types';
import { availableTimes } from '@/lib/availability';
import { useState, type FormEvent } from 'react';
import { Btn } from './ui';

export const options = (items: { id: string; name: string }[]) =>
  items.map((x) => ({ value: x.id, label: x.name }));

export const f = (
  name: string,
  label: string,
  type = "text",
  value: string | number = "",
  extra: Partial<Field> = {},
): Field => ({ name, label, type, value, required: true, ...extra });

export const select = (
  name: string,
  label: string,
  items: { id: string; name: string }[],
  value = "",
): Field =>
  f(name, label, "select", value || items[0]?.id || "", {
    options: options(items),
  });

export const area = (
  name: string,
  label: string,
  value = "",
  required = false,
): Field => f(name, label, "textarea", value, { full: true, required });

export const num = (
  name: string,
  label: string,
  value: number | string = 0,
  min = 0,
  max?: number,
): Field => f(name, label, "number", value, { min, max, step: "0.01" });

export function EntryForm({
  fields,
  onSubmit,
  onClose,
  busy,
  onChange,
  booking,
}: {
  fields: Field[];
  onChange?: (
    name: string,
    value: string,
    update: (v: Record<string, string>) => void,
  ) => void;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
  busy: boolean;
  booking?: { appointments: Appointment[]; editingId?: string; existingTime?: string };
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((x) => [x.name, String(x.value ?? "")])),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const slots = booking ? availableTimes(booking.appointments, {
    date: values.date || "", doctor: values.doctor || "", room: values.room || "",
    duration: Number(values.duration), editingId: booking.editingId, existingTime: booking.existingTime,
  }, booking.editingId ? undefined : new Date()) : [];
  const activeFields = fields.map(field => booking && values.status !== "Скасовано" && field.name === "time"
    ? { ...field, type: "select", options: slots.map(t => ({ value: t, label: t })) }
    : field);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const next = validateFields(activeFields, values, dateKey(new Date()));
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      (
        e.currentTarget.elements.namedItem(first) as HTMLElement | null
      )?.focus();
      return;
    }
    const data: Record<string, unknown> = { ...values };
    fields
      .filter((x) => x.type === "number" && values[x.name]?.trim() !== "")
      .forEach((x) => (data[x.name] = Number(values[x.name])));
    void onSubmit(data);
  }
  function change(name: string, value: string) {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setValues((prev) => ({
      ...prev, [name]: value,
      ...(booking && ["date", "doctor", "room", "duration"].includes(name) ? { time: "" } : {}),
    }));
    onChange?.(name, value, (patch) =>
      setValues((prev) => ({ ...prev, ...patch })),
    );
  }
  return (
    <form noValidate onSubmit={submit}>
      <div className="form-grid">
        {fields.map((x) => {
          if (booking && values.status !== "Скасовано" && x.name === "time") return (
            <fieldset className="full time-slots" key={x.name}>
              <legend>Вільний час</legend>
              <p className="stat-note">Години роботи 09:00–18:00, крок 15 хв.</p>
              {!values.date || !values.doctor || !values.room || !values.duration
                ? <p className="stat-note">Оберіть дату, лікаря, кабінет і тривалість.</p>
                : slots.length ? <div className="time-slot-grid">
                  {slots.map(t => <button key={t} type="button"
                    className={"btn small " + (values.time === t ? "primary" : "")}
                    aria-pressed={values.time === t} onClick={() => change("time", t)}>{t}</button>)}
                </div> : <p className="notice">Вільних годин на цю дату немає.</p>}
              {errors.time && <small className="field-error">{errors.time}</small>}
            </fieldset>
          );
          const props = {
            name: x.name,
            required: x.required,
            "aria-invalid": !!errors[x.name],
            "aria-describedby": errors[x.name] ? "error-" + x.name : undefined,
            value: values[x.name] ?? "",
            onChange: (
              e: React.ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
              >,
            ) => change(x.name, e.target.value),
          };
          return (
            <label key={x.name} className={x.full ? "full" : ""}>
              {x.label}
              {x.type === "select" ? (
                <select {...props}>
                  {x.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : x.type === "textarea" ? (
                <textarea {...props} />
              ) : (
                <input
                  {...props}
                  type={x.type}
                  min={x.min}
                  max={x.max}
                  step={x.step}
                />
              )}
              {errors[x.name] && (
                <small id={"error-" + x.name} className="field-error">
                  {errors[x.name]}
                </small>
              )}
            </label>
          );
        })}
      </div>
      <div className="form-actions">
        <Btn onClick={onClose}>Скасувати</Btn>
        <button className="btn primary" disabled={busy} type="submit">
          {busy ? "Збереження…" : "Зберегти"}
        </button>
      </div>
    </form>
  );
}

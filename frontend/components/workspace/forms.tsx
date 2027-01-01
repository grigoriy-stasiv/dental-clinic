import { validateFields, type Field } from '@/lib/form-validation';
import { dateKey, type Appointment, type Service, type InvoiceItem, type TreatmentProcedure } from '@/lib/types';
import { bookingTimeSlots } from '@/lib/availability';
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
  invoice,
  treatment,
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
  invoice?: { services: Service[]; items?: InvoiceItem[] };
  treatment?: { procedures?: TreatmentProcedure[] };
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((x) => [x.name, String(x.value ?? "")])),
  );
  const [extraItems, setExtraItems] = useState<{ service: string; price: string }[]>(() =>
    invoice?.items?.slice(1).map(item => ({ service: item.service, price: String(item.price) })) || []
  );
  const [procedures, setProcedures] = useState<{ title: string; amount: string }[]>(() =>
    treatment?.procedures?.slice(1).map(p => ({ title: p.title, amount: String(p.amount ?? "") })) || []
  );
  const [procedureError, setProcedureError] = useState("");
  const [invoiceError, setInvoiceError] = useState("");
  function addItem() {
    setExtraItems(items => [...items, { service: "", price: "" }]);
    setInvoiceError("");
  }
  function updateItem(index: number, patch: Partial<{ service: string; price: string }>) {
    setExtraItems(items => items.map((item, i) => i === index ? { ...item, ...patch } : item));
    setInvoiceError("");
  }
  const [errors, setErrors] = useState<Record<string, string>>({});
  const timeSlots = booking ? bookingTimeSlots(booking.appointments, {
    date: values.date || "", doctor: values.doctor || "", room: values.room || "",
    duration: Number(values.duration), editingId: booking.editingId, existingTime: booking.existingTime,
  }, booking.editingId ? undefined : new Date()) : [];
  const slots = timeSlots.filter(slot => slot.status === "available").map(slot => slot.time);
  const activeFields = fields.map(field => booking && values.status !== "Скасовано" && field.name === "time"
    ? { ...field, type: "select", options: slots.map(t => ({ value: t, label: t })) }
    : field);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const next = validateFields(activeFields, values, dateKey(new Date()));
    if (booking && values.status !== "Скасовано" && values.time && !slots.includes(values.time)) {
      next.time = "Цей час недоступний для вибраного лікаря, кабінету або тривалості. Оберіть вільний час.";
    }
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
    if (treatment) {
      const toProcedure = (title: string, amount: string): TreatmentProcedure => ({
        title: title.trim(), ...(amount.trim() ? { amount: Number(amount) } : {}),
      });
      const entries = [toProcedure(values.title || "", values.amount || ""),
        ...procedures.map(p => toProcedure(p.title, p.amount))];
      if (entries.length > 100 || entries.some(p => !p.title || (p.amount !== undefined &&
          (!Number.isFinite(p.amount) || p.amount < 0 || !Number.isSafeInteger(Math.round(p.amount * 100)) ||
           Math.abs(p.amount * 100 - Math.round(p.amount * 100)) > 0.000001)))) {
        setProcedureError("Вкажіть назви процедур і, за потреби, коректну вартість.");
        return;
      }
      data.procedures = entries;
      data.title = entries[0].title;
      data.amount = entries.reduce((sum, p) => sum + Math.round((p.amount ?? 0) * 100), 0) / 100;
    }
    if (invoice) {
      const items = [
        { service: values.service, price: Number(values.amount) },
        ...extraItems.map(item => ({ service: item.service, price: Number(item.price) })),
      ];
      if (items.some(item => !item.service || !invoice.services.some(s => s.id === item.service) || !Number.isFinite(item.price) || item.price < 0) ||
          extraItems.some(item => !item.price.trim())) {
        setInvoiceError("Оберіть послугу та вкажіть коректну вартість у кожному рядку.");
        return;
      }
      data.items = items;
      data.amount = Math.round(items.reduce((sum, item) => sum + Math.round(item.price * 100), 0)) / 100;
    }
    void onSubmit(data);
  }
  function change(name: string, value: string) {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      if (booking && ["date", "doctor", "room", "duration"].includes(name)) delete next.time;
      return next;
    });
    setValues((prev) => ({
      ...prev, [name]: value,
      ...(booking && ["date", "room"].includes(name) ? { time: "" } : {}),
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
              <legend>Години прийому</legend>
              <p className="stat-note">09:00–20:00, крок 15 хв. Зелені — зайняті, сірі — недоступні. Оберіть вільний час.</p>
              {!values.date || !values.doctor || !values.room || !values.duration
                ? <p className="stat-note">Оберіть дату, лікаря, кабінет і тривалість.</p>
                : <>
                  <div className="time-slot-grid">
                    {timeSlots.map(({ time, status }) => <button key={time} type="button"
                      className={"btn small time-slot " + (status === "booked" ? "booked" : status === "available" && values.time === time ? "primary" : "")}
                      disabled={status !== "available"}
                      aria-label={time + (status === "booked" ? " — зайнято" : status === "available" ? " — вільно" : " — недоступно")}
                      aria-pressed={values.time === time && status === "available"} onClick={() => change("time", time)}>{time}</button>)}
                  </div>
                  {!slots.length && <p className="notice">Вільних годин на цю дату немає.</p>}
                </>}
              {values.time && !slots.includes(values.time) && <p className="field-error">Обраний час {values.time} недоступний для поточних параметрів. Оберіть вільний час або змініть тривалість чи лікаря.</p>}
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
          if (treatment && x.name === "title") return (
            <div className="full" key={x.name}>
              <div className="actions" style={{ alignItems: "end" }}>
                <label style={{ flex: 1 }}>Основна процедура
                  <input {...props} type="text" />
                  {errors.title && <small id="error-title" className="field-error">{errors.title}</small>}
                </label>
                <button type="button" className="btn small" disabled={procedures.length >= 99} onClick={() => {
                  setProcedures(list => [...list, { title: "", amount: "" }]); setProcedureError("");
                }}>+ Процедура</button>
              </div>
              <label>Вартість основної процедури, ₴ (необов’язково)
                <input type="number" min="0" step="0.01" value={values.amount ?? ""} onChange={e => change("amount", e.target.value)} />
                {errors.amount && <small className="field-error">{errors.amount}</small>}
              </label>
              {procedures.map((p, index) => (
                <div className="form-grid" key={index}>
                  <label>Назва процедури
                    <input value={p.title} onChange={e => {
                      setProcedures(list => list.map((item, i) => i === index ? { ...item, title: e.target.value } : item));
                      setProcedureError("");
                    }} />
                  </label>
                  <label>Вартість, ₴ (необов’язково)
                    <input type="number" min="0" step="0.01" value={p.amount} onChange={e => {
                      setProcedures(list => list.map((item, i) => i === index ? { ...item, amount: e.target.value } : item));
                      setProcedureError("");
                    }} />
                  </label>
                  <button type="button" className="btn small action-delete" onClick={() => {
                    setProcedures(list => list.filter((_, i) => i !== index)); setProcedureError("");
                  }}>Видалити процедуру</button>
                </div>
              ))}
              {procedureError && <p role="alert" className="field-error">{procedureError}</p>}
            </div>
          );
          if (treatment && x.name === "amount") return null;
          return (
            <label key={x.name} className={x.full ? "full" : ""}>
              {invoice && x.name === "amount" ? "Вартість основної послуги, ₴" : x.label}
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
        {invoice && (
          <fieldset className="full invoice-items">
            <legend>Додаткові послуги</legend>
            {extraItems.map((item, index) => (
              <div className="invoice-item-row" key={index}>
                <label>Послуга
                  <select value={item.service} onChange={e => {
                    const service = invoice.services.find(s => s.id === e.target.value);
                    updateItem(index, { service: service?.id || "", price: service ? String(service.price) : "" });
                  }}>
                    <option value="">Оберіть послугу</option>
                    {invoice.services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                <label>Вартість, ₴
                  <input type="number" min="0" step="0.01" value={item.price}
                    onChange={e => updateItem(index, { price: e.target.value })} />
                </label>
                <button type="button" className="btn small action-delete" onClick={() => {
                  setExtraItems(items => items.filter((_, i) => i !== index)); setInvoiceError("");
                }}>Прибрати</button>
              </div>
            ))}
            <button type="button" className="btn small action-info" onClick={addItem}>
              Додати послугу
            </button>
            {!invoice.services.length && <p className="stat-note">Спочатку додайте послуги до прайсу клініки.</p>}
            <p className="invoice-total">Разом: {((Number(values.amount) || 0) + extraItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0)).toFixed(2)} ₴</p>
            {invoiceError && <p className="field-error" role="alert">{invoiceError}</p>}
          </fieldset>
        )}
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

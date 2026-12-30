import express, {
  type Request,
  type Response,
  type ErrorRequestHandler,
} from "express";
import { randomUUID } from "node:crypto";
import { Binary } from "mongodb";
import { database } from "./mongodb.js";
import {
  registerUser,
  loginUser,
  authMiddleware,
  type AuthUser,
} from "./auth.js";
import { collections } from "./types.js";
import { collectionName, failure, operationFailure } from "./api.js";
import { invoiceTotal } from "./invoice-items.js";
import type { InvoiceItem } from "./types.js";
import { validationError, validDate, localDate } from "./validation.js";
import { previewType } from "./file-preview.js";
import type { CollectionName } from "./types.js";

const app = express();
const referenceFields: Partial<Record<CollectionName, Record<string, string>>> =
  {
    appointments: {
      patient: "patients",
      doctor: "doctors",
      service: "services",
    },
    records: { patient: "patients", doctor: "doctors" },
    plans: { patient: "patients", doctor: "doctors" },
    invoices: { patient: "patients", doctor: "doctors", service: "services" },
    perio: { patient: "patients" },
  };
async function referenceError(
  name: CollectionName,
  data: Record<string, unknown>,
) {
  const refs = referenceFields[name];
  if (!refs) return null;
  const db = await database();
  const labels: Record<string, string> = {
    patient: "Пацієнта",
    doctor: "Лікаря",
    service: "Послугу",
  };
  if (name === "records" && data.appointment) {
    const visit = await db.collection("appointments").findOne({ id: data.appointment });
    if (!visit || visit.patient !== data.patient || visit.doctor !== data.doctor)
      return "Прийом має належати цьому пацієнту та лікарю.";
    if (visit.status === "Скасовано") return "Не можна додати лікування до скасованого прийому.";
  }
  for (const [field, collection] of Object.entries(refs)) {
    if (!(await db.collection(collection).findOne({ id: data[field] })))
      return (labels[field] || field) + " не знайдено. Оновіть список.";
  }
  return null;
}

async function prepareInvoiceItems(data: Record<string, unknown>) {
  if (!Array.isArray(data.items)) return null;
  const items = data.items as InvoiceItem[];
  const db = await database();
  const services = await db.collection("services").find({ id: { $in: items.map(i => i.service) } }).toArray();
  const byId = new Map(services.map(s => [String(s.id), String(s.name)]));
  if (items.some(i => !byId.has(i.service))) return "Одну з послуг не знайдено. Оновіть список.";
  data.items = items.map(i => ({ service: i.service, price: i.price, name: byId.get(i.service)! }));
  data.amount = invoiceTotal(items);
  return null;
}

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
async function appointmentError(data: Record<string, unknown>, id?: string) {
  if (data.status === "Скасовано") return "";
  const start = minutes(String(data.time)),
    end = start + Number(data.duration);
  if (
    !Number.isFinite(start) ||
    start < 0 ||
    Number(data.duration) < 5 ||
    end > 1440
  )
    return "Некоректний час прийому";
  const db = await database();
  const others = await db
    .collection("appointments")
    .find({
      $or: [
        { doctor: data.doctor },
        ...(data.room ? [{ room: data.room }] : []),
      ],
      date: data.date,
      status: { $ne: "Скасовано" },
      ...(id ? { id: { $ne: id } } : {}),
    })
    .toArray();
  const overlapping = others.filter(
    (a) => start < minutes(String(a.time)) + Number(a.duration) && end > minutes(String(a.time)),
  );
  if (overlapping.some((a) => a.doctor === data.doctor)) return "У лікаря вже є запис на цей час";
  if (data.room && overlapping.some((a) => a.room === data.room)) return "Кабінет уже зайнятий на цей час";
  return "";
}

app.post(
  "/api/files",
  express.raw({ type: "multipart/form-data", limit: "9mb" }),
  async (req: Request, res: Response) => {
    try {
      let form: FormData;
      try {
        const request = new globalThis.Request("http://localhost/api/files", {
          method: "POST",
          headers: { "content-type": String(req.headers["content-type"]) },
          body: new Uint8Array(req.body as Buffer),
        });
        form = await request.formData();
      } catch {
        return failure(res, "Не вдалося прочитати файл. Оберіть його ще раз.");
      }
      const file = form.get("file"),
        patient = form.get("patient");
      if (!(file instanceof File) || typeof patient !== "string" || !patient)
        return failure(res, "Оберіть файл і пацієнта");
      if (file.size === 0) return failure(res, "Файл порожній.");
      if (file.size > 8 * 1024 * 1024)
        return failure(res, "Максимальний розмір файлу 8 МБ");
      const db = await database();
      if (!(await db.collection("patients").findOne({ id: patient })))
        return failure(res, "Пацієнта не знайдено", 404);
      const meta = {
        id: randomUUID(),
        patient,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
      };
      await db
        .collection("files")
        .insertOne({ ...meta, content: Buffer.from(await file.arrayBuffer()) });
      return res.status(201).json(meta);
    } catch (error) {
      return operationFailure(res, error);
    }
  },
);
app.use(express.json());
app.post("/api/auth/register", async (req: Request, res: Response) => {
  const { email, password, name, inviteCode } = req.body || {};
  if (
    typeof email !== "string" ||
    !email.includes("@") ||
    typeof password !== "string" ||
    password.length < 6 ||
    typeof name !== "string" ||
    !name.trim()
  ) {
    return failure(
      res,
      "Вкажіть ім’я, коректний email та пароль (мінімум 6 символів)",
    );
  }
  try {
    const data = await registerUser(
      email,
      password,
      name,
      typeof inviteCode === "string" ? inviteCode : undefined,
    );
    return res.status(201).json(data);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("обмежено")) {
        return failure(res, error.message, 403);
      }
      if (error.message.includes("вже існує")) {
        return failure(res, error.message, 409);
      }
    }
    return operationFailure(res, error);
  }
});


app.post("/api/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email ||
    !password
  ) {
    return failure(res, "Введіть email та пароль");
  }
  try {
    const data = await loginUser(email, password);
    return res.json(data);
  } catch (error) {
    if (error instanceof Error && error.message.includes("Невірний")) {
      return failure(res, error.message, 401);
    }
    return operationFailure(res, error);
  }
});

app.get("/api/auth/me", authMiddleware, (req: Request, res: Response) => {
  const user = (req as Request & { user?: AuthUser }).user;
  return res.json({ user });
});

app.get("/api/clinic", async (_req: Request, res: Response) => {
  res.set("Cache-Control", "no-store");
  try {
    const db = await database();
    const entries = await Promise.all(
      [...collections, "files"].map(async (name) => [
        name,
        await db
          .collection(name)
          .find({}, { projection: { _id: 0, content: 0 } })
          .toArray(),
      ]),
    );
    const settings = await db.collection("settings").findOne({ id: "clinic" });
    return res.json({
      ...Object.fromEntries(entries),
      clinic: settings?.name || "Dental Clinic",
    });
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.patch("/api/settings", async (req: Request, res: Response) => {
  const clinic = req.body?.clinic;
  if (typeof clinic !== "string" || !clinic.trim())
    return failure(res, "Вкажіть назву клініки");
  try {
    const db = await database();
    await db
      .collection("settings")
      .updateOne(
        { id: "clinic" },
        { $set: { name: clinic.trim() } },
        { upsert: true },
      );
    return res.json({ clinic: clinic.trim() });
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.get("/api/files/:id/preview", async (req: Request, res: Response) => {
  try {
    const db = await database(),
      file = await db.collection("files").findOne({ id: req.params.id });
    if (!file) return failure(res, "Файл не знайдено", 404);
    const type = previewType(String(file.name), String(file.type || ""));
    if (!type)
      return failure(res, "Для цього формату доступне завантаження.", 415);
    const content =
      file.content instanceof Binary ? file.content.value() : file.content;
    res.setHeader("Content-Type", type);
    res.setHeader(
      "Content-Disposition",
      "inline; filename*=UTF-8''" + encodeURIComponent(String(file.name)),
    );
    return res.send(Buffer.from(content));
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.get("/api/files/:id", async (req: Request, res: Response) => {
  try {
    const db = await database(),
      file = await db.collection("files").findOne({ id: req.params.id });
    if (!file) return failure(res, "Файл не знайдено", 404);
    const content =
      file.content instanceof Binary ? file.content.buffer : file.content;
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename*=UTF-8''" + encodeURIComponent(String(file.name)),
    );
    return res.send(Buffer.from(content));
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.delete("/api/files/:id", async (req: Request, res: Response) => {
  try {
    const db = await database();
    const result = await db
      .collection("files")
      .deleteOne({ id: req.params.id });
    return result.deletedCount
      ? res.json({ ok: true })
      : failure(res, "Файл не знайдено", 404);
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.post("/api/move", async (req: Request, res: Response) => {
  const data = req.body;
  if (
    !data ||
    !["Оприбуткування", "Списання", "Переміщення"].includes(data.type) ||
    !Number.isFinite(data.quantity) ||
    data.quantity <= 0 ||
    !data.stock ||
    !validDate(data.date)
  )
    return failure(res, "Перевірте товар, кількість і дату операції.");
  try {
    const db = await database(),
      stock = db.collection("stock"),
      item = await stock.findOne({ id: data.stock });
    if (!item) return failure(res, "Товар не знайдено", 404);
    if (
      data.type === "Переміщення" &&
      (typeof data.destination !== "string" ||
        !data.destination.trim() ||
        data.destination.trim() === item.warehouse)
    )
      return failure(res, "Вкажіть інший склад");
    const result = await stock.updateOne(
      data.type === "Оприбуткування"
        ? { id: data.stock }
        : { id: data.stock, quantity: { $gte: data.quantity } },
      {
        $inc: {
          quantity:
            data.type === "Оприбуткування" ? data.quantity : -data.quantity,
        },
      },
    );
    if (!result.matchedCount) return failure(res, "Недостатньо товару");
    if (data.type === "Переміщення") {
      const target = {
        name: item.name,
        unit: item.unit,
        warehouse: data.destination.trim(),
      };
      await stock.updateOne(
        target,
        {
          $inc: { quantity: data.quantity },
          $setOnInsert: { id: randomUUID(), ...target },
        },
        { upsert: true },
      );
    }
    const movement = {
      id: randomUUID(),
      date: data.date,
      name: item.name,
      type: data.type,
      quantity: data.quantity,
      warehouse:
        item.warehouse +
        (data.type === "Переміщення" ? " → " + data.destination.trim() : ""),
    };
    await db.collection("movements").insertOne(movement);
    return res.status(201).json(movement);
  } catch (error) {
    return operationFailure(res, error);
  }
});
async function invoiceNumber() {
  const db = await database();
  const counter = await db
    .collection<{ _id: string; value: number }>("counters")
    .findOneAndUpdate(
      { _id: "invoice" },
      { $inc: { value: 1 } },
      { upsert: true, returnDocument: "after" },
    );
  return "РХ-" + String(counter?.value || 1).padStart(4, "0");
}
app.post(
  "/api/appointments/:id/payment",
  async (req: Request, res: Response) => {
    try {
      const db = await database(),
        appointment = await db
          .collection("appointments")
          .findOne({ id: req.params.id });
      if (!appointment) return failure(res, "Запис не знайдено", 404);
      if (appointment.status === "Скасовано")
        return failure(res, "Запис скасовано");
      const invoices = db.collection("invoices"),
        existing = await invoices.findOne({ appointment: appointment.id });
      const paidAt = req.body?.date || localDate();
      if (!validDate(paidAt))
        return failure(res, "Вкажіть коректну дату оплати.");
      if (existing) {
        if (existing.status !== "Сплачено")
          await invoices.updateOne(
            { id: existing.id },
            { $set: { status: "Сплачено", paidAt } },
          );
        return res.json({
          ...existing,
          status: "Сплачено",
          paidAt: existing.paidAt || paidAt,
        });
      }
      return failure(res, "Спочатку створіть рахунок для цього запису.", 409);
    } catch (error) {
      return operationFailure(res, error);
    }
  },
);
app.post("/api/:collection", async (req: Request, res: Response) => {
  const collection = String(req.params.collection),
    data = req.body;
  if (!collectionName(collection))
    return failure(res, "Розділ не знайдено", 404);
  const invalid = validationError(collection, data);
  if (invalid) return failure(res, invalid);
  try {
    const db = await database();
    const refError = await referenceError(collection, data);
    if (refError) return failure(res, refError);
    if (collection === "appointments") {
      const error = await appointmentError(data);
      if (error) return failure(res, error);
    }
    if (collection === "invoices") {
      const itemError = await prepareInvoiceItems(data);
      if (itemError) return failure(res, itemError);
    }
    const doc = { ...data, id: randomUUID() };
    if (collection === "invoices") {
      if (data.appointment) {
        const appointment = await db
          .collection("appointments")
          .findOne({ id: data.appointment });
        if (!appointment || appointment.status === "Скасовано")
          return failure(res, "Запис недоступний", 404);
        if (
          await db
            .collection("invoices")
            .findOne({ appointment: data.appointment })
        )
          return failure(res, "Для запису вже є рахунок", 409);
        if (data.items && data.service !== appointment.service)
          return failure(res, "Основна послуга має відповідати запису.");
        Object.assign(doc, {
          patient: appointment.patient,
          doctor: appointment.doctor,
          service: appointment.service,
        });
      }
      Object.assign(doc, { number: await invoiceNumber(), status: "Очікує" });
    }
    await db.collection(collection).insertOne(doc);
    return res.status(201).json(doc);
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.delete("/api/appointments/:id", async (req: Request, res: Response) => {
  try {
    const db = await database(),
      id = req.params.id,
      appointments = db.collection("appointments");
    if (!(await appointments.findOne({ id })))
      return failure(res, "Запис не знайдено", 404);
    await db
      .collection("invoices")
      .updateMany({ appointment: id }, { $unset: { appointment: "" } });
    await db.collection("records").updateMany({ appointment: id }, { $unset: { appointment: "" } });
    await appointments.deleteOne({ id });
    return res.json({ ok: true });
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.delete("/api/records/:id", async (req: Request, res: Response) => {
  try {
    const db = await database();
    const result = await db.collection("records").deleteOne({ id: req.params.id });
    return result.deletedCount ? res.json({ ok: true }) : failure(res, "Запис лікування не знайдено", 404);
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.delete("/api/invoices/:id", async (req: Request, res: Response) => {
  try {
    const db = await database(),
      result = await db.collection("invoices").deleteOne({ id: req.params.id });
    return result.deletedCount
      ? res.json({ ok: true })
      : failure(res, "Рахунок не знайдено", 404);
  } catch (error) {
    return operationFailure(res, error);
  }
});
// Archive patient cards while retaining linked clinical and financial records.
app.post("/api/patients/:id/archive", async (req: Request, res: Response) => {
  try {
    const db = await database();
    const result = await db
      .collection("patients")
      .updateOne(
        { id: req.params.id },
        { $set: { archivedAt: new Date().toISOString() } },
      );
    return result.matchedCount
      ? res.json({ ok: true })
      : failure(res, "Пацієнта не знайдено", 404);
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.post("/api/patients/:id/restore", async (req: Request, res: Response) => {
  try {
    const db = await database();
    const result = await db
      .collection("patients")
      .updateOne({ id: req.params.id }, { $unset: { archivedAt: "" } });
    return result.matchedCount
      ? res.json({ ok: true })
      : failure(res, "Пацієнта не знайдено", 404);
  } catch (error) {
    return operationFailure(res, error);
  }
});
app.patch("/api/:collection/:id", async (req: Request, res: Response) => {
  const collection = String(req.params.collection),
    id = String(req.params.id),
    data = req.body;
  if (!collectionName(collection))
    return failure(res, "Розділ не знайдено", 404);
  if (!data || typeof data !== "object") return failure(res, "Некоректні дані");
  try {
    const db = await database(),
      col = db.collection(collection),
      current = await col.findOne({ id });
    if (!current) return failure(res, "Запис не знайдено", 404);
    const { _id: unused, id: ignored, ...changes } = data;
    const merged = { ...current, ...changes };
    if (collection === "invoices") {
      if (merged.appointment) {
        const appointment = await db
          .collection("appointments")
          .findOne({ id: merged.appointment });
        if (!appointment || appointment.status === "Скасовано")
          return failure(res, "Запис недоступний");
        if (
          appointment.patient !== merged.patient ||
          appointment.service !== merged.service
        )
          return failure(res, "Пацієнт або послуга не збігаються");
        const other = await col.findOne({
          appointment: merged.appointment,
          id: { $ne: id },
        });
        if (other) return failure(res, "Для запису вже є рахунок", 409);
        changes.doctor = appointment.doctor;
        merged.doctor = appointment.doctor;
      }
      if (merged.status !== "Сплачено") {
        changes.paidAt = "";
        merged.paidAt = "";
      }
    }
    const invalid = validationError(collection, merged);
    if (invalid) return failure(res, invalid);
    if (collection === "invoices" && merged.items) {
      if (changes.items) {
        const itemError = await prepareInvoiceItems(merged);
        if (itemError) return failure(res, itemError);
        changes.items = merged.items;
      }
      merged.amount = invoiceTotal(merged.items as InvoiceItem[]);
      changes.amount = merged.amount;
    }
    const refError = await referenceError(collection, merged);
    if (refError) return failure(res, refError);
    if (collection === "appointments") {
      const identityChanged = ["patient", "doctor", "service"].some(
        (k) => merged[k] !== current[k],
      );
      if (identityChanged && await db.collection("records").findOne({ appointment: id }))
        return failure(res, "Спочатку відв’яжіть записи лікування від прийому.");
      if (
        identityChanged &&
        (await db.collection("invoices").findOne({ appointment: id }))
      )
        return failure(
          res,
          "Спочатку відв’яжіть рахунок від запису, щоб змінити пацієнта, лікаря або послугу.",
        );
      const error = await appointmentError(merged, id);
      if (error) return failure(res, error);
    }
    await col.updateOne({ id }, { $set: changes });
    delete merged._id;
    return res.json(merged);
  } catch (error) {
    return operationFailure(res, error);
  }
});
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error?.type === "entity.too.large")
    return failure(res, "Файл або запит завеликий", 413);
  if (error?.type === "entity.parse.failed")
    return failure(res, "Не вдалося прочитати дані запиту.");
  return failure(res, "Некоректний запит");
};
app.use(handleError);
const port = Number(process.env.PORT || 4000);
app.listen(port, () =>
  console.log("Dental Clinic API: http://localhost:" + port),
);

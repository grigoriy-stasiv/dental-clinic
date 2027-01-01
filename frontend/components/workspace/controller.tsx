import { availableTimes } from '@/lib/availability';
import { withoutAppointment } from '@/lib/appointment-state';
import { perioError, type Field } from '@/lib/form-validation';
import { type StatsPeriod } from '@/lib/statistics';
import { clinicRooms, dateKey, dateLabel, emptyClinic, type Appointment, type ClinicData, type CollectionName, type Invoice, type Patient } from '@/lib/types';
import { useCallback, useEffect, useState } from 'react';
import Icon from '../Icon';
import { ModalState, nav } from './config';
import { area, f, num, select } from './forms';
import { api, json, parseCSV } from './utils';

export function useClinicWorkspace() {
  const [data, setData] = useState<ClinicData>(emptyClinic);

  const [today, setToday] = useState("");

  const [view, setView] = useState("dashboard");

  const [day, setDay] = useState(""),
    [month, setMonth] = useState(""),
    [doctor, setDoctor] = useState("");

  const [showCancelled, setShowCancelled] = useState(true);

  const [showArchivedPatients, setShowArchivedPatients] = useState(false);

  const [search, setSearch] = useState(""),
    [modal, setModal] = useState<ModalState | null>(null);

  const [serviceSearch, setServiceSearch] = useState(""),
    [formError, setFormError] = useState("");

  const [refreshError, setRefreshError] = useState(false),
    [previewError, setPreviewError] = useState(false);

  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");

  const [busy, setBusy] = useState(false),
    [menu, setMenu] = useState(false),
    [period, setPeriod] = useState<StatsPeriod>("all"),
    [statsDate, setStatsDate] = useState("");

  const [perioTooth, setPerioTooth] = useState("18"),
    [perioDraft, setPerioDraft] = useState<
      Record<string, Record<string, string>>
    >({});

  const reload = useCallback(async () => {
    const result = await api("clinic");
    setData(result as ClinicData);
  }, []);

  const notify = (s: string) => setMessage(s);

  async function refreshAfterWrite() {
    try {
      await reload();
      setRefreshError(false);
      return true;
    } catch {
      setRefreshError(true);
      return false;
    }
  }

  function retryRefresh() {
    void refreshAfterWrite().then((ok) => {
      if (ok) notify("Список оновлено");
    });
  }

  useEffect(() => {
    const d = dateKey(new Date());
    setToday(d);
    setDay(d);
    setMonth(d.slice(0, 7));
    const hash = location.hash.slice(1);
    if (nav.some((n) => n[0] === hash)) setView(hash);
    reload()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    const onHash = () => {
      const v = location.hash.slice(1);
      if (nav.some((n) => n[0] === v)) {
        setView(v);
        setModal(null);
        setMenu(false);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [reload]);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal(null);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  function navigate(v: string) {
    setView(v);
    setModal(null);
    setMenu(false);
    location.hash = v;
    window.scrollTo(0, 0);
  }

  function open(kind: string, extra: Omit<ModalState, "kind"> = {}) {
    setFormError("");
    setPreviewError(false);
    setModal({ kind, ...extra });
  }

  const patientChoices = (selected?: string) =>
    data.patients.filter((p) => !p.archivedAt || p.id === selected);

  function archivePatient(p: Patient) {
    if (
      !window.confirm(
        "Видалити пацієнта «" +
        p.name +
        "» з активної бази? Картка перейде до архіву. Прийоми, рахунки та файли збережуться.",
      )
    )
      return;
    void mutate("patients/" + p.id + "/archive", json("POST", {}));
  }

  function restorePatient(p: Patient) {
    void mutate("patients/" + p.id + "/restore", json("POST", {}));
  }

  const patientName = (id: string) =>
    data.patients.find((x) => x.id === id)?.name || "Пацієнт";

  const doctorName = (id: string) =>
    data.doctors.find((x) => x.id === id)?.name || "Лікар";

  const serviceName = (id: string) =>
    data.services.find((x) => x.id === id)?.name || "Послуга";

  const appointments = (d: string, doc = "", includeCancelled = false) =>
    data.appointments
      .filter(
        (a) =>
          a.date === d &&
          (!doc || a.doctor === doc) &&
          (includeCancelled || a.status !== "Скасовано"),
      )
      .sort((a, b) => a.time.localeCompare(b.time));

  const selectedPatient = data.patients.find((p) => p.id === modal?.patient);

  const selectedAppointment = data.appointments.find((a) => a.id === modal?.id);

  const paymentFor = (id: string) =>
    data.invoices.find((i) => i.appointment === id);

  const isPaid = (id: string) => paymentFor(id)?.status === "Сплачено";

  function markAppointmentPaid(id: string) {
    if (!paymentFor(id)) {
      notify("Спочатку створіть рахунок для цього запису.");
      return;
    }
    void mutate(
      "appointments/" + id + "/payment",
      json("POST", { date: today }),
    );
  }

  function deleteAppointment(a: Appointment) {
    const linked = paymentFor(a.id)
      ? " Пов’язаний рахунок залишиться в обліку без прив’язки до запису."
      : "";
    if (
      !confirm(
        "Видалити запис на " +
        dateLabel(a.date) +
        " о " +
        a.time +
        "?" +
        linked +
        " Цю дію неможливо скасувати.",
      )
    )
      return;
    const reconcile = () => setData(current => withoutAppointment(current, a.id));
    void mutate("appointments/" + a.id, { method: "DELETE" }, reconcile, reconcile);
  }

  async function mutate(path: string, init: RequestInit, after?: () => void, onWritten?: () => void) {
    if (busy) return;
    setBusy(true);
    setError("");
    setFormError("");
    try {
      await api(path, init);
      onWritten?.();
      const refreshed = await refreshAfterWrite();
      setModal(null);
      after?.();
      notify(refreshed ? "Збережено" : "Зміни збережено. Список не оновився.");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Помилка збереження";
      setFormError(message);
      notify(message);
    } finally {
      setBusy(false);
    }
  }

  const collectionMap: Record<string, CollectionName> = {
    patient: "patients",
    "patient-edit": "patients",
    appointment: "appointments",
    doctor: "doctors",
    service: "services",
    plan: "plans",
    record: "records",
    invoice: "invoices",
    stock: "stock",
    perio: "perio",
  };

  async function submitEntry(values: Record<string, unknown>) {
    if (!modal) return;
    if (modal.kind === "settings") {
      await mutate("settings", json("PATCH", values));
      return;
    }
    if (modal.kind === "form043" && selectedPatient) {
      await mutate(
        "patients/" + selectedPatient.id,
        json("PATCH", { form043: values }),
        () =>
          open("print", {
            title: "Медична картка стоматологічного хворого · чернетка 043/о",
            rows: Object.entries(values).map(([k, v]) => [
              formLabels[k] || k,
              String(v),
            ]),
          }),
      );
      return;
    }
    if (modal.kind === "movement") {
      await mutate("move", json("POST", values));
      return;
    }
    if (modal.kind === "link-invoice" && modal.id) {
      await mutate(
        "invoices/" + modal.id,
        json("PATCH", { appointment: values.appointment }),
      );
      return;
    }
    const collection = collectionMap[modal.kind];
    if (!collection) return;
    if (modal.kind === "service") {
      const name = String(values.name || "").trim();
      if (!name) {
        setFormError("Вкажіть назву послуги.");
        return;
      }
      if (!Number.isFinite(values.price) || Number(values.price) < 0) {
        setFormError("Вкажіть коректну вартість.");
        return;
      }
      values.name = name;
    }
    if (modal.kind === "record") {
      if (!modal.patient) {
        setFormError("Не вдалося визначити пацієнта для запису лікування.");
        return;
      }
      values.patient = modal.patient;
    }
    if (modal.kind === "invoice") {
      if (modal.appointment && !("appointment" in values))
        values.appointment = modal.appointment;
      if (modal.id) {
        const current = data.invoices.find((i) => i.id === modal.id);
        if (values.status !== current?.status)
          values.paidAt = values.status === "Сплачено" ? today : "";
      }
    }
    await mutate(
      collection + (modal.id ? "/" + modal.id : ""),
      json(modal.id ? "PATCH" : "POST", values),
      () => {
        if (modal.kind === "record")
          open("patient", { patient: modal.patient, tab: "history" });
        if (modal.kind === "invoice" && modal.tab === "finance")
          open("patient", { patient: modal.patient, tab: "finance" });
      },
    );
  }

  const formLabels: Record<string, string> = {
    cardNumber: "Номер картки",
    name: "ПІБ",
    birth: "Дата народження",
    sex: "Стать",
    address: "Адреса",
    work: "Місце роботи",
    family: "Сімейний стан",
    date: "Дата звернення",
    doctorName: "Лікар",
    complaints: "Скарги",
    anamnesis: "Анамнез",
    exam: "Огляд / зубна формула",
    diagnosis: "Діагноз",
    treatment: "Лікування",
  };

  function fieldsFor(m: ModalState): Field[] {
    const todayValue = today;
    const p = data.patients.find((x) => x.id === m.id),
      a = data.appointments.find((x) => x.id === m.id),
      d = data.doctors.find((x) => x.id === m.id),
      s = data.services.find((x) => x.id === m.id);
    const plan = data.plans.find((x) => x.id === m.id),
      r = data.records.find((x) => x.id === m.id);
    switch (m.kind) {
      case "patient-edit":
      case "new-patient":
      case "edit-patient":
        return [
          f("name", "ПІБ", "text", p?.name),
          f("birth", "Дата народження", "date", p?.birth),
          f("sex", "Стать", "select", p?.sex || "", {
            required: false,
            options: [
              { value: "", label: "Не вказано" },
              { value: "Жіноча", label: "Жіноча" },
              { value: "Чоловіча", label: "Чоловіча" },
            ],
          }),
          f("phone", "Телефон", "tel", p?.phone),
          f("address", "Домашня адреса", "text", p?.address ?? p?.form043?.address ?? "", { required: false }),
          area("notes", "Примітки / анамнез", p?.notes),
        ];
      case "appointment": {
        const suggestedDoctor = m.time && m.date && m.room
          ? data.doctors.find(d => availableTimes(data.appointments, {
              date: m.date!, doctor: d.id, room: m.room!, duration: 45,
            }, new Date()).includes(m.time!))?.id
          : undefined;
        return [
          select(
            "patient",
            "Пацієнт",
            patientChoices(a?.patient || m.patient),
            a?.patient || m.patient,
          ),
          select("doctor", "Лікар", data.doctors, a?.doctor || m.doctor || doctor || suggestedDoctor),
          select("service", "Послуга", data.services, a?.service),
          f("room", "Кабінет", "select", a?.room || m.room || "", {
            options: [
              { value: "", label: "Оберіть кабінет" },
              ...clinicRooms.map((room) => ({ value: room, label: room })),
            ],
          }),
          f(
            "date",
            "Дата",
            "date",
            a?.date || m.date || (view === "calendar" ? day : todayValue),
          ),
          {
            ...num("duration", "Тривалість, хв", a?.duration || 45, 5, 480),
            step: "1",
          },
          f("time", "Час", "time", a?.time || m.time || ""),
          f("status", "Статус", "select", a?.status || "Очікує", {
            options: ["Очікує", "Підтверджено", "Завершено", "Скасовано"].map(
              (x) => ({ value: x, label: x }),
            ),
          }),
        ];
      }
      case "doctor":
        return [
          f("name", "ПІБ", "text", d?.name),
          f("specialty", "Спеціалізація", "text", d?.specialty),
        ];
      case "service":
        return [
          f("name", "Назва", "text", s?.name),
          num("price", "Вартість, ₴", s?.price),
        ];
      case "plan":
        return [
          select(
            "patient",
            "Пацієнт",
            patientChoices(plan?.patient || m.patient),
            plan?.patient || m.patient,
          ),
          select("doctor", "Лікар", data.doctors, plan?.doctor),
          f("date", "Дата", "date", plan?.date || todayValue),
          num("amount", "Орієнтовна вартість, ₴", plan?.amount),
          area("exam", "Анамнез і клінічний огляд", plan?.exam),
          area("description", "Етапи лікування", plan?.description, true),
        ];
      case "record": {
        const linked = r?.appointment || m.appointment || "";
        const visit = data.appointments.find(a => a.id === linked);
        return [
          ...(m.manual ? [] : [f("appointment", "Прийом", "select", linked, {
            required: false,
            options: [
              { value: "", label: "Без прийому" },
              ...data.appointments.filter(a => a.patient === (m.patient || r?.patient) && a.status !== "Скасовано")
                .map(a => ({ value: a.id, label: dateLabel(a.date) + " " + a.time + " · " + serviceName(a.service) })),
            ],
          })]),
          select("doctor", "Лікар", data.doctors, r?.doctor || visit?.doctor),
          f("date", "Дата", "date", r?.date || visit?.date || todayValue),
          f("title", "Основна процедура", "text", r?.procedures?.[0]?.title || r?.title || (visit ? serviceName(visit.service) : "")),
          f("amount", "Вартість основної процедури, ₴", "number", r?.procedures ? (r.procedures[0]?.amount ?? "") : (r?.amount ?? ""), { required: false, min: 0, step: "0.01" }),
          area("text", "Опис лікування", r?.text),
          area("rx", "Рецепт", r?.rx),
        ];
      }
      case "invoice": {
        const invoice = data.invoices.find((i) => i.id === m.id);
        const linked = invoice?.appointment || m.appointment || "";
        const appointment = data.appointments.find((a) => a.id === linked);
        const service =
          data.services.find(
            (s) => s.id === (invoice?.service || appointment?.service),
          ) || data.services[0];
        return [
          f("appointment", "Запис у календарі", "select", linked, {
            required: false,
            options: [
              { value: "", label: "Без запису" },
              ...data.appointments
                .filter(
                  (a) =>
                    a.status !== "Скасовано" &&
                    (!paymentFor(a.id) || a.id === linked),
                )
                .map((a) => ({
                  value: a.id,
                  label:
                    dateLabel(a.date) +
                    " " +
                    a.time +
                    " · " +
                    patientName(a.patient) +
                    " · " +
                    serviceName(a.service),
                })),
            ],
          }),
          select(
            "patient",
            "Пацієнт",
            patientChoices(
              invoice?.patient || m.patient || appointment?.patient,
            ),
            invoice?.patient || m.patient || appointment?.patient,
          ),
          select(
            "doctor",
            "Лікар",
            data.doctors,
            invoice?.doctor || m.doctor || appointment?.doctor,
          ),
          select("service", "Послуга", data.services, service?.id),
          f("date", "Дата", "date", invoice?.date || todayValue),
          num(
            "amount",
            "Сума, ₴",
            invoice?.items?.[0]?.price ?? invoice?.amount ??
            data.plans.find((p) => p.id === m.plan)?.amount ??
            service?.price ??
            0,
          ),
          f(
            "description",
            "Опис",
            "text",
            invoice?.description ||
            data.plans.find((p) => p.id === m.plan)?.description ||
            service?.name ||
            "",
          ),
          ...(invoice
            ? [
              f("status", "Статус оплати", "select", invoice.status, {
                options: ["Очікує", "Сплачено"].map((x) => ({
                  value: x,
                  label: x,
                })),
              }),
            ]
            : []),
        ];
      }
      case "link-invoice": {
        const invoice = data.invoices.find((i) => i.id === m.id);
        const matches = data.appointments.filter(
          (a) =>
            a.status !== "Скасовано" &&
            a.patient === invoice?.patient &&
            a.service === invoice?.service &&
            !paymentFor(a.id),
        );
        return [
          f("appointment", "Запис цього пацієнта", "select", "", {
            options: [
              {
                value: "",
                label: matches.length
                  ? "Оберіть запис"
                  : "Відповідних записів немає",
              },
              ...matches.map((a) => ({
                value: a.id,
                label:
                  dateLabel(a.date) +
                  " " +
                  a.time +
                  " · " +
                  doctorName(a.doctor),
              })),
            ],
          }),
        ];
      }
      case "stock":
        return [
          f("name", "Назва"),
          f("unit", "Одиниця", "text", "шт."),
          num("quantity", "Кількість"),
          f("warehouse", "Склад", "text", "Основний"),
        ];
      case "movement":
        return [
          select("stock", "Товар", data.stock),
          f("type", "Операція", "select", "Оприбуткування", {
            options: ["Оприбуткування", "Списання", "Переміщення"].map((x) => ({
              value: x,
              label: x,
            })),
          }),
          num("quantity", "Кількість", 1, 0.01),
          f("destination", "Склад призначення", "text", "", {
            required: false,
          }),
          f("date", "Дата", "date", todayValue),
        ];
      case "settings":
        return [f("clinic", "Назва клініки", "text", data.clinic)];
      case "form043": {
        const form = selectedPatient?.form043 || {},
          latest = data.records.filter((x) => x.patient === m.patient).at(-1),
          lp = data.plans.filter((x) => x.patient === m.patient).at(-1);
        return [
          f(
            "cardNumber",
            formLabels.cardNumber,
            "text",
            form.cardNumber || selectedPatient?.id,
          ),
          f("name", "ПІБ", "text", selectedPatient?.name),
          f("birth", formLabels.birth, "date", selectedPatient?.birth),
          f("sex", formLabels.sex, "text", form.sex || selectedPatient?.sex || "", { required: false }),
          ...["address", "work", "family"].map((k) =>
            f(k, formLabels[k], "text", form[k] ?? (k === "address" ? selectedPatient?.address : "") ?? "", { required: false }),
          ),
          f("date", formLabels.date, "date", form.date || todayValue),
          f(
            "doctorName",
            formLabels.doctorName,
            "text",
            form.doctorName || (latest ? doctorName(latest.doctor) : ""),
          ),
          ...["complaints", "anamnesis", "exam", "diagnosis", "treatment"].map(
            (k) =>
              area(
                k,
                formLabels[k],
                form[k] ||
                (k === "anamnesis"
                  ? selectedPatient?.notes
                  : k === "exam"
                    ? lp?.exam
                    : k === "treatment"
                      ? latest?.text
                      : ""),
              ),
          ),
        ];
      }
      default:
        return [];
    }
  }

  const dayList = today ? appointments(today) : [];

  const textLink = (text: string, fn: () => void) => (
    <button className="text-button" onClick={fn}>
      {text} <Icon name="arrow" />
    </button>
  );

  function changeMonth(n: number) {
    const d = new Date(month + "-01T12:00:00");
    d.setMonth(d.getMonth() + n);
    const next = dateKey(d);
    setMonth(next.slice(0, 7));
    setDay(next);
  }

  function deleteInvoice(i: Invoice, returnPatient = false) {
    const detail = i.appointment
      ? " Статус оплати пов’язаного запису в календарі також зміниться."
      : "";
    if (
      !confirm(
        "Видалити рахунок " +
        i.number +
        "?" +
        detail +
        " Цю дію неможливо скасувати.",
      )
    )
      return;
    void mutate("invoices/" + i.id, { method: "DELETE" }, () => {
      if (returnPatient)
        open("patient", { patient: i.patient, tab: "finance" });
    });
  }

  function editInvoice(i: Invoice, returnPatient = false) {
    open("invoice", {
      id: i.id,
      patient: i.patient,
      tab: returnPatient ? "finance" : undefined,
    });
  }

  async function importStock(file: File) {
    if (busy) return;
    let added = 0;
    try {
      const text = (await file.text()).replace(/^\uFEFF/, "");
      const rows = parseCSV(text);
      if (rows.shift()?.join(",") !== "name,unit,quantity,warehouse")
        throw Error("Очікується заголовок name,unit,quantity,warehouse");
      const items = rows.map((r, index) => {
        if (
          r.length !== 4 ||
          !r[0].trim() ||
          !r[1].trim() ||
          !r[3].trim() ||
          r[2].trim() === "" ||
          !Number.isFinite(Number(r[2])) ||
          Number(r[2]) < 0
        )
          throw Error("Некоректний рядок CSV: " + (index + 2));
        return {
          name: r[0].trim(),
          unit: r[1].trim(),
          quantity: Number(r[2]),
          warehouse: r[3].trim(),
        };
      });
      if (!items.length) throw Error("CSV не містить товарів.");
      setBusy(true);
      for (const item of items) {
        await api("stock", json("POST", item));
        added++;
      }
      await refreshAfterWrite();
      notify("Імпортовано: " + added);
    } catch (e) {
      if (added) await refreshAfterWrite();
      notify(
        (added ? "Імпортовано " + added + " рядків. " : "") +
        (e instanceof Error ? e.message : "Помилка імпорту"),
      );
    } finally {
      setBusy(false);
    }
  }

  function exportStock() {
    const quote = (s: string | number) =>
      '"' + String(s).replace(/"/g, '""') + '"';
    const csv = [
      "name,unit,quantity,warehouse",
      ...data.stock.map((s) =>
        [s.name, s.unit, s.quantity, s.warehouse].map(quote).join(","),
      ),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
    ),
      a = document.createElement("a");
    a.href = url;
    a.download = "stock.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function uploadFiles(patient: string, files: File[]) {
    if (busy || !files.length) return;
    setFormError("");
    const invalid = files.find((f) => f.size === 0 || f.size > 8 * 1024 * 1024);
    if (invalid) {
      setFormError("Файл «" + invalid.name + "» порожній або перевищує 8 МБ.");
      return;
    }
    setBusy(true);
    let added = 0;
    try {
      for (const file of files) {
        const form = new FormData();
        form.append("patient", patient);
        form.append("file", file);
        await api("files", { method: "POST", body: form });
        added++;
      }
      const ok = await refreshAfterWrite();
      notify(ok ? "Файли додано" : "Файли додано. Список не оновився.");
    } catch (e) {
      if (added) await refreshAfterWrite();
      setFormError(
        (added ? "Додано " + added + " з " + files.length + ". " : "") +
        (e instanceof Error ? e.message : "Помилка додавання файлів"),
      );
    } finally {
      setBusy(false);
    }
  }

  function deleteRecord(id: string, patient: string) {
    if (!confirm("Видалити цей запис лікування назавжди? Прийом і рахунок залишаться в системі.")) return;
    const reconcile = () => setData(current => ({
      ...current, records: current.records.filter(record => record.id !== id),
    }));
    void mutate("records/" + id, { method: "DELETE" },
      () => open("patient", { patient, tab: "history" }), reconcile);
  }

  async function deleteFile(id: string, patient: string) {
    if (busy) return;
    setBusy(true);
    setFormError("");
    try {
      await api("files/" + id, { method: "DELETE" });
      const removeFromList = () => setData(current => ({
        ...current, files: current.files.filter(file => file.id !== id),
      }));
      removeFromList();
      const ok = await refreshAfterWrite();
      removeFromList();
      open("patient", { patient, tab: "files" });
      notify(ok ? "Файл видалено" : "Файл видалено. Список не оновився.");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Помилка видалення");
    } finally {
      setBusy(false);
    }
  }

  function startPerio(patient: string) {
    setPerioDraft(
      structuredClone(
        data.perio.find((x) => x.patient === patient)?.teeth || {},
      ),
    );
    setPerioTooth("18");
    open("perio", { patient });
  }

  const toothNumbers = [
    18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28, 48, 47, 46,
    45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
  ];

  function setToothField(name: string, value: string) {
    setPerioDraft((old) => ({
      ...old,
      [perioTooth]: { ...old[perioTooth], [name]: value },
    }));
  }

  async function savePerio(print = false) {
    const patient = modal?.patient;
    if (!patient) return;
    if (busy) return;
    const invalid = perioError(perioDraft);
    if (invalid) {
      setFormError(invalid);
      return;
    }
    setFormError("");
    const existing = data.perio.find((x) => x.patient === patient);
    setBusy(true);
    try {
      await api(
        "perio" + (existing ? "/" + existing.id : ""),
        json(existing ? "PATCH" : "POST", { patient, teeth: perioDraft }),
      );
      await refreshAfterWrite();
      if (print)
        open("print", {
          title: "Пародонтальна карта · " + patientName(patient),
          rows: Object.entries(perioDraft).map(([n, v]) => [
            "Зуб " + n,
            "ЩМ / ЩЦ / ЩД / ЯМ / ЯЦ / ЯД: " +
            [0, 1, 2, 3, 4, 5].map((i) => v[i] || "—").join(" / ") +
            " · Рухомість: " +
            (v.mobility || "—") +
            " · Кровоточивість: " +
            (v.bleeding || "—"),
          ]),
        });
      else open("patient", { patient, tab: "documents" });
      notify("Карту збережено");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Помилка збереження");
    } finally {
      setBusy(false);
    }
  }

  const modalTitles: Record<string, string> = {
    appointment: modal?.id ? "Редагувати запис" : "Запис на прийом",
    reminder: "Нагадування у Viber",
    "patient-edit": "Картка пацієнта",
    doctor: "Лікар",
    service: "Послуга",
    plan: "План лікування",
    record: modal?.manual ? "Ручний запис лікування" : "Запис лікування",
    invoice: modal?.id ? "Редагувати рахунок" : "Новий рахунок",
    "link-invoice": "Прив’язати рахунок до запису",
    stock: "Новий товар",
    movement: "Рух товару",
    settings: "Налаштування",
    form043: "Форма 043/о · чернетка",
    perio: "Пародонтальна карта",
    print: "Попередній перегляд",
    "doctor-patients": "Пацієнти лікаря",
  };
  return { data, today, view, day, setDay, month, setMonth, doctor, setDoctor, showCancelled, setShowCancelled, showArchivedPatients, setShowArchivedPatients, search, setSearch, modal, setModal, serviceSearch, setServiceSearch, formError, refreshError, previewError, setPreviewError, loading, setLoading, error, setError, message, busy, menu, setMenu, period, setPeriod, statsDate, setStatsDate, perioTooth, setPerioTooth, perioDraft, reload, retryRefresh, navigate, open, archivePatient, restorePatient, patientName, doctorName, serviceName, appointments, selectedPatient, selectedAppointment, paymentFor, isPaid, markAppointmentPaid, deleteAppointment, mutate, submitEntry, fieldsFor, dayList, textLink, changeMonth, deleteInvoice, editInvoice, importStock, exportStock, uploadFiles, deleteFile, deleteRecord, startPerio, toothNumbers, setToothField, savePerio, modalTitles };
}
export type WorkspaceContext = ReturnType<typeof useClinicWorkspace>;

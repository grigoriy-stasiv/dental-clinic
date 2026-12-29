

export async function api(path: string, init?: RequestInit) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 20000);
  try {
    let r: Response;
    try {
      r = await fetch("/api/" + path, {
        ...init,
        cache: "no-store",
        signal: controller.signal,
      });
    } catch {
      throw Error(
        "Немає відповіді від сервера. Перед повторенням перевірте список записів.",
      );
    }
    const data = await r.json().catch(() => null);
    if (!r.ok || !data)
      throw Error(data?.error || "Сервер повернув некоректну відповідь.");
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

export function parseCSV(s: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false;
  for (let i = 0;i < s.length;i++) {
    const c = s[i];
    if (c === '"') {
      if (quoted && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (quoted) throw Error("Незакриті лапки CSV");
  row.push(cell);
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

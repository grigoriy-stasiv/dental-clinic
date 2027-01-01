export function AppointmentStatusDot({ status }: { status: string }) {
  const tone = status === "Підтверджено" ? "confirmed" : status === "Скасовано" ? "cancelled" : status === "Очікує" ? "waiting" : status === "Завершено" ? "completed" : "";
  if (!tone) return null;
  return <span className={`appointment-status-dot ${tone}`} role="img" aria-label={status} title={status} />;
}

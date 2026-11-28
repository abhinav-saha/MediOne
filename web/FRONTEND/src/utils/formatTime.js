export function formatTime(value) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return value || "";
  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

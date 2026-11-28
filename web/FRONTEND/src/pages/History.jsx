import { History as HistoryIcon, CheckCircle2 } from "lucide-react";
import { useMedicationContext } from "../context/MedicationContext";
import { formatTime } from "../utils/formatTime";

function History() {
  const { medications, doseLogs } = useMedicationContext();
  const medicationNames = new Map(medications.map((item) => [item.id, item.name]));
  const sortedLogs = [...doseLogs].sort((a, b) => b.takenAt.localeCompare(a.takenAt));

  return (
    <div className="page-stack">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR RECORDS</p>
          <h1>Dose History</h1>
          <p className="muted-text">A record of doses you manually marked as taken on this device.</p>
        </div>
        <div className="welcome-decoration"><HistoryIcon size={24} /></div>
      </section>
      <div className="demo-note">This is a self-reported log, not a verified medical record. A missing entry does not prove that a dose was missed.</div>
      {sortedLogs.length ? (
        <section className="history-list">
          {sortedLogs.map((log) => (
            <article className="history-item dashboard-card" key={log.id}>
              <span className="history-check"><CheckCircle2 size={19} /></span>
              <div><strong>{medicationNames.get(log.medicationId) || "Removed medicine"}</strong><p>{log.date} · {formatTime(log.time)}</p></div>
              <span className="history-status">Marked taken</span>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state dashboard-card">
          <h3>No dose history yet</h3>
          <p className="muted-text">When you manually mark a scheduled dose as taken, it will appear here.</p>
        </section>
      )}
    </div>
  );
}

export default History;

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Plus } from "lucide-react";
import DailyProgress from "../components/dashboard/DailyProgress";
import NextDose from "../components/dashboard/NextDose";
import MedicationTimeline from "../components/dashboard/MedicationTimeline";
import RefillAlerts from "../components/dashboard/RefillAlerts";
import { useMedicationContext } from "../context/MedicationContext";
import { getLocalDateKey } from "../utils/formatDate";

function Dashboard() {
  const navigate = useNavigate();
  const { medications, doseLogs, markDoseTaken } = useMedicationContext();
  const todayKey = getLocalDateKey();

  const scheduleItems = useMemo(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return medications
      .flatMap((medication) => (medication.times || []).map((time) => {
        const done = doseLogs.some((log) => log.medicationId === medication.id && log.time === time && log.date === todayKey);
        return {
          medicationId: medication.id,
          name: medication.name,
          dosage: medication.dosage,
          instructions: medication.instructions,
          time,
          status: done ? "done" : time >= currentTime ? "upcoming" : "pending",
          done,
        };
      }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [medications, doseLogs, todayKey]);

  const completed = scheduleItems.filter((item) => item.done).length;
  const nextItem = scheduleItems.find((item) => !item.done) || null;
  const lowStockItems = medications.filter((item) => Number.isFinite(item.stock) && item.stock <= 5);

  const handleDoseTaken = (item) => markDoseTaken(item.medicationId, item.time);

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR HEALTH, YOUR ROUTINE</p>
          <h1>Good to see you! <span>👋</span></h1>
          <p className="muted-text">Your medication information, organised in one place.</p>
        </div>
        <div className="welcome-decoration"><Sparkles size={25} /></div>
      </section>

      <div className="demo-note">
        Your entries are stored in this browser for now. Confirm medicine names, doses and schedule times against your prescription or clinician-approved instructions.
      </div>

      <div className="dashboard-grid">
        <DailyProgress completed={completed} total={scheduleItems.length} />
        <NextDose item={nextItem} onTaken={handleDoseTaken} />
      </div>

      <div className="dashboard-lower-grid">
        <MedicationTimeline items={scheduleItems} />
        <RefillAlerts items={lowStockItems} />
      </div>

      {medications.length === 0 && (
        <section className="empty-state dashboard-card">
          <h3>Start by adding your medicines</h3>
          <p className="muted-text">Add the details exactly as provided by your healthcare professional. You can edit or remove them later.</p>
          <button className="primary-button" onClick={() => navigate("/elder/medicines/new")}><Plus size={17} /> Add a medicine</button>
        </section>
      )}
    </div>
  );
}

export default Dashboard;

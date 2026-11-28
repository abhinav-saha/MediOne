import { Clock3, Check, BellRing } from "lucide-react";
import { formatTime } from "../../utils/formatTime";

function NextDose({ item, onTaken }) {
  if (!item) {
    return (
      <section className="dashboard-card next-dose-card">
        <p className="eyebrow">UPCOMING MEDICATION</p>
        <h3>No scheduled doses yet</h3>
        <p className="muted-text">Add a medicine and its clinician-approved schedule to see it here.</p>
      </section>
    );
  }

  return (
    <section className="dashboard-card next-dose-card">
      <p className="eyebrow">NEXT UNMARKED SCHEDULED DOSE</p>
      <div className="next-dose-time"><Clock3 size={18} /><span>{formatTime(item.time)}</span></div>
      <h3>{item.name}</h3>
      <p className="muted-text">{item.dosage}{item.instructions ? ` · ${item.instructions}` : ""}</p>
      <div className="dose-actions">
        <button className="primary-button" onClick={() => onTaken(item)}>
          <Check size={17} /> Mark as taken
        </button>
      </div>
      <p className="field-help">Only mark this after the dose has actually been taken.</p>
    </section>
  );
}

export default NextDose;

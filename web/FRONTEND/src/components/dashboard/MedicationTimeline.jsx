import { Check, Clock3, Circle } from "lucide-react";
import { formatTime } from "../../utils/formatTime";

const icons = { done: Check, upcoming: Clock3, pending: Circle };

function MedicationTimeline({ items = [] }) {
  return (
    <section className="dashboard-card timeline-card">
      <div className="card-heading">
        <div><p className="eyebrow">YOUR MEDICATIONS</p><h3>Today's timeline</h3></div>
      </div>
      {items.length ? (
        <div className="timeline">
          {items.map((item) => {
            const Icon = icons[item.status] || Circle;
            return (
              <div className="timeline-item" key={`${item.medicationId}-${item.time}`}>
                <span className={`timeline-status ${item.status}`}><Icon size={16} /></span>
                <div className="timeline-details"><strong>{item.name}</strong><p>{item.dosage}</p></div>
                <span className="timeline-time">{formatTime(item.time)}</span>
              </div>
            );
          })}
        </div>
      ) : <p className="empty-copy">No medicines have been added yet.</p>}
    </section>
  );
}

export default MedicationTimeline;

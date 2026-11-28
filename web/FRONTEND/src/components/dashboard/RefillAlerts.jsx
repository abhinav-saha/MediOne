import { PackageOpen, ChevronRight } from "lucide-react";

function RefillAlerts({ items = [] }) {
  return (
    <section className="dashboard-card refill-card">
      <div className="card-heading">
        <div><p className="eyebrow">STOCK REMINDERS</p><h3>Refill alerts</h3></div>
        <PackageOpen size={21} className="muted-icon" />
      </div>
      {items.length ? items.map((item) => (
        <div className="refill-item" key={item.id}>
          <div><strong>{item.name}</strong><p>{item.stock} units remaining</p></div>
          <ChevronRight size={19} />
        </div>
      )) : <p className="empty-copy">No low-stock reminders. Add stock counts to your medicines to see alerts.</p>}
    </section>
  );
}

export default RefillAlerts;

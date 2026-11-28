import { useState } from "react";
import { Clock3, Package, Pencil, Trash2 } from "lucide-react";
import { formatTime } from "../../utils/formatTime";
import Button from "../ui/Button";

function MedicationCard({ medication, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <article className="medication-card dashboard-card">
      <div className="medication-card-main">
        <div className="medication-card-icon">{medication.name.slice(0, 1).toUpperCase()}</div>
        <div className="medication-card-title">
          <h3>{medication.name}</h3>
          <p>{medication.dosage}</p>
        </div>
      </div>

      <div className="medication-card-meta">
        <span><Clock3 size={15} /> {medication.times.map(formatTime).join(" · ")}</span>
        {medication.stock !== null && medication.stock !== undefined && (
          <span><Package size={15} /> {medication.stock} in stock</span>
        )}
      </div>
      {medication.instructions && <p className="medication-instructions">{medication.instructions}</p>}

      <div className="medication-card-actions">
        <Button variant="secondary" onClick={onEdit}><Pencil size={15} /> Edit</Button>
        {confirmDelete ? (
          <>
            <span className="delete-confirm-text">Remove this medicine?</span>
            <Button variant="secondary" className="danger-button" onClick={() => onDelete(medication.id)}>Yes, remove</Button>
            <button className="text-button" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </>
        ) : (
          <button className="icon-button danger-text" onClick={() => setConfirmDelete(true)} aria-label={`Remove ${medication.name}`}><Trash2 size={17} /></button>
        )}
      </div>
    </article>
  );
}

export default MedicationCard;

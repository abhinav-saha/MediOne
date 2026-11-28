<<<<<<< Updated upstream
=======
import { useState } from "react";
import { Plus, Pill } from "lucide-react";
import MedicationCard from "../components/schedule/MedicationCard";
import MedicationForm from "../components/schedule/MedicationForm";
import Modal from "../components/ui/Modal";
import { useMedicationContext } from "../context/MedicationContext";

function Schedule({ startWithForm = false }) {
  const { medications, addMedication, updateMedication, deleteMedication } = useMedicationContext();
  const [modalOpen, setModalOpen] = useState(startWithForm);
  const [editingMedication, setEditingMedication] = useState(null);

  function openAddModal() {
    setEditingMedication(null);
    setModalOpen(true);
  }

  function openEditModal(medication) {
    setEditingMedication(medication);
    setModalOpen(true);
  }

  function handleSubmit(values) {
    if (editingMedication) updateMedication(editingMedication.id, values);
    else addMedication(values);
    setModalOpen(false);
    setEditingMedication(null);
  }

  return (
    <div className="schedule-page page-stack">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR MEDICINES</p>
          <h1>Medication Schedule</h1>
          <p className="muted-text">Keep your medicine details and prescribed schedule together.</p>
        </div>
        <button className="primary-button" onClick={openAddModal}><Plus size={17} /> Add medicine</button>
      </section>

      <div className="demo-note">Enter only the medicine and schedule details shown on your prescription or confirmed by your healthcare professional. This page does not determine dosage or timing.</div>

      {medications.length ? (
        <div className="medication-list">
          {medications.map((medication) => (
            <MedicationCard
              key={medication.id}
              medication={medication}
              onEdit={() => openEditModal(medication)}
              onDelete={deleteMedication}
            />
          ))}
        </div>
      ) : (
        <section className="empty-state dashboard-card">
          <div className="empty-state-icon"><Pill size={25} /></div>
          <h3>No medicines added</h3>
          <p className="muted-text">Add a medicine to start organising your schedule.</p>
          <button className="primary-button" onClick={openAddModal}><Plus size={17} /> Add your first medicine</button>
        </section>
      )}

      <Modal open={modalOpen} title={editingMedication ? "Edit medicine" : "Add a medicine"} onClose={() => setModalOpen(false)}>
        <MedicationForm
          key={editingMedication?.id || (modalOpen ? "new-medication" : "closed")}
          initialValues={editingMedication || undefined}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

export default Schedule;
>>>>>>> Stashed changes

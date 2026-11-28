import { useState } from "react";
import Button from "../ui/Button";

const emptyValues = {
  name: "",
  dosage: "",
  instructions: "",
  times: ["08:00"],
  stock: "",
};

function MedicationForm({ initialValues, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    ...emptyValues,
    ...(initialValues || {}),
    times: initialValues?.times?.length ? [...initialValues.times] : ["08:00"],
    stock: initialValues?.stock ?? "",
  }));
  const [error, setError] = useState("");

  const updateField = (field, value) => setValues((current) => ({ ...current, [field]: value }));

  const updateTime = (index, value) => {
    setValues((current) => ({
      ...current,
      times: current.times.map((time, timeIndex) => (timeIndex === index ? value : time)),
    }));
  };

  const addTime = () => setValues((current) => ({ ...current, times: [...current.times, "12:00"] }));
  const removeTime = (index) => setValues((current) => ({
    ...current,
    times: current.times.filter((_, timeIndex) => timeIndex !== index),
  }));

  function handleSubmit(event) {
    event.preventDefault();
    if (!values.name.trim() || !values.dosage.trim()) {
      setError("Enter the medicine name and prescribed dosage.");
      return;
    }
    if (!values.times.length || values.times.some((time) => !time)) {
      setError("Add at least one valid schedule time.");
      return;
    }
    setError("");
    onSubmit({ ...values, times: [...new Set(values.times)].sort() });
  }

  return (
    <form className="medicine-form" onSubmit={handleSubmit}>
      {error && <p className="form-error" role="alert">{error}</p>}

      <label className="form-field">
        Medicine name
        <input value={values.name} onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. Medicine name" required />
      </label>

      <label className="form-field">
        Prescribed dosage
        <input value={values.dosage} onChange={(event) => updateField("dosage", event.target.value)} placeholder="Enter exactly as prescribed" required />
      </label>

      <label className="form-field">
        Instructions (optional)
        <textarea value={values.instructions} onChange={(event) => updateField("instructions", event.target.value)} rows={2} placeholder="Notes from your prescription" />
      </label>

      <div className="form-field">
        <span className="field-label">Schedule times</span>
        <p className="field-help">Enter the times from the prescription or clinician-approved plan.</p>
        <div className="time-input-list">
          {values.times.map((time, index) => (
            <div className="time-input-row" key={index}>
              <input type="time" value={time} onChange={(event) => updateTime(index, event.target.value)} aria-label={`Schedule time ${index + 1}`} required />
              {values.times.length > 1 && (
                <button className="text-button danger-text" type="button" onClick={() => removeTime(index)}>Remove</button>
              )}
            </div>
          ))}
        </div>
        <button className="text-button" type="button" onClick={addTime}>+ Add another time</button>
      </div>

      <label className="form-field">
        Current stock (optional)
        <input type="number" min="0" step="1" value={values.stock} onChange={(event) => updateField("stock", event.target.value)} placeholder="Number of units on hand" />
      </label>

      <div className="form-actions">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit">{initialValues ? "Save changes" : "Add medicine"}</Button>
      </div>
    </form>
  );
}

export default MedicationForm;

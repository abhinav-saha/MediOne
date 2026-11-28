import { AlertTriangle, CheckCircle2, ClipboardList, FileImage, ShieldCheck } from "lucide-react";

function ChatMessage({ message, onAddSchedule, scheduleAdded = false }) {
  const isAssistant = message.role !== "user";
  const result = message.result;
  const schedule = result?.scheduleDraft;
  const canAddSchedule = Boolean(
    schedule?.status === "proposed" &&
    schedule.entries?.length > 0 &&
    schedule.entries.every((entry) => entry.canAddToMedicines)
  );

  return (
    <article className={`chat-message-row ${isAssistant ? "assistant-message-row" : "user-message-row"}`}>
      <div className={`chat-avatar ${isAssistant ? "chat-avatar-assistant" : "chat-avatar-user"}`}>
        {isAssistant ? <ShieldCheck size={17} /> : "Y"}
      </div>
      <div className="chat-message-content">
        <div className="chat-message-label">
          <strong>{isAssistant ? "MediOne Assistant" : "You"}</strong>
          {message.createdAt && <time>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>}
        </div>
        <div className={`chat-message-bubble ${isAssistant ? "assistant-bubble" : "user-bubble"}`}>
          {message.content && <p className="chat-message-text">{message.content}</p>}
          {message.attachment && (
            <div className="chat-message-attachment"><FileImage size={15} /> {message.attachment.name || "Prescription image attached"}</div>
          )}
        </div>

        {isAssistant && result?.issueSummary && (
          <section className="assistant-result-card">
            <div className="assistant-result-heading"><ClipboardList size={17} /><strong>Issue summary</strong></div>
            <p>{result.issueSummary}</p>
            {result.assessment && <p className="structured-assessment">{result.assessment}</p>}
          </section>
        )}

        {isAssistant && result?.recommendedActions?.length > 0 && (
          <section className="assistant-result-card">
            <div className="assistant-result-heading"><CheckCircle2 size={17} /><strong>Recommended next steps</strong></div>
            <div className="assistant-action-list">
              {result.recommendedActions.map((action, index) => (
                <div className="assistant-action-item" key={`${action.title}-${index}`}>
                  <strong>{action.title}</strong>
                  <p>{action.details}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {isAssistant && result?.medicines?.length > 0 && (
          <section className="assistant-result-card">
            <div className="assistant-result-heading"><ClipboardList size={17} /><strong>Details read from the prescription</strong></div>
            {result.medicines.map((medicine, index) => (
              <div className="extracted-medicine" key={`${medicine.name}-${index}`}>
                <div className="extracted-medicine-title">
                  <strong>{medicine.name || "Medicine name not clear"}</strong>
                  <span className={`confidence-pill confidence-${medicine.confidence || "not_available"}`}>{(medicine.confidence || "not available").replaceAll("_", " ")}</span>
                </div>
                <div className="extracted-medicine-grid">
                  {[
                    ["Strength", medicine.strength],
                    ["Dosage", medicine.dosage],
                    ["Frequency", medicine.frequency],
                    ["Timing", medicine.timing],
                    ["Duration", medicine.duration],
                    ["Instructions", medicine.instructions],
                  ].filter(([, value]) => value).map(([label, value]) => (
                    <div key={label}><span>{label}</span><strong>{value}</strong></div>
                  ))}
                </div>
                {medicine.sourceEvidence && <p className="source-evidence">Source: {medicine.sourceEvidence}</p>}
              </div>
            ))}
          </section>
        )}

        {isAssistant && schedule && schedule.status !== "not_requested" && (
          <section className="assistant-result-card schedule-draft-card">
            <div className="assistant-result-heading"><ClipboardList size={17} /><strong>Medication schedule draft</strong></div>
            <p className="schedule-draft-status">Status: {schedule.status === "proposed" ? "Ready for your review" : "More information needed"}</p>
            {schedule.entries?.map((entry, index) => (
              <div className="schedule-draft-entry" key={`${entry.medicineName}-${index}`}>
                <strong>{entry.medicineName || "Medicine not identified"}</strong>
                <span>{[
                  entry.dosage,
                  entry.frequency,
                  entry.times?.length ? entry.times.join(", ") : "Exact times not confirmed",
                  entry.duration,
                ].filter(Boolean).join(" · ")}</span>
                {entry.instructions && <small>{entry.instructions}</small>}
                {entry.sourceEvidence && <small>Source: {entry.sourceEvidence}</small>}
              </div>
            ))}
            {schedule.missingInformation?.length > 0 && (
              <p className="draft-missing-info">Still needed: {schedule.missingInformation.join("; ")}</p>
            )}
            {canAddSchedule && (
              <button
                type="button"
                className="primary-button assistant-add-schedule-button"
                onClick={() => onAddSchedule?.(schedule, message.id)}
                disabled={scheduleAdded}
              >
                {scheduleAdded ? "Added to My Medicines" : "+ Add medicines to My Medicines"}
              </button>
            )}
            <p className="draft-review-note">Review every medicine, dose and time before adding. Nothing is saved or activated automatically.</p>
          </section>
        )}

        {isAssistant && result?.warnings?.length > 0 && (
          <section className="assistant-warning-list" aria-label="Health warnings">
            {result.warnings.map((warning, index) => (
              <div className="assistant-warning-card" key={`${warning.category}-${index}`}>
                <AlertTriangle size={17} />
                <div><strong>{warning.message}</strong>{warning.recommendedAction && <p>{warning.recommendedAction}</p>}</div>
              </div>
            ))}
          </section>
        )}

        {isAssistant && result?.missingInformation?.length > 0 && (
          <div className="assistant-missing-info">
            <strong>Information to confirm</strong>
            <ul>{result.missingInformation.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
          </div>
        )}
        {isAssistant && result?.requiresProfessionalReview && (
          <div className="assistant-professional-note"><AlertTriangle size={14} /> These symptoms may need urgent medical attention. Please follow the warning above.</div>
        )}
        {isAssistant && result && !result.requiresProfessionalReview && (
          <div className="assistant-verified-note"><CheckCircle2 size={13} /> General health information · Not a substitute for professional advice</div>
        )}
      </div>
    </article>
  );
}

export default ChatMessage;

<<<<<<< Updated upstream
=======
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Bot,
  CircleAlert,
  Clock3,
  MessageCircle,
  MessageSquarePlus,
  Pill,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import ChatInput from "../components/assistant/ChatInput";
import ChatMessage from "../components/assistant/ChatMessage";
import { assistantService } from "../services/assistantService";
import { useMedicationContext } from "../context/MedicationContext";

const SUGGESTIONS = [
  { icon: Pill, label: "Explain my medication", prompt: "Help me understand the information about a medicine. What details should I check on its label or prescription?" },
  { icon: Stethoscope, label: "Understand my prescription", prompt: "What information should I look for on my prescription? I can share an image if needed." },
  { icon: Activity, label: "Build a medication routine", prompt: "Help me organize the medication schedule details I have already been given. Ask me for any information you need; don't guess missing doses or times." },
];

function formatRelativeDate(value) {
  if (!value) return "Recent";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent";
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  if (isToday) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

function Assistant() {
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [addedScheduleMessages, setAddedScheduleMessages] = useState([]);
  const { addMedication } = useMedicationContext();
  const messagesEndRef = useRef(null);

  const refreshConversations = useCallback(async () => {
    try {
      const items = await assistantService.getConversations();
      setConversations(items);
      setHistoryError("");
    } catch (requestError) {
      setHistoryError(requestError.message || "Could not load saved conversations.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initialise() {
      try {
        await assistantService.checkHealth();
        if (!active) return;
        setApiStatus("online");
        await refreshConversations();
      } catch {
        if (active) setApiStatus("offline");
      }
    }
    initialise();
    return () => { active = false; };
  }, [refreshConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const startNewChat = useCallback(() => {
    setConversationId(null);
    setMessages([]);
    setError("");
    setHistoryError("");
  }, []);

  const openConversation = useCallback(async (id) => {
    if (id === conversationId || isLoadingConversation || isSending) return;
    setIsLoadingConversation(true);
    setError("");
    try {
      const conversation = await assistantService.getConversation(id);
      setConversationId(conversation.id || conversation._id || id);
      setMessages((conversation.messages || []).map((item) => ({
        id: item._id || `${item.role}-${item.createdAt || Math.random()}`,
        role: item.role,
        content: item.content,
        attachment: item.attachment,
        result: item.result,
        createdAt: item.createdAt,
      })));
    } catch (requestError) {
      setError(requestError.message || "Could not open that conversation.");
    } finally {
      setIsLoadingConversation(false);
    }
  }, [conversationId, isLoadingConversation, isSending]);

  const sendMessage = useCallback(async (text, prescription) => {
    if (apiStatus !== "online") {
      setError("The backend is offline. Start the MediOne backend and try again.");
      return false;
    }
    if (isSending) return false;

    const userMessage = {
      id: `local-user-${Date.now()}`,
      role: "user",
      content: text || "Please review this prescription image.",
      attachment: prescription ? { name: prescription.name, mimeType: prescription.type, size: prescription.size } : null,
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, userMessage]);
    setError("");
    setIsSending(true);

    try {
      const response = await assistantService.sendMessage({
        message: text,
        conversationId,
        prescription,
      });

      setConversationId(response.conversationId || conversationId);
      setMessages((current) => [...current, {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.reply || "I couldn't produce a response. Please try again.",
        result: response,
        createdAt: new Date().toISOString(),
      }]);
      await refreshConversations();
      return true;
    } catch (requestError) {
      setError(requestError.message || "The assistant could not respond. Please try again.");
      return false;
    } finally {
      setIsSending(false);
    }
  }, [apiStatus, conversationId, isSending, refreshConversations]);

  const addScheduleToMedicines = useCallback((schedule, messageId) => {
    const entries = (schedule?.entries || []).filter((entry) => entry.canAddToMedicines);
    if (!entries.length) return;

    entries.forEach((entry) => {
      const notes = [
        entry.frequency ? `Frequency: ${entry.frequency}` : "",
        entry.duration ? `Duration: ${entry.duration}` : "",
        entry.instructions,
        entry.sourceEvidence ? `Confirmed source: ${entry.sourceEvidence}` : "",
      ].filter(Boolean);

      addMedication({
        name: entry.medicineName,
        dosage: entry.dosage,
        instructions: notes.join("\n"),
        times: entry.times,
        stock: "",
      });
    });

    setAddedScheduleMessages((current) => current.includes(messageId) ? current : [...current, messageId]);
  }, [addMedication]);

  const retryConnection = async () => {
    setApiStatus("checking");
    try {
      await assistantService.checkHealth();
      setApiStatus("online");
      setError("");
      await refreshConversations();
    } catch {
      setApiStatus("offline");
      setError("Still unable to reach the backend. Check that it is running at localhost:3001.");
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="assistant-page page-stack">
      <section className="welcome-section assistant-welcome">
        <div>
          <p className="eyebrow">AI ASSISTANT</p>
          <h1>Medicine Assistant</h1>
          <p className="muted-text">Ask questions, understand prescription details, and organize medication information.</p>
        </div>
        <div className="welcome-decoration"><MessageCircle size={24} /></div>
      </section>

      <section className="assistant-workspace">
        <aside className="assistant-history-panel">
          <button type="button" className="assistant-new-chat-button" onClick={startNewChat} disabled={isSending || isLoadingConversation}>
            <MessageSquarePlus size={17} /> New conversation
          </button>
          <div className="assistant-history-heading">
            <span>Recent conversations</span>
            <button type="button" onClick={refreshConversations} aria-label="Refresh conversations" title="Refresh conversations" disabled={apiStatus !== "online" || isSending}>
              <RefreshCw size={14} />
            </button>
          </div>
          {historyError && <p className="assistant-history-error">{historyError}</p>}
          <div className="assistant-history-list">
            {conversations.length === 0 && (
              <p className="assistant-history-empty">Your saved conversations will appear here.</p>
            )}
            {conversations.map((conversation) => (
              <button
                type="button"
                key={conversation.id}
                className={`assistant-history-item ${conversation.id === conversationId ? "active" : ""}`}
                onClick={() => openConversation(conversation.id)}
                disabled={isSending || isLoadingConversation}
              >
                <MessageCircle size={16} />
                <span className="assistant-history-item-text">
                  <strong>{conversation.title || "New conversation"}</strong>
                  <small><Clock3 size={11} /> {formatRelativeDate(conversation.lastMessageAt)}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="assistant-history-safety">
            <ShieldCheck size={16} />
            <p>Your chats are saved to your MediOne database for this browser profile.</p>
          </div>
        </aside>

        <section className="assistant-chat-panel" aria-label="Medicine Assistant chat">
          <header className="assistant-chat-header">
            <div className="assistant-chat-identity">
              <div className="assistant-chat-avatar"><Bot size={21} /></div>
              <div><strong>MediOne Assistant</strong><span>Medication information companion</span></div>
            </div>
            <div className={`assistant-connection-status status-${apiStatus}`}>
              <span className="assistant-status-dot" />
              {apiStatus === "online" ? "Connected" : apiStatus === "checking" ? "Connecting…" : "Backend offline"}
            </div>
          </header>

          <div className="assistant-messages" aria-live="polite">
            {isEmpty && (
              <div className="assistant-empty-state">
                <div className="assistant-empty-icon"><Sparkles size={27} /></div>
                <p className="eyebrow">YOUR MEDICATION COMPANION</p>
                <h2>How can I help today?</h2>
                <p className="muted-text">Ask a question or upload a clear photo of your prescription. I'll help explain what is visible and point out anything that needs confirmation.</p>
                <div className="assistant-suggestion-grid">
                  {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
                    <button type="button" key={label} onClick={() => sendMessage(prompt, null)} disabled={apiStatus !== "online" || isSending}>
                      <Icon size={18} /><span>{label}</span><span className="suggestion-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoadingConversation && (
              <div className="assistant-loading-conversation"><RefreshCw size={16} className="assistant-spin" /> Loading conversation…</div>
            )}
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onAddSchedule={addScheduleToMedicines}
                scheduleAdded={addedScheduleMessages.includes(message.id)}
              />
            ))}
            {isSending && (
              <div className="assistant-typing-row">
                <div className="chat-avatar chat-avatar-assistant"><Bot size={17} /></div>
                <div className="assistant-typing-bubble"><span /><span /><span /> <small>MediOne is thinking</small></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="assistant-error-banner" role="alert">
              <CircleAlert size={16} /><span>{error}</span>
              {apiStatus === "offline" && <button type="button" onClick={retryConnection}>Retry</button>}
              <button type="button" className="assistant-error-dismiss" onClick={() => setError("")} aria-label="Dismiss error">×</button>
            </div>
          )}

          <div className="assistant-composer-area">
            <ChatInput onSend={sendMessage} disabled={apiStatus !== "online" || isSending || isLoadingConversation} />
            <p className="assistant-disclaimer"><ShieldCheck size={13} /> MediOne can explain and organize information, but it is not a doctor or a verified drug-interaction checker. Never change a medicine or dose based only on AI output.</p>
          </div>
        </section>
      </section>

      {apiStatus === "offline" && (
        <div className="assistant-offline-hint"><CircleAlert size={15} /> Start the backend with <code>npm run dev</code> inside <code>web/BACKEND</code>, then select Retry.</div>
      )}
    </div>
  );
}

export default Assistant;
>>>>>>> Stashed changes

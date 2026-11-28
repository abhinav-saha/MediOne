import { useRef, useState } from "react";
import { FileImage, Paperclip, Send, X } from "lucide-react";

function ChatInput({ onSend, disabled = false }) {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = message.trim();
    if ((!trimmed && !file) || disabled) return;

    const succeeded = await onSend(trimmed, file);
    if (succeeded !== false) {
      setMessage("");
      setFile(null);
      setFileError("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleFileChange(event) {
    const selected = event.target.files?.[0] || null;
    setFileError("");
    if (!selected) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(selected.type)) {
      setFileError("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setFileError("The image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFile(selected);
  }

  return (
    <div className="assistant-composer-wrap">
      {file && (
        <div className="assistant-attachment-chip">
          <FileImage size={15} />
          <span>{file.name}</span>
          <button type="button" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} aria-label="Remove attachment">
            <X size={14} />
          </button>
        </div>
      )}
      {fileError && <p className="assistant-input-error">{fileError}</p>}
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          ref={fileInputRef}
          className="assistant-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={disabled}
          aria-label="Attach prescription image"
        />
        <button
          className="assistant-attach-button"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          aria-label="Attach prescription image"
          title="Attach prescription image"
        >
          <Paperclip size={18} />
        </button>
        <textarea
          rows={2}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Ask about your medication or attach a prescription..."
          aria-label="Message the medicine assistant"
          disabled={disabled}
          maxLength={3000}
        />
        <button className="primary-button chat-send-button" type="submit" disabled={disabled || (!message.trim() && !file)} aria-label="Send message">
          <Send size={17} />
        </button>
      </form>
      <div className="assistant-composer-footer">
        <span>Enter to send · Shift + Enter for a new line</span>
        <span>{message.length}/3000</span>
      </div>
    </div>
  );
}

export default ChatInput;

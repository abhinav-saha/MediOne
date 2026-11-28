import { getGeminiClient, GEMINI_MODEL } from "../config/gemini.js";
import { MEDIONE_SYSTEM_PROMPT } from "../utils/prompts.js";
import { AI_RESPONSE_SCHEMA } from "../utils/aiResponseSchema.js";

const MAX_HISTORY_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 3000;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function makeHttpError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function cleanString(value, maxLength = 1000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function prepareHistory(history = []) {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (item) =>
        ["user", "assistant", "model"].includes(item?.role) &&
        typeof item?.content === "string" &&
        item.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => ({
      role: item.role === "assistant" || item.role === "model" ? "model" : "user",
      parts: [{ text: item.content.slice(0, MAX_MESSAGE_LENGTH) }],
    }));
}

function normalizeMedicine(item = {}) {
  return {
    name: cleanString(item.name, 160),
    strength: cleanString(item.strength, 100),
    dosage: cleanString(item.dosage, 160),
    frequency: cleanString(item.frequency, 160),
    timing: cleanString(item.timing, 200),
    duration: cleanString(item.duration, 160),
    instructions: cleanString(item.instructions, 500),
    sourceEvidence: cleanString(item.sourceEvidence, 500),
    confidence: ["clear", "uncertain", "unreadable", "not_available"].includes(item.confidence)
      ? item.confidence
      : "not_available",
  };
}

function normalizeScheduleEntry(item = {}) {
  const times = Array.isArray(item.times)
    ? [...new Set(item.times.filter((time) => typeof time === "string" && TIME_PATTERN.test(time)))].sort()
    : [];

  const sourceType = ["prescription", "user_provided", "unknown"].includes(item.sourceType)
    ? item.sourceType
    : "unknown";

  const entry = {
    medicineName: cleanString(item.medicineName, 160),
    dosage: cleanString(item.dosage, 160),
    frequency: cleanString(item.frequency, 160),
    times,
    duration: cleanString(item.duration, 160),
    instructions: cleanString(item.instructions, 500),
    sourceType,
    sourceEvidence: cleanString(item.sourceEvidence, 500),
  };

  // This is a presentation/action gate, not proof that the medical instruction is correct.
  entry.canAddToMedicines = Boolean(
    entry.medicineName &&
    entry.dosage &&
    entry.times.length > 0 &&
    entry.sourceType !== "unknown" &&
    entry.sourceEvidence
  );

  return entry;
}

function normalizeAIResponse(data) {
  if (!data || typeof data !== "object" || typeof data.reply !== "string") {
    throw makeHttpError("Gemini returned an invalid response format.", 502);
  }

  const rawDraft = data.scheduleDraft && typeof data.scheduleDraft === "object"
    ? data.scheduleDraft
    : {};

  let status = ["not_requested", "incomplete", "proposed"].includes(rawDraft.status)
    ? rawDraft.status
    : "not_requested";

  const entries = Array.isArray(rawDraft.entries)
    ? rawDraft.entries.slice(0, 20).map(normalizeScheduleEntry)
    : [];
  const missingInformation = Array.isArray(rawDraft.missingInformation)
    ? rawDraft.missingInformation.map((item) => cleanString(item, 240)).filter(Boolean).slice(0, 20)
    : [];

  // Never allow an incomplete or unsupported entry to be represented as an addable proposal.
  if (status === "proposed" && (!entries.length || entries.some((entry) => !entry.canAddToMedicines))) {
    status = "incomplete";
    if (!missingInformation.length) {
      missingInformation.push("Confirm the exact medicine instructions and clock times before adding this schedule.");
    }
  }

  if (status === "not_requested") {
    entries.length = 0;
  }

  const warnings = Array.isArray(data.warnings)
    ? data.warnings.slice(0, 10).map((item) => ({
        category: [
          "potential_interaction_review",
          "prescription_uncertainty",
          "general_precaution",
          "urgent_symptom",
          "other",
        ].includes(item?.category) ? item.category : "other",
        message: cleanString(item?.message, 600),
        recommendedAction: cleanString(item?.recommendedAction, 600),
      })).filter((item) => item.message)
    : [];

  // Only a genuinely urgent-symptom warning triggers the prominent professional-review banner.
  // A draft, a general precaution or an incomplete prescription does not trigger it by itself.
  const requiresProfessionalReview = warnings.some((item) => item.category === "urgent_symptom");

  const recommendedActions = Array.isArray(data.recommendedActions)
    ? data.recommendedActions.slice(0, 8).map((item) => ({
        kind: ["self_care", "medication_information", "follow_up"].includes(item?.kind)
          ? item.kind
          : "self_care",
        title: cleanString(item?.title, 120),
        details: cleanString(item?.details, 700),
      })).filter((item) => item.title || item.details)
    : [];

  return {
    reply: cleanString(data.reply, 3000),
    issueSummary: cleanString(data.issueSummary, 700),
    assessment: cleanString(data.assessment, 1000),
    recommendedActions,
    intent: [
      "general_chat", "symptom_assessment", "prescription_extraction",
      "schedule_request", "interaction_question", "other",
    ].includes(data.intent) ? data.intent : "other",
    medicines: Array.isArray(data.medicines)
      ? data.medicines.slice(0, 20).map(normalizeMedicine)
      : [],
    scheduleDraft: {
      status,
      entries,
      missingInformation,
      userApprovalRequired: status !== "not_requested",
    },
    warnings,
    missingInformation: Array.isArray(data.missingInformation)
      ? data.missingInformation.map((item) => cleanString(item, 240)).filter(Boolean).slice(0, 20)
      : [],
    requiresProfessionalReview,
  };
}

function buildMedicationContext(medications = []) {
  if (!medications.length) {
    return "The user has no medication records saved in MediOne.";
  }

  const rows = medications.slice(0, 100).map((item) => ({
    name: item.name,
    dosage: item.dosage || "",
    instructions: item.instructions || "",
    times: item.times || [],
    stock: item.stock ?? null,
  }));

  return [
    "The following are user-entered medication records saved in MediOne.",
    "They may be incomplete or outdated. Do not treat them as verified prescriptions.",
    "Do not change or infer any dose, frequency, duration or clock time from these records.",
    JSON.stringify(rows),
  ].join("\n");
}

export async function generateAssistantReply({
  message,
  history = [],
  file = null,
  medications = [],
}) {
  const userMessage = String(message || "").trim();

  if (userMessage.length > MAX_MESSAGE_LENGTH) {
    throw makeHttpError("Message is too long. Keep it under 3000 characters.");
  }
  if (!userMessage && !file) {
    throw makeHttpError("Enter a message or upload a prescription image.");
  }

  const ai = getGeminiClient();
  const parts = [];

  if (file) {
    parts.push({
      inlineData: {
        mimeType: file.mimetype,
        data: file.buffer.toString("base64"),
      },
    });
  }

  parts.push({
    text: userMessage ||
      "Read this prescription and summarize the patient's issue only if stated. Extract clearly visible medicine instructions. Do not guess unclear text.",
  });

  const contents = [
    ...prepareHistory(history),
    { role: "user", parts },
  ];

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      systemInstruction: `${MEDIONE_SYSTEM_PROMPT}\n\nUSER MEDICATION CONTEXT:\n${buildMedicationContext(medications)}`,
      responseMimeType: "application/json",
      responseJsonSchema: AI_RESPONSE_SCHEMA,
      maxOutputTokens: 1800,
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw makeHttpError("Gemini returned no text. Try again or rephrase the question.", 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw makeHttpError("Gemini returned unreadable JSON. Please try again.", 502);
  }

  return normalizeAIResponse(parsed);
}

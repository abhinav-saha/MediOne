import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Medication from "../models/Medication.js";
import { generateAssistantReply } from "../services/ai.service.js";

const MAX_STORED_MESSAGES = 200;

function parseHistory(rawHistory) {
  if (!rawHistory) return [];
  if (Array.isArray(rawHistory)) return rawHistory;

  try {
    const parsed = JSON.parse(rawHistory);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function toHistory(messages = []) {
  return messages.slice(-20).map((item) => ({
    role: item.role,
    content: item.content,
  }));
}

export async function chatWithAssistant(req, res, next) {
  try {
    const message = typeof req.body.message === "string"
      ? req.body.message.trim()
      : "";

    if (message.length > 3000) {
      return res.status(400).json({
        error: { code: "MESSAGE_TOO_LONG", message: "Keep messages under 3000 characters." },
      });
    }

    if (!message && !req.file) {
      return res.status(400).json({
        error: { code: "EMPTY_MESSAGE", message: "Enter a message or upload a prescription image." },
      });
    }

    let conversation = null;
    if (req.body.conversationId) {
      if (!mongoose.isValidObjectId(req.body.conversationId)) {
        return res.status(400).json({
          error: { code: "INVALID_CONVERSATION_ID", message: "Invalid conversation ID." },
        });
      }

      conversation = await Conversation.findOne({
        _id: req.body.conversationId,
        clientId: req.clientId,
      });

      if (!conversation) {
        return res.status(404).json({
          error: { code: "CONVERSATION_NOT_FOUND", message: "Conversation not found." },
        });
      }
    }

    const suppliedHistory = parseHistory(req.body.history);
    if (req.body.history && !suppliedHistory) {
      return res.status(400).json({
        error: { code: "INVALID_HISTORY", message: "Conversation history must be a valid array." },
      });
    }

    // Prefer persisted conversation history; accept bounded legacy history on a new chat.
    const history = conversation
      ? toHistory(conversation.messages)
      : (suppliedHistory || []);

    const medications = await Medication.find({
      clientId: req.clientId,
      active: true,
    })
      .select("name dosage instructions times stock")
      .lean();

    const result = await generateAssistantReply({
      message,
      history,
      file: req.file || null,
      medications,
    });

    if (!conversation) {
      conversation = new Conversation({
        clientId: req.clientId,
        title: (message || "Prescription image").slice(0, 72),
        messages: [],
      });
    }

    conversation.messages.push({
      role: "user",
      content: message || "Please review the uploaded prescription image.",
      attachment: req.file
        ? {
            name: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
          }
        : undefined,
    });

    conversation.messages.push({
      role: "assistant",
      content: result.reply,
      result,
    });

    // Bound storage growth. The most recent turns remain available for context.
    if (conversation.messages.length > MAX_STORED_MESSAGES) {
      conversation.messages = conversation.messages.slice(-MAX_STORED_MESSAGES);
    }

    conversation.lastMessageAt = new Date();
    await conversation.save();

    return res.status(200).json({
      ...result,
      conversationId: conversation.id,
      messageCount: conversation.messages.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function listConversations(req, res, next) {
  try {
    const conversations = await Conversation.find({ clientId: req.clientId })
      .sort({ lastMessageAt: -1 })
      .limit(50)
      .select("title lastMessageAt createdAt updatedAt messages._id")
      .lean();

    return res.json({
      conversations: conversations.map((item) => ({
        id: item._id.toString(),
        title: item.title,
        lastMessageAt: item.lastMessageAt,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        messageCount: item.messages?.length || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getConversation(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_CONVERSATION_ID", message: "Invalid conversation ID." },
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      clientId: req.clientId,
    });

    if (!conversation) {
      return res.status(404).json({
        error: { code: "CONVERSATION_NOT_FOUND", message: "Conversation not found." },
      });
    }

    return res.json({ conversation });
  } catch (error) {
    next(error);
  }
}

export async function deleteConversation(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_CONVERSATION_ID", message: "Invalid conversation ID." },
      });
    }

    const deleted = await Conversation.findOneAndDelete({
      _id: req.params.id,
      clientId: req.clientId,
    });

    if (!deleted) {
      return res.status(404).json({
        error: { code: "CONVERSATION_NOT_FOUND", message: "Conversation not found." },
      });
    }

    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

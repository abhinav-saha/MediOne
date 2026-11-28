import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  chatWithAssistant,
  deleteConversation,
  getConversation,
  listConversations,
} from "../controllers/ai.controller.js";
import {
  uploadPrescription,
  validatePrescriptionImage,
} from "../middleware/upload.middleware.js";
import { requireClientId } from "../middleware/require-client-id.js";

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: {
      code: "AI_RATE_LIMITED",
      message: "Too many assistant requests. Please wait a minute and try again.",
    },
  },
});

router.use(requireClientId);

router.post(
  "/chat",
  chatLimiter,
  uploadPrescription,
  validatePrescriptionImage,
  chatWithAssistant
);

router.get("/conversations", listConversations);
router.get("/conversations/:id", getConversation);
router.delete("/conversations/:id", deleteConversation);

export default router;

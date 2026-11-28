import { Router } from "express";
import {
  deleteDoseLog,
  listDoseLogs,
  markDoseTaken,
} from "../controllers/dose.controller.js";
import { requireClientId } from "../middleware/require-client-id.js";

const router = Router();
router.use(requireClientId);

router.get("/", listDoseLogs);
router.post("/taken", markDoseTaken);
router.delete("/:id", deleteDoseLog);

export default router;

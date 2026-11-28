import { Router } from "express";
import {
  createMedication,
  deleteMedication,
  getMedication,
  listMedications,
  updateMedication,
} from "../controllers/medication.controller.js";
import { requireClientId } from "../middleware/require-client-id.js";

const router = Router();
router.use(requireClientId);

router.get("/", listMedications);
router.post("/", createMedication);
router.get("/:id", getMedication);
router.patch("/:id", updateMedication);
router.delete("/:id", deleteMedication);

export default router;

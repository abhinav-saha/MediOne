import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { requireClientId } from "../middleware/require-client-id.js";

const router = Router();
router.use(requireClientId);

router.get("/", getProfile);
router.put("/", updateProfile);

export default router;

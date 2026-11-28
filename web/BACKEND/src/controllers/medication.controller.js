import mongoose from "mongoose";
import Medication from "../models/Medication.js";

function validateMedicationInput(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || Object.hasOwn(body, "name")) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      errors.push("Medicine name is required.");
    } else if (body.name.trim().length > 160) {
      errors.push("Medicine name must be 160 characters or fewer.");
    } else {
      data.name = body.name.trim();
    }
  }

  if (!partial || Object.hasOwn(body, "dosage")) {
    if (body.dosage !== undefined && typeof body.dosage !== "string") {
      errors.push("Dosage must be text.");
    } else {
      data.dosage = String(body.dosage ?? "").trim();
    }
  }

  if (!partial || Object.hasOwn(body, "instructions")) {
    if (body.instructions !== undefined && typeof body.instructions !== "string") {
      errors.push("Instructions must be text.");
    } else {
      data.instructions = String(body.instructions ?? "").trim();
    }
  }

  if (!partial || Object.hasOwn(body, "times")) {
    if (body.times !== undefined &&
        (!Array.isArray(body.times) ||
         body.times.some((time) => typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))) {
      errors.push("Times must be an array of 24-hour times such as 08:30.");
    } else {
      data.times = [...new Set(body.times || [])].sort();
    }
  }

  if (!partial || Object.hasOwn(body, "stock")) {
    const stock = body.stock === "" || body.stock === undefined ? null : body.stock;
    if (stock !== null && (!Number.isFinite(Number(stock)) || Number(stock) < 0)) {
      errors.push("Stock must be a non-negative number or empty.");
    } else {
      data.stock = stock === null ? null : Number(stock);
    }
  }

  if (partial && Object.hasOwn(body, "active")) {
    if (typeof body.active !== "boolean") errors.push("Active must be true or false.");
    else data.active = body.active;
  }

  return { data, errors };
}

export async function listMedications(req, res, next) {
  try {
    const medications = await Medication.find({ clientId: req.clientId })
      .sort({ createdAt: -1 });
    res.json({ medications });
  } catch (error) {
    next(error);
  }
}

export async function createMedication(req, res, next) {
  try {
    const { data, errors } = validateMedicationInput(req.body || {});
    if (errors.length) {
      return res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: errors.join(" ") },
      });
    }

    const medication = await Medication.create({
      ...data,
      clientId: req.clientId,
    });

    return res.status(201).json({ medication });
  } catch (error) {
    next(error);
  }
}

export async function getMedication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_MEDICATION_ID", message: "Invalid medication ID." },
      });
    }

    const medication = await Medication.findOne({
      _id: req.params.id,
      clientId: req.clientId,
    });

    if (!medication) {
      return res.status(404).json({
        error: { code: "MEDICATION_NOT_FOUND", message: "Medication not found." },
      });
    }

    return res.json({ medication });
  } catch (error) {
    next(error);
  }
}

export async function updateMedication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_MEDICATION_ID", message: "Invalid medication ID." },
      });
    }

    const { data, errors } = validateMedicationInput(req.body || {}, { partial: true });
    if (errors.length || !Object.keys(data).length) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: errors.join(" ") || "Provide at least one valid field to update.",
        },
      });
    }

    const medication = await Medication.findOneAndUpdate(
      { _id: req.params.id, clientId: req.clientId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!medication) {
      return res.status(404).json({
        error: { code: "MEDICATION_NOT_FOUND", message: "Medication not found." },
      });
    }

    return res.json({ medication });
  } catch (error) {
    next(error);
  }
}

export async function deleteMedication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_MEDICATION_ID", message: "Invalid medication ID." },
      });
    }

    const medication = await Medication.findOneAndDelete({
      _id: req.params.id,
      clientId: req.clientId,
    });

    if (!medication) {
      return res.status(404).json({
        error: { code: "MEDICATION_NOT_FOUND", message: "Medication not found." },
      });
    }

    // DoseLog records intentionally remain as an audit/history record.
    return res.json({ ok: true, deletedMedicationId: req.params.id });
  } catch (error) {
    next(error);
  }
}

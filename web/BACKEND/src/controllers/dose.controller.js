import mongoose from "mongoose";
import Medication from "../models/Medication.js";
import DoseLog from "../models/DoseLog.js";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function listDoseLogs(req, res, next) {
  try {
    const filter = { clientId: req.clientId };

    if (req.query.date) {
      if (!DATE_PATTERN.test(String(req.query.date))) {
        return res.status(400).json({
          error: { code: "INVALID_DATE", message: "Use date format YYYY-MM-DD." },
        });
      }
      filter.date = String(req.query.date);
    }

    const doseLogs = await DoseLog.find(filter)
      .sort({ date: -1, takenAt: -1 })
      .limit(500);

    return res.json({ doseLogs });
  } catch (error) {
    next(error);
  }
}

export async function markDoseTaken(req, res, next) {
  try {
    const { medicationId, time } = req.body || {};
    const date = req.body?.date || new Date().toISOString().slice(0, 10);

    if (!mongoose.isValidObjectId(medicationId)) {
      return res.status(400).json({
        error: { code: "INVALID_MEDICATION_ID", message: "A valid medicationId is required." },
      });
    }

    if (typeof time !== "string" || !TIME_PATTERN.test(time)) {
      return res.status(400).json({
        error: { code: "INVALID_TIME", message: "Time must use 24-hour HH:mm format." },
      });
    }

    if (typeof date !== "string" || !DATE_PATTERN.test(date)) {
      return res.status(400).json({
        error: { code: "INVALID_DATE", message: "Date must use YYYY-MM-DD format." },
      });
    }

    const medication = await Medication.findOne({
      _id: medicationId,
      clientId: req.clientId,
    });

    if (!medication) {
      return res.status(404).json({
        error: { code: "MEDICATION_NOT_FOUND", message: "Medication not found." },
      });
    }

    if (medication.times.length && !medication.times.includes(time)) {
      return res.status(400).json({
        error: {
          code: "UNSCHEDULED_DOSE",
          message: "This time is not in the saved medication schedule. Check the prescription before recording it.",
        },
      });
    }

    const filter = { clientId: req.clientId, medicationId, date, time };
    const alreadyExists = await DoseLog.exists(filter);

    const doseLog = await DoseLog.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          clientId: req.clientId,
          medicationId,
          medicationName: medication.name,
          date,
          time,
          takenAt: new Date(),
          status: "taken",
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    const alreadyMarked = Boolean(alreadyExists);

    return res.status(alreadyMarked ? 200 : 201).json({
      doseLog,
      alreadyMarked,
      note: "This is a self-reported dose log, not a verified medical record.",
    });
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await DoseLog.findOne({
        clientId: req.clientId,
        medicationId: req.body?.medicationId,
        date: req.body?.date || new Date().toISOString().slice(0, 10),
        time: req.body?.time,
      });
      if (existing) {
        return res.status(200).json({ doseLog: existing, alreadyMarked: true });
      }
    }
    next(error);
  }
}

export async function deleteDoseLog(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: { code: "INVALID_DOSE_LOG_ID", message: "Invalid dose log ID." },
      });
    }

    const deleted = await DoseLog.findOneAndDelete({
      _id: req.params.id,
      clientId: req.clientId,
    });

    if (!deleted) {
      return res.status(404).json({
        error: { code: "DOSE_LOG_NOT_FOUND", message: "Dose log not found." },
      });
    }

    return res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

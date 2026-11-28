import mongoose from "mongoose";

const doseLogSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, index: true, maxlength: 100 },
    medicationId: { type: String, required: true, index: true },
    medicationName: { type: String, required: true, trim: true, maxlength: 160 },
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    takenAt: { type: Date, default: Date.now },
    status: { type: String, enum: ["taken"], default: "taken" },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.clientId;
        return ret;
      },
    },
  }
);

doseLogSchema.index(
  { clientId: 1, medicationId: 1, date: 1, time: 1 },
  { unique: true }
);
doseLogSchema.index({ clientId: 1, date: -1, takenAt: -1 });

export default mongoose.models.DoseLog || mongoose.model("DoseLog", doseLogSchema);

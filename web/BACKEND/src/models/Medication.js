import mongoose from "mongoose";

const medicationSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, index: true, maxlength: 100 },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    dosage: { type: String, default: "", trim: true, maxlength: 160 },
    instructions: { type: String, default: "", trim: true, maxlength: 2000 },
    times: {
      type: [{ type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ }],
      default: [],
    },
    stock: { type: Number, default: null, min: 0 },
    active: { type: Boolean, default: true },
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

medicationSchema.index({ clientId: 1, createdAt: -1 });

export default mongoose.models.Medication ||
  mongoose.model("Medication", medicationSchema);

import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, unique: true, maxlength: 100 },
    name: { type: String, default: "", trim: true, maxlength: 120 },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    timezone: { type: String, default: "Asia/Kolkata", trim: true, maxlength: 80 },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.clientId;
      },
    },
  }
);

export default mongoose.models.UserProfile ||
  mongoose.model("UserProfile", userProfileSchema);

import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 6000 },
    attachment: {
      name: { type: String, default: undefined },
      mimeType: { type: String, default: undefined },
      size: { type: Number, default: undefined },
    },
    // Structured assistant result is stored with the turn for later review.
    result: { type: mongoose.Schema.Types.Mixed, default: undefined },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const conversationSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, index: true, maxlength: 100 },
    title: { type: String, default: "New conversation", trim: true, maxlength: 100 },
    messages: { type: [chatMessageSchema], default: [] },
    lastMessageAt: { type: Date, default: Date.now, index: true },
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

conversationSchema.index({ clientId: 1, lastMessageAt: -1 });

export default mongoose.models.Conversation ||
  mongoose.model("Conversation", conversationSchema);

import mongoose, { Document, Schema } from 'mongoose';

export interface IChatMessage {
  role: 'user' | 'model';
  content: string;
  createdAt: Date;
}

export interface IChatConversation extends Document {
  title: string;
  visitorEmail?: string;
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    role: { type: String, enum: ['user', 'model'], required: true },
    content: { type: String, required: true, maxlength: 8000 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ChatConversationSchema = new Schema<IChatConversation>(
  {
    title: { type: String, default: 'New conversation', trim: true, maxlength: 100 },
    visitorEmail: { type: String, trim: true, lowercase: true, maxlength: 160 },
    messages: { type: [ChatMessageSchema], default: [] },
  },
  { timestamps: true }
);

// Automatically expire anonymous chat sessions after 7 days.
ChatConversationSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 });

export default mongoose.model<IChatConversation>('ChatConversation', ChatConversationSchema);

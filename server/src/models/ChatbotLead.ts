import mongoose, { Document, Schema } from 'mongoose';

export interface IChatbotLead extends Document {
  email: string;
  firstQuestion: string;
  chatCount: number;
  lastSeenAt: Date;
  createdAt: Date;
}

const ChatbotLeadSchema = new Schema<IChatbotLead>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
    firstQuestion: { type: String, default: '', trim: true, maxlength: 300 },
    chatCount: { type: Number, default: 1 },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IChatbotLead>('ChatbotLead', ChatbotLeadSchema);

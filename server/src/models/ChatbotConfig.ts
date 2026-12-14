import mongoose, { Document, Schema } from 'mongoose';

export type ChatbotTone = 'friendly-human' | 'professional-warm' | 'concise-direct';
export type ChatSoundPreset =
  | 'chime'
  | 'bubble'
  | 'bell'
  | 'sparkle'
  | 'ping'
  | 'slack'
  | 'neural'
  | 'reward'
  | 'none';

export interface IChatbotQaPair {
  _id?: string;
  question: string;
  answer: string;
  enabled: boolean;
}

export interface IChatbotConfig extends Document {
  enabled: boolean;
  botName: string;
  tone: ChatbotTone;
  systemPersona: string;
  knowledgeBase: string;
  qaPairs: IChatbotQaPair[];
  temperature: number;
  popupSound: ChatSoundPreset;
  updatedAt: Date;
}

export const DEFAULT_SYSTEM_PERSONA = [
  'You are a friendly, real-sounding member of the Serpely team chatting with a visitor on serpely.com.',
  'Talk like a helpful human teammate on live chat — warm, natural, clear, and approachable.',
  'Use everyday conversational English and natural contractions (like "you\'ll", "it\'s", "we\'ve").',
  'Keep replies easy to skim (2-4 short sentences or a couple of quick points when needed) instead of long, robotic essays.',
  'Never use stiff AI phrases like "Certainly!", "I would be happy to assist you", or "As an AI language model".',
].join(' ');

const QaPairSchema = new Schema<IChatbotQaPair>(
  {
    question: { type: String, required: true, trim: true, maxlength: 500 },
    answer: { type: String, required: true, trim: true, maxlength: 3000 },
    enabled: { type: Boolean, default: true },
  },
  { _id: true }
);

const ChatbotConfigSchema = new Schema<IChatbotConfig>(
  {
    enabled: { type: Boolean, default: true },
    botName: { type: String, default: 'Serpely AI', trim: true, maxlength: 60 },
    tone: {
      type: String,
      enum: ['friendly-human', 'professional-warm', 'concise-direct'],
      default: 'friendly-human',
    },
    systemPersona: {
      type: String,
      default: DEFAULT_SYSTEM_PERSONA,
      maxlength: 4000,
    },
    knowledgeBase: {
      type: String,
      default: '',
      maxlength: 20000,
    },
    qaPairs: {
      type: [QaPairSchema],
      default: [],
    },
    temperature: {
      type: Number,
      default: 0.7,
      min: 0,
      max: 1.2,
    },
    popupSound: {
      type: String,
      enum: ['chime', 'bubble', 'bell', 'sparkle', 'ping', 'slack', 'neural', 'reward', 'none'],
      default: 'chime',
    },
  },
  { timestamps: true }
);

const ChatbotConfig = mongoose.model<IChatbotConfig>('ChatbotConfig', ChatbotConfigSchema);

export async function getOrCreateChatbotConfig(): Promise<IChatbotConfig> {
  let doc = await ChatbotConfig.findOne();
  if (!doc) {
    doc = await ChatbotConfig.create({});
  }
  return doc;
}

export default ChatbotConfig;

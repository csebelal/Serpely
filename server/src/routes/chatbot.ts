import { Router, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import ChatConversation from '../models/ChatConversation';
import ChatbotLead from '../models/ChatbotLead';
import { getOrCreateChatbotConfig, type ChatbotTone, type ChatSoundPreset } from '../models/ChatbotConfig';
import { verifyJWT, type AuthRequest } from '../middleware/auth';
import { formatGeminiError, invalidateChatbotCache, streamGeminiReply } from '../lib/gemini';

const router = Router();

const MAX_MESSAGE_LENGTH = 2000;
const MAX_STORED_MESSAGES = 40;

const conversationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: 'Too many new chat sessions started. Please wait a few minutes and try again.',
    });
  },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: 'You are sending messages too quickly. Please wait a moment and try again.',
    });
  },
});

function sendSse(res: Response, payload: Record<string, unknown>): void {
  if (res.writableEnded) return;
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeEmail(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().toLowerCase().slice(0, 160);
  return EMAIL_RE.test(trimmed) ? trimmed : undefined;
}

async function upsertVisitorLead(email: string | undefined, question?: string): Promise<void> {
  if (!email) return;
  try {
    await ChatbotLead.findOneAndUpdate(
      { email },
      {
        $set: { lastSeenAt: new Date() },
        $inc: { chatCount: 1 },
        $setOnInsert: {
          email,
          firstQuestion: (question || '').trim().slice(0, 300),
        },
      },
      { upsert: true, new: true }
    );
  } catch {
    /* non-blocking lead capture */
  }
}

router.post('/conversations', conversationLimiter, async (req: Request, res: Response) => {
  try {
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const title = (rawTitle || 'New conversation').slice(0, 100);
    const visitorEmail = sanitizeEmail(req.body?.visitorEmail);
    const conv = await ChatConversation.create({ title, visitorEmail, messages: [] });
    if (visitorEmail) {
      void upsertVisitorLead(visitorEmail, rawTitle);
    }
    res.status(201).json({ _id: String(conv._id), title: conv.title });
  } catch (err) {
    console.error('[chatbot] Failed to create conversation:', err);
    res.status(500).json({ error: 'Could not start conversation. Please try again.' });
  }
});

router.post('/chat', chatLimiter, async (req: Request, res: Response) => {
  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const conversationId = typeof req.body?.conversationId === 'string' ? req.body.conversationId.trim() : '';
  const visitorEmail = sanitizeEmail(req.body?.visitorEmail);

  if (!rawMessage) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    res.status(400).json({ error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).` });
    return;
  }
  if (conversationId && !mongoose.isValidObjectId(conversationId)) {
    res.status(400).json({ error: 'Invalid conversation ID.' });
    return;
  }

  let conversation = conversationId
    ? await ChatConversation.findById(conversationId)
    : null;

  if (!conversation) {
    conversation = await ChatConversation.create({
      title: rawMessage.slice(0, 60) || 'New conversation',
      visitorEmail,
      messages: [],
    });
    if (visitorEmail) void upsertVisitorLead(visitorEmail, rawMessage);
  } else if (visitorEmail && !conversation.visitorEmail) {
    conversation.visitorEmail = visitorEmail;
    void upsertVisitorLead(visitorEmail, rawMessage);
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const abortController = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  let fullReply = '';

  try {
    for await (const chunk of streamGeminiReply(
      conversation.messages,
      rawMessage,
      abortController.signal
    )) {
      if (abortController.signal.aborted || res.writableEnded) break;
      fullReply += chunk;
      sendSse(res, { content: chunk });
    }

    if (!abortController.signal.aborted && fullReply) {
      conversation.messages.push(
        { role: 'user', content: rawMessage, createdAt: new Date() },
        { role: 'model', content: fullReply, createdAt: new Date() }
      );
      if (conversation.messages.length > MAX_STORED_MESSAGES) {
        conversation.messages = conversation.messages.slice(-MAX_STORED_MESSAGES);
      }
      await conversation.save();
    }

    sendSse(res, { done: true });
    if (!res.writableEnded) res.end();
  } catch (err) {
    if (!abortController.signal.aborted) {
      const { message } = formatGeminiError(err);
      console.error('[chatbot] Stream error:', err);
      sendSse(res, { error: message });
    }
    if (!res.writableEnded) res.end();
  }
});

export default router;

router.get('/public-config', async (_req: Request, res: Response) => {
  try {
    const config = await getOrCreateChatbotConfig();
    res.json({
      enabled: config.enabled !== false,
      botName: config.botName || 'Serpely AI',
      popupSound: config.popupSound || 'chime',
    });
  } catch {
    res.json({ enabled: true, botName: 'Serpely AI', popupSound: 'chime' });
  }
});

// ── Admin Training & Conversation Review Endpoints ──────────────────────────
const VALID_TONES = new Set<ChatbotTone>(['friendly-human', 'professional-warm', 'concise-direct']);
const VALID_SOUNDS = new Set<ChatSoundPreset>([
  'chime',
  'bubble',
  'bell',
  'sparkle',
  'ping',
  'slack',
  'neural',
  'reward',
  'none',
]);

router.get('/admin/config', verifyJWT, async (_req: AuthRequest, res: Response) => {
  try {
    const config = await getOrCreateChatbotConfig();
    res.json(config);
  } catch (err) {
    console.error('[chatbot] Failed to load admin config:', err);
    res.status(500).json({ error: 'Failed to load chatbot training configuration.' });
  }
});

router.put('/admin/config', verifyJWT, async (req: AuthRequest, res: Response) => {
  try {
    const config = await getOrCreateChatbotConfig();
    const body = req.body || {};

    if (typeof body.enabled === 'boolean') config.enabled = body.enabled;
    if (typeof body.botName === 'string' && body.botName.trim()) {
      config.botName = body.botName.trim().slice(0, 60);
    }
    if (typeof body.tone === 'string' && VALID_TONES.has(body.tone as ChatbotTone)) {
      config.tone = body.tone as ChatbotTone;
    }
    if (typeof body.systemPersona === 'string') {
      config.systemPersona = body.systemPersona.slice(0, 4000);
    }
    if (typeof body.knowledgeBase === 'string') {
      config.knowledgeBase = body.knowledgeBase.slice(0, 20000);
    }
    if (typeof body.temperature === 'number' && !Number.isNaN(body.temperature)) {
      config.temperature = Math.min(1.2, Math.max(0, body.temperature));
    }
    if (typeof body.popupSound === 'string' && VALID_SOUNDS.has(body.popupSound as ChatSoundPreset)) {
      config.popupSound = body.popupSound as ChatSoundPreset;
    }
    if (Array.isArray(body.qaPairs)) {
      config.qaPairs = (body.qaPairs as unknown[])
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .map((item) => ({
          question: String(item.question || '').trim().slice(0, 500),
          answer: String(item.answer || '').trim().slice(0, 3000),
          enabled: item.enabled !== false,
        }))
        .filter((item) => item.question.length > 0 && item.answer.length > 0)
        .slice(0, 100);
    }

    await config.save();
    invalidateChatbotCache();
    res.json(config);
  } catch (err) {
    console.error('[chatbot] Failed to save admin config:', err);
    res.status(500).json({ error: 'Failed to save chatbot training configuration.' });
  }
});

router.get('/admin/conversations', verifyJWT, async (_req: AuthRequest, res: Response) => {
  try {
    const convs = await ChatConversation.find()
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
    res.json(
      convs.map((c) => {
        const lastMsg = c.messages?.[c.messages.length - 1];
        return {
          _id: String(c._id),
          title: c.title,
          visitorEmail: c.visitorEmail || '',
          messageCount: c.messages?.length || 0,
          lastMessage: lastMsg ? lastMsg.content.slice(0, 140) : '',
          updatedAt: c.updatedAt,
          createdAt: c.createdAt,
        };
      })
    );
  } catch (err) {
    console.error('[chatbot] Failed to list conversations:', err);
    res.status(500).json({ error: 'Failed to load recent conversations.' });
  }
});

router.get('/admin/conversations/:id', verifyJWT, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    const conv = await ChatConversation.findById(id).lean();
    if (!conv) {
      res.status(404).json({ error: 'Conversation not found.' });
      return;
    }
    res.json(conv);
  } catch (err) {
    console.error('[chatbot] Failed to fetch conversation:', err);
    res.status(500).json({ error: 'Failed to load conversation.' });
  }
});

router.delete('/admin/conversations/:id', verifyJWT, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    await ChatConversation.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    console.error('[chatbot] Failed to delete conversation:', err);
    res.status(500).json({ error: 'Failed to delete conversation.' });
  }
});

router.get('/admin/leads', verifyJWT, async (_req: AuthRequest, res: Response) => {
  try {
    const leads = await ChatbotLead.find().sort({ lastSeenAt: -1 }).limit(500).lean();
    res.json(
      leads.map((l) => ({
        _id: String(l._id),
        email: l.email,
        firstQuestion: l.firstQuestion || '',
        chatCount: l.chatCount || 1,
        lastSeenAt: l.lastSeenAt,
        createdAt: l.createdAt,
      }))
    );
  } catch (err) {
    console.error('[chatbot] Failed to load visitor leads:', err);
    res.status(500).json({ error: 'Failed to load visitor leads.' });
  }
});

router.delete('/admin/leads/:id', verifyJWT, async (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id || '');
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ error: 'Invalid lead ID.' });
      return;
    }
    await ChatbotLead.findByIdAndDelete(id);
    res.json({ ok: true });
  } catch (err) {
    console.error('[chatbot] Failed to delete lead:', err);
    res.status(500).json({ error: 'Failed to delete lead.' });
  }
});

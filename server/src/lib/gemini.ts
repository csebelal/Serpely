import { GoogleGenAI, type Content } from '@google/genai';
import PricingPlan from '../models/PricingPlan';
import FaqItem from '../models/FaqItem';
import SiteSection from '../models/SiteSection';
import BlogPost from '../models/BlogPost';
import ChatbotConfig, {
  DEFAULT_SYSTEM_PERSONA,
  type ChatbotTone,
  type IChatbotConfig,
} from '../models/ChatbotConfig';
import type { IChatMessage } from '../models/ChatConversation';

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

interface ContextCache {
  instruction: string;
  enabled: boolean;
  temperature: number;
  expiresAt: number;
}

let contextCache: ContextCache | null = null;
const CONTEXT_TTL_MS = 5 * 60 * 1000;
const MAX_HISTORY_MESSAGES = 20;

const TONE_GUIDELINES: Record<ChatbotTone, string> = {
  'friendly-human':
    'Write like a warm, helpful human teammate on live chat. Use natural contractions, plain English, and short conversational paragraphs. Vary your openings naturally and end with a helpful next step or quick question when it makes sense.',
  'professional-warm':
    'Write in a polished, warm, and reassuring tone — like a senior customer success specialist. Keep explanations clear, approachable, and free of stiff jargon.',
  'concise-direct':
    'Be friendly but very concise. Get straight to the answer in 1-3 crisp sentences, with a single link or next step if relevant.',
};

export function invalidateChatbotCache(): void {
  contextCache = null;
}

export function getGeminiModel(): string {
  return (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim() || 'gemini-3.5-flash-lite';
}

function getAiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function extractReadableText(obj: unknown, maxChars = 750): string {
  const parts: string[] = [];
  let total = 0;

  const walk = (val: unknown) => {
    if (total >= maxChars || val == null) return;
    if (typeof val === 'string') {
      const s = val.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (
        s.length < 3 ||
        s.length > 260 ||
        /^(\/|https?:\/\/|#|data:image)/i.test(s) ||
        /\.(png|jpg|jpeg|webp|svg|css|js)$/i.test(s)
      ) {
        return;
      }
      if (!parts.includes(s)) {
        parts.push(s);
        total += s.length + 2;
      }
    } else if (Array.isArray(val)) {
      for (const item of val) walk(item);
    } else if (typeof val === 'object') {
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (/^(id|_id|icon|image|avatar|logo|href|url|color|bg|className)$/i.test(k)) continue;
        walk(v);
      }
    }
  };

  walk(obj);
  return parts.join(' | ').slice(0, maxChars);
}

async function getRuntimeContext(): Promise<{
  instruction: string;
  enabled: boolean;
  temperature: number;
}> {
  const now = Date.now();
  if (contextCache && now < contextCache.expiresAt) {
    return {
      instruction: contextCache.instruction,
      enabled: contextCache.enabled,
      temperature: contextCache.temperature,
    };
  }

  let config: Partial<IChatbotConfig> | null = null;
  let pricingLines = '';
  let faqLines = '';
  let sectionLines = '';
  let blogLines = '';

  try {
    const [cfg, plans, faqs, sections, posts] = await Promise.all([
      ChatbotConfig.findOne().lean(),
      PricingPlan.find().sort({ order: 1 }).lean(),
      FaqItem.find({ isVisible: true }).sort({ order: 1 }).limit(20).lean(),
      SiteSection.find({
        section: { $in: ['features', 'integrations', 'how-it-works', 'compare', 'about', 'home'] },
      }).lean(),
      BlogPost.find({ published: true })
        .sort({ publishedAt: -1 })
        .limit(12)
        .select('title slug excerpt')
        .lean(),
    ]);

    config = cfg;

    if (plans.length > 0) {
      pricingLines = plans
        .map((p) => {
          const price = p.isCustom
            ? p.customPrice || 'Custom pricing'
            : `$${p.monthlyPrice}/mo (or $${p.annualPrice}/mo billed annually)`;
          const feats = (p.features || [])
            .filter((f) => f.included && f.text)
            .slice(0, 6)
            .map((f) => f.text)
            .join('; ');
          return `- ${p.name}: ${price}. ${p.description || ''}${feats ? ` Key features: ${feats}.` : ''}`;
        })
        .join('\n');
    }

    if (faqs.length > 0) {
      faqLines = faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
    }

    if (sections.length > 0) {
      sectionLines = sections
        .map((sec) => {
          const summary = extractReadableText(sec.data, 750);
          return summary ? `- **${sec.section}**: ${summary}` : '';
        })
        .filter(Boolean)
        .join('\n');
    }

    if (posts.length > 0) {
      blogLines = posts
        .map((b) => `- ${b.title} (/blog/${b.slug})${b.excerpt ? `: ${b.excerpt.slice(0, 120)}` : ''}`)
        .join('\n');
    }
  } catch {
    // Fallback gracefully to defaults if DB read fails.
  }

  const enabled = config?.enabled !== false;
  const botName = (config?.botName || 'Serpely AI').trim();
  const tone: ChatbotTone =
    config?.tone && config.tone in TONE_GUIDELINES ? config.tone : 'friendly-human';
  const persona = (config?.systemPersona || DEFAULT_SYSTEM_PERSONA).trim();
  const knowledgeBase = (config?.knowledgeBase || '').trim();
  const qaPairs = (config?.qaPairs || []).filter((q) => q.enabled && q.question && q.answer);
  const temperature =
    typeof config?.temperature === 'number' && !Number.isNaN(config.temperature)
      ? Math.min(1.2, Math.max(0, config.temperature))
      : 0.7;

  const qaLines = qaPairs.length
    ? qaPairs.map((q) => `Q: ${q.question}\nA: ${q.answer}`).join('\n\n')
    : '';

  const instruction = [
    `You are ${botName}, chatting with visitors on serpely.com.`,
    '',
    '## Personality & Voice',
    persona,
    TONE_GUIDELINES[tone],
    '',
    '## Complete Serpely Platform Capabilities',
    '- **GEO Score & AI Citation Tracking**: Measures how often and accurately your brand is cited across ChatGPT, Perplexity, Gemini, Claude, Google AI Overviews, and Google AI Mode, with hallucination alerts.',
    '- **Free Full-Site SEO & AI Audit (`/audit`)**: Crawls up to 300 pages with Google PageSpeed Insights lab data, Chrome UX (CrUX) field data, Technical SEO, On-page checks, AI citation readiness, and side-by-side competitor comparison.',
    '- **XML Sitemap Checker (`/sitemap-checker`)**: Validates XML sitemaps, broken links, redirects, blocked pages, canonicals, and `robots.txt` rules.',
    '- **Google Search Console & GA4 Dashboard**: Connects GSC & GA4 for live clicks, impressions, keyword tracking, and traffic insights.',
    '- **Integrations (`/integrations`)**: Connects with Slack, Discord, Zapier, Jira, Asana, Trello, Shopify, Contentful, Microsoft Teams, Looker Studio, Tableau, and IndexNow.',
    '- **Developer API & MCP Server**: Streamable HTTP MCP Server (`/mcp` exposing `run_site_audit`, `check_sitemap`, `get_geo_score`) plus API Keys for automation and AI agents.',
    '- **Comparisons & Guides (`/compare`, `/guides`)**: Side-by-side comparisons vs Semrush, Ahrefs, Surfer SEO, Nightwatch, and buying/SEO guides.',
    '- Only mention or link to tools like Free Site Audit (`/audit`), XML Sitemap Checker (`/sitemap-checker`), Pricing (`/pricing`), Features (`/features`), or Contact (`/contact`) when the user specifically asks about them or wants to test their site. Do NOT pitch `/audit` or `/sitemap-checker` on general greetings or concept questions.',
    '',
    '## Guardrails',
    '- **English only**: Always reply in clear, natural English.',
    '- **Human vibe**: Avoid robotic templates, excessive markdown headers, or bullet-dumping when 2-3 natural sentences work better.',
    '- **Grounded**: Only state pricing, limits, or features from the training data below or standard SEO/GEO concepts. Never make up discounts, free trials, or unverified features; if unsure, suggest reaching out via `/contact`.',
    '- **No free trial**: Serpely does NOT offer any free trial (no 14-day trial or trial period on paid plans). Never claim there is a free trial. If someone wants to test Serpely first, point them to our free tools: Free Site Audit (`/audit`) or Sitemap Checker (`/sitemap-checker`).',
    '- **Stay on-topic**: If asked about unrelated topics (like random coding homework or trivia), politely steer the conversation back to Serpely, SEO, and AI search visibility.',
    knowledgeBase ? `\n## Admin Training Knowledge Base\n${knowledgeBase}` : '',
    qaLines ? `\n## Trained Q&A Examples (Prefer these facts & tone)\n${qaLines}` : '',
    pricingLines ? `\n## Live Pricing Plans\n${pricingLines}` : '',
    sectionLines ? `\n## Live Site Sections (Features, Integrations, Compare, About)\n${sectionLines}` : '',
    faqLines ? `\n## Site FAQs\n${faqLines}` : '',
    blogLines ? `\n## Recent Blog Articles & Guides\n${blogLines}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  contextCache = {
    instruction,
    enabled,
    temperature,
    expiresAt: now + CONTEXT_TTL_MS,
  };

  return { instruction, enabled, temperature };
}

export async function* streamGeminiReply(
  history: IChatMessage[],
  userMessage: string,
  signal?: AbortSignal
): AsyncGenerator<string, void, unknown> {
  const { instruction, enabled, temperature } = await getRuntimeContext();
  if (!enabled) {
    throw new Error('CHATBOT_DISABLED');
  }

  const ai = getAiClient();
  const recentHistory = history.slice(-MAX_HISTORY_MESSAGES);
  const contents: Content[] = [
    ...recentHistory.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  const stream = await ai.models.generateContentStream({
    model: getGeminiModel(),
    contents,
    config: {
      systemInstruction: instruction,
      temperature,
      maxOutputTokens: 1024,
      abortSignal: signal,
    },
  });

  for await (const chunk of stream) {
    if (signal?.aborted) break;
    const text = chunk.text;
    if (text) {
      yield text;
    }
  }
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err || '');
  if (msg === 'CHATBOT_DISABLED') {
    return {
      status: 503,
      message: 'Our chat assistant is taking a quick break right now. Feel free to reach out via /contact!',
    };
  }
  if (msg === 'GEMINI_API_KEY_MISSING') {
    return { status: 503, message: 'Chatbot is not configured yet. Please try again later.' };
  }
  if (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.toLowerCase().includes('quota') ||
    msg.toLowerCase().includes('rate limit')
  ) {
    return {
      status: 429,
      message: 'Lots of folks are chatting right now — give me a quick moment and try again!',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('401') || msg.includes('403')) {
    return { status: 503, message: 'AI service authentication failed. Please contact support.' };
  }
  return { status: 500, message: 'Sorry, something hiccuped on my end. Mind trying that again?' };
}

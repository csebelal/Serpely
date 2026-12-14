import { useEffect, useState } from 'react';
import { Bot, Plus, Trash2, Save, MessageSquare, Sparkles, BookOpen, CheckCircle2, AlertCircle, Volume2, Mail, Download, Copy } from 'lucide-react';
import { CHAT_SOUND_PRESETS, playChatSound } from '@/lib/chatSounds';
import {
  getChatbotConfig,
  updateChatbotConfig,
  getChatbotConversations,
  getChatbotConversation,
  deleteChatbotConversation,
  getChatbotLeads,
  deleteChatbotLead,
  type ChatbotConfigData,
  type ChatbotTone,
  type ChatbotQaPair,
  type ChatbotConversationSummary,
  type ChatbotConversationDetail,
  type ChatbotLeadData,
} from '@/lib/api';

type Tab = 'training' | 'qa' | 'chats' | 'leads';

const TONE_OPTIONS: { value: ChatbotTone; label: string; desc: string }[] = [
  {
    value: 'friendly-human',
    label: 'Friendly & Human',
    desc: 'Warm, conversational, natural contractions — feels like a real teammate.',
  },
  {
    value: 'professional-warm',
    label: 'Warm Professional',
    desc: 'Polished and reassuring customer success tone without stiff jargon.',
  },
  {
    value: 'concise-direct',
    label: 'Concise & Direct',
    desc: 'Short, friendly 1–3 sentence answers with a clear next step.',
  },
];

export function ChatbotTrainer() {
  const [tab, setTab] = useState<Tab>('training');
  const [config, setConfig] = useState<ChatbotConfigData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');

  const [conversations, setConversations] = useState<ChatbotConversationSummary[]>([]);
  const [selectedConv, setSelectedConv] = useState<ChatbotConversationDetail | null>(null);
  const [loadingConvs, setLoadingConvs] = useState(false);

  const [leads, setLeads] = useState<ChatbotLeadData[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');

  useEffect(() => {
    getChatbotConfig()
      .then((res) => setConfig(res.data))
      .catch(() => setStatus({ type: 'err', text: 'Failed to load chatbot training config.' }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab !== 'chats') return;
    setLoadingConvs(true);
    getChatbotConversations()
      .then((res) => setConversations(res.data))
      .catch(() => setStatus({ type: 'err', text: 'Failed to load recent conversations.' }))
      .finally(() => setLoadingConvs(false));
  }, [tab]);

  useEffect(() => {
    if (tab !== 'leads') return;
    setLoadingLeads(true);
    getChatbotLeads()
      .then((res) => setLeads(res.data))
      .catch(() => setStatus({ type: 'err', text: 'Failed to load visitor leads.' }))
      .finally(() => setLoadingLeads(false));
  }, [tab]);

  async function handleSave(nextConfig?: ChatbotConfigData) {
    const target = nextConfig ?? config;
    if (!target) return;
    setSaving(true);
    setStatus(null);
    try {
      const res = await updateChatbotConfig(target);
      setConfig(res.data);
      setStatus({ type: 'ok', text: 'Training saved & live on the chatbot.' });
      setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus({ type: 'err', text: 'Could not save changes. Please try again.' });
    } finally {
      setSaving(false);
    }
  }

  function addQaPair() {
    if (!config || !newQ.trim() || !newA.trim()) return;
    const nextPair: ChatbotQaPair = {
      question: newQ.trim(),
      answer: newA.trim(),
      enabled: true,
    };
    setConfig({ ...config, qaPairs: [nextPair, ...(config.qaPairs || [])] });
    setNewQ('');
    setNewA('');
  }

  function toggleQa(index: number) {
    if (!config) return;
    const qaPairs = config.qaPairs.map((q, i) => (i === index ? { ...q, enabled: !q.enabled } : q));
    setConfig({ ...config, qaPairs });
  }

  function updateQaField(index: number, field: 'question' | 'answer', value: string) {
    if (!config) return;
    const qaPairs = config.qaPairs.map((q, i) => (i === index ? { ...q, [field]: value } : q));
    setConfig({ ...config, qaPairs });
  }

  function removeQa(index: number) {
    if (!config) return;
    setConfig({ ...config, qaPairs: config.qaPairs.filter((_, i) => i !== index) });
  }

  async function openConversation(id: string) {
    try {
      const res = await getChatbotConversation(id);
      setSelectedConv(res.data);
    } catch {
      setStatus({ type: 'err', text: 'Failed to open conversation.' });
    }
  }

  async function handleDeleteConversation(id: string) {
    try {
      await deleteChatbotConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (selectedConv?._id === id) setSelectedConv(null);
    } catch {
      setStatus({ type: 'err', text: 'Failed to delete conversation.' });
    }
  }

  function promoteQuestionToQa(question: string, answer: string) {
    if (!config) return;
    setNewQ(question);
    setNewA(answer);
    setTab('qa');
  }

  if (loading) {
    return <div style={{ padding: 24, color: '#64748b', fontSize: 14 }}>Loading Chatbot AI trainer...</div>;
  }

  if (!config) {
    return <div style={{ padding: 24, color: '#ef4444', fontSize: 14 }}>Could not load Chatbot AI configuration.</div>;
  }

  return (
    <div style={{ maxWidth: 1020, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(0, 194, 122, 0.14)', color: '#00754A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bot size={20} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#0f172a' }}>Chatbot AI Trainer</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
              Shape your bot&apos;s human vibe, train it with custom knowledge & Q&amp;As, and review visitor chats.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={() => setConfig({ ...config, enabled: !config.enabled })}
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              background: config.enabled ? '#f0fdf4' : '#f8fafc',
              color: config.enabled ? '#15803d' : '#64748b',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {config.enabled ? '● Chatbot Active' : '○ Chatbot Paused'}
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#00C27A',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: saving ? 'wait' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Training'}
          </button>
        </div>
      </div>

      {status && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            marginBottom: 16,
            fontSize: 13,
            fontWeight: 500,
            background: status.type === 'ok' ? '#f0fdf4' : '#fef2f2',
            color: status.type === 'ok' ? '#15803d' : '#dc2626',
            border: `1px solid ${status.type === 'ok' ? '#bbf7d0' : '#fecaca'}`,
          }}
        >
          {status.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {status.text}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 18, borderBottom: '1px solid #e2e8f0', paddingBottom: 10 }}>
        {[
          { id: 'training' as Tab, label: 'Persona & Knowledge', Icon: BookOpen },
          { id: 'qa' as Tab, label: `Custom Q&A (${config.qaPairs?.length || 0})`, Icon: Sparkles },
          { id: 'chats' as Tab, label: 'Recent Visitor Chats', Icon: MessageSquare },
          { id: 'leads' as Tab, label: 'Visitor Leads', Icon: Mail },
        ].map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 14px',
                borderRadius: 9,
                border: 'none',
                background: active ? '#0f172a' : 'transparent',
                color: active ? '#fff' : '#64748b',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Persona & Knowledge Base */}
      {tab === 'training' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.05)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  Assistant Name
                </label>
                <input
                  type="text"
                  value={config.botName}
                  onChange={(e) => setConfig({ ...config, botName: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                  Creativity / Naturalness ({config.temperature.toFixed(1)})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1.1}
                  step={0.1}
                  value={config.temperature}
                  onChange={(e) => setConfig({ ...config, temperature: Number(e.target.value) })}
                  style={{ width: '100%', accentColor: '#00C27A', marginTop: 6 }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8' }}>
                  <span>0.0 (Strict)</span>
                  <span>0.7 (Human vibe)</span>
                  <span>1.1 (Expressive)</span>
                </div>
              </div>
            </div>

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 8 }}>
              Conversation Vibe / Tone
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 18 }}>
              {TONE_OPTIONS.map((opt) => {
                const selected = config.tone === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setConfig({ ...config, tone: opt.value })}
                    style={{
                      textAlign: 'left',
                      padding: 12,
                      borderRadius: 10,
                      border: `1.5px solid ${selected ? '#00C27A' : '#e2e8f0'}`,
                      background: selected ? 'rgba(0,194,122,0.06)' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 3 }}>{opt.label}</div>
                    <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
              Persona &amp; Speaking Style Instructions
            </label>
            <textarea
              rows={4}
              value={config.systemPersona}
              onChange={(e) => setConfig({ ...config, systemPersona: e.target.value })}
              placeholder="Describe how the chatbot should sound and behave..."
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, lineHeight: 1.5, resize: 'vertical', marginBottom: 18 }}
            />

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 8 }}>
              Chat Popup Sound (Plays when AI finishes replying)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
              {CHAT_SOUND_PRESETS.map((preset) => {
                const selected = (config.popupSound || 'chime') === preset.value;
                return (
                  <div
                    key={preset.value}
                    onClick={() => setConfig({ ...config, popupSound: preset.value })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setConfig({ ...config, popupSound: preset.value });
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: `1.5px solid ${selected ? '#00C27A' : '#e2e8f0'}`,
                      background: selected ? 'rgba(0,194,122,0.06)' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{preset.label}</div>
                      <div style={{ fontSize: 11.5, color: '#64748b' }}>{preset.desc}</div>
                    </div>
                    {preset.value !== 'none' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playChatSound(preset.value);
                        }}
                        title={`Test ${preset.label}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '5px 9px',
                          borderRadius: 8,
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#0f172a',
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <Volume2 size={12} />
                        Test
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.05)' }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
              Custom Knowledge Base
            </label>
            <p style={{ margin: '0 0 10px', fontSize: 12, color: '#64748b' }}>
              Paste product details, special offers, refund policies, onboarding steps, or anything else you want Serpely AI to know. (Pricing Plans &amp; Site FAQs are already synced automatically.)
            </p>
            <textarea
              rows={9}
              value={config.knowledgeBase}
              onChange={(e) => setConfig({ ...config, knowledgeBase: e.target.value })}
              placeholder="Example:&#10;- We do not offer a free trial, but visitors can run a Free Site Audit anytime.&#10;- Enterprise customers get dedicated Slack support and custom API limits.&#10;- Support email: support@serpely.com"
              style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 13, lineHeight: 1.55, resize: 'vertical' }}
            />
            <div style={{ textAlign: 'right', fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
              {config.knowledgeBase.length.toLocaleString()} / 20,000 characters
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Custom Q&A Pairs */}
      {tab === 'qa' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.05)' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>Add Training Q&amp;A Pair</div>
            <input
              type="text"
              value={newQ}
              onChange={(e) => setNewQ(e.target.value)}
              placeholder="Visitor question (e.g., Do you offer a free trial?)"
              style={{ width: '100%', padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13, marginBottom: 10 }}
            />
            <textarea
              rows={3}
              value={newA}
              onChange={(e) => setNewA(e.target.value)}
              placeholder="Ideal human-sounding answer..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 13, marginBottom: 10, resize: 'vertical' }}
            />
            <button
              type="button"
              onClick={addQaPair}
              disabled={!newQ.trim() || !newA.trim()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9,
                border: 'none',
                background: '#0f172a',
                color: '#fff',
                fontSize: 12,
                fontWeight: 600,
                cursor: newQ.trim() && newA.trim() ? 'pointer' : 'not-allowed',
                opacity: newQ.trim() && newA.trim() ? 1 : 0.45,
              }}
            >
              <Plus size={14} /> Add Q&amp;A (remember to click Save Training)
            </button>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {(config.qaPairs || []).length === 0 ? (
              <div style={{ background: '#fff', borderRadius: 14, padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                No custom Q&amp;A pairs yet. Add your first one above!
              </div>
            ) : (
              config.qaPairs.map((pair, idx) => (
                <div key={pair._id || idx} style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 1px 4px rgba(15,23,42,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <input
                      type="text"
                      value={pair.question}
                      onChange={(e) => updateQaField(idx, 'question', e.target.value)}
                      style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, fontWeight: 600 }}
                    />
                    <button
                      type="button"
                      onClick={() => toggleQa(idx)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: 7,
                        border: 'none',
                        background: pair.enabled ? '#f0fdf4' : '#f1f5f9',
                        color: pair.enabled ? '#15803d' : '#64748b',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {pair.enabled ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQa(idx)}
                      aria-label="Delete Q&A"
                      style={{ padding: 6, borderRadius: 7, border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={pair.answer}
                    onChange={(e) => updateQaField(idx, 'answer', e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, resize: 'vertical' }}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Recent Visitor Chats */}
      {tab === 'chats' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) 1fr', gap: 16 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: 12, boxShadow: '0 1px 4px rgba(15,23,42,0.05)', maxHeight: 540, overflowY: 'auto' }}>
            {loadingConvs ? (
              <div style={{ padding: 16, fontSize: 13, color: '#94a3b8' }}>Loading chats...</div>
            ) : conversations.length === 0 ? (
              <div style={{ padding: 16, fontSize: 13, color: '#94a3b8' }}>No visitor chats recorded yet.</div>
            ) : (
              conversations.map((c) => (
                <div
                  key={c._id}
                  onClick={() => openConversation(c._id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    cursor: 'pointer',
                    marginBottom: 6,
                    background: selectedConv?._id === c._id ? 'rgba(0,194,122,0.1)' : '#f8fafc',
                    border: `1px solid ${selectedConv?._id === c._id ? '#00C27A' : 'transparent'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.title}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteConversation(c._id);
                      }}
                      aria-label="Delete conversation"
                      style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 2 }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 3 }}>
                    {c.visitorEmail ? `${c.visitorEmail} · ` : ''}
                    {c.messageCount} messages · {new Date(c.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.05)', maxHeight: 540, overflowY: 'auto' }}>
            {!selectedConv ? (
              <div style={{ color: '#94a3b8', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>
                Select a conversation on the left to review messages and turn common questions into Q&amp;A training pairs.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: 8 }}>
                  {selectedConv.title}
                  {selectedConv.visitorEmail && (
                    <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 500, color: '#00754A', background: 'rgba(0,194,122,0.12)', padding: '2px 8px', borderRadius: 99 }}>
                      {selectedConv.visitorEmail}
                    </span>
                  )}
                </div>
                {selectedConv.messages.map((m, i) => {
                  const isUser = m.role === 'user';
                  const nextModel = isUser ? selectedConv.messages[i + 1] : null;
                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
                      <div
                        style={{
                          maxWidth: '85%',
                          padding: '9px 12px',
                          borderRadius: 10,
                          fontSize: 13,
                          lineHeight: 1.5,
                          background: isUser ? '#00C27A' : '#f1f5f9',
                          color: isUser ? '#fff' : '#0f172a',
                          whiteSpace: 'pre-wrap',
                        }}
                      >
                        {m.content}
                      </div>
                      {isUser && nextModel?.role === 'model' && (
                        <button
                          type="button"
                          onClick={() => promoteQuestionToQa(m.content, nextModel.content)}
                          style={{ marginTop: 4, background: 'none', border: 'none', color: '#00754A', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                        >
                          + Train as Q&amp;A
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Visitor Leads (Permanent Emails) */}
      {tab === 'leads' && (
        <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 4px rgba(15,23,42,0.05)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                Captured Visitor Emails ({leads.length})
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Saved permanently from the chatbot email gate.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Search email or question..."
                style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #cbd5e1', fontSize: 12.5, width: 210 }}
              />
              <button
                type="button"
                disabled={leads.length === 0}
                onClick={() => {
                  const rows = [
                    ['Email', 'First Question', 'Chats', 'Last Seen'],
                    ...leads.map((l) => [
                      l.email,
                      `"${(l.firstQuestion || '').replace(/"/g, '""')}"`,
                      String(l.chatCount),
                      new Date(l.lastSeenAt).toISOString(),
                    ]),
                  ];
                  const csv = rows.map((r) => r.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'serpely-chatbot-leads.csv';
                  a.click();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  borderRadius: 9,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  color: '#0f172a',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: leads.length > 0 ? 'pointer' : 'not-allowed',
                  opacity: leads.length > 0 ? 1 : 0.5,
                }}
              >
                <Download size={13} />
                Export CSV
              </button>
            </div>
          </div>

          {loadingLeads ? (
            <div style={{ padding: 20, fontSize: 13, color: '#94a3b8' }}>Loading visitor leads...</div>
          ) : leads.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>
              No visitor emails captured yet.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: 11.5 }}>
                    <th style={{ padding: '8px 10px' }}>Email</th>
                    <th style={{ padding: '8px 10px' }}>First Question</th>
                    <th style={{ padding: '8px 10px' }}>Chats</th>
                    <th style={{ padding: '8px 10px' }}>Last Seen</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads
                    .filter((l) => {
                      const q = leadSearch.trim().toLowerCase();
                      if (!q) return true;
                      return l.email.toLowerCase().includes(q) || l.firstQuestion.toLowerCase().includes(q);
                    })
                    .map((l) => (
                      <tr key={l._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px', fontWeight: 600, color: '#0f172a' }}>
                          <a href={`mailto:${l.email}`} style={{ color: '#00754A', textDecoration: 'none' }}>
                            {l.email}
                          </a>
                        </td>
                        <td style={{ padding: '10px', color: '#475569', maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {l.firstQuestion || '—'}
                        </td>
                        <td style={{ padding: '10px', color: '#334155' }}>{l.chatCount}</td>
                        <td style={{ padding: '10px', color: '#64748b', fontSize: 12 }}>
                          {new Date(l.lastSeenAt).toLocaleString()}
                        </td>
                        <td style={{ padding: '10px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              title="Copy email"
                              onClick={() => navigator.clipboard?.writeText(l.email)}
                              style={{ padding: 5, borderRadius: 7, border: 'none', background: '#f1f5f9', color: '#475569', cursor: 'pointer' }}
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              title="Delete lead"
                              onClick={async () => {
                                await deleteChatbotLead(l._id);
                                setLeads((prev) => prev.filter((item) => item._id !== l._id));
                              }}
                              style={{ padding: 5, borderRadius: 7, border: 'none', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

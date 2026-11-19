import { useEffect, useState } from 'react';
import { getPricing, updatePricing, getSection, updateSection, type PricingPlanData } from '@/lib/api';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const DEFAULT_PLANS: Omit<PricingPlanData, '_id'>[] = [
  {
    name: 'Basic',
    badge: '',
    description: 'For solo founders running one site without an SEO hire.',
    monthlyPrice: 79,
    annualPrice: 63,
    annualBilledAs: '$756 billed yearly',
    isFeatured: false,
    ctaLabel: 'Start 14-day free trial',
    order: 1,
    isCustom: false,
    customPrice: '',
    customBilling: '',
    ctaHref: '',
    features: [
      { text: '1 website · 1 seat', included: true },
      { text: '8 LLM Council articles / mo', included: true },
      { text: '25 AI prompts tracked', included: true },
      { text: '4 AI engines: ChatGPT, Gemini, AI Overviews, Perplexity', included: true },
      { text: '300 keywords tracked', included: true },
      { text: '1,000 pages per weekly crawl', included: true },
      { text: '50 auto on-page fixes / mo', included: true },
      { text: 'Email support', included: true },
    ],
  },
  {
    name: 'Professional',
    badge: 'Most popular',
    description: 'For SMBs and small marketing teams running 2–3 sites.',
    monthlyPrice: 219,
    annualPrice: 179,
    annualBilledAs: '$2,148 billed yearly',
    isFeatured: true,
    ctaLabel: 'Start 14-day free trial',
    order: 2,
    isCustom: false,
    customPrice: '',
    customBilling: '',
    ctaHref: '',
    features: [
      { text: '3 websites · 3 seats', included: true },
      { text: '25 LLM Council articles / mo', included: true },
      { text: '75 AI prompts tracked', included: true },
      { text: '5 AI engines — adds Google AI Mode', included: true },
      { text: '1,500 keywords tracked', included: true },
      { text: '10,000 pages per weekly crawl', included: true },
      { text: '300 auto on-page fixes / mo', included: true },
      { text: 'White-label reports (add-on)', included: true },
      { text: 'Priority email support', included: true },
    ],
  },
  {
    name: 'Premium',
    badge: '',
    description: 'For growing teams and content-led businesses, up to 10 sites.',
    monthlyPrice: 449,
    annualPrice: 359,
    annualBilledAs: '$4,308 billed yearly',
    isFeatured: false,
    ctaLabel: 'Start 14-day free trial',
    order: 3,
    isCustom: false,
    customPrice: '',
    customBilling: '',
    ctaHref: '',
    features: [
      { text: '10 websites · 10 seats', included: true },
      { text: '60 LLM Council articles / mo', included: true },
      { text: '200 AI prompts tracked', included: true },
      { text: '6 AI engines — adds Claude', included: true },
      { text: '5,000 keywords tracked', included: true },
      { text: '50,000 pages per crawl + daily priority checks', included: true },
      { text: '1,000 auto on-page fixes / mo', included: true },
      { text: 'White-label reports & client portal', included: true },
      { text: 'Read-only API & MCP access', included: true },
      { text: 'Monthly strategy call', included: true },
    ],
  },
  {
    name: 'Enterprise',
    badge: '',
    description: 'For agencies, multi-brand companies and regulated industries.',
    monthlyPrice: 0,
    annualPrice: 0,
    annualBilledAs: 'Annual contract, scoped on a call',
    isFeatured: false,
    ctaLabel: 'Book a call',
    order: 4,
    isCustom: true,
    customPrice: 'Custom',
    customBilling: 'Annual contract, scoped on a call',
    ctaHref: '/contact',
    features: [
      { text: '25+ websites · unlimited seats', included: true },
      { text: '150+ LLM Council articles / mo', included: true },
      { text: '1,000+ AI prompts tracked', included: true },
      { text: 'All supported AI engines', included: true },
      { text: 'Unlimited auto-fixes & briefs', included: true },
      { text: 'Full API & MCP access', included: true },
      { text: 'SSO, audit log, custom data retention', included: true },
      { text: 'Priority LLM Council queue', included: true },
      { text: 'Dedicated CSM & SLA', included: true },
    ],
  },
];

function PlanCard({ plan, onUpdate, onDelete }: {
  plan: PricingPlanData & { _id: string };
  onUpdate: (p: PricingPlanData) => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: plan._id });
  const [open, setOpen] = useState(false);
  const inp = (style?: React.CSSProperties) => ({
    padding: '8px 12px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    color: '#0f172a',
    fontSize: 13,
    boxSizing: 'border-box' as const,
    width: '100%',
    fontFamily: 'inherit',
    ...style,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        background: '#ffffff',
        borderRadius: 18,
        padding: '24px 22px',
        flex: '1 1 290px',
        minWidth: 280,
        maxWidth: 360,
        boxShadow: plan.isFeatured
          ? '0 0 0 2px #00C27A, 0 10px 28px -4px rgba(0,194,122,0.2)'
          : '0 2px 10px rgba(15,23,42,0.06)',
        border: plan.isFeatured ? '2px solid #00C27A' : '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header controls: Drag + Featured */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <span
          {...attributes}
          {...listeners}
          title="Drag to reorder"
          style={{ cursor: 'grab', color: '#94a3b8', fontSize: 18, padding: '2px 6px', userSelect: 'none' }}
        >
          ⠿
        </span>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: plan.isFeatured ? '#00C27A' : '#64748b', fontWeight: 700 }}>
          <input
            type="checkbox"
            checked={plan.isFeatured}
            onChange={e => onUpdate({ ...plan, isFeatured: e.target.checked })}
            style={{ accentColor: '#00C27A', width: 16, height: 16 }}
          />
          Featured Card
        </label>
      </div>

      {/* Plan Name */}
      <div style={{ marginBottom: 10 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
          Plan Name
        </label>
        <input
          value={plan.name}
          onChange={e => onUpdate({ ...plan, name: e.target.value })}
          style={{ ...inp(), fontSize: 16, fontWeight: 800 }}
          placeholder="e.g. Professional"
        />
      </div>

      {/* Badge */}
      <div style={{ marginBottom: 10 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
          Badge (Optional)
        </label>
        <input
          value={plan.badge || ''}
          onChange={e => onUpdate({ ...plan, badge: e.target.value })}
          style={inp()}
          placeholder="e.g. Most popular"
        />
      </div>

      {/* Description */}
      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
          Description
        </label>
        <textarea
          rows={2}
          value={plan.description}
          onChange={e => onUpdate({ ...plan, description: e.target.value })}
          style={{ ...inp({ resize: 'vertical' }), fontSize: 12.5, lineHeight: 1.4 }}
          placeholder="Who is this plan for?"
        />
      </div>

      {/* Custom Price vs Standard Price toggle */}
      <div style={{ background: '#f8fafc', padding: 12, borderRadius: 12, border: '1px solid #e2e8f0', marginBottom: 14 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: '#334155', fontWeight: 700, marginBottom: 8 }}>
          <input
            type="checkbox"
            checked={!!plan.isCustom}
            onChange={e => onUpdate({ ...plan, isCustom: e.target.checked })}
            style={{ accentColor: '#00C27A', width: 15, height: 15 }}
          />
          Enterprise / Custom Pricing
        </label>

        {plan.isCustom ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div>
              <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                Custom Price Label
              </label>
              <input
                placeholder="e.g. Custom"
                value={plan.customPrice || 'Custom'}
                onChange={e => onUpdate({ ...plan, customPrice: e.target.value })}
                style={inp({ fontSize: 13, fontWeight: 700 })}
              />
            </div>
            <div>
              <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                Custom Billing Subtitle
              </label>
              <input
                placeholder="e.g. Annual contract, scoped on a call"
                value={plan.customBilling || ''}
                onChange={e => onUpdate({ ...plan, customBilling: e.target.value })}
                style={inp({ fontSize: 12 })}
              />
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                  Monthly ($/mo)
                </label>
                <input
                  type="number"
                  value={plan.monthlyPrice}
                  onChange={e => onUpdate({ ...plan, monthlyPrice: +e.target.value })}
                  style={inp({ fontWeight: 700 })}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                  Annual ($/mo)
                </label>
                <input
                  type="number"
                  value={plan.annualPrice}
                  onChange={e => onUpdate({ ...plan, annualPrice: +e.target.value })}
                  style={inp({ fontWeight: 700 })}
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 2 }}>
                Annual Billed-As Text
              </label>
              <input
                value={plan.annualBilledAs}
                onChange={e => onUpdate({ ...plan, annualBilledAs: e.target.value })}
                style={inp({ fontSize: 12 })}
                placeholder="e.g. $2,148 billed yearly"
              />
            </div>
          </div>
        )}
      </div>

      {/* CTA Button Settings */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
            CTA Label
          </label>
          <input
            value={plan.ctaLabel}
            onChange={e => onUpdate({ ...plan, ctaLabel: e.target.value })}
            style={inp({ fontSize: 12, fontWeight: 600 })}
            placeholder="Start 14-day free trial"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: 3 }}>
            CTA Link (Href)
          </label>
          <input
            value={plan.ctaHref || ''}
            onChange={e => onUpdate({ ...plan, ctaHref: e.target.value })}
            style={inp({ fontSize: 12 })}
            placeholder="/register or /contact"
          />
        </div>
      </div>

      {/* Features List Section */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
            Features ({plan.features.length})
          </span>
          <button
            type="button"
            onClick={() => setOpen(o => !o)}
            style={{ fontSize: 11, background: 'none', border: 'none', color: '#00C27A', cursor: 'pointer', fontWeight: 700 }}
          >
            {open ? '▲ Hide Features' : '▼ Edit Features'}
          </button>
        </div>

        {open && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto', paddingRight: 4 }}>
            {plan.features.map((f, fi) => (
              <div key={fi} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input
                  type="checkbox"
                  checked={f.included}
                  style={{ accentColor: '#00C27A', flexShrink: 0 }}
                  onChange={e => {
                    const feats = [...plan.features];
                    feats[fi] = { ...f, included: e.target.checked };
                    onUpdate({ ...plan, features: feats });
                  }}
                  title="Included feature?"
                />
                <input
                  value={f.text}
                  style={{ ...inp(), padding: '5px 8px', fontSize: 12, flex: 1 }}
                  onChange={e => {
                    const feats = [...plan.features];
                    feats[fi] = { ...f, text: e.target.value };
                    onUpdate({ ...plan, features: feats });
                  }}
                  placeholder="Feature description"
                />
                <button
                  type="button"
                  onClick={() => onUpdate({ ...plan, features: plan.features.filter((_, i) => i !== fi) })}
                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 16, padding: '0 4px', lineHeight: 1 }}
                  title="Remove feature"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => onUpdate({ ...plan, features: [...plan.features, { text: '', included: true }] })}
              style={{
                marginTop: 4,
                padding: '6px 10px',
                background: '#f1f5f9',
                border: '1px dashed #cbd5e1',
                borderRadius: 8,
                color: '#00C27A',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              + Add Feature
            </button>
          </div>
        )}
      </div>

      {/* Delete button */}
      <button
        type="button"
        onClick={onDelete}
        style={{
          marginTop: 18,
          width: '100%',
          padding: '8px',
          background: '#fef2f2',
          border: '1px solid #fee2e2',
          borderRadius: 8,
          color: '#ef4444',
          fontSize: 11,
          cursor: 'pointer',
          fontWeight: 700,
        }}
      >
        Delete Plan
      </button>
    </div>
  );
}

export function PricingEditor() {
  const [activeTab, setActiveTab] = useState<'plans' | 'copy'>('plans');
  const [plans, setPlans] = useState<(PricingPlanData & { _id: string })[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');

  // Page Content state
  const [heroLine1, setHeroLine1] = useState('Every feature, on every plan.');
  const [heroLine2, setHeroLine2] = useState('Pay only for the scale you need.');
  const [heroSubtitle, setHeroSubtitle] = useState(
    'Serpely tracks your AI citations, fixes your pages and writes content that gets cited on every paid tier. Plans differ by websites, seats and usage, nothing else.'
  );
  const [compareTitle, setCompareTitle] = useState('Compare plans in detail');
  const [savingCopy, setSavingCopy] = useState(false);
  const [savedCopy, setSavedCopy] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    getPricing()
      .then(r => setPlans(r.data as (PricingPlanData & { _id: string })[]))
      .catch(() => setErr('Failed to load pricing plans'));

    getSection('pricing')
      .then(r => {
        const d = r.data?.data as Record<string, unknown> | undefined;
        if (d) {
          if (typeof d.heroLine1 === 'string') setHeroLine1(d.heroLine1);
          if (typeof d.heroLine2 === 'string') setHeroLine2(d.heroLine2);
          if (typeof d.heroSubtitle === 'string') setHeroSubtitle(d.heroSubtitle);
          if (typeof d.compareTitle === 'string') setCompareTitle(d.compareTitle);
        }
      })
      .catch(() => {});
  }, []);

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      const oi = plans.findIndex(p => p._id === active.id);
      const ni = plans.findIndex(p => p._id === over.id);
      setPlans(arrayMove(plans, oi, ni));
    }
  }

  async function savePlans() {
    setSaving(true);
    setErr('');
    try {
      const ordered = plans.map((p, i) => ({ ...p, order: i + 1 }));
      const toSave = ordered.map(({ _id, ...rest }) => (_id?.startsWith('new_') ? rest : { _id, ...rest }));
      await updatePricing(toSave as typeof ordered);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setErr('Failed to save plans. Check network or permissions.');
    } finally {
      setSaving(false);
    }
  }

  async function saveCopy() {
    setSavingCopy(true);
    try {
      await updateSection('pricing', {
        heroLine1,
        heroLine2,
        heroSubtitle,
        compareTitle,
      });
      setSavedCopy(true);
      setTimeout(() => setSavedCopy(false), 2500);
    } catch {
      alert('Failed to save page copy.');
    } finally {
      setSavingCopy(false);
    }
  }

  function resetToDefaults() {
    if (confirm('Reset pricing plans to the official 4 tiers (Basic, Professional, Premium, Enterprise)?')) {
      const reset = DEFAULT_PLANS.map((p, idx) => ({
        ...p,
        _id: `new_${Date.now()}_${idx}`,
      })) as (PricingPlanData & { _id: string })[];
      setPlans(reset);
    }
  }

  return (
    <div style={{ padding: '36px 44px', maxWidth: 1400 }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900, letterSpacing: '-0.03em', color: '#0f172a' }}>
            Pricing Editor
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b' }}>
            Manage pricing tiers, custom enterprise quotes, features list, and hero copy
          </p>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', gap: 8, background: '#f1f5f9', padding: 4, borderRadius: 12 }}>
          <button
            type="button"
            onClick={() => setActiveTab('plans')}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              background: activeTab === 'plans' ? '#ffffff' : 'transparent',
              color: activeTab === 'plans' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'plans' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            Pricing Plans ({plans.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('copy')}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              background: activeTab === 'copy' ? '#ffffff' : 'transparent',
              color: activeTab === 'copy' ? '#0f172a' : '#64748b',
              boxShadow: activeTab === 'copy' ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            Hero & Page Copy
          </button>
        </div>
      </div>

      {err && (
        <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 20 }}>
          {err}
        </div>
      )}

      {/* ── TAB 1: PLANS ── */}
      {activeTab === 'plans' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>
              Drag cards using the ⠿ icon to reorder columns on the pricing page.
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={resetToDefaults}
                style={{
                  padding: '8px 16px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 10,
                  color: '#475569',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ↺ Reset to Defaults
              </button>
              <button
                type="button"
                onClick={() =>
                  setPlans([
                    ...plans,
                    {
                      _id: `new_${Date.now()}`,
                      name: 'New Plan',
                      badge: '',
                      description: 'Describe target audience for this plan',
                      monthlyPrice: 99,
                      annualPrice: 79,
                      annualBilledAs: '$948 billed yearly',
                      features: [{ text: 'Sample feature item', included: true }],
                      isFeatured: false,
                      ctaLabel: 'Start 14-day free trial',
                      order: plans.length + 1,
                    },
                  ])
                }
                style={{
                  padding: '8px 16px',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  color: '#0f172a',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                + Add Plan
              </button>
              <button
                type="button"
                onClick={savePlans}
                disabled={saving}
                style={{
                  padding: '8px 24px',
                  background: '#00C27A',
                  border: 'none',
                  borderRadius: 10,
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0,194,122,0.3)',
                }}
              >
                {saved ? '✓ Saved!' : saving ? 'Saving…' : 'Save Plans'}
              </button>
            </div>
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={plans.map(p => p._id)} strategy={horizontalListSortingStrategy}>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'stretch' }}>
                {plans.map(plan => (
                  <PlanCard
                    key={plan._id}
                    plan={plan}
                    onUpdate={updated =>
                      setPlans(plans.map(p => (p._id === plan._id ? { ...updated, _id: plan._id } : p)))
                    }
                    onDelete={() => setPlans(plans.filter(p => p._id !== plan._id))}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* ── TAB 2: HERO & PAGE COPY ── */}
      {activeTab === 'copy' && (
        <div style={{ background: '#ffffff', borderRadius: 16, padding: '28px 32px', maxWidth: 840, border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '0 0 18px' }}>
            Pricing Page Copy
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                Hero Headline (Line 1)
              </label>
              <input
                value={heroLine1}
                onChange={e => setHeroLine1(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 14, fontWeight: 700, color: '#0f172a' }}
                placeholder="Every feature, on every plan."
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                Hero Headline (Line 2 - Gradient Accent)
              </label>
              <input
                value={heroLine2}
                onChange={e => setHeroLine2(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 14, fontWeight: 700, color: '#00C27A' }}
                placeholder="Pay only for the scale you need."
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                Hero Subtitle / Summary Description
              </label>
              <textarea
                rows={3}
                value={heroSubtitle}
                onChange={e => setHeroSubtitle(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, lineHeight: 1.5, color: '#334155', resize: 'vertical' }}
                placeholder="Serpely tracks your AI citations, fixes your pages and writes content that gets cited on every paid tier..."
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>
                Compare Section Title
              </label>
              <input
                value={compareTitle}
                onChange={e => setCompareTitle(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 14, fontWeight: 700, color: '#0f172a' }}
                placeholder="Compare plans in detail"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
              <button
                type="button"
                onClick={saveCopy}
                disabled={savingCopy}
                style={{
                  padding: '10px 24px',
                  background: '#00C27A',
                  border: 'none',
                  borderRadius: 10,
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(0,194,122,0.3)',
                }}
              >
                {savedCopy ? '✓ Saved!' : savingCopy ? 'Saving…' : 'Save Page Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

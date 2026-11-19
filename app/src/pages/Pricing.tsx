import { useState, useEffect, useRef, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPricing, getFaq, getSection } from '@/lib/api';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSEOMeta } from '@/hooks/useSEOMeta';
import { injectSchema, removeSchema } from '@/lib/schema';

gsap.registerPlugin(ScrollTrigger);

interface PlanItem {
  name: string;
  badge?: string | null;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  annualBilledAs?: string;
  cta: string;
  ctaHref?: string;
  accent: boolean;
  isCustom?: boolean;
  customPrice?: string;
  customBilling?: string;
  features: { text: string; included: boolean }[];
}

const plans: PlanItem[] = [
  {
    name: 'Basic',
    badge: null,
    description: 'For solo founders running one site without an SEO hire.',
    monthlyPrice: 79,
    annualPrice: 63,
    annualBilledAs: '$756 billed yearly',
    cta: 'Start 14-day free trial',
    accent: false,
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
    cta: 'Start 14-day free trial',
    accent: true,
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
    badge: null,
    description: 'For growing teams and content-led businesses, up to 10 sites.',
    monthlyPrice: 449,
    annualPrice: 359,
    annualBilledAs: '$4,308 billed yearly',
    cta: 'Start 14-day free trial',
    accent: false,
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
    badge: null,
    description: 'For agencies, multi-brand companies and regulated industries.',
    monthlyPrice: 0,
    annualPrice: 0,
    isCustom: true,
    customPrice: 'Custom',
    customBilling: 'Annual contract, scoped on a call',
    cta: 'Book a call',
    ctaHref: '/contact',
    accent: false,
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

const faqs = [
  {
    question: 'Can I change plans at any time?',
    answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle with prorated credits applied automatically.',
  },
  {
    question: 'Is there a free trial?',
    answer: 'Yes, all paid plans come with a 14-day free trial. No credit card required to start — just sign up and explore the full platform.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and bank transfers for annual plans.',
  },
  {
    question: 'Do you offer refunds?',
    answer: 'All paid plans include a 14-day free trial so you can test every feature risk-free. If you have questions about your billing, our support team is happy to help.',
  },
  {
    question: 'How does the GEO Score work?',
    answer: 'GEO Score measures your site\'s visibility across AI search engines like ChatGPT, Perplexity, and Google AI Overviews — scored 0–100. It updates daily and tracks improvements over time.',
  },
  {
    question: 'Can I use Serpely for client reporting?',
    answer: 'Yes. The Premium and Enterprise plans include full white-label reporting and client portals so you can brand dashboards and automated reports with your agency\'s logo and colors.',
  },
];

interface ComparisonRow {
  name: string;
  basic: string | boolean;
  basicSub?: string;
  pro: string | boolean;
  proSub?: string;
  premium: string | boolean;
  premiumSub?: string;
  enterprise: string | boolean;
  enterpriseSub?: string;
}

interface ComparisonSection {
  category?: string;
  rows: ComparisonRow[];
}

const comparisonSections: ComparisonSection[] = [
  {
    rows: [
      {
        name: 'Websites',
        basic: '1',
        pro: '3',
        premium: '10',
        enterprise: '25+',
      },
      {
        name: 'Team seats',
        basic: '1',
        pro: '3',
        premium: '10',
        enterprise: 'Unlimited',
      },
      {
        name: 'Data history',
        basic: '12 months',
        pro: '24 months',
        premium: '24 months',
        enterprise: 'Custom',
      },
    ],
  },
  {
    category: 'AI VISIBILITY',
    rows: [
      {
        name: 'AI prompts tracked',
        basic: '25',
        pro: '75',
        premium: '200',
        enterprise: '1,000+',
      },
      {
        name: 'AI engines tracked',
        basic: '4',
        basicSub: 'ChatGPT, Gemini, AI Overviews daily · Perplexity weekly',
        pro: '5',
        proSub: '+ Google AI Mode daily',
        premium: '6',
        premiumSub: '+ Claude weekly',
        enterprise: 'All supported engines',
      },
      {
        name: 'GEO Score per page & competitor citations',
        basic: true,
        pro: true,
        premium: true,
        enterprise: true,
      },
    ],
  },
  {
    category: 'RANKINGS & SITE HEALTH',
    rows: [
      {
        name: 'Keywords tracked',
        basic: '300',
        pro: '1,500',
        premium: '5,000',
        enterprise: 'Custom',
      },
      {
        name: 'Priority keywords checked daily',
        basic: '50',
        basicSub: 'rest every 3 days',
        pro: '200',
        proSub: 'rest every 3 days',
        premium: '500',
        premiumSub: 'rest weekly',
        enterprise: 'Custom',
      },
      {
        name: 'Site audit pages per crawl',
        basic: '1,000',
        pro: '10,000',
        premium: '50,000',
        enterprise: 'Custom',
      },
      {
        name: 'Crawl schedule',
        basic: 'Weekly',
        pro: 'Weekly',
        premium: 'Every 2 weeks',
        premiumSub: '+ 500 priority pages daily',
        enterprise: 'Custom',
      },
      {
        name: 'Auto on-page fixes (approval gate)',
        basic: '50 / mo',
        pro: '300 / mo',
        premium: '1,000 / mo',
        enterprise: 'Unlimited',
      },
    ],
  },
  {
    category: 'CONTENT',
    rows: [
      {
        name: 'LLM Council articles',
        basic: '8 / mo',
        pro: '25 / mo',
        premium: '60 / mo',
        enterprise: '150+ / mo',
        enterpriseSub: 'priority queue',
      },
      {
        name: 'Content briefs',
        basic: '10 / mo',
        pro: '50 / mo',
        premium: '150 / mo',
        enterprise: 'Unlimited',
      },
      {
        name: 'Images',
        basic: '20 / mo',
        pro: '75 / mo',
        premium: '200 / mo',
        enterprise: 'Custom',
      },
      {
        name: 'Brand Kit & hallucination guard',
        basic: true,
        pro: true,
        premium: true,
        enterprise: true,
        enterpriseSub: 'custom rules',
      },
      {
        name: 'CMS publishing & llms.txt deploy',
        basic: true,
        pro: true,
        premium: true,
        enterprise: true,
      },
    ],
  },
  {
    category: 'WORKFLOW & INTEGRATIONS',
    rows: [
      {
        name: 'Daily coaching email & Actions Hub',
        basic: true,
        pro: true,
        premium: true,
        enterprise: true,
      },
      {
        name: 'Google Search Console & GA4',
        basic: true,
        pro: true,
        premium: true,
        enterprise: true,
      },
      {
        name: 'White-label PDF reports & client portal',
        basic: false,
        pro: 'Add-on',
        premium: true,
        enterprise: true,
      },
      {
        name: 'API & MCP access',
        basic: false,
        pro: false,
        premium: 'Read-only',
        enterprise: 'Full',
      },
      {
        name: 'SSO, audit log, custom retention',
        basic: false,
        pro: false,
        premium: false,
        enterprise: true,
      },
    ],
  },
  {
    category: 'SUPPORT',
    rows: [
      {
        name: 'Support',
        basic: 'Email',
        pro: 'Priority email',
        premium: 'Priority email',
        premiumSub: '+ monthly strategy call',
        enterprise: 'Dedicated CSM & SLA',
      },
    ],
  },
];

function renderCompareCell(val: string | boolean, sub?: string) {
  if (typeof val === 'boolean') {
    return val ? (
      <div className="flex flex-col items-start gap-0.5">
        <svg viewBox="0 0 16 16" className="w-4 h-4 flex-shrink-0" fill="none" stroke="#00C27A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 8.5l3.5 3.5 6.5-7" />
        </svg>
        {sub && <span className="text-[11px] font-normal leading-tight" style={{ color: 'var(--text-faint)' }}>{sub}</span>}
      </div>
    ) : (
      <span className="text-base font-semibold" style={{ color: 'var(--text-faint)' }}>—</span>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[13.5px] font-semibold" style={{ color: 'var(--text)' }}>{val}</span>
      {sub && <span className="text-[11px] font-normal leading-tight" style={{ color: 'var(--text-faint)' }}>{sub}</span>}
    </div>
  );
}

export function Pricing() {
  const navigate = useNavigate();
  useSEOMeta('pricing', { title: 'Pricing — Serpely', description: 'Simple, transparent pricing for agencies, startups, and enterprise SEO teams.' });
  const [isAnnual, setIsAnnual] = useState(true);
  const [isCompareExpanded, setIsCompareExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [livePlans, setLivePlans] = useState(plans);
  const [liveFaqs, setLiveFaqs] = useState(faqs);
  const [heroLine1, setHeroLine1] = useState('Every feature, on every plan.');
  const [heroLine2, setHeroLine2] = useState('Pay only for the scale you need.');
  const [heroSubtitle, setHeroSubtitle] = useState(
    'Serpely tracks your AI citations, fixes your pages and writes content that gets cited on every paid tier. Plans differ by websites, seats and usage, nothing else.'
  );
  const [compareTitle, setCompareTitle] = useState('Compare plans in detail');
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    injectSchema('schema-pricing', {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Serpely',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: 'https://serpely.com',
      description: 'Agentic SEO platform with GEO Scoring and AI Citation Monitoring for the AI-first web.',
      offers: [
        {
          '@type': 'Offer',
          name: 'Basic',
          price: '79',
          priceCurrency: 'USD',
          description: 'Basic plan: 1 website, 1 seat, 8 LLM Council articles, 25 AI prompts, 300 keywords. $63/month billed annually.',
          eligibleDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
        {
          '@type': 'Offer',
          name: 'Professional',
          price: '219',
          priceCurrency: 'USD',
          description: 'Professional plan: 3 websites, 3 seats, 25 LLM Council articles, 75 AI prompts, 1,500 keywords. $179/month billed annually.',
          eligibleDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
        {
          '@type': 'Offer',
          name: 'Premium',
          price: '449',
          priceCurrency: 'USD',
          description: 'Premium plan: 10 websites, 10 seats, 60 LLM Council articles, 200 AI prompts, 5,000 keywords, white-label reports & client portal. $359/month billed annually.',
          eligibleDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
        {
          '@type': 'Offer',
          name: 'Enterprise',
          price: 'Custom',
          priceCurrency: 'USD',
          description: 'Enterprise plan: 25+ websites, unlimited seats, 150+ LLM Council articles, 1,000+ AI prompts, full API & MCP access, dedicated CSM & SLA.',
          eligibleDuration: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' },
        },
      ],
      featureList: [
        'GEO Score — AI visibility scoring 0–100 per page',
        'AI Citation Monitor — tracks ChatGPT, Perplexity, Gemini, Google AI Overviews',
        'Hallucination Alerts — detects inaccurate AI-generated brand information',
        'Daily Rank Tracking — Google and AI-driven search engines',
        'Technical Site Audit — Core Web Vitals, crawl issues, schema errors',
        'Content Prioritization — AI-scored action queue',
        'Backlink Monitoring — new and lost links with authority scoring',
        'White-Label Reporting — branded dashboards and automated reports',
      ],
    });
    return () => removeSchema('schema-pricing');
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.pr-hero', { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', delay: 0.1 });
      gsap.fromTo('.pr-card', { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, duration: 0.55, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.pr-cards-grid', start: 'top 78%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo('.pr-compare', { opacity: 0, y: 28 }, {
        opacity: 1, y: 0, duration: 0.55, ease: 'power3.out',
        scrollTrigger: { trigger: '.pr-compare', start: 'top 80%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo('.pr-perk', { opacity: 0, y: 16 }, {
        opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: '.pr-perks-grid', start: 'top 80%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo('.pr-enterprise', { opacity: 0, y: 24 }, {
        opacity: 1, y: 0, duration: 0.55, ease: 'power3.out',
        scrollTrigger: { trigger: '.pr-enterprise', start: 'top 82%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo('.pr-faq-item', { opacity: 0, x: -16 }, {
        opacity: 1, x: 0, duration: 0.38, stagger: 0.07, ease: 'power2.out',
        scrollTrigger: { trigger: '.pr-faq-list', start: 'top 80%', toggleActions: 'play none none reverse' },
      });
    }, pageRef);
    return () => mm.revert();
  }, []);

  useEffect(() => {
    getPricing().then(r => {
      if (r.data && r.data.length > 0)
        setLivePlans(r.data.map(p => ({
          name: p.name,
          badge: p.badge || null,
          description: p.description,
          monthlyPrice: p.monthlyPrice,
          annualPrice: p.annualPrice,
          annualBilledAs: p.annualBilledAs,
          cta: p.ctaLabel,
          ctaHref: p.ctaHref,
          accent: p.isFeatured,
          isCustom: p.isCustom,
          customPrice: p.customPrice,
          customBilling: p.customBilling,
          features: p.features,
        })));
    }).catch(() => {});
    getFaq('pricing').then(r => {
      if (r.data.length > 0)
        setLiveFaqs(r.data.map(f => ({ question: f.question, answer: f.answer })));
    }).catch(() => {});
    getSection('pricing').then(r => {
      const d = r.data?.data as Record<string, unknown> | undefined;
      if (d) {
        if (typeof d.heroLine1 === 'string' && d.heroLine1.trim()) setHeroLine1(d.heroLine1);
        if (typeof d.heroLine2 === 'string' && d.heroLine2.trim()) setHeroLine2(d.heroLine2);
        if (typeof d.heroSubtitle === 'string' && d.heroSubtitle.trim()) setHeroSubtitle(d.heroSubtitle);
        if (typeof d.compareTitle === 'string' && d.compareTitle.trim()) setCompareTitle(d.compareTitle);
      }
    }).catch(() => {});
  }, []);

  return (
    <div ref={pageRef} className="relative z-10" style={{ background: 'var(--bg)', color: 'var(--text)' }}>

      {/* ── Hero ── */}
      <section className="pt-32 pb-16 px-6 text-center relative overflow-hidden">
        <div className="pr-hero max-w-4xl mx-auto relative z-10">
          <h1 className="font-display mb-5" style={{ fontSize: 'clamp(28px, 4.5vw, 54px)', fontWeight: 900, lineHeight: 1.15, letterSpacing: '-0.04em' }}>
            {heroLine1}
            <br />
            <span className="text-gradient">{heroLine2}</span>
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg font-medium mb-8 leading-relaxed" style={{ color: 'var(--text-soft)' }}>
            {heroSubtitle}
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-3 rounded-2xl px-4 py-2" role="group" aria-label="Billing frequency" style={{ background: 'var(--card-bg)', border: '1px solid hsl(var(--border))' }}>
            <button
              type="button"
              aria-pressed={!isAnnual}
              onClick={() => setIsAnnual(false)}
              className="px-4 py-1.5 rounded-xl text-sm font-bold transition-all cursor-pointer"
              style={{
                background: !isAnnual ? 'var(--text)' : 'transparent',
                color: !isAnnual ? 'var(--bg)' : 'var(--text-soft)',
              }}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={isAnnual}
              onClick={() => setIsAnnual(true)}
              className="px-4 py-1.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer"
              style={{
                background: isAnnual ? 'var(--text)' : 'transparent',
                color: isAnnual ? 'var(--bg)' : 'var(--text-soft)',
              }}
            >
              Annual
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md" style={{ background: '#00C27A', color: '#0A0A0A' }}>−20%</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Pricing Cards ── */}
      <section className="pt-8 pb-20 px-6">
        <div className="pr-cards-grid max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {livePlans.map((plan) => {
            const featured = plan.accent;
            return (
              <div
                key={plan.name}
                className={`pr-card relative flex flex-col p-7 sm:p-8 ${featured ? 'card-featured-pricing' : 'card-editorial'}`}
              >
                {/* Floating "Most popular" badge for featured card */}
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                    <span
                      className="text-xs font-black px-4 py-1 rounded-full inline-block tracking-wide shadow-md"
                      style={{
                        background: '#00C27A',
                        color: 'var(--accent-on-brand)',
                        boxShadow: '0 4px 14px rgba(0, 194, 122, 0.45)',
                      }}
                    >
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Plan Title & Subtitle */}
                <h3 className="font-extrabold text-2xl mb-1.5" style={{ color: 'var(--text)', letterSpacing: '-0.02em' }}>
                  {plan.name}
                </h3>
                <p className="text-xs sm:text-sm font-medium mb-6 min-h-[42px] leading-relaxed" style={{ color: 'var(--text-soft)' }}>
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  {plan.isCustom ? (
                    <div>
                      <div className="flex items-baseline">
                        <span className="text-4xl sm:text-[44px] font-black tracking-tight" style={{ color: 'var(--text)', lineHeight: 1 }}>
                          {plan.customPrice || 'Custom'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-medium" style={{ color: 'var(--text-faint)' }}>
                        {plan.customBilling || 'Annual contract, scoped on a call'}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-4xl sm:text-[44px] font-black tracking-tight font-mono" style={{ color: 'var(--text)', lineHeight: 1 }}>
                          ${isAnnual ? plan.annualPrice : plan.monthlyPrice}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold ml-1 font-mono" style={{ color: 'var(--text-faint)' }}>
                          /mo
                        </span>
                      </div>
                      <div className="mt-2 text-xs font-medium flex items-center gap-1.5" style={{ color: 'var(--text-faint)' }}>
                        {isAnnual ? (
                          <>
                            <span className="line-through text-gray-400 dark:text-gray-500 font-mono">${plan.monthlyPrice}</span>
                            <span className="font-mono">{plan.annualBilledAs || `$${(plan.annualPrice * 12).toLocaleString()} billed yearly`}</span>
                          </>
                        ) : (
                          <span>Billed monthly</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* CTA Button placed immediately below the price */}
                <div className="mb-8">
                  {plan.isCustom ? (
                    <a
                      href={plan.ctaHref || '/contact'}
                      className="w-full btn-secondary-s justify-center py-3 text-center"
                    >
                      {plan.cta}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/register')}
                      className={`w-full justify-center py-3 cursor-pointer ${featured ? 'btn-accent-s' : 'btn-secondary-s'}`}
                    >
                      {plan.cta}
                    </button>
                  )}
                </div>

                {/* Features List */}
                <ul className="flex flex-col gap-3 flex-1" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {plan.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <svg
                        viewBox="0 0 16 16"
                        className="w-4 h-4 flex-shrink-0 mt-0.5"
                        fill="none"
                        stroke="#00C27A"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 8.5l3.5 3.5 6.5-7" />
                      </svg>
                      <span
                        className="text-[13px] leading-snug font-medium"
                        style={{
                          color: 'var(--text-soft)',
                        }}
                      >
                        {f.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Compare Plans in Detail ── */}
      <section id="compare-plans-section" className="pt-4 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="font-display font-extrabold tracking-tight" style={{ fontSize: 'clamp(26px, 3.5vw, 42px)', color: 'var(--text)' }}>
              {compareTitle}
            </h2>
          </div>

          <div className="relative">
            <div
              className={`pr-compare rounded-3xl transition-all duration-500 ease-in-out relative ${
                isCompareExpanded ? 'max-h-none overflow-x-auto lg:overflow-x-visible' : 'max-h-[380px] overflow-hidden'
              }`}
              style={{
                background: 'var(--card-bg)',
                border: '1px solid hsl(var(--border))',
                boxShadow: '0 4px 24px rgba(0,0,0,0.03)',
              }}
            >
              <table className="w-full border-collapse text-left" style={{ minWidth: 780 }}>
                <thead
                  className="sticky z-20 transition-all"
                  style={{
                    top: isCompareExpanded ? '76px' : '0px',
                  }}
                >
                  <tr style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                    <th
                      className="py-5 px-6 font-bold text-sm w-[30%] sticky z-20 rounded-tl-2xl transition-all"
                      style={{
                        top: isCompareExpanded ? '76px' : '0px',
                        background: 'var(--card-bg)',
                        color: 'var(--text)',
                        boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.06)',
                      }}
                    >
                      Features
                    </th>
                    <th
                      className="py-5 px-6 text-left w-[17.5%] sticky z-20 transition-all"
                      style={{
                        top: isCompareExpanded ? '76px' : '0px',
                        background: 'var(--card-bg)',
                        boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.06)',
                      }}
                    >
                      <div className="font-extrabold text-base" style={{ color: 'var(--text)' }}>Basic</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-faint)' }}>
                        {isAnnual ? '$63/mo billed yearly' : '$79/mo billed monthly'}
                      </div>
                    </th>
                    <th
                      className="py-5 px-6 text-left w-[17.5%] sticky z-20 transition-all"
                      style={{
                        top: isCompareExpanded ? '76px' : '0px',
                        background: 'color-mix(in srgb, #00C27A 12%, var(--card-bg))',
                        boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.06)',
                      }}
                    >
                      <div className="font-extrabold text-base" style={{ color: 'var(--accent-text)' }}>Professional</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-faint)' }}>
                        {isAnnual ? '$179/mo billed yearly' : '$219/mo billed monthly'}
                      </div>
                    </th>
                    <th
                      className="py-5 px-6 text-left w-[17.5%] sticky z-20 transition-all"
                      style={{
                        top: isCompareExpanded ? '76px' : '0px',
                        background: 'var(--card-bg)',
                        boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.06)',
                      }}
                    >
                      <div className="font-extrabold text-base" style={{ color: 'var(--text)' }}>Premium</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-faint)' }}>
                        {isAnnual ? '$359/mo billed yearly' : '$449/mo billed monthly'}
                      </div>
                    </th>
                    <th
                      className="py-5 px-6 text-left w-[17.5%] sticky z-20 rounded-tr-2xl transition-all"
                      style={{
                        top: isCompareExpanded ? '76px' : '0px',
                        background: 'var(--card-bg)',
                        boxShadow: '0 2px 8px -2px rgba(0, 0, 0, 0.06)',
                      }}
                    >
                      <div className="font-extrabold text-base" style={{ color: 'var(--text)' }}>Enterprise</div>
                      <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-faint)' }}>
                        Custom
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonSections.map((sec, secIdx) => (
                    <Fragment key={secIdx}>
                      {sec.category && (
                        <tr style={{ background: 'var(--bg-subtle)' }}>
                          <td
                            colSpan={5}
                            className="py-3 px-6 text-xs font-black uppercase tracking-wider font-mono"
                            style={{ color: 'var(--accent-text)', borderTop: '1px solid hsl(var(--border))', borderBottom: '1px solid hsl(var(--border))' }}
                          >
                            {sec.category}
                          </td>
                        </tr>
                      )}
                      {sec.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="transition-colors hover:bg-[var(--bg-subtle)]"
                          style={{ borderBottom: '1px solid hsl(var(--border))' }}
                        >
                          <td className="py-4 px-6 text-[13.5px] font-medium" style={{ color: 'var(--text)' }}>
                            {row.name}
                          </td>
                          <td className="py-4 px-6">
                            {renderCompareCell(row.basic, row.basicSub)}
                          </td>
                          <td className="py-4 px-6" style={{ background: 'rgba(0, 194, 122, 0.04)' }}>
                            {renderCompareCell(row.pro, row.proSub)}
                          </td>
                          <td className="py-4 px-6">
                            {renderCompareCell(row.premium, row.premiumSub)}
                          </td>
                          <td className="py-4 px-6">
                            {renderCompareCell(row.enterprise, row.enterpriseSub)}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>

              {/* Bottom fade overlay when collapsed */}
              {!isCompareExpanded && (
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36"
                  style={{
                    background: 'linear-gradient(to bottom, transparent 0%, var(--card-bg) 92%)',
                  }}
                />
              )}
            </div>

            {/* Expand details button - only shown when collapsed */}
            {!isCompareExpanded && (
              <div className="flex justify-center -mt-5 relative z-10">
                <button
                  type="button"
                  onClick={() => setIsCompareExpanded(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
                  style={{
                    background: 'var(--card-bg)',
                    border: '1px solid hsl(var(--border))',
                    color: 'var(--text)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#00C27A';
                    e.currentTarget.style.color = '#00C27A';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'hsl(var(--border))';
                    e.currentTarget.style.color = 'var(--text)';
                  }}
                  aria-expanded={false}
                >
                  <span>Expand details</span>
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── What's included strip ── */}
      <section className="py-20 px-6" style={{ borderTop: '1px solid hsl(var(--border))', borderBottom: '1px solid hsl(var(--border))', background: 'var(--bg-subtle)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="pill-s inline-flex mb-4">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#00C27A' }} />
              Included in Every Plan
            </span>
            <h2 className="font-black" style={{ fontSize: 'clamp(22px,3vw,34px)', fontWeight: 900, letterSpacing: '-0.04em' }}>
              No hidden fees. No surprises.
            </h2>
          </div>
          <div className="pr-perks-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', label: '14-Day Free Trial', sub: 'No credit card required to start.' },
              { icon: 'M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2zm10-10V7a4 4 0 0 0-8 0v4h8z', label: 'SSL & SOC2 Secure', sub: 'Your data is encrypted and safe.' },
              { icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3z', label: 'No Setup Fees', sub: 'Get started in minutes, not days.' },
              { icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15', label: 'Cancel Anytime', sub: 'No lock-in contracts. Ever.' },
              { icon: 'M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-5 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0z', label: 'Email Support', sub: 'Friendly help from real humans.' },
              { icon: 'M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 0-2 2h-2a2 2 0 0 0-2-2z', label: 'Live Dashboard', sub: 'Real-time data, always up to date.' },
            ].map((item) => (
              <div
                key={item.label}
                className="pr-perk"
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '18px 20px', borderRadius: 14,
                  background: 'var(--card-bg)',
                  border: '1px solid hsl(var(--border))',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'rgba(0,194,122,0.35)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'hsl(var(--border))'; }}
              >
                <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,rgba(0,194,122,0.14),rgba(0,194,122,0.04))', border: '1px solid rgba(0,194,122,0.22)' }}>
                  <svg viewBox="0 0 24 24" style={{ width: 16, height: 16 }} fill="none" stroke="#00C27A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d={item.icon} />
                  </svg>
                </div>
                <div>
                  <p className="font-black text-sm mb-0.5" style={{ color: 'var(--text)', letterSpacing: '-0.01em' }}>{item.label}</p>
                  <p className="font-medium" style={{ fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.45 }}>{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Enterprise CTA ── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="pr-enterprise cta-dark-s rounded-[24px] p-10 lg:p-14 text-center relative overflow-hidden">
            <span className="pill-s mb-6 inline-flex" style={{ background: 'rgba(0,194,122,0.12)', border: '1px solid rgba(0,194,122,0.25)', color: '#00C27A' }}>
              Enterprise
            </span>
            <h2 className="font-display mb-4" style={{ fontSize: 'clamp(26px,3.5vw,38px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.04em', color: '#fff' }}>
              Need a custom solution?
            </h2>
            <p className="mb-8 mx-auto max-w-lg font-medium" style={{ fontSize: 15, lineHeight: 1.65, color: 'rgba(255,255,255,0.6)' }}>
              Contact us for enterprise pricing with custom seat limits, dedicated infrastructure, SLA guarantees, and white-glove onboarding.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a href="/contact" className="btn-accent-s">
                Contact Sales
              </a>
              <a href="/product-tour" className="btn-secondary-s" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
                See Product Tour
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-[1fr_1.6fr] gap-16 items-start">

            {/* Left — sticky heading */}
            <div className="lg:sticky lg:top-28">
              <span className="pill-s inline-flex mb-5">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#00C27A' }} />
                Pricing FAQ
              </span>
              <h2 className="font-black mb-4" style={{ fontSize: 'clamp(26px,3vw,38px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.04em' }}>
                Common<br/>
                <span className="text-gradient">questions</span>
              </h2>
              <p className="font-medium leading-relaxed mb-8" style={{ fontSize: 14.5, color: 'var(--text-soft)', lineHeight: 1.65 }}>
                Can't find what you're looking for? Reach out to our support team anytime.
              </p>
              <a
                href="/contact"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '10px 18px', borderRadius: 12, fontSize: 13.5, fontWeight: 700,
                  background: 'var(--card-bg)', border: '1px solid hsl(var(--border))',
                  color: 'var(--text)', textDecoration: 'none',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,194,122,0.4)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,194,122,0.08)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'hsl(var(--border))'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                Contact Support
                <svg viewBox="0 0 16 16" style={{ width: 13, height: 13 }} fill="currentColor"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
              </a>

              {/* Trust stats */}
              <div className="mt-10 flex flex-col gap-4">
                {[
                  { val: '< 2h', label: 'average support response' },
                  { val: '99.9%', label: 'platform uptime SLA' },
                ].map(s => (
                  <div key={s.val} className="flex items-center gap-3">
                    <span className="font-black" style={{ fontSize: 18, color: '#00C27A', letterSpacing: '-0.03em', minWidth: 56 }}>{s.val}</span>
                    <span className="font-medium" style={{ fontSize: 12.5, color: 'var(--text-faint)' }}>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — accordions */}
            <div className="pr-faq-list flex flex-col gap-2">
              {liveFaqs.map((faq, i) => (
                <div
                  key={i}
                  className="pr-faq-item"
                  style={{
                    borderRadius: 14,
                    border: '1px solid',
                    borderColor: openFaq === i ? 'rgba(0,194,122,0.4)' : 'hsl(var(--border))',
                    background: openFaq === i ? 'linear-gradient(135deg,rgba(0,194,122,0.04),var(--card-bg))' : 'var(--card-bg)',
                    overflow: 'hidden',
                    transition: 'border-color 0.2s, background 0.2s',
                  }}
                >
                  <button
                    className="w-full flex items-center justify-between gap-4 text-left"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '18px 20px' }}
                  >
                    <span className="font-bold" style={{ fontSize: 14.5, color: 'var(--text)', lineHeight: 1.4 }}>{faq.question}</span>
                    <span
                      className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                      style={{
                        background: openFaq === i ? '#00C27A' : 'var(--tag-bg)',
                        border: openFaq === i ? 'none' : '1px solid hsl(var(--border))',
                        transition: 'background 0.2s, transform 0.25s',
                        transform: openFaq === i ? 'rotate(180deg)' : 'none',
                      }}
                    >
                      <svg viewBox="0 0 16 16" style={{ width: 13, height: 13 }} fill="none" stroke={openFaq === i ? '#fff' : 'var(--text-soft)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 6l4 4 4-4"/>
                      </svg>
                    </span>
                  </button>
                  {openFaq === i && (
                    <p className="font-medium leading-relaxed" style={{ fontSize: 14, color: 'var(--text-soft)', padding: '0 20px 18px', lineHeight: 1.65 }}>
                      {faq.answer}
                    </p>
                  )}
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

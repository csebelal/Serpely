export interface GuideFAQ {
  q: string;
  a: string;
}

export interface GuideArticle {
  slug: string;
  question: string;
  title: string;
  description: string;
  directAnswer: string;
  details: string[];
  faqs: GuideFAQ[];
  date: string;
  ctaLabel: string;
  ctaHref: string;
}

export const GUIDES: GuideArticle[] = [
  {
    slug: 'how-much-does-serpely-cost',
    question: 'How much does Serpely cost?',
    title: 'How Much Does Serpely Cost? Plans & Pricing',
    description: 'Serpely offers Basic ($79/mo), Professional ($219/mo), Premium ($449/mo), and Enterprise (Custom) plans with a 14-day free trial.',
    directAnswer:
      'Serpely offers four plans: Basic at $79/month ($63/month billed yearly), Professional at $219/month ($179/month billed yearly), Premium at $449/month ($359/month billed yearly), and Enterprise with custom annual pricing. Every paid plan includes a 14-day free trial, and you can also run a free site audit without an account.',
    details: [
      'Basic ($79/mo or $63/mo yearly) is built for solo founders running 1 website and 1 seat, including 8 LLM Council articles/month, 25 AI prompts tracked across 4 AI engines, 300 keywords, and 1,000 pages per weekly crawl.',
      'Professional ($219/mo or $179/mo yearly) supports 3 websites and 3 seats, 25 LLM Council articles/month, 75 AI prompts across 5 AI engines (adding Google AI Mode), 1,500 keywords, and 10,000 pages per weekly crawl.',
      'Premium ($449/mo or $359/mo yearly) scales to 10 websites and 10 seats, 60 LLM Council articles/month, 200 AI prompts across 6 AI engines (adding Claude), 5,000 keywords, 50,000 pages per crawl, white-label reports, and read-only API & MCP access.',
      'Enterprise offers custom annual contracts for 25+ websites, unlimited seats, 1,000+ AI prompts, SSO, audit logs, and a dedicated CSM.',
    ],
    faqs: [
      { q: 'Is there a free trial?', a: 'Yes. Basic, Professional, and Premium plans include a 14-day free trial.' },
      { q: 'Can I test Serpely before signing up?', a: 'Yes. You can run a free technical SEO and GEO site audit or XML sitemap check directly on serpely.com.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'Compare All Pricing Plans',
    ctaHref: '/pricing',
  },
  {
    slug: 'how-to-choose-an-ai-seo-plan',
    question: 'How do I choose the right Serpely plan?',
    title: 'How to Choose the Right Serpely Plan',
    description: 'Choose Basic for 1 site, Professional for 2–3 sites, Premium for up to 10 sites with white-label reports, or Enterprise for 25+ sites.',
    directAnswer:
      'Choose Basic ($79/mo) if you manage one website as a solo founder. Pick Professional ($219/mo) for 2–3 websites and Google AI Mode tracking. Choose Premium ($449/mo) for up to 10 websites, Claude tracking, white-label client portals, and API/MCP access. Select Enterprise for 25+ websites.',
    details: [
      'Start by counting how many domains and team seats you need to monitor.',
      'Check which AI engines matter most to your buyers: Basic covers ChatGPT, Gemini, AI Overviews, and Perplexity; Professional adds Google AI Mode; Premium adds Claude.',
      'If you run an agency and need client-facing white-label reports or MCP/API integrations, Premium or Enterprise is the right fit.',
    ],
    faqs: [
      { q: 'Can I upgrade or switch plans later?', a: 'Yes. You can upgrade your plan as your websites, keywords, and AI prompt tracking needs grow.' },
      { q: 'Which plan includes API and MCP access?', a: 'Premium includes read-only API & MCP access, and Enterprise includes full API & MCP access.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'View Plan Comparison',
    ctaHref: '/pricing',
  },
  {
    slug: 'how-long-does-ai-visibility-take',
    question: 'How long does it take to see results in ChatGPT and Perplexity?',
    title: 'How Long Does AI Search Visibility Take?',
    description: 'Technical SEO and llms.txt fixes are picked up within days to weeks, while brand citation growth in ChatGPT and Perplexity builds over 4–12 weeks.',
    directAnswer:
      'Technical fixes—such as allowing AI crawlers in robots.txt, publishing llms.txt, and fixing canonicals or broken sitemaps—can be crawled within days to two weeks. Measurable increases in brand citations across ChatGPT, Perplexity, and Google AI Overviews typically build over 4 to 12 weeks of consistent content and schema updates.',
    details: [
      'Perplexity and search-grounded ChatGPT queries refresh quickly once your pages are crawlable, fast, and structured with clear answer-first summaries.',
      'Serpely runs daily AI visibility checks so you can see exactly when a prompt starts citing your domain or when a competitor takes your spot.',
      'Combining technical crawlability with structured FAQPage and Article schema accelerates how fast answer engines trust your pages.',
    ],
    faqs: [
      { q: 'Does Serpely track AI citations daily?', a: 'Yes. Serpely monitors your tracked prompts across supported AI engines on a daily schedule.' },
      { q: 'What is the fastest first step?', a: 'Run a free site audit to check if robots.txt, sitemaps, or missing schema are blocking AI crawlers.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'Run a Free Site Audit',
    ctaHref: '/audit',
  },
  {
    slug: 'whats-included-in-serpely-audit',
    question: "What is included in Serpely's technical SEO and GEO audit?",
    title: "What's Included in Serpely's SEO & GEO Audit",
    description: 'Serpely audits Core Web Vitals, technical SEO, on-page content, XML sitemaps, AI crawler access, llms.txt, and AI citation readiness.',
    directAnswer:
      "Serpely's site audit checks five core areas: Performance (Core Web Vitals), Accessibility, Technical SEO (canonicals, status codes, sitemaps, robots.txt), On-Page Content, and AI Citation Readiness (GEO). It also inspects whether GPTBot, PerplexityBot, ClaudeBot, and Google-Extended can access your site and whether llms.txt is present.",
    details: [
      'Every audit surfaces critical issues, warnings, and prioritized opportunities with clear fix instructions.',
      'You can export audit results as JSON, CSV, or PDF, or share a read-only report link with your team or clients.',
      'Paid plans also include automated weekly or daily crawls up to 50,000 pages and automated on-page fixes.',
    ],
    faqs: [
      { q: 'Is the public site audit free?', a: 'Yes. You can run a free site audit and XML sitemap check on serpely.com without a credit card.' },
      { q: 'Does it check AI crawler access?', a: 'Yes. It checks robots.txt rules for GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, and Google-Extended.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'Try the Free Site Audit',
    ctaHref: '/audit',
  },
  {
    slug: 'who-can-use-serpely-worldwide',
    question: 'Where is Serpely available and who is it built for?',
    title: 'Who Serpely Is Built For & Global Availability',
    description: 'Serpely is a US-based SaaS platform (Albuquerque, NM) serving SEO teams, founders, and agencies worldwide.',
    directAnswer:
      'Serpely is operated by CieloOps Inc. / Serpely Inc. in Albuquerque, New Mexico, USA, and is available online worldwide. It is built for solo founders, in-house marketing teams, content-led SaaS companies, and digital agencies that want to track both traditional Google rankings and AI search citations in one place.',
    details: [
      'Teams anywhere in the world can sign up online, connect Google Search Console and Google Analytics, and monitor global or country-specific search visibility.',
      'Support is available Monday–Friday (9:00 AM–6:00 PM PST) and Saturday (10:00 AM–4:00 PM PST) via support@serpely.com, with general inquiries at hello@serpely.com and sales at sales@serpely.com.',
    ],
    faqs: [
      { q: 'Can agencies outside the US use Serpely?', a: 'Yes. Serpely is a cloud SaaS platform accessible worldwide.' },
      { q: 'How do I contact sales for Enterprise?', a: 'Email sales@serpely.com or book a call via the Contact page.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'Contact Our Team',
    ctaHref: '/contact',
  },
  {
    slug: 'serpely-vs-traditional-seo-tools',
    question: 'How does Serpely compare to Semrush, Ahrefs, and Nightwatch?',
    title: 'Serpely vs Semrush, Ahrefs & Nightwatch',
    description: 'Compare Serpely with traditional SEO tools: Serpely combines rank tracking and technical audits with native GEO scoring and AI citation monitoring.',
    directAnswer:
      'Traditional SEO tools like Semrush, Ahrefs, and Nightwatch were built primarily for classic Google keyword rankings and backlinks. Serpely covers technical audits, rank tracking, and sitemap checks while adding native Generative Engine Optimization (GEO): daily citation tracking across ChatGPT, Perplexity, Gemini, Claude, and Google AI Overviews, plus hallucination alerts.',
    details: [
      'Instead of paying for a traditional rank tracker plus a separate AI visibility add-on, Serpely unifies both workflows in one dashboard.',
      'You can view side-by-side feature breakdowns on our dedicated comparison pages for Nightwatch, Semrush, Ahrefs, Surfer SEO, Seobility, and Serpstat.',
    ],
    faqs: [
      { q: 'Does Serpely replace traditional rank tracking?', a: 'Yes. All plans include keyword rank tracking (300 to 5,000+ keywords) alongside AI prompt tracking.' },
      { q: 'Where can I see detailed comparisons?', a: 'Visit our Compare hub at serpely.com/compare.' },
    ],
    date: '2026-12-14',
    ctaLabel: 'Compare SEO Platforms',
    ctaHref: '/compare',
  },
];

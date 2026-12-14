import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { GUIDES } from '@/data/guides';
import { useSEOMeta } from '@/hooks/useSEOMeta';
import { injectSchema, removeSchema } from '@/lib/schema';

export function Guides() {
  const { slug } = useParams<{ slug?: string }>();
  const article = slug ? GUIDES.find(g => g.slug === slug) : undefined;

  useSEOMeta(article ? `guide-${article.slug}` : 'guides', {
    title: article ? `${article.title} | Serpely` : 'Serpely Guides — AI Search, GEO & Pricing',
    description: article
      ? article.description
      : 'Plain-English guides answering common questions about Serpely pricing, GEO audits, AI citation tracking, and platform comparisons.',
    canonicalPath: article ? `/guides/${article.slug}` : '/guides',
  });

  useEffect(() => {
    if (article) {
      injectSchema('schema-guide-article', {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.question,
        description: article.description,
        datePublished: article.date,
        dateModified: article.date,
        author: { '@type': 'Organization', name: 'Serpely', url: 'https://serpely.com' },
        publisher: { '@type': 'Organization', name: 'Serpely', url: 'https://serpely.com' },
      });
      injectSchema('schema-guide-faq', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      });
      injectSchema('schema-guide-breadcrumb', {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://serpely.com/' },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://serpely.com/guides' },
          { '@type': 'ListItem', position: 3, name: article.question, item: `https://serpely.com/guides/${article.slug}` },
        ],
      });
    } else {
      injectSchema('schema-guides-breadcrumb', {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://serpely.com/' },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://serpely.com/guides' },
        ],
      });
    }
    return () => {
      removeSchema('schema-guide-article');
      removeSchema('schema-guide-faq');
      removeSchema('schema-guide-breadcrumb');
      removeSchema('schema-guides-breadcrumb');
    };
  }, [article]);

  if (slug && !article) {
    return (
      <main className="min-h-screen pt-32 pb-24 px-6" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-display text-3xl font-black mb-4">Guide Not Found</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--text-soft)' }}>The guide you requested does not exist.</p>
          <Link to="/guides" className="btn-accent-s inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Guides
          </Link>
        </div>
      </main>
    );
  }

  if (article) {
    return (
      <main className="min-h-screen pt-32 pb-24 px-6" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
        <article className="max-w-3xl mx-auto">
          <Link to="/guides" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-6" style={{ color: 'var(--accent-text)' }}>
            <ArrowLeft className="w-3.5 h-3.5" /> All Guides
          </Link>

          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight mb-4" style={{ color: 'var(--text)' }}>
            {article.question}
          </h1>
          <p className="text-xs font-semibold mb-6" style={{ color: 'var(--text-faint)' }}>
            Updated {article.date} · Serpely Help &amp; Guides
          </p>

          <div className="p-5 rounded-xl border mb-8" style={{ background: 'var(--card-bg)', borderColor: 'hsl(var(--border))' }}>
            <p className="text-base leading-relaxed font-medium" style={{ color: 'var(--text)' }}>
              {article.directAnswer}
            </p>
          </div>

          <div className="space-y-4 mb-10">
            <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text)' }}>Key Details</h2>
            {article.details.map((para, idx) => (
              <p key={idx} className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-soft)' }}>
                {para}
              </p>
            ))}
          </div>

          <div className="mb-10">
            <h2 className="font-display text-xl font-bold mb-4" style={{ color: 'var(--text)' }}>Quick FAQ</h2>
            <div className="space-y-3">
              {article.faqs.map((f, i) => (
                <div key={i} className="p-4 rounded-xl border" style={{ background: 'var(--card-bg)', borderColor: 'hsl(var(--border))' }}>
                  <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--text)' }}>{f.q}</h3>
                  <p className="text-sm" style={{ color: 'var(--text-soft)' }}>{f.a}</p>
                </div>
              ))}
            </div>
          </div>

          <Link to={article.ctaHref} className="btn-accent-s inline-flex items-center gap-2">
            {article.ctaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
        </article>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-32 pb-24 px-6" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--accent-text)' }}>
            <BookOpen className="w-3.5 h-3.5" /> Help &amp; Guides
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight mb-4" style={{ color: 'var(--text)' }}>
            Serpely Help &amp; Buying Guides
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-soft)' }}>
            Clear answers to common questions about Serpely pricing, GEO audits, AI search visibility, and platform comparisons.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GUIDES.map(g => (
            <Link
              key={g.slug}
              to={`/guides/${g.slug}`}
              className="group p-6 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00C27A]/60"
              style={{ background: 'var(--card-bg)', borderColor: 'hsl(var(--border))' }}
            >
              <h2 className="font-display text-lg font-bold mb-2 flex items-center justify-between gap-2" style={{ color: 'var(--text)' }}>
                <span>{g.question}</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-soft)' }}>
                {g.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

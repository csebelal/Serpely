import { useEffect, useState, lazy, Suspense } from 'react';
import { useSEOMeta } from '@/hooks/useSEOMeta';
import { injectSchema, removeSchema } from '@/lib/schema';
import { HeroSection } from '@/sections/HeroSection';
import { defaultHomeFaqs } from '@/sections/FAQSection';

const AnimatedBackground = lazy(() => import('@/components/backgrounds/AnimatedBackground').then(m => ({ default: m.AnimatedBackground })));
const ScrollProgress = lazy(() => import('@/components/motion').then(m => ({ default: m.ScrollProgress })));

const LogosMarqueeSection = lazy(() => import('@/sections/LogosMarqueeSection').then(m => ({ default: m.LogosMarqueeSection })));
const ProblemSolutionSection = lazy(() => import('@/sections/ProblemSolutionSection').then(m => ({ default: m.ProblemSolutionSection })));
const HowItWorksSection = lazy(() => import('@/sections/HowItWorksSection').then(m => ({ default: m.HowItWorksSection })));
const CoreFeaturesSection = lazy(() => import('@/sections/CoreFeaturesSection').then(m => ({ default: m.CoreFeaturesSection })));
const TargetAudienceSection = lazy(() => import('@/sections/TargetAudienceSection').then(m => ({ default: m.TargetAudienceSection })));
const TestimonialsSection = lazy(() => import('@/sections/TestimonialsSection').then(m => ({ default: m.TestimonialsSection })));
const FAQSection = lazy(() => import('@/sections/FAQSection').then(m => ({ default: m.FAQSection })));
const CTASection = lazy(() => import('@/sections/CTASection').then(m => ({ default: m.CTASection })));
const NewsletterSection = lazy(() => import('@/sections/NewsletterSection').then(m => ({ default: m.NewsletterSection })));

export function Home() {
  useSEOMeta('home', { title: 'Serpely — Agentic SEO for the AI-First Web', description: 'Daily AI audit that tracks whether you\'re cited across ChatGPT, Perplexity, and Google AI Overviews.' });

  useEffect(() => {
    injectSchema('schema-org', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Serpely',
      url: 'https://serpely.com',
      logo: 'https://serpely.com/Serpely%20Logo%20PNG/Serpely%20-%20Logo_Logo%20-%20Main.png',
      parentOrganization: { '@type': 'Organization', name: 'CieloOps Inc.' },
      sameAs: ['https://twitter.com/serpely', 'https://www.linkedin.com/company/serpely'],
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: 'https://serpely.com/contact' },
    });
    injectSchema('schema-software', {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Serpely',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url: 'https://serpely.com',
      description: 'Agentic SEO platform for the AI-first web. Track visibility across ChatGPT, Perplexity, and Google AI Overviews.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free trial available' },
    });
    injectSchema('schema-home-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: defaultHomeFaqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
    return () => { removeSchema('schema-org'); removeSchema('schema-software'); removeSchema('schema-home-faq'); };
  }, []);

  const [showEffects, setShowEffects] = useState(false);
  useEffect(() => {
    const id = typeof requestIdleCallback !== 'undefined'
      ? requestIdleCallback(() => setShowEffects(true), { timeout: 400 })
      : setTimeout(() => setShowEffects(true), 200);
    return () => {
      if (typeof cancelIdleCallback !== 'undefined' && typeof id === 'number') cancelIdleCallback(id);
      else clearTimeout(id as ReturnType<typeof setTimeout>);
    };
  }, []);

  return (
    <main className="relative overflow-x-clip">
      {showEffects && (
        <Suspense fallback={null}>
          <ScrollProgress />
          <AnimatedBackground />
        </Suspense>
      )}
      <div className="relative z-10">
        <HeroSection />
        <Suspense fallback={null}>
          <LogosMarqueeSection />
          <ProblemSolutionSection />
          <HowItWorksSection />
          <CoreFeaturesSection />
          <TargetAudienceSection />
          <TestimonialsSection />
          <FAQSection />
          <CTASection />
          <NewsletterSection />
        </Suspense>
      </div>
    </main>
  );
}

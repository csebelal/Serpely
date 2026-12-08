import { useEffect, lazy, Suspense } from 'react';
import { useSEOMeta } from '@/hooks/useSEOMeta';
import { injectSchema, removeSchema } from '@/lib/schema';
import { AnimatedBackground } from '@/components/backgrounds/AnimatedBackground';
import { ScrollProgress } from '@/components/motion';
import { HeroSection } from '@/sections/HeroSection';
import { defaultHomeFaqs } from '@/sections/FAQSection';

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

  return (
    <div className="relative overflow-x-clip">
      <ScrollProgress />
      <AnimatedBackground />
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
    </div>
  );
}

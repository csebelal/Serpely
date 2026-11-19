import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import PricingPlan from '../src/models/PricingPlan';

async function run() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/serpely';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB at', uri);

  await PricingPlan.deleteMany({});
  await PricingPlan.insertMany([
    {
      name: 'Basic',
      badge: '',
      description: 'For solo founders running one site without an SEO hire.',
      monthlyPrice: 79,
      annualPrice: 63,
      annualBilledAs: '$756 billed yearly',
      ctaLabel: 'Start 14-day free trial',
      isFeatured: false,
      order: 1,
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
      ctaLabel: 'Start 14-day free trial',
      isFeatured: true,
      order: 2,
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
      ctaLabel: 'Start 14-day free trial',
      isFeatured: false,
      order: 3,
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
      isCustom: true,
      customPrice: 'Custom',
      customBilling: 'Annual contract, scoped on a call',
      annualBilledAs: 'Annual contract, scoped on a call',
      ctaLabel: 'Book a call',
      ctaHref: '/contact',
      isFeatured: false,
      order: 4,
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
  ]);

  console.log('Successfully reseeded PricingPlan collection in MongoDB!');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('Failed to reseed pricing:', err);
  process.exit(1);
});

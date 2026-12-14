/**
 * Post-deploy IndexNow ping script.
 * Reads INDEXNOW_KEY from environment (never hardcoded) and notifies
 * api.indexnow.org of updated public URLs.
 */
const key = process.env.INDEXNOW_KEY;
if (!key) {
  console.log('INDEXNOW_KEY not set — skipping IndexNow ping.');
  process.exit(0);
}

const urlList = [
  'https://serpely.com/',
  'https://serpely.com/features',
  'https://serpely.com/pricing',
  'https://serpely.com/audit',
  'https://serpely.com/sitemap-checker',
  'https://serpely.com/compare',
  'https://serpely.com/blog',
  'https://serpely.com/guides',
  'https://serpely.com/guides/how-much-does-serpely-cost',
  'https://serpely.com/guides/how-to-choose-an-ai-seo-plan',
  'https://serpely.com/guides/how-long-does-ai-visibility-take',
  'https://serpely.com/guides/whats-included-in-serpely-audit',
  'https://serpely.com/guides/who-can-use-serpely-worldwide',
  'https://serpely.com/guides/serpely-vs-traditional-seo-tools',
];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: 'serpely.com',
    key,
    keyLocation: `https://serpely.com/${key}.txt`,
    urlList,
  }),
});

console.log(`IndexNow ping status: ${res.status}`);

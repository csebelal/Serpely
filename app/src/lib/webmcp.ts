/**
 * Registers Serpely's public SEO tools with the browser's WebMCP API
 * (`navigator.modelContext`) when supported, enabling AI browser agents
 * to discover and invoke site audits and sitemap checks directly.
 */
export function registerWebMcpTools(): void {
  if (typeof navigator === 'undefined') return;
  const mc = (navigator as unknown as {
    modelContext?: {
      registerTool?: (tool: {
        name: string;
        description: string;
        inputSchema: Record<string, unknown>;
        execute: (args: Record<string, unknown>) => Promise<unknown>;
      }) => void;
    };
  }).modelContext;

  if (!mc?.registerTool) return;

  try {
    mc.registerTool({
      name: 'run_site_audit',
      description: 'Run a free technical SEO, GEO, and AI citation readiness audit on any website URL.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'Website URL or domain to audit (e.g. https://example.com)' },
        },
        required: ['url'],
      },
      execute: async ({ url }) => {
        const res = await fetch('/api/public-audit/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        });
        return res.json();
      },
    });

    mc.registerTool({
      name: 'check_sitemap',
      description: 'Validate an XML sitemap, check broken/redirected URLs, and inspect robots.txt rules.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'Website URL or sitemap URL to check' },
        },
        required: ['url'],
      },
      execute: async ({ url }) => {
        const res = await fetch('/api/sitemap-check/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
        });
        return res.json();
      },
    });
  } catch {
    // Ignore if browser rejects duplicate or restricted tool registration
  }
}

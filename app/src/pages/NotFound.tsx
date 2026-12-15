import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { useSEOMeta } from '@/hooks/useSEOMeta';

function ExcitedVisorBadge() {
  return (
    <svg width="46" height="30" viewBox="0 0 64 40" fill="none" aria-hidden="true" style={{ overflow: 'visible' }}>
      <g stroke="#00C27A" strokeWidth="2.4" strokeLinecap="round">
        <line x1="50" y1="3" x2="54" y2="-2" />
        <line x1="56" y1="7" x2="62" y2="5" />
        <line x1="45" y1="1" x2="46" y2="-4" />
      </g>
      <rect x="2" y="4" width="32" height="32" rx="16" fill="#00C27A" />
      <rect x="30" y="4" width="32" height="32" rx="16" fill="#00C27A" />
      <rect x="18" y="10" width="28" height="20" fill="#00C27A" />
      <rect x="7" y="9" width="22" height="22" rx="11" fill="#062219" />
      <rect x="35" y="9" width="22" height="22" rx="11" fill="#062219" />
      <rect x="20" y="13" width="24" height="14" rx="4" fill="#062219" />
      <path d="M15 16.5L20 19.5L15 22.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M49 16.5L44 19.5L49 22.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28 23.2C30 26 34 26 36 23.2" stroke="#00FF9D" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function NotFound() {
  useSEOMeta('404', {
    title: '404 — Page Not Found | Serpely',
    description: 'The page you are looking for does not exist or has been moved.',
  });

  const [count, setCount] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setCount(404);
      return;
    }

    let frame = 0;
    const totalFrames = 26;
    const timer = setInterval(() => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setCount(Math.min(404, Math.round(progress * 404)));
      if (frame >= totalFrames) clearInterval(timer);
    }, 20);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 80px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        overflow: 'hidden',
        background: 'var(--bg)',
        color: 'var(--text)',
        fontFamily: "'Satoshi', system-ui, sans-serif",
      }}
    >
      {/* Subtle architectural dot-grid backdrop */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(hsl(var(--border)) 1.15px, transparent 1.15px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 75% 70% at 50% 48%, #000 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 48%, #000 35%, transparent 100%)',
          opacity: 0.75,
          pointerEvents: 'none',
        }}
      />

      <style>{`
        .serpely-404-excited {
          animation: serpely-404-hop 2.2s cubic-bezier(0.28, 0.84, 0.42, 1) infinite;
        }
        .serpely-404-shadow {
          animation: serpely-404-shadow-pulse 2.2s ease-in-out infinite;
        }
        .serpely-404-burst {
          animation: serpely-404-burst-pop 1.6s ease-in-out infinite;
        }
        .serpely-404-spark {
          animation: serpely-404-spark-blink 1.5s ease-in-out infinite;
        }
        .serpely-404-plug-left {
          animation: serpely-404-plug-l 2.2s ease-in-out infinite;
        }
        .serpely-404-plug-right {
          animation: serpely-404-plug-r 2.2s ease-in-out infinite;
        }
        .serpely-404-line {
          animation: serpely-404-scan 2.4s ease-out forwards;
        }
        @keyframes serpely-404-hop {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          25% { transform: translateY(-18px) rotate(-2.5deg) scale(1.03); }
          45% { transform: translateY(-4px) rotate(1.5deg) scale(0.99); }
          65% { transform: translateY(-14px) rotate(2deg) scale(1.02); }
        }
        @keyframes serpely-404-shadow-pulse {
          0%, 100% { transform: scale(1); opacity: 0.45; }
          25%, 65% { transform: scale(0.78); opacity: 0.22; }
        }
        @keyframes serpely-404-burst-pop {
          0%, 100% { transform: scale(0.92) rotate(-2deg); opacity: 0.7; }
          50% { transform: scale(1.12) rotate(3deg); opacity: 1; }
        }
        @keyframes serpely-404-spark-blink {
          0%, 100% { opacity: 0.3; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.18); }
        }
        @keyframes serpely-404-plug-l {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(5px); }
        }
        @keyframes serpely-404-plug-r {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-5px); }
        }
        @keyframes serpely-404-scan {
          from { width: 0%; opacity: 0.2; }
          to { width: 100%; opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .serpely-404-excited,
          .serpely-404-shadow,
          .serpely-404-burst,
          .serpely-404-spark,
          .serpely-404-plug-left,
          .serpely-404-plug-right,
          .serpely-404-line {
            animation: none !important;
          }
        }
      `}</style>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          maxWidth: 1120,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          alignItems: 'center',
          gap: 44,
        }}
      >
        {/* LEFT COLUMN: Larger Excited Serpely Mascot */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Ambient emerald aura */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: 380,
              height: 380,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(0, 194, 122, 0.24) 0%, rgba(0, 194, 122, 0.05) 55%, transparent 75%)',
              filter: 'blur(18px)',
              pointerEvents: 'none',
            }}
          />

          {/* Excited Visor Speech Bubble */}
          <div
            className="serpely-404-burst"
            style={{
              alignSelf: 'flex-end',
              marginRight: '12%',
              marginBottom: -14,
              zIndex: 3,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: 'var(--card-bg)',
              border: '1px solid rgba(0, 194, 122, 0.35)',
              borderRadius: '16px 16px 16px 4px',
              padding: '8px 14px',
              boxShadow: '0 10px 26px rgba(0, 0, 0, 0.1)',
            }}
          >
            <ExcitedVisorBadge />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
              Whoa! Wrong turn!
            </span>
          </div>

          {/* Animated excited burst sparkles around robot */}
          <svg
            width="420"
            height="80"
            viewBox="0 0 420 80"
            fill="none"
            aria-hidden="true"
            className="serpely-404-burst"
            style={{ position: 'absolute', top: 44, pointerEvents: 'none', zIndex: 1 }}
          >
            <path d="M56 30L60 18L64 30L76 34L64 38L60 50L56 38L44 34Z" fill="#00C27A" opacity="0.85" />
            <path d="M362 18L365 10L368 18L376 21L368 24L365 32L362 24L354 21Z" fill="#00E08F" opacity="0.9" />
            <circle cx="88" cy="64" r="4" fill="#00E08F" opacity="0.7" />
            <circle cx="344" cy="62" r="4.5" fill="#00C27A" opacity="0.75" />
          </svg>

          <img
            src="/serpely-bot-mascot.png"
            alt="Excited Serpely Mascot"
            className="serpely-404-excited"
            style={{
              width: 'min(400px, 85vw)',
              height: 'auto',
              objectFit: 'contain',
              position: 'relative',
              zIndex: 2,
              filter: 'drop-shadow(0 28px 42px rgba(0, 168, 104, 0.26))',
              userSelect: 'none',
            }}
          />

          {/* Disconnected Plug & Glowing Spark SVG */}
          <svg
            width="300"
            height="58"
            viewBox="0 0 280 58"
            fill="none"
            aria-hidden="true"
            style={{ marginTop: -12, position: 'relative', zIndex: 2 }}
          >
            <g className="serpely-404-plug-left">
              <path
                d="M10 38C45 48 75 28 102 28"
                stroke="var(--text-soft)"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.55"
              />
              <rect x="100" y="18" width="24" height="20" rx="6" fill="#06291e" stroke="#00C27A" strokeWidth="1.8" />
              <line x1="124" y1="24" x2="132" y2="24" stroke="#00FF9D" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="124" y1="32" x2="132" y2="32" stroke="#00FF9D" strokeWidth="2.6" strokeLinecap="round" />
            </g>

            <g className="serpely-404-spark" style={{ transformOrigin: '141px 28px' }}>
              <path d="M141 12L143.5 22L152 28L143.5 34L141 44L138.5 34L130 28L138.5 22Z" fill="#00E08F" />
            </g>

            <g className="serpely-404-plug-right">
              <rect x="158" y="18" width="24" height="20" rx="6" fill="#06291e" stroke="#00C27A" strokeWidth="1.8" />
              <path
                d="M182 28C210 28 238 48 270 38"
                stroke="var(--text-soft)"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.55"
              />
            </g>
          </svg>

          {/* Soft floor shadow */}
          <div
            aria-hidden="true"
            className="serpely-404-shadow"
            style={{
              width: 220,
              height: 20,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0, 194, 122, 0.45) 0%, transparent 72%)',
              marginTop: 2,
            }}
          />
        </div>

        {/* RIGHT COLUMN: Animated 404 Counter + Copy + CTA */}
        <div style={{ position: 'relative', textAlign: 'left' }}>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -42,
              left: -8,
              fontSize: 'clamp(96px, 16vw, 164px)',
              fontWeight: 900,
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              lineHeight: 1,
              color: 'var(--text)',
              opacity: 0.04,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            404
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 99,
              background: 'rgba(0, 194, 122, 0.1)',
              border: '1px solid rgba(0, 194, 122, 0.28)',
              color: 'var(--accent-text)',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              marginBottom: 18,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#00C27A',
                boxShadow: '0 0 8px #00C27A',
              }}
            />
            Signal Lost · Error 404
          </div>

          <div
            className="serpely-404-line"
            style={{
              height: 2,
              maxWidth: 280,
              background: 'linear-gradient(90deg, #00C27A 0%, rgba(0, 194, 122, 0.12) 100%)',
              marginBottom: 14,
            }}
          />

          <h1
            style={{
              margin: '0 0 12px',
              fontSize: 'clamp(64px, 10vw, 108px)',
              fontWeight: 800,
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
              color: 'var(--text)',
            }}
          >
            {count}
            <span style={{ color: '#00C27A' }}>.</span>
          </h1>

          <p
            style={{
              margin: '0 0 28px',
              maxWidth: 420,
              fontSize: 16,
              lineHeight: 1.6,
              color: 'var(--text-soft)',
            }}
          >
            The page you are looking for doesn&apos;t exist, was moved, or got unplugged from our index.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link
              to="/"
              className="btn-accent-s btn-shine btn-shine-auto"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 22px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Home Page
            </Link>

            <Link
              to="/audit"
              className="btn-secondary-s"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <Search size={15} aria-hidden="true" />
              Free Site Audit
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

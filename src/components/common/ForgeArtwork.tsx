import { useId, useMemo } from 'react';
import type { AnalogyVisualKind } from '../../types/curriculum.ts';
import { Award, ShieldCheck } from 'lucide-react';

export function CrucibleLogo({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `crucible-flame-${uid}`;
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="18" y1="3" x2="18" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD27D" />
          <stop offset="52%" stopColor="#FF7518" />
          <stop offset="100%" stopColor="#C93B00" />
        </linearGradient>
      </defs>
      <path
        d="M18.6 3.5c.3 3.8-1.9 6.1-3.4 8.2-1.4 1.9-2.2 3.8-1.2 6.2 1.2-1.2 2.4-2.1 3.7-2.6-.7 2.2-.3 4.3 1.4 6 1.5-1.1 2.5-2.6 2.7-4.5 2.7 2.3 3.9 5.5 2.8 8.9 2.6-1.4 4.2-4 4.2-7.1 0-4.9-3.9-9.1-10.2-15.1Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M7.5 21.5h21l-2.3 6.8a3.2 3.2 0 0 1-3 2.2H12.8a3.2 3.2 0 0 1-3-2.2L7.5 21.5Z"
        fill="#1F1713"
        stroke={`url(#${gradId})`}
        strokeWidth="1.6"
      />
      <path d="M12.5 26.2h11" stroke="#FFB347" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

export function HeroCauldronIllustration({ className = 'w-32 h-32' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const haloId = `cauldron-halo-${uid}`;
  const bodyId = `cauldron-body-${uid}`;
  const strokeId = `ember-stroke-${uid}`;
  return (
    <svg viewBox="0 0 160 150" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={haloId} cx="50%" cy="54%" r="50%">
          <stop offset="0%" stopColor="#FF7A18" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#FF5500" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bodyId} x1="80" y1="50" x2="80" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A1B12" />
          <stop offset="55%" stopColor="#17110D" />
          <stop offset="100%" stopColor="#0E0A08" />
        </linearGradient>
        <linearGradient id={strokeId} x1="35" y1="45" x2="125" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD080" />
          <stop offset="50%" stopColor="#FF6A00" />
          <stop offset="100%" stopColor="#B83500" />
        </linearGradient>
      </defs>

      <circle cx="80" cy="80" r="68" fill={`url(#${haloId})`} />

      {/* Gentle rising sparks */}
      <circle cx="58" cy="28" r="2.2" fill="#FFB347" opacity="0.85" />
      <circle cx="103" cy="22" r="1.8" fill="#FF7518" opacity="0.75" />
      <circle cx="81" cy="14" r="2.5" fill="#FFD28A" opacity="0.9" />
      <circle cx="122" cy="48" r="1.6" fill="#FF9A3C" opacity="0.6" />
      <circle cx="38" cy="54" r="1.6" fill="#FF9A3C" opacity="0.6" />

      {/* Molten rim glow */}
      <ellipse cx="80" cy="50" rx="34" ry="9" fill="#FF7A18" fillOpacity="0.22" stroke={`url(#${strokeId})`} strokeWidth="2.4" />
      <ellipse cx="80" cy="50" rx="25" ry="5" fill="#FF9A3C" fillOpacity="0.34" />

      {/* Crucible vessel body */}
      <path
        d="M44 54c-7 13-9 29-2 43 6 12 18 23 38 23s32-11 38-23c7-14 5-30-2-43H44Z"
        fill={`url(#${bodyId})`}
        stroke={`url(#${strokeId})`}
        strokeWidth="2.4"
      />

      {/* Side handles */}
      <path d="M40 62c-8 1-11 9-6 16 3 4 7 5 9 4" stroke="#FF8A2B" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
      <path d="M120 62c8 1 11 9 6 16-3 4-7 5-9 4" stroke="#FF8A2B" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />

      {/* Glowing </> emblem etched on vessel */}
      <path d="M68 78 58 86l10 8" stroke="#FFB347" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M92 78l10 8-10 8" stroke="#FFB347" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M84 74 76 98" stroke="#FF6A00" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function LessonAnalogyVisual({ kind }: { kind: AnalogyVisualKind }) {
  const uid = useId().replace(/:/g, '');
  const boxGlowId = `box-glow-${uid}`;

  if (kind === 'box') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id={boxGlowId} cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#FF7518" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="86" cy="64" rx="76" ry="50" fill={`url(#${boxGlowId})`} />
        <path d="M40 42 86 24l46 18v44L86 104 40 86V42Z" fill="#181310" stroke="#FF8A2B" strokeWidth="2" />
        <path d="M40 42 86 60l46-18" stroke="#FFB347" strokeWidth="1.8" />
        <path d="M86 60v44" stroke="#FF7518" strokeWidth="1.8" strokeOpacity="0.7" />
        <text x="63" y="79" fill="#FFB347" fontSize="11" fontFamily="monospace" fontWeight="700">
          value
        </text>
        <path d="M126 48c7 0 12 4 12 10" stroke="#FF9A3C" strokeWidth="1.6" />
        <rect x="122" y="57" width="44" height="24" rx="5" fill="#F6F1EB" stroke="#FF7518" strokeWidth="1.6" />
        <circle cx="129" cy="69" r="2.2" fill="#FF6A00" />
        <text x="135" y="73" fill="#1B1008" fontSize="10" fontFamily="monospace" fontWeight="700">
          name
        </text>
      </svg>
    );
  }

  if (kind === 'console') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <rect x="18" y="20" width="144" height="80" rx="12" fill="#161210" stroke="#FF8A2B" strokeWidth="1.8" />
        <rect x="18" y="20" width="144" height="20" rx="10" fill="#FF7518" fillOpacity="0.16" />
        <circle cx="32" cy="30" r="3" fill="#FF5F56" />
        <circle cx="42" cy="30" r="3" fill="#FFBD2E" />
        <circle cx="52" cy="30" r="3" fill="#27C93F" />
        <text x="32" y="62" fill="#FFB347" fontSize="10.5" fontFamily="monospace" fontWeight="700">
          &gt; print("Hi!")
        </text>
        <text x="32" y="82" fill="#34D399" fontSize="11" fontFamily="monospace" fontWeight="700">
          Hi!
        </text>
      </svg>
    );
  }

  if (kind === 'math') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <rect x="44" y="16" width="92" height="88" rx="14" fill="#161210" stroke="#FF8A2B" strokeWidth="1.8" />
        <rect x="56" y="28" width="68" height="22" rx="6" fill="#0B0A09" stroke="#392D25" />
        <text x="64" y="43" fill="#FFB347" fontSize="11" fontFamily="monospace" fontWeight="700">
          2 + 3 = 5
        </text>
        <rect x="58" y="58" width="28" height="16" rx="5" fill="#FF7518" fillOpacity="0.18" />
        <rect x="94" y="58" width="28" height="16" rx="5" fill="#26201B" />
        <rect x="58" y="80" width="28" height="16" rx="5" fill="#26201B" />
        <rect x="94" y="80" width="28" height="16" rx="5" fill="#FF6A00" fillOpacity="0.45" />
        <text x="69" y="70" fill="#F6F1EB" fontSize="10" fontFamily="monospace">+</text>
        <text x="105" y="70" fill="#F6F1EB" fontSize="10" fontFamily="monospace">-</text>
        <text x="69" y="92" fill="#F6F1EB" fontSize="10" fontFamily="monospace">*</text>
        <text x="105" y="92" fill="#F6F1EB" fontSize="10" fontFamily="monospace">=</text>
      </svg>
    );
  }

  if (kind === 'decision') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <path d="M90 18 124 44 90 70 56 44Z" fill="#23160F" stroke="#FF8A2B" strokeWidth="2" />
        <text x="82" y="47" fill="#FFB347" fontSize="10" fontFamily="monospace" fontWeight="700">if</text>
        <path d="M56 44H32v28" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
        <path d="M124 44h24v28" stroke="#FF7518" strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="72" width="42" height="24" rx="7" fill="#064E3B" fillOpacity="0.55" stroke="#34D399" strokeWidth="1.6" />
        <text x="24" y="87" fill="#A7F3D0" fontSize="9.5" fontFamily="monospace">Yes</text>
        <rect x="124" y="72" width="42" height="24" rx="7" fill="#261B15" stroke="#FF7518" strokeWidth="1.6" />
        <text x="134" y="87" fill="#FFD09B" fontSize="9.5" fontFamily="monospace">Else</text>
      </svg>
    );
  }

  if (kind === 'list') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <g key={idx}>
            <rect
              x={22 + idx * 46}
              y="38"
              width="40"
              height="42"
              rx="8"
              fill={idx === 0 ? '#241710' : '#161210'}
              stroke={idx === 0 ? '#FF8A2B' : '#4C3E34'}
              strokeWidth="1.8"
            />
            <text x={35 + idx * 46} y="29" fill="#9A9189" fontSize="9.5" fontFamily="monospace">
              [{idx}]
            </text>
            <text x={34 + idx * 46} y="63" fill="#FFB347" fontSize="10" fontFamily="monospace" fontWeight="700">
              {idx === 0 ? 'tea' : idx === 1 ? 'bus' : 'pen'}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'loop') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <circle cx="90" cy="60" r="34" stroke="#FF7518" strokeWidth="2.4" strokeDasharray="8 6" />
        <path d="M119 42l6 14-14 2" stroke="#FFB347" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M61 78l-6-14 14-2" stroke="#FFB347" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="76" y="64" fill="#F6F1EB" fontSize="11" fontFamily="monospace" fontWeight="700">for</text>
      </svg>
    );
  }

  if (kind === 'dict') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <rect x="20" y="22" width="140" height="76" rx="12" fill="#161210" stroke="#FF8A2B" strokeWidth="1.8" />
        <rect x="30" y="34" width="48" height="20" rx="6" fill="#FF7518" fillOpacity="0.2" stroke="#FF8A2B" />
        <text x="38" y="48" fill="#FFD09B" fontSize="9.5" fontFamily="monospace">"name"</text>
        <path d="M82 44h16" stroke="#FFB347" strokeWidth="1.8" />
        <text x="103" y="48" fill="#F6F1EB" fontSize="9.5" fontFamily="monospace">"Nimal"</text>
        <rect x="30" y="64" width="48" height="20" rx="6" fill="#FF7518" fillOpacity="0.2" stroke="#FF8A2B" />
        <text x="41" y="78" fill="#FFD09B" fontSize="9.5" fontFamily="monospace">"age"</text>
        <path d="M82 74h16" stroke="#FFB347" strokeWidth="1.8" />
        <text x="106" y="78" fill="#34D399" fontSize="10" fontFamily="monospace">19</text>
      </svg>
    );
  }

  if (kind === 'shield') {
    return (
      <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
        <path
          d="M90 18 134 34v28c0 24-18 39-44 46-26-7-44-22-44-46V34l44-16Z"
          fill="#1D140F"
          stroke="#FF8A2B"
          strokeWidth="2.2"
        />
        <path
          d="M74 61l11 11 22-22"
          stroke="#34D399"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // 'function' default
  return (
    <svg viewBox="0 0 180 120" fill="none" className="w-40 h-28 shrink-0" aria-hidden="true">
      <rect x="18" y="42" width="44" height="36" rx="10" fill="#181411" stroke="#FF9A3C" strokeWidth="1.8" />
      <text x="27" y="64" fill="#F6F1EB" fontSize="10" fontFamily="monospace">in</text>
      <path d="M64 60h18" stroke="#FF7518" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
      <rect x="82" y="32" width="40" height="56" rx="12" fill="#23160F" stroke="#FF6A00" strokeWidth="2" />
      <text x="90" y="63" fill="#FFB347" fontSize="10" fontFamily="monospace" fontWeight="700">def</text>
      <path d="M124 60h14" stroke="#FF7518" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="138" y="42" width="28" height="36" rx="10" fill="#FF7518" fillOpacity="0.18" stroke="#FFB347" strokeWidth="1.8" />
      <text x="143" y="64" fill="#FFB347" fontSize="10" fontFamily="monospace">out</text>
    </svg>
  );
}

export function CertificateFlameMedallion({ className = 'w-28 h-28' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const ringId = `med-ring-${uid}`;
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        className="absolute inset-0 rounded-full blur-xl opacity-75"
        style={{ background: 'radial-gradient(circle, rgba(255,112,24,0.45) 0%, rgba(255,80,0,0.08) 60%, transparent 75%)' }}
      />
      <svg viewBox="0 0 140 140" fill="none" className="relative w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={ringId} x1="20" y1="20" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD280" />
            <stop offset="50%" stopColor="#FF6A00" />
            <stop offset="100%" stopColor="#9C2D00" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r="58" stroke={`url(#${ringId})`} strokeWidth="2.5" strokeDasharray="3 5" opacity="0.65" />
        <circle cx="70" cy="70" r="46" fill="#17110C" stroke={`url(#${ringId})`} strokeWidth="2.6" />
        <circle cx="70" cy="70" r="39" stroke="#FFB347" strokeOpacity="0.22" strokeWidth="1.2" />
        {/* Flame emblem inside medallion */}
        <path
          d="M71 41c1 8-5 13-9 18-3 4-4 8-1 14 2-3 5-5 8-6-2 4-1 9 3 13 3-2 6-6 6-10 6 5 8 11 5 18 6-3 10-9 10-16 0-11-9-20-22-31Z"
          fill={`url(#${ringId})`}
        />
        <path d="M51 87c5 7 12 10 19 10s14-3 19-10" stroke="#FFB347" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </svg>
    </div>
  );
}

/** Deterministic 9x9 QR-like matrix SVG seeded from credential slug + SHA hash */
export function QrVerificationMatrix({ seed, size = 76 }: { seed: string; size?: number }) {
  const cells = useMemo(() => {
    const bits: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        // Finder corners
        const topLeft = r < 3 && c < 3;
        const topRight = r < 3 && c >= 6;
        const botLeft = r >= 6 && c < 3;
        if (topLeft || topRight || botLeft) {
          const lr = r >= 6 ? r - 6 : r;
          const lc = c >= 6 ? c - 6 : c;
          bits.push(lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1));
        } else {
          hash ^= r * 31 + c * 17;
          hash = Math.imul(hash, 16777619);
          bits.push(((hash >>> 3) & 1) === 1);
        }
      }
    }
    return bits;
  }, [seed]);

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-xl bg-[#F6F1EB] p-2 shadow-[0_6px_22px_rgba(0,0,0,0.4)]"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 90 90" className="w-full h-full" aria-label="Verification QR">
        {cells.map((filled, idx) =>
          filled ? (
            <rect
              key={idx}
              x={(idx % 9) * 10 + 1}
              y={Math.floor(idx / 9) * 10 + 1}
              width="8"
              height="8"
              rx="1.6"
              fill="#140D08"
            />
          ) : null
        )}
      </svg>
      <span className="absolute flex h-5 w-5 items-center justify-center rounded-md bg-[#120D0A] border border-[#FF7518]/60">
        <CrucibleLogo className="w-3.5 h-3.5" />
      </span>
    </div>
  );
}

export function VerifiedSealBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF9A3C]/45 bg-gradient-to-br from-[#2B170A] to-[#120B07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#FFB347] shadow-[0_0_24px_rgba(255,106,0,0.22)]">
      <ShieldCheck className="h-3.5 w-3.5 text-[#FF7A18]" />
      <span>Verified Monitored</span>
      <Award className="h-3 w-3 text-[#FFB347]" />
    </div>
  );
}

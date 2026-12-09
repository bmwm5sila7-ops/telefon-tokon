import React, { useState } from 'react';
import { CameraStyle } from '../types/phone';

interface PhoneVisualProps {
  name: string;
  brand: string;
  image?: string;
  cameraStyle: CameraStyle;
  accentHex: string;
  frameHex: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PhoneVisual: React.FC<PhoneVisualProps> = ({
  name,
  brand,
  image,
  cameraStyle,
  accentHex,
  frameHex,
  className = '',
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    return (
      <img
        src={image}
        alt={`${brand} ${name} smartfoni`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const gradId = `chassis-${name.replace(/[^a-zA-Z0-9]/g, '')}-${size}`;
  const sheenId = `sheen-${name.replace(/[^a-zA-Z0-9]/g, '')}-${size}`;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80 dark:from-[#0D162F] dark:via-[#0A1124] dark:to-[#070B18] ${className}`}
      role="img"
      aria-label={`${brand} ${name} studiya tasviri`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-40"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${accentHex}2E, transparent 68%)`,
        }}
      />

      <svg
        viewBox="0 0 280 210"
        className="relative z-10 h-[84%] w-[84%] drop-shadow-[0_18px_24px_rgba(11,19,43,0.16)] dark:drop-shadow-[0_22px_28px_rgba(0,0,0,0.55)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="80" y1="20" x2="200" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={accentHex} />
            <stop offset="55%" stopColor={frameHex} />
            <stop offset="100%" stopColor="#090D1A" />
          </linearGradient>
          <linearGradient id={sheenId} x1="90" y1="15" x2="180" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Pedestal shadow */}
        <ellipse cx="140" cy="193" rx="52" ry="6" fill="rgba(15, 23, 42, 0.22)" />

        {/* Outer metallic frame */}
        <rect
          x="90"
          y="16"
          width="100"
          height="174"
          rx="20"
          fill="#0F172A"
          stroke="rgba(148,163,184,0.45)"
          strokeWidth="1.5"
        />

        {/* Back glass panel */}
        <rect x="93" y="19" width="94" height="168" rx="17" fill={`url(#${gradId})`} />
        <rect x="93" y="19" width="94" height="168" rx="17" fill={`url(#${sheenId})`} />

        {/* Side buttons */}
        <rect x="190" y="60" width="2" height="20" rx="1" fill="rgba(148,163,184,0.6)" />
        <rect x="88" y="54" width="2" height="16" rx="1" fill="rgba(148,163,184,0.5)" />
        <rect x="88" y="75" width="2" height="16" rx="1" fill="rgba(148,163,184,0.5)" />

        {/* Camera module variants */}
        {cameraStyle === 'triple-pro' && (
          <g>
            <rect
              x="101"
              y="27"
              width="42"
              height="44"
              rx="11"
              fill="rgba(15,23,42,0.55)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1"
            />
            <circle cx="113" cy="39" r="6.5" fill="#090D16" stroke="#64748B" strokeWidth="1.4" />
            <circle cx="113" cy="39" r="2.6" fill="#1D4ED8" opacity="0.85" />
            <circle cx="113" cy="58" r="6.5" fill="#090D16" stroke="#64748B" strokeWidth="1.4" />
            <circle cx="113" cy="58" r="2.6" fill="#0EA5E9" opacity="0.7" />
            <circle cx="131" cy="48.5" r="6.5" fill="#090D16" stroke="#64748B" strokeWidth="1.4" />
            <circle cx="131" cy="48.5" r="2.6" fill="#3B82F6" opacity="0.8" />
            <circle cx="131" cy="34" r="2.2" fill="#FDE68A" />
          </g>
        )}

        {cameraStyle === 'dual-vertical' && (
          <g>
            <rect
              x="102"
              y="28"
              width="24"
              height="46"
              rx="12"
              fill="rgba(15,23,42,0.6)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            <circle cx="114" cy="40" r="6.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.4" />
            <circle cx="114" cy="40" r="2.6" fill="#3B82F6" />
            <circle cx="114" cy="61" r="6.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.4" />
            <circle cx="114" cy="61" r="2.6" fill="#0EA5E9" />
            <circle cx="134" cy="50" r="2.3" fill="#FDE68A" />
          </g>
        )}

        {cameraStyle === 'quad-ultra' && (
          <g>
            <circle cx="112" cy="38" r="6.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.4" />
            <circle cx="112" cy="38" r="2.5" fill="#2563EB" />
            <circle cx="112" cy="55" r="6.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.4" />
            <circle cx="112" cy="55" r="2.5" fill="#3B82F6" />
            <circle cx="112" cy="72" r="6.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.4" />
            <circle cx="112" cy="72" r="2.5" fill="#60A5FA" />
            <circle cx="129" cy="46" r="4.8" fill="#090D16" stroke="#94A3B8" strokeWidth="1.2" />
            <circle cx="129" cy="62" r="2.2" fill="#FDE68A" />
          </g>
        )}

        {cameraStyle === 'circle-leica' && (
          <g>
            <circle
              cx="140"
              cy="56"
              r="25"
              fill="#0B1120"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.8"
            />
            <circle cx="140" cy="56" r="20" fill="#111827" stroke="#475569" strokeWidth="1" />
            <circle cx="131" cy="48" r="5.5" fill="#030712" stroke="#64748B" strokeWidth="1.2" />
            <circle cx="149" cy="48" r="5.5" fill="#030712" stroke="#64748B" strokeWidth="1.2" />
            <circle cx="131" cy="64" r="5.5" fill="#030712" stroke="#64748B" strokeWidth="1.2" />
            <circle cx="149" cy="64" r="3" fill="#FDE68A" />
          </g>
        )}

        {cameraStyle === 'visor-bar' && (
          <g>
            <rect
              x="98"
              y="34"
              width="84"
              height="24"
              rx="12"
              fill="rgba(226,232,240,0.9)"
              stroke="rgba(15,23,42,0.2)"
              strokeWidth="1"
            />
            <rect x="104" y="38" width="52" height="16" rx="8" fill="#0F172A" />
            <circle cx="116" cy="46" r="4.5" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
            <circle cx="134" cy="46" r="4.5" fill="#1E293B" stroke="#64748B" strokeWidth="1" />
            <circle cx="168" cy="46" r="2.4" fill="#FDE68A" />
          </g>
        )}

        {cameraStyle === 'hex-ring' && (
          <g>
            <circle
              cx="140"
              cy="55"
              r="22"
              fill="rgba(15,23,42,0.75)"
              stroke="rgba(147,197,253,0.45)"
              strokeWidth="1.5"
            />
            <circle cx="140" cy="45" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.2" />
            <circle cx="130" cy="61" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.2" />
            <circle cx="150" cy="61" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.2" />
          </g>
        )}

        {cameraStyle === 'square-island' && (
          <g>
            <rect
              x="101"
              y="27"
              width="40"
              height="40"
              rx="10"
              fill="rgba(15,23,42,0.68)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.2"
            />
            <circle cx="113" cy="39" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.3" />
            <circle cx="113" cy="39" r="2.2" fill="#3B82F6" />
            <circle cx="129" cy="39" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.3" />
            <circle cx="113" cy="55" r="5.5" fill="#090D16" stroke="#94A3B8" strokeWidth="1.3" />
            <circle cx="129" cy="55" r="2.3" fill="#FDE68A" />
          </g>
        )}

        {/* Subtle brand mark on lower back */}
        <text
          x="140"
          y="158"
          textAnchor="middle"
          fill="rgba(255,255,255,0.55)"
          fontSize="7.5"
          fontWeight="600"
          letterSpacing="1.6"
          fontFamily="Outfit, sans-serif"
        >
          {brand.split(' ')[0].toUpperCase()}
        </text>
      </svg>
    </div>
  );
};

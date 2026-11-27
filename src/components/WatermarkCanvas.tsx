import React from "react";

/**
 * Refined architectural micro-grid watermark tuned for deep obsidian dark mode.
 */
export default function WatermarkCanvas() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none opacity-[0.03]"
      aria-hidden="true"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="obsidian-rbi-grid"
            width="340"
            height="190"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-12)"
          >
            <text
              x="24"
              y="54"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              fontSize="11"
              fontWeight="600"
              letterSpacing="3.5"
              fill="#F8FAFC"
            >
              REDBIRD INTERNATIONAL
            </text>
            <text
              x="24"
              y="74"
              fontFamily="'Noto Sans Bengali', system-ui, sans-serif"
              fontSize="10"
              fontWeight="500"
              letterSpacing="1.2"
              fill="#F59E0B"
            >
              স্বপ্নকুঠির · EXPORT ATELIER
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#obsidian-rbi-grid)" />
      </svg>
    </div>
  );
}

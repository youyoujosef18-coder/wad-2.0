"use client";

import { useTr } from "@/components/LocaleProvider";

/**
 * Animated SVG equipment illustrations for the RO demonstration.
 * Each drawing is schematic-style (3D-shaded vessels, animated water,
 * gauges, flows) and picks its water color from the stage definition.
 * In-drawing labels run through the UI dictionary so they translate with
 * the rest of the site.
 */

const WATER: Record<string, string> = {
  murky: "#8a7a55",
  cloudy: "#7d9db1",
  clearing: "#5eb8d4",
  clear: "#38bdf8",
  pure: "#22d3ee",
  concentrate: "#b45309",
  split: "#38bdf8",
};

function Bubbles({ cx, cy, color = "#e0f7ff" }: { cx: number; cy: number; color?: string }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={cx + i * 9 - 9} cy={cy} r={2.2 - i * 0.4} fill={color} opacity="0.8">
          <animate attributeName="cy" values={`${cy};${cy - 34}`} dur={`${2 + i * 0.7}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur={`${2 + i * 0.7}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
}

function Gauge({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <circle r="9" fill="#0f2440" stroke="#3b5a80" strokeWidth="1.5" />
      <path d="M-6 2 A 6.5 6.5 0 0 1 6 2" fill="none" stroke="#22d3ee" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="0" y1="1" x2="4" y2="-4" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" values="-25;25;-25" dur="2.5s" repeatCount="indefinite" />
      </line>
      <circle r="1.4" fill="#f8fafc" />
    </g>
  );
}

function FlowPipe({ d, color = "#22d3ee", width = 3 }: { d: string; color?: string; width?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#1e3a5f" strokeWidth={width + 4} strokeLinecap="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="7 9" className="animate-flow" />
    </g>
  );
}

function WaterFill({ x, y, w, h, color, level = 0.7 }: { x: number; y: number; w: number; h: number; color: string; level?: number }) {
  const fillH = h * level;
  return (
    <g>
      <rect x={x} y={y + h - fillH} width={w} height={fillH} rx="3" fill={color} opacity="0.8" />
      <path
        d={`M${x} ${y + h - fillH} q ${w / 4} -4 ${w / 2} 0 t ${w / 2} 0`}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.4"
        opacity="0.5"
      >
        <animate
          attributeName="d"
          values={`M${x} ${y + h - fillH} q ${w / 4} -4 ${w / 2} 0 t ${w / 2} 0;M${x} ${y + h - fillH} q ${w / 4} 4 ${w / 2} 0 t ${w / 2} 0;M${x} ${y + h - fillH} q ${w / 4} -4 ${w / 2} 0 t ${w / 2} 0`}
          dur="3s"
          repeatCount="indefinite"
        />
      </path>
    </g>
  );
}

function Vessel({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={w / 2.6} fill="url(#vesselGrad)" stroke="#3b5a80" strokeWidth="2" />
      {label && (
        <text x={x + w / 2} y={y + h + 16} textAnchor="middle" fill="#7da3c8" fontSize="9" fontFamily="monospace">
          {label}
        </text>
      )}
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="vesselGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#16324f" />
        <stop offset="45%" stopColor="#2c4f74" />
        <stop offset="55%" stopColor="#2c4f74" />
        <stop offset="100%" stopColor="#0f2440" />
      </linearGradient>
      <linearGradient id="steelGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a6d94" />
        <stop offset="50%" stopColor="#243f60" />
        <stop offset="100%" stopColor="#16324f" />
      </linearGradient>
      <radialGradient id="uvGlow">
        <stop offset="0%" stopColor="#c084fc" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

export default function EquipmentSVG({ type, waterColor }: { type: string; waterColor: string }) {
  const wc = WATER[waterColor] ?? WATER.clear;
  const t = useTr();

  const body = (() => {
    switch (type) {
      case "tank":
      case "tank-pure":
        return (
          <g>
            <rect x="55" y="30" width="90" height="105" rx="10" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2" />
            <WaterFill x={60} y={35} w={80} h={95} color={wc} level={type === "tank" ? 0.72 : 0.85} />
            <Bubbles cx={100} cy={118} />
            {/* inlet pipe */}
            <FlowPipe d="M10 45 H 55" color={wc} />
            {/* outlet */}
            <FlowPipe d="M145 118 H 190" color={wc} />
            {/* vent */}
            <rect x="92" y="18" width="16" height="12" rx="3" fill="#243f60" stroke="#3b5a80" />
            <Gauge x={170} y={60} />
            {/* level marks */}
            {[55, 75, 95].map((yy) => (
              <line key={yy} x1="148" y1={yy} x2="154" y2={yy} stroke="#7da3c8" strokeWidth="1.4" />
            ))}
          </g>
        );
      case "pump":
      case "hp-pump":
        return (
          <g>
            <FlowPipe d="M8 100 H 58" color={wc} />
            {/* volute */}
            <circle cx="95" cy="100" r="34" fill="url(#vesselGrad)" stroke="#3b5a80" strokeWidth="2.5" />
            <circle cx="95" cy="100" r="22" fill="#0f2440" stroke="#3b5a80" strokeWidth="1.5" />
            {/* impeller */}
            <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path key={a} d="M95 100 L 95 82" stroke="#22d3ee" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${a} 95 100)`} />
              ))}
              <circle cx="95" cy="100" r="5" fill="#22d3ee" />
            </g>
            {/* motor */}
            <rect x="129" y="80" width="52" height="40" rx="7" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2" />
            {[138, 148, 158, 168].map((xx) => (
              <line key={xx} x1={xx} y1="84" x2={xx} y2="116" stroke="#3b5a80" strokeWidth="1.4" />
            ))}
            {/* discharge going up — HP pump shows higher pressure */}
            <FlowPipe d="M95 66 V 22 H 190" color={wc} width={type === "hp-pump" ? 4 : 3} />
            <Gauge x={140} y={40} />
            {type === "hp-pump" && (
              <text x="95" y="150" textAnchor="middle" fill="#22d3ee" fontSize="10" fontFamily="monospace" className="animate-pulse-glow">{t("10–70 bar")}</text>
            )}
            {/* base */}
            <rect x="60" y="134" width="122" height="7" rx="2.5" fill="#16324f" />
          </g>
        );
      case "filter":
        return (
          <g>
            <Vessel x={70} y={22} w={60} h={116} />
            {/* media layers */}
            <rect x="76" y="52" width="48" height="18" rx="4" fill="#475569" opacity="0.9" />
            <rect x="76" y="72" width="48" height="24" rx="4" fill="#b8a15e" opacity="0.9" />
            <rect x="76" y="98" width="48" height="16" rx="4" fill="#8a7a55" opacity="0.9" />
            <rect x="76" y="116" width="48" height="12" rx="4" fill="#64748b" opacity="0.9" />
            {/* water above media */}
            <rect x="76" y="32" width="48" height="18" rx="4" fill={wc} opacity="0.75" />
            {/* trickling particles */}
            {[86, 100, 114].map((xx, i) => (
              <circle key={xx} cx={xx} cy={40} r="1.8" fill="#e2e8f0">
                <animate attributeName="cy" values="40;120" dur={`${2.2 + i * 0.5}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur={`${2.2 + i * 0.5}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <FlowPipe d="M15 40 H 70" color={wc} />
            <FlowPipe d="M100 138 V 150 H 188" color={wc} />
            <Gauge x={155} y={50} />
            {/* backwash valve */}
            <rect x="40" y="120" width="14" height="10" rx="2" fill="#243f60" stroke="#3b5a80" />
            <path d="M47 120 v -8" stroke="#3b5a80" strokeWidth="2" />
          </g>
        );
      case "softener":
        return (
          <g>
            <Vessel x={60} y={22} w={58} h={112} />
            {/* resin beads */}
            {Array.from({ length: 24 }).map((_, i) => (
              <circle
                key={i}
                cx={70 + (i % 6) * 8}
                cy={70 + Math.floor(i / 6) * 12}
                r="3"
                fill={i % 3 === 0 ? "#f59e0b" : "#fbbf24"}
                opacity="0.85"
              />
            ))}
            <rect x="66" y="32" width="46" height="30" rx="4" fill={wc} opacity="0.7" />
            {/* brine tank */}
            <rect x="140" y="72" width="44" height="62" rx="8" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2" />
            <WaterFill x={144} y={76} w={36} h={54} color="#cbd5e1" level={0.55} />
            <text x="162" y="152" textAnchor="middle" fill="#7da3c8" fontSize="9" fontFamily="monospace">{t("BRINE")}</text>
            <FlowPipe d="M140 90 H 118" color="#cbd5e1" width={2} />
            <FlowPipe d="M12 40 H 60" color={wc} />
            <FlowPipe d="M89 134 V 148 H 190" color={wc} />
            {/* ion swap animation */}
            <g fontFamily="monospace" fontSize="9" fontWeight="bold">
              <text x="30" y="30" fill="#f87171">Ca²⁺<animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite" /></text>
              <text x="150" y="30" fill="#4ade80">Na⁺<animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" /></text>
            </g>
          </g>
        );
      case "cartridge":
        return (
          <g>
            <rect x="72" y="30" width="56" height="104" rx="12" fill="url(#vesselGrad)" stroke="#3b5a80" strokeWidth="2" />
            {/* cartridge pleats */}
            <g stroke="#e2e8f0" strokeWidth="2" opacity="0.85">
              {[44, 56, 68, 80, 92, 104, 116].map((yy) => (
                <path key={yy} d={`M82 ${yy} l6 5 l6 -5 l6 5 l6 -5 l6 5 l6 -5`} fill="none" />
              ))}
            </g>
            <FlowPipe d="M15 50 H 72" color={wc} />
            <FlowPipe d="M128 118 H 188" color={wc} />
            <Gauge x={155} y={50} />
            <text x="100" y="152" textAnchor="middle" fill="#7da3c8" fontSize="9" fontFamily="monospace">{t("5 µm")}</text>
          </g>
        );
      case "dosing":
        return (
          <g>
            {/* chemical tank */}
            <rect x="42" y="52" width="52" height="80" rx="8" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2" />
            <WaterFill x={46} y={56} w={44} h={72} color="#a78bfa" level={0.6} />
            <text x="68" y="150" textAnchor="middle" fill="#7da3c8" fontSize="9" fontFamily="monospace">{t("ANTISCALANT")}</text>
            {/* metering pump */}
            <rect x="110" y="86" width="34" height="26" rx="5" fill="#243f60" stroke="#3b5a80" strokeWidth="2" />
            <circle cx="127" cy="99" r="7" fill="#0f2440" stroke="#22d3ee" strokeWidth="1.5">
              <animate attributeName="r" values="7;5.5;7" dur="0.8s" repeatCount="indefinite" />
            </circle>
            <FlowPipe d="M94 99 H 110" color="#a78bfa" width={2} />
            {/* injection into main line */}
            <FlowPipe d="M10 36 H 190" color={wc} width={4} />
            <path d="M127 86 V 42" fill="none" stroke="#1e3a5f" strokeWidth="6" strokeLinecap="round" />
            <path d="M127 86 V 42" fill="none" stroke="#a78bfa" strokeWidth="2" strokeDasharray="3 6" className="animate-flow" />
            {/* droplets at injection point */}
            <circle cx="127" cy="40" r="2.4" fill="#a78bfa">
              <animate attributeName="opacity" values="1;0.2;1" dur="0.8s" repeatCount="indefinite" />
            </circle>
          </g>
        );
      case "membrane":
        return (
          <g>
            {/* pressure vessel */}
            <rect x="20" y="60" width="160" height="42" rx="21" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2.5" />
            {/* spiral membrane inside */}
            <g opacity="0.95">
              {[40, 75, 110, 145].map((xx) => (
                <g key={xx}>
                  <circle cx={xx} cy="81" r="14" fill="none" stroke="#22d3ee" strokeWidth="1.6" opacity="0.8" />
                  <circle cx={xx} cy="81" r="9" fill="none" stroke="#67e8f9" strokeWidth="1.2" opacity="0.6" />
                  <circle cx={xx} cy="81" r="4" fill="none" stroke="#a5f3fc" strokeWidth="1" opacity="0.5" />
                </g>
              ))}
            </g>
            {/* feed in */}
            <FlowPipe d="M4 81 H 20" color={WATER.clear} width={4} />
            {/* permeate out (top) */}
            <FlowPipe d="M100 60 V 24 H 192" color={WATER.pure} width={3} />
            <text x="150" y="16" fill="#22d3ee" fontSize="9" fontFamily="monospace">{t("PERMEATE 99.7% pure")}</text>
            {/* reject out (bottom) */}
            <FlowPipe d="M180 92 H 192 V 130 H 150" color={WATER.concentrate} width={3} />
            <text x="60" y="140" fill="#d97706" fontSize="9" fontFamily="monospace">{t("CONCENTRATE / REJECT")}</text>
            {/* salt particles bouncing off */}
            {[55, 95, 135].map((xx, i) => (
              <circle key={xx} cx={xx} cy="95" r="1.8" fill="#fbbf24">
                <animate attributeName="cx" values={`${xx};${xx + 24}`} dur={`${1.4 + i * 0.3}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <Gauge x={30} y={40} />
          </g>
        );
      case "stream-pure":
        return (
          <g>
            <FlowPipe d="M10 80 H 190" color={WATER.pure} width={6} />
            {/* sparkles */}
            {[40, 80, 120, 160].map((xx, i) => (
              <g key={xx}>
                <circle cx={xx} cy="66" r="2" fill="#a5f3fc">
                  <animate attributeName="opacity" values="0;1;0" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite" />
                </circle>
              </g>
            ))}
            <rect x="55" y="104" width="90" height="30" rx="15" fill="#0f2440" stroke="#22d3ee" strokeWidth="1.5" />
            <text x="100" y="123" textAnchor="middle" fill="#22d3ee" fontSize="11" fontFamily="monospace" fontWeight="bold">{t("TDS ≈ 18 ppm")}</text>
          </g>
        );
      case "stream-reject":
        return (
          <g>
            <FlowPipe d="M10 80 H 190" color={WATER.concentrate} width={6} />
            {/* salt crystals */}
            {[45, 85, 125, 165].map((xx, i) => (
              <rect key={xx} x={xx} y={72} width="4" height="4" fill="#fbbf24" transform={`rotate(45 ${xx + 2} 74)`}>
                <animate attributeName="opacity" values="0.4;1;0.4" dur={`${1.2 + i * 0.2}s`} repeatCount="indefinite" />
              </rect>
            ))}
            {/* concentrate valve */}
            <circle cx="100" cy="80" r="12" fill="#16324f" stroke="#d97706" strokeWidth="2" />
            <path d="M94 80 h12 M100 74 v12" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
            <rect x="55" y="104" width="90" height="30" rx="15" fill="#0f2440" stroke="#d97706" strokeWidth="1.5" />
            <text x="100" y="123" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">{t("TDS ≈ 9,000 ppm")}</text>
          </g>
        );
      case "uv":
        return (
          <g>
            <rect x="30" y="62" width="140" height="38" rx="19" fill="url(#steelGrad)" stroke="#3b5a80" strokeWidth="2.5" />
            {/* UV lamp */}
            <rect x="48" y="76" width="104" height="10" rx="5" fill="#c084fc" className="animate-pulse-glow" />
            <ellipse cx="100" cy="81" rx="70" ry="26" fill="url(#uvGlow)" className="animate-pulse-glow" />
            <FlowPipe d="M6 81 H 30" color={wc} width={4} />
            <FlowPipe d="M170 81 H 194" color={wc} width={4} />
            {/* microbes being zapped */}
            {[60, 100, 140].map((xx, i) => (
              <g key={xx}>
                <circle cx={xx} cy="55" r="3" fill="#4ade80">
                  <animate attributeName="cy" values="50;81" dur={`${1.8 + i * 0.4}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0" dur={`${1.8 + i * 0.4}s`} repeatCount="indefinite" />
                </circle>
              </g>
            ))}
            <text x="100" y="130" textAnchor="middle" fill="#c084fc" fontSize="10" fontFamily="monospace">{t("254 nm · 99.99% inactivation")}</text>
          </g>
        );
      case "distribution":
        return (
          <g>
            {/* manifold */}
            <FlowPipe d="M10 50 H 100" color={wc} width={5} />
            <FlowPipe d="M100 50 V 120" color={wc} width={5} />
            <FlowPipe d="M100 70 H 170" color={wc} width={3} />
            <FlowPipe d="M100 95 H 170" color={wc} width={3} />
            <FlowPipe d="M100 120 H 170" color={wc} width={3} />
            {/* consumers */}
            {[
              { y: 70, label: t("TAPS") },
              { y: 95, label: t("PROCESS") },
              { y: 120, label: t("NETWORK") },
            ].map((r) => (
              <g key={r.y}>
                <rect x="170" y={r.y - 9} width="24" height="18" rx="4" fill="#0f2440" stroke="#22d3ee" strokeWidth="1.2" />
                <text x="182" y={r.y + 3.5} textAnchor="middle" fill="#67e8f9" fontSize="5.5" fontFamily="monospace">{r.label}</text>
              </g>
            ))}
            {/* booster pump */}
            <circle cx="55" cy="50" r="15" fill="url(#vesselGrad)" stroke="#3b5a80" strokeWidth="2" />
            <g className="animate-spin-slow" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              {[0, 90, 180, 270].map((a) => (
                <path key={a} d="M55 50 L 55 40" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${a} 55 50)`} />
              ))}
            </g>
            <Gauge x={130} y={32} />
          </g>
        );
      default:
        return <circle cx="100" cy="80" r="40" fill="url(#vesselGrad)" />;
    }
  })();

  return (
    <svg viewBox="0 0 200 160" className="h-full w-full">
      <Defs />
      {body}
    </svg>
  );
}

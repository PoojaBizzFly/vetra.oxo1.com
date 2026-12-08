import { m as motion } from 'framer-motion';
import { Bell, Brain, Code2, Database, LayoutDashboard, Server, Smartphone, Workflow } from 'lucide-react';

const SOURCES = [
  { icon: Code2, label: 'Web SDK', y: 60 },
  { icon: Smartphone, label: 'Mobile SDK', y: 160 },
  { icon: Server, label: 'Server SDK', y: 260 },
];
const SINKS = [
  { icon: LayoutDashboard, label: 'Dashboards', y: 60 },
  { icon: Bell, label: 'Alerts', y: 160 },
  { icon: Workflow, label: 'Workflows', y: 260 },
];

const W = 900;
const H = 320;

function Node({ x, y, icon: Icon, label, accent = '#2563EB', big = false }: { x: number; y: number; icon: typeof Code2; label: string; accent?: string; big?: boolean }) {
  const s = big ? 76 : 56;
  return (
    <foreignObject x={x - s / 2} y={y - s / 2} width={s} height={s + 26} style={{ overflow: 'visible' }}>
      <div className="flex flex-col items-center">
        <div className="flex items-center justify-center rounded-2xl border border-line bg-card shadow-lg" style={{ width: s, height: s, boxShadow: `0 0 30px -8px ${accent}` }}>
          <Icon className={big ? 'h-8 w-8' : 'h-6 w-6'} style={{ color: accent }} />
        </div>
        <span className="mt-1.5 whitespace-nowrap text-[11px] font-medium text-muted">{label}</span>
      </div>
    </foreignObject>
  );
}

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
}

/** Animated SVG data pipeline: glowing pulses travel along each path. */
export function PipelineFlow() {
  const edgeX = 300, aiX = 470, whX = 600;
  const paths = [
    ...SOURCES.map((s) => ({ d: curve(110, s.y, edgeX - 40, 160), color: '#2563EB' })),
    { d: `M${edgeX + 40},160 L${aiX - 44},160`, color: '#2563EB' },
    { d: `M${aiX + 44},160 L${whX - 30},160`, color: '#60A5FA' },
    ...SINKS.map((s) => ({ d: curve(whX + 30, 160, 790, s.y), color: '#3B82F6' })),
  ];
  return (
    <div className="relative w-full overflow-x-auto scrollbar-thin">
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full min-w-[640px] max-w-5xl" role="img" aria-label="Data flows from SDKs through the edge ingest and AI engine to the warehouse, then to dashboards, alerts and workflows.">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {paths.map((p, i) => (
          <g key={i}>
            <path d={p.d} fill="none" stroke={p.color} strokeOpacity={0.18} strokeWidth={2} />
            <path d={p.d} fill="none" stroke={p.color} strokeOpacity={0.6} strokeWidth={1.5} className="flow-dash" />
            <circle r="4" fill={p.color} filter="url(#glow)">
              <animateMotion dur={`${2.2 + (i % 3) * 0.5}s`} repeatCount="indefinite" path={p.d} begin={`${(i * 0.37) % 2}s`} />
            </circle>
          </g>
        ))}
        {SOURCES.map((s) => <Node key={s.label} x={80} y={s.y} icon={s.icon} label={s.label} accent="#93C5FD" />)}
        <Node x={edgeX} y={160} icon={Server} label="Edge Ingest · 4.1ms" accent="#2563EB" big />
        <Node x={aiX} y={160} icon={Brain} label="AI Engine" accent="#60A5FA" big />
        <Node x={whX} y={160} icon={Database} label="Warehouse" accent="#60A5FA" />
        {SINKS.map((s) => <Node key={s.label} x={820} y={s.y} icon={s.icon} label={s.label} accent="#3B82F6" />)}
      </svg>
      <motion.div className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pulse/20 blur-3xl"
        animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 4, repeat: Infinity }} />
    </div>
  );
}

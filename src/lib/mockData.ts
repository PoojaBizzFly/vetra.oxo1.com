import { hash, seeded } from './utils';

export type RangeKey = '7d' | '30d' | '90d';
export type RoleKey = 'All roles' | 'Admin' | 'Manager' | 'Employee';

export const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: '7d', label: 'Last 7 days', days: 7 },
  { key: '30d', label: 'Last 30 days', days: 30 },
  { key: '90d', label: 'Last 90 days', days: 90 },
];
export const ROLES: RoleKey[] = ['All roles', 'Admin', 'Manager', 'Employee'];

const ROLE_SCALE: Record<RoleKey, number> = { 'All roles': 1, Admin: 0.14, Manager: 0.28, Employee: 0.58 };
const ROLE_ACTIVE: Record<RoleKey, number> = { 'All roles': 0.74, Admin: 0.82, Manager: 0.77, Employee: 0.69 };

const TODAY = new Date('2026-12-07T00:00:00Z');

function label(daysAgo: number, total: number) {
  const d = new Date(TODAY.getTime() - daysAgo * 86400000);
  return total > 30
    ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    : d.toLocaleDateString('en-US', { weekday: total <= 7 ? 'short' : undefined, month: total <= 7 ? undefined : 'short', day: 'numeric', timeZone: 'UTC' });
}

export function overviewSeries(range: RangeKey, role: RoleKey) {
  const days = RANGES.find((r) => r.key === range)!.days;
  const rnd = seeded(hash(range + role));
  const scale = ROLE_SCALE[role];
  const points = Array.from({ length: days }, (_, i) => {
    const daysAgo = days - 1 - i;
    const dow = new Date(TODAY.getTime() - daysAgo * 86400000).getUTCDay();
    const weekend = dow === 0 || dow === 6 ? 0.55 : 1;
    const growth = 1 + (i / days) * 0.18;
    const sessions = Math.round(26000 * scale * weekend * growth * (0.9 + rnd() * 0.2));
    const users = Math.round(sessions * (0.36 + rnd() * 0.05));
    return { label: label(daysAgo, days), sessions, users };
  });
  const totalSessions = points.reduce((a, p) => a + p.sessions, 0);
  const totalUsers = Math.round(points.reduce((a, p) => a + p.users, 0) * 0.42);
  const kpis = {
    activeUsers: totalUsers,
    sessions: totalSessions,
    events: Math.round(totalSessions * (38 + rnd() * 6)),
    avgActive: +(28 + rnd() * 14 * ROLE_ACTIVE[role]).toFixed(1),
    deltas: [+(4 + rnd() * 9).toFixed(1), +(3 + rnd() * 8).toFixed(1), +(6 + rnd() * 12).toFixed(1), +(-2 + rnd() * 6).toFixed(1)],
  };
  return { points, kpis };
}

export function funnelData(range: RangeKey, role: RoleKey) {
  const rnd = seeded(hash('funnel' + range + role));
  const base = Math.round(48000 * ROLE_SCALE[role] * (range === '7d' ? 1 : range === '30d' ? 4.1 : 12.3));
  const steps = ['Signed in', 'Opened Employees', 'Started Form', 'SAVE_EMPLOYEE', 'Approved'];
  let current = base;
  return steps.map((step, i) => {
    if (i > 0) current = Math.round(current * (0.55 + rnd() * 0.35));
    return { step, users: current, rate: Math.round((current / base) * 1000) / 10 };
  });
}

export function activeIdleData(range: RangeKey, role: RoleKey) {
  const rnd = seeded(hash('ai' + range + role));
  const teams = role === 'All roles' ? ['Finance', 'HR Ops', 'Sales', 'Support', 'Engineering', 'Legal'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ratio = ROLE_ACTIVE[role];
  return teams.map((team, i) => {
    const total = role === 'All roles' ? 420 + rnd() * 120 : (i === 5 ? 140 : 430) + rnd() * 80;
    const active = Math.round(total * (ratio - 0.08 + rnd() * 0.16));
    return { team, active, idle: Math.round(total - active) };
  });
}

export function anomalyData(range: RangeKey, role: RoleKey) {
  const days = Math.min(RANGES.find((r) => r.key === range)!.days, 45);
  const rnd = seeded(hash('anom' + range + role));
  const scale = ROLE_SCALE[role];
  const spikeAt = Math.floor(days * 0.68);
  const dipAt = Math.floor(days * 0.3);
  return Array.from({ length: days }, (_, i) => {
    const expected = Math.round(1200 * scale * (1 + Math.sin(i / 2.2) * 0.12));
    let actual = Math.round(expected * (0.94 + rnd() * 0.12));
    if (i === spikeAt) actual = Math.round(expected * 1.85);
    if (i === dipAt && days > 10) actual = Math.round(expected * 0.42);
    const band = Math.round(expected * 0.18);
    return {
      label: label(days - 1 - i, days),
      actual,
      expected,
      range: [expected - band, expected + band] as [number, number],
      anomaly: actual > expected + band || actual < expected - band ? actual : null,
    };
  });
}

export const ALERTS = [
  { severity: 'Critical', title: 'CHECKOUT_ERROR spiked 412% above baseline', meta: 'Payments · eu-west · 2m ago', tone: 'rose' },
  { severity: 'Warning', title: 'Idle ratio for HR Ops rose to 41%', meta: 'Active vs. Idle · 18m ago', tone: 'amber' },
  { severity: 'Warning', title: 'Login failures from new ASN (bot pattern)', meta: 'Fingerprinting · 1h ago', tone: 'amber' },
  { severity: 'Resolved', title: 'Funnel step “Started Form” recovered', meta: 'Auto-remediated by playbook · 3h ago', tone: 'emerald' },
] as const;

export const JOURNEYS = [
  { path: ['Login', 'Dashboard', 'Employees', 'Edit', 'SAVE_EMPLOYEE'], share: 34 },
  { path: ['Login', 'Search', 'Employee Profile', 'SAVE_EMPLOYEE'], share: 22 },
  { path: ['Login', 'Dashboard', 'Reports', 'Export CSV'], share: 17 },
  { path: ['Login', 'Payroll', 'Approve Run'], share: 14 },
  { path: ['Login', 'Dashboard', 'Idle > 15m', 'Session End'], share: 13 },
];

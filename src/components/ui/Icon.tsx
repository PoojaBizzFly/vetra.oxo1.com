import {
  Activity, MousePointerClick, PlayCircle, Flame, BrainCircuit, Filter, Timer, ShieldCheck, LayoutDashboard, WifiOff,
  BellRing, Workflow, Database, Users, Zap, LineChart, BarChart3, PieChart, GitBranch, Lock, KeyRound, Eye, Fingerprint,
  Globe, Server, Cloud, Code2, Terminal, Webhook, Layers, Gauge, Radar, Sparkles, Bot, Route, Target, Repeat, FileText,
  Search, Bug, Smartphone, Cpu, Network, Boxes, Building2, GraduationCap, Landmark, HeartPulse, ShoppingCart, Briefcase,
  Truck, Factory, Plane, Gamepad2, Tv, Megaphone, Scale, Home, Leaf, Shield, Headphones, CreditCard, Wallet, Hotel, Car,
  Stethoscope, BookOpen, Calendar, Clock, MessageSquare, Mail, Puzzle, Plug, Package, Rocket, Settings, Wrench, ScrollText,
  AlertTriangle, ClipboardCheck, UserCheck, Split, Hash, Braces, FlaskConical, Map, Compass, TrendingUp, Archive, HardDrive,
  Monitor, Share2, Link, Award, Banknote, School, Pill, Microscope, Shirt, Utensils, Ticket, Music, Newspaper, Vote, Recycle,
  Ship, Warehouse, Store, Handshake, BadgeCheck, MonitorSmartphone, CloudCog, DatabaseZap, ServerCog, Blocks, Container,
  Lightbulb, FileCode, ListChecks, SlidersHorizontal, Video, Hourglass, Building,
  type LucideIcon, type LucideProps,
} from 'lucide-react';

export const ICONS = {
  activity: Activity, click: MousePointerClick, replay: PlayCircle, flame: Flame, brain: BrainCircuit, filter: Filter,
  timer: Timer, shieldCheck: ShieldCheck, dashboard: LayoutDashboard, offline: WifiOff, bell: BellRing, workflow: Workflow,
  database: Database, users: Users, zap: Zap, lineChart: LineChart, barChart: BarChart3, pieChart: PieChart, branch: GitBranch,
  lock: Lock, key: KeyRound, eye: Eye, fingerprint: Fingerprint, globe: Globe, server: Server, cloud: Cloud, code: Code2,
  terminal: Terminal, webhook: Webhook, layers: Layers, gauge: Gauge, radar: Radar, sparkles: Sparkles, bot: Bot, route: Route,
  target: Target, repeat: Repeat, file: FileText, search: Search, bug: Bug, smartphone: Smartphone, cpu: Cpu, network: Network,
  boxes: Boxes, building: Building2, edu: GraduationCap, bank: Landmark, health: HeartPulse, cart: ShoppingCart, briefcase: Briefcase,
  truck: Truck, factory: Factory, plane: Plane, game: Gamepad2, tv: Tv, megaphone: Megaphone, scale: Scale, home: Home, leaf: Leaf,
  shield: Shield, headphones: Headphones, card: CreditCard, wallet: Wallet, hotel: Hotel, car: Car, stethoscope: Stethoscope,
  book: BookOpen, calendar: Calendar, clock: Clock, chat: MessageSquare, mail: Mail, puzzle: Puzzle, plug: Plug, package: Package,
  rocket: Rocket, settings: Settings, wrench: Wrench, scroll: ScrollText, alert: AlertTriangle, clipboard: ClipboardCheck,
  userCheck: UserCheck, split: Split, hash: Hash, braces: Braces, flask: FlaskConical, map: Map, compass: Compass, trend: TrendingUp,
  archive: Archive, disk: HardDrive, monitor: Monitor, share: Share2, link: Link, award: Award, banknote: Banknote, school: School,
  pill: Pill, microscope: Microscope, shirt: Shirt, food: Utensils, ticket: Ticket, music: Music, news: Newspaper, vote: Vote,
  recycle: Recycle, ship: Ship, warehouse: Warehouse, store: Store, handshake: Handshake, badge: BadgeCheck, devices: MonitorSmartphone,
  cloudCog: CloudCog, dbZap: DatabaseZap, serverCog: ServerCog, blocks: Blocks, container: Container, bulb: Lightbulb,
  fileCode: FileCode, checklist: ListChecks, sliders: SlidersHorizontal, video: Video, hourglass: Hourglass, office: Building,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = ICONS[name] ?? Sparkles;
  return <C {...props} />;
}

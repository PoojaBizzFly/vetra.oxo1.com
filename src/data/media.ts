/**
 * Curated, content-matched photography, self-hosted as HD WebP (no third-party image hosts at runtime).
 * Every consumer renders a gradient fallback, so a blocked asset never produces a broken image.
 */
/** Self-hosted HD WebP photo (1920px wide) in public/images. Sources are listed in scripts/image-sources.mjs. */
const local = (key: string) => `/images/${key}.webp`;

export const IMAGES = {
  // Software engineering & SDKs
  devDesk: local('devDesk'),
  codeScreen: local('codeScreen'),
  codeLaptop: local('codeLaptop'),
  laptopCode: local('laptopCode'),
  devDualMonitor: local('devDualMonitor'),
  codeEditor: local('codeEditor'),
  codeColor: local('codeColor'),
  devNight: local('devNight'),
  hackathon: local('hackathon'),
  codeDark: local('codeDark'),
  laptopCodeDesk: local('laptopCodeDesk'),
  devsOffice: local('devsOffice'),
  // Analytics & dashboards
  laptopDashboard: local('laptopDashboard'),
  dashboards: local('dashboards'),
  analyticsLaptop: local('analyticsLaptop'),
  reportReview: local('reportReview'),
  marketChart: local('marketChart'),
  typing: local('typing'),
  // Strategy & meetings
  meetingRoom: local('meetingRoom'),
  productWorkshop: local('productWorkshop'),
  teamWorkshop: local('teamWorkshop'),
  meetingLaptops: local('meetingLaptops'),
  meetingNotes: local('meetingNotes'),
  whiteboard: local('whiteboard'),
  teamWin: local('teamWin'),
  // Teams & offices
  teamWorking: local('teamWorking'),
  openOffice: local('openOffice'),
  startupOffice: local('startupOffice'),
  glassOffice: local('glassOffice'),
  modernOffice: local('modernOffice'),
  skyscrapers: local('skyscrapers'),
  diverseTeam: local('diverseTeam'),
  // Infrastructure & security
  networkCables: local('networkCables'),
  storage: local('storage'),
  circuit: local('circuit'),
  wireframes: local('wireframes'),
  securityLock: local('securityLock'),
  securityCode: local('securityCode'),
  // Education
  students: local('students'),
  lecture: local('lecture'),
  library: local('library'),
  onlineLearning: local('onlineLearning'),
  // Finance
  fintechPhone: local('fintechPhone'),
  financeLaptop: local('financeLaptop'),
  savings: local('savings'),
  cardReader: local('cardReader'),
  cardCheckout: local('cardCheckout'),
  blockchain: local('blockchain'),
  // Healthcare
  doctorPhone: local('doctorPhone'),
  lab: local('lab'),
  doctorPatient: local('doctorPatient'),
  clinician: local('clinician'),
  xray: local('xray'),
  // Retail & commerce
  clothingStore: local('clothingStore'),
  posPayment: local('posPayment'),
  openShop: local('openShop'),
  shoppingBags: local('shoppingBags'),
  tabletPos: local('tabletPos'),
  // Logistics & industry
  warehouse: local('warehouse'),
  port: local('port'),
  containers: local('containers'),
  manufacturing: local('manufacturing'),
  workshop: local('workshop'),
  engineering: local('engineering'),
  fieldCrew: local('fieldCrew'),
  electronics: local('electronics'),
  cars: local('cars'),
  powerLines: local('powerLines'),
  solar: local('solar'),
  // People, HR & services (Indian professionals)
  hrLeader: local('hrLeader'),
  handshake: local('handshake'),
  tabletUser: local('tabletUser'),
  support: local('support'),
  phoneApps: local('phoneApps'),
  signing: local('signing'),
  // Other verticals
  gaming: local('gaming'),
  airplane: local('airplane'),
  resort: local('resort'),
  newspapers: local('newspapers'),
  houseKeys: local('houseKeys'),
  community: local('community'),
  // Indian professionals & workplaces
  indianCoworkers: local('indianCoworkers'),
  indianTeamMeeting: local('indianTeamMeeting'),
  indianDeveloper: local('indianDeveloper'),
  indianEngineer: local('indianEngineer'),
  indianExecutive: local('indianExecutive'),
  indianManagerCall: local('indianManagerCall'),
  indianAnalyst: local('indianAnalyst'),
  indianSupport: local('indianSupport'),
  dataCenter: local('dataCenter'),
  supportCall: local('supportCall'),
  indianStudents: local('indianStudents'),
  indianRetail: local('indianRetail'),
  indianPresenter: local('indianPresenter'),
  indianStrategy: local('indianStrategy'),
  indianStandup: local('indianStandup'),
  indianWhiteboard: local('indianWhiteboard'),
  indianTeamTable: local('indianTeamTable'),
  indianReview: local('indianReview'),
  indianOfficeTeam: local('indianOfficeTeam'),
  indianRemote: local('indianRemote'),
  indianFreelancer: local('indianFreelancer'),
  indianLeader: local('indianLeader'),
  indianLaptopPro: local('indianLaptopPro'),
} as const;

export type ImageKey = keyof typeof IMAGES;
export const IMAGE_LIST = Object.values(IMAGES);

const img = (keys: ImageKey[]) => keys.map((k) => IMAGES[k]);
const at = <T,>(list: T[], seed: number) => list[seed % list.length];

/** One hero photo per industry / use case, keyed by solution slug. */
const SOLUTION_IMAGE: Record<string, ImageKey> = {
  'saas-platforms': 'analyticsLaptop', 'developer-tools': 'indianDeveloper', 'cybersecurity-vendors': 'indianPresenter',
  'ai-and-ml-products': 'circuit', marketplaces: 'shoppingBags', gaming: 'gaming', 'media-and-streaming': 'phoneApps',
  telecommunications: 'indianManagerCall', fintech: 'fintechPhone', banking: 'financeLaptop', insurance: 'signing',
  'wealth-management': 'marketChart', 'payments-and-lending': 'cardReader', 'crypto-and-web3': 'blockchain',
  healthcare: 'doctorPatient', telemedicine: 'doctorPhone', 'pharma-and-biotech': 'lab', 'clinical-research': 'xray',
  'health-insurance-payers': 'clinician', 'e-commerce': 'cardCheckout', 'retail-and-omnichannel': 'tabletPos',
  'fashion-and-apparel': 'clothingStore', 'food-delivery': 'openShop', 'travel-and-hospitality': 'resort',
  'ticketing-and-events': 'hackathon', 'edtech-and-lms-systems': 'onlineLearning', 'higher-education': 'library',
  'government-and-public-sector': 'skyscrapers', 'non-profits': 'community', 'news-and-publishing': 'newspapers',
  logistics: 'warehouse', manufacturing: 'manufacturing', automotive: 'cars', 'energy-and-utilities': 'solar',
  'real-estate-and-proptech': 'houseKeys', 'aviation-and-airlines': 'airplane',
  'mobile-app-engagement': 'indianAnalyst', 'call-center-performance': 'support', 'checkout-optimization': 'laptopDashboard',
  'fraud-detection': 'indianReview', 'hr-and-payroll-systems': 'hrLeader', 'employee-onboarding': 'indianLeader',
  'training-and-certification-tracking': 'indianStudents', 'erp-usage-analytics': 'reportReview',
  'operational-dashboards': 'indianWhiteboard', 'pricing-page-optimization': 'indianStrategy', 'loyalty-program-analytics': 'posPayment',
};

/** Supporting photos per solution group, so secondary slots stay on-topic too. */
const GROUP_IMAGES: Record<string, ImageKey[]> = {
  Technology: ['devsOffice', 'analyticsLaptop', 'startupOffice', 'devDualMonitor'],
  'Financial Services': ['financeLaptop', 'fintechPhone', 'marketChart', 'savings', 'cardReader'],
  'Healthcare & Life Sciences': ['doctorPhone', 'doctorPatient', 'lab', 'clinician', 'xray'],
  Commerce: ['tabletPos', 'shoppingBags', 'posPayment', 'clothingStore', 'cardCheckout'],
  'Public & Education': ['students', 'lecture', 'library', 'onlineLearning'],
  Industrial: ['warehouse', 'manufacturing', 'port', 'containers', 'fieldCrew', 'engineering'],
  'Product & Growth': ['productWorkshop', 'analyticsLaptop', 'laptopDashboard', 'whiteboard', 'startupOffice'],
  'Workforce & HR': ['hrLeader', 'handshake', 'teamWorking', 'openOffice', 'tabletUser'],
  'Security & Compliance': ['securityLock', 'securityCode', 'networkCables', 'signing'],
  Operations: ['dashboards', 'networkCables', 'devDualMonitor', 'meetingRoom', 'engineering'],
  'Customer Experience': ['support', 'phoneApps', 'shoppingBags', 'tabletPos', 'diverseTeam'],
};

const FEATURE_IMAGES: Record<string, ImageKey[]> = {
  Capture: ['devDesk', 'codeLaptop', 'phoneApps', 'typing'],
  Analyze: ['dashboards', 'laptopDashboard', 'analyticsLaptop', 'reportReview'],
  'AI Intelligence': ['circuit', 'analyticsLaptop', 'whiteboard', 'dashboards'],
  Automate: ['devDualMonitor', 'engineering', 'whiteboard', 'teamWorkshop'],
  'Govern & Secure': ['securityLock', 'securityCode', 'signing', 'networkCables'],
  Platform: ['networkCables', 'storage', 'devsOffice', 'wireframes'],
};

const INTEGRATION_IMAGES: Record<string, ImageKey[]> = {
  'Frontend SDK': ['codeScreen', 'laptopCodeDesk', 'codeColor', 'wireframes'],
  'Backend SDK': ['codeEditor', 'devNight', 'codeDark', 'devDualMonitor'],
  'Mobile SDK': ['phoneApps', 'tabletUser', 'laptopCode'],
  'Database & Warehouse': ['storage', 'networkCables', 'dashboards'],
  'Cloud & Infra': ['networkCables', 'circuit', 'storage'],
  Collaboration: ['teamWorking', 'meetingLaptops', 'openOffice'],
  'Auth & Identity': ['securityLock', 'securityCode', 'laptopCode'],
  'CRM & Marketing': ['meetingRoom', 'diverseTeam', 'analyticsLaptop'],
  'Data Pipelines': ['dashboards', 'storage', 'devDualMonitor'],
};

const DOC_IMAGES: Record<string, ImageKey[]> = {
  'Getting Started': ['laptopCode', 'devDesk'],
  'SDK Guides': ['codeLaptop', 'laptopCodeDesk', 'codeEditor'],
  'API Reference': ['codeScreen', 'codeDark'],
  'Core Concepts': ['whiteboard', 'wireframes'],
  'Guides & Tutorials': ['devDualMonitor', 'onlineLearning', 'typing'],
  'Error Codes': ['devNight', 'codeColor'],
  Changelog: ['devsOffice', 'hackathon'],
  'Engineering Blog': ['hackathon', 'networkCables', 'startupOffice', 'storage'],
};

export const solutionImages = (slug: string, group: string, seed: number): string[] => {
  const pool = GROUP_IMAGES[group] ?? ['analyticsLaptop', 'meetingRoom'];
  const hero = SOLUTION_IMAGE[slug] ?? at(pool, seed);
  return img([hero, ...pool.filter((k) => k !== hero)]);
};
/** The dedicated hero photo for a solution, or undefined when it has none (no shared fallbacks, so photos never repeat). */
export const solutionHeroImage = (slug: string): string | undefined => (SOLUTION_IMAGE[slug] ? IMAGES[SOLUTION_IMAGE[slug]] : undefined);

export const featureImages = (category: string, seed: number): string[] => {
  const pool = FEATURE_IMAGES[category] ?? ['dashboards'];
  return img([...pool.slice(seed % pool.length), ...pool.slice(0, seed % pool.length)]);
};
export const integrationImages = (category: string, seed: number): string[] => {
  const pool = INTEGRATION_IMAGES[category] ?? ['codeScreen'];
  return img([...pool.slice(seed % pool.length), ...pool.slice(0, seed % pool.length)]);
};
export const docImages = (section: string, seed: number): string[] => {
  const pool = DOC_IMAGES[section] ?? ['laptopCode'];
  return img([...pool.slice(seed % pool.length), ...pool.slice(0, seed % pool.length)]);
};
/** One dedicated photo per case study, distinct from every solution, hub and core-page image. */
const CASE_IMAGES: ImageKey[] = [
  'indianCoworkers', 'indianTeamTable', 'indianStandup', 'indianLaptopPro', 'indianRemote', 'indianFreelancer',
  'indianOfficeTeam', 'indianExecutive', 'indianRetail', 'indianEngineer', 'diverseTeam', 'meetingNotes',
  'teamWorkshop', 'tabletUser', 'openOffice', 'typing', 'lecture', 'savings',
];
export const imageForCaseStudy = (index: number) => IMAGES[CASE_IMAGES[index % CASE_IMAGES.length]];

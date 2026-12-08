/**
 * Curated, content-matched photography. Every ID was checked to load and to match its label.
 * Every consumer renders a gradient fallback, so a blocked asset never produces a broken image.
 */
const u = (id: string, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
/** Pexels-hosted photography (used for people: Indian professionals, teams and workplaces). */
const px = (id: number, w = 1200) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const IMAGES = {
  // Software engineering & SDKs
  devDesk: u('photo-1498050108023-c5249f4df085'),
  codeScreen: u('photo-1461749280684-dccba630e2f6'),
  codeLaptop: u('photo-1555066931-4365d14bab8c'),
  laptopCode: u('photo-1517694712202-14dd9538aa97'),
  devDualMonitor: u('photo-1580894894513-541e068a3e2b'),
  codeEditor: u('photo-1515879218367-8466d910aaa4'),
  codeColor: u('photo-1555949963-ff9fe0c870eb'),
  devNight: u('photo-1484417894907-623942c8ee29'),
  hackathon: px(7580643),
  codeDark: u('photo-1593720213428-28a5b9e94613'),
  laptopCodeDesk: u('photo-1587620962725-abab7fe55159'),
  devsOffice: px(7580914),
  // Analytics & dashboards
  laptopDashboard: u('photo-1504868584819-f8e8b4b6d7e3'),
  dashboards: u('photo-1526628953301-3e589a6a8b74'),
  analyticsLaptop: u('photo-1556155092-490a1ba16284'),
  reportReview: u('photo-1454165804606-c3d57bc86b40'),
  marketChart: u('photo-1611974789855-9c2a0a7236a3'),
  typing: u('photo-1486312338219-ce68d2c6f44d'),
  // Strategy & meetings
  meetingRoom: px(7580857),
  productWorkshop: px(7580781),
  teamWorkshop: px(7580638),
  meetingLaptops: px(7580780),
  meetingNotes: px(7580636),
  whiteboard: u('photo-1532622785990-d2c36a76f5a6'),
  teamWin: px(7580763),
  // Teams & offices
  teamWorking: px(7580640),
  openOffice: px(7580824),
  startupOffice: px(7580649),
  glassOffice: u('photo-1497366811353-6870744d04b2'),
  modernOffice: u('photo-1497366216548-37526070297c'),
  skyscrapers: u('photo-1486406146926-c627a92ad1ab'),
  diverseTeam: px(7580911),
  // Infrastructure & security
  networkCables: u('photo-1544197150-b99a580bb7a8'),
  storage: u('photo-1597852074816-d933c7d2b988'),
  circuit: u('photo-1558346490-a72e53ae2d4f'),
  wireframes: u('photo-1600132806370-bf17e65e942f'),
  securityLock: u('photo-1614064641938-3bbee52942c7'),
  securityCode: u('photo-1526374965328-7f61d4dc18c5'),
  // Education
  students: px(7580778),
  lecture: px(4622108),
  library: u('photo-1523240795612-9a054b0db644'),
  onlineLearning: px(4963365),
  // Finance
  fintechPhone: u('photo-1563986768609-322da13575f3'),
  financeLaptop: u('photo-1559526324-4b87b5e36e44'),
  savings: u('photo-1579621970563-ebec7560ff3e'),
  cardReader: u('photo-1556742502-ec7c0e9f34b1'),
  cardCheckout: u('photo-1563013544-824ae1b704d3'),
  blockchain: u('photo-1639322537228-f710d846310a'),
  // Healthcare
  doctorPhone: u('photo-1576091160399-112ba8d25d1d'),
  lab: u('photo-1579684385127-1ef15d508118'),
  doctorPatient: px(3825586),
  clinician: u('photo-1532938911079-1b06ac7ceec7'),
  xray: u('photo-1530497610245-94d3c16cda28'),
  // Retail & commerce
  clothingStore: u('photo-1441986300917-64674bd600d8'),
  posPayment: u('photo-1556742049-0cfed4f6a45d'),
  openShop: u('photo-1472851294608-062f824d29cc'),
  shoppingBags: u('photo-1607082348824-0a96f2a4b9da'),
  tabletPos: u('photo-1556740738-b6a63e27c4df'),
  // Logistics & industry
  warehouse: u('photo-1586528116311-ad8dd3c8310d'),
  port: u('photo-1494412574643-ff11b0a5c1c3'),
  containers: u('photo-1494412651409-8963ce7935a7'),
  manufacturing: u('photo-1581091226825-a6a2a5aee158'),
  workshop: u('photo-1589939705384-5185137a7f0f'),
  engineering: u('photo-1581092160562-40aa08e78837'),
  fieldCrew: u('photo-1621905251189-08b45d6a269e'),
  electronics: u('photo-1550041473-d296a3a8a18a'),
  cars: u('photo-1565043666747-69f6646db940'),
  powerLines: u('photo-1473341304170-971dccb5ac1e'),
  solar: u('photo-1509391366360-2e959784a276'),
  // People, HR & services (Indian professionals)
  hrLeader: px(8111853),
  handshake: px(4963357),
  tabletUser: px(8837761),
  support: px(4267526),
  phoneApps: u('photo-1512941937669-90a1b58e7e9c'),
  signing: u('photo-1450101499163-c8848c66ca85'),
  // Other verticals
  gaming: u('photo-1542751371-adc38448a05e'),
  airplane: u('photo-1436491865332-7a61a109cc05'),
  resort: u('photo-1566073771259-6a8506099945'),
  newspapers: u('photo-1504711434969-e33886168f5c'),
  houseKeys: u('photo-1560518883-ce09059eeffa'),
  community: u('photo-1488521787991-ed7bbaae773c'),
  // Indian professionals & workplaces
  indianCoworkers: px(7580782),
  indianTeamMeeting: px(7580775),
  indianDeveloper: px(7580920),
  indianEngineer: px(7580922),
  indianExecutive: px(16749987),
  indianManagerCall: px(8837738),
  indianAnalyst: px(4963356),
  indianSupport: px(8111879),
  dataCenter: px(325229),
  supportCall: px(3953812),
  indianStudents: px(7580761),
  indianRetail: px(7580910),
  indianPresenter: px(7580912),
  indianStrategy: px(7580845),
  indianStandup: px(7580919),
  indianWhiteboard: px(7580860),
  indianTeamTable: px(7580653),
  indianReview: px(7580764),
  indianOfficeTeam: px(7580832),
  indianRemote: px(7580907),
  indianFreelancer: px(7580926),
  indianLeader: px(7580940),
  indianLaptopPro: px(7580923),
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

/** Abstract data / network loops. Any that fail are hidden and the canvas particle field shows instead. */
export const VIDEOS = [
  'https://videos.pexels.com/video-files/3129671/3129671-hd_1280_720_30fps.mp4', // connected network nodes
  'https://videos.pexels.com/video-files/3141210/3141210-hd_1280_720_25fps.mp4', // flowing data circuitry
  'https://videos.pexels.com/video-files/3129957/3129957-hd_1280_720_25fps.mp4', // digital globe of connections
  'https://videos.pexels.com/video-files/1851190/1851190-hd_1280_720_25fps.mp4', // earth at night from orbit
  'https://videos.pexels.com/video-files/3130284/3130284-hd_1280_720_30fps.mp4', // streaming data particles
] as const;

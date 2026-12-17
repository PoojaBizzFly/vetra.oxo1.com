/**
 * Fair Price Guarantee: lifetime discounts by primary country, for /pricing/fair-price-guarantee.
 *
 * This table IS the datasheet the policy refers to: each country's discount is assigned directly here
 * (there are no automatic GDP bands). GDP per capita is in current US$ from the World Bank; `null` means the
 * World Bank publishes no current figure for that country ("Undefined" on the page). Country names follow the
 * World Bank's spelling; ALIASES lets visitors find them by everyday names (UK, USA, South Korea…).
 *
 * To change a country's discount, edit its row. To add one: `Name|ISO3|GDP or -|discount`.
 */

export const DISCOUNT_LEVELS = [90, 75, 50, 25, 0] as const;
export type DiscountLevel = (typeof DISCOUNT_LEVELS)[number];

export interface CountryRow {
  name: string;
  /** ISO 3166-1 alpha-3 (World Bank code; Kosovo XKX, Channel Islands CHI). */
  code: string;
  /** GDP per capita, current US$; null when the World Bank has no current figure. */
  gdp: number | null;
  discount: DiscountLevel;
}

export const GDP_SOURCE = {
  publisher: 'World Bank',
  indicator: 'NY.GDP.PCAP.CD',
  label: 'GDP per capita (current US$)',
  url: 'https://data.worldbank.org/indicator/NY.GDP.PCAP.CD',
};

export const SUPPORT_EMAIL = 'support@vetra.oxo1.com';

/** Name|Code|GDP per capita (US$, "-" = undefined)|Lifetime discount %. Ordered by GDP per capita. */
const RAW = `Burundi|BDI|221|90
Afghanistan|AFG|369|90
Somalia|SOM|447|90
Central African Republic|CAF|461|90
Sierra Leone|SLE|480|90
Mozambique|MOZ|492|90
Madagascar|MDG|501|90
Congo, Dem. Rep.|COD|577|90
Niger|NER|591|90
Malawi|MWI|635|90
Liberia|LBR|676|90
Chad|TCD|686|90
Sudan|SDN|752|90
Gambia, The|GMB|772|90
Guinea-Bissau|GNB|795|90
Rwanda|RWA|822|90
Mali|MLI|874|90
Uganda|UGA|884|90
Burkina Faso|BFA|893|90
Tajikistan|TJK|897|90
Ethiopia|ETH|925|90
Togo|TGO|973|90
Lesotho|LSO|1094|90
Tanzania|TZA|1099|90
Zambia|ZMB|1137|90
Guinea|GIN|1189|90
Nepal|NPL|1208|90
Myanmar|MMR|1210|90
Kyrgyz Republic|KGZ|1277|90
Benin|BEN|1319|90
Pakistan|PAK|1505|75
Comoros|COM|1577|90
Kiribati|KIR|1606|90
Cambodia|KHM|1625|90
Senegal|SEN|1637|90
Cameroon|CMR|1667|90
Zimbabwe|ZWE|1774|90
Haiti|HTI|1830|90
Angola|AGO|1954|90
Uzbekistan|UZB|1983|90
Nicaragua|NIC|2046|90
Nigeria|NGA|2066|90
Kenya|KEN|2082|90
Mauritania|MRT|2166|90
India|IND|2257|75
Congo, Rep.|COG|2290|90
Solomon Islands|SLB|2305|90
Sao Tome and Principe|STP|2361|90
Ghana|GHA|2363|90
Bangladesh|BGD|2458|75
Lao PDR|LAO|2536|90
Cote d'Ivoire|CIV|2549|90
Papua New Guinea|PNG|2673|90
Timor-Leste|TLS|2741|90
Honduras|HND|2772|90
Vanuatu|VUT|2997|90
Djibouti|DJI|3150|90
Bhutan|BTN|3266|90
Cabo Verde|CPV|3293|90
Bolivia|BOL|3345|90
Philippines|PHL|3461|75
Micronesia, Fed. Sts.|FSM|3571|90
West Bank and Gaza|PSE|3664|90
Algeria|DZA|3691|90
Egypt, Arab Rep.|EGY|3699|90
Vietnam|VNM|3756|75
Morocco|MAR|3795|75
Tunisia|TUN|3807|90
Samoa|WSM|3857|90
Eswatini|SWZ|3978|90
Sri Lanka|LKA|4014|75
Iran, Islamic Rep.|IRN|4091|90
Jordan|JOR|4103|90
Lebanon|LBN|4136|90
Indonesia|IDN|4333|75
Tonga|TON|4426|90
El Salvador|SLV|4551|90
Mongolia|MNG|4566|90
Fiji|FJI|4647|90
Iraq|IRQ|4775|90
Ukraine|UKR|4836|75
Namibia|NAM|4866|90
Suriname|SUR|4869|90
Armenia|ARM|4967|90
Georgia|GEO|5023|90
Guatemala|GTM|5026|90
Jamaica|JAM|5184|90
Moldova|MDA|5231|90
Kosovo|XKX|5270|90
Azerbaijan|AZE|5388|90
Tuvalu|TUV|5632|90
Paraguay|PRY|5891|90
Ecuador|ECU|5965|90
Colombia|COL|6104|75
Marshall Islands|MHL|6172|90
Belize|BLZ|6228|90
Libya|LBY|6357|90
Albania|ALB|6493|90
Peru|PER|6622|75
North Macedonia|MKD|6695|90
Botswana|BWA|6805|90
South Africa|ZAF|7055|75
Thailand|THA|7066|75
Bosnia and Herzegovina|BIH|7143|90
Belarus|BLR|7302|90
Equatorial Guinea|GNQ|7507|90
Brazil|BRA|7507|75
Dominica|DMA|7653|90
Dominican Republic|DOM|8477|90
Gabon|GAB|8635|90
St. Vincent and the Grenadines|VCT|8666|90
Grenada|GRD|9011|90
Mauritius|MUS|9106|75
Serbia|SRB|9230|90
St. Lucia|LCA|9414|90
Montenegro|MNE|9466|50
Turkiye|TUR|9661|75
Guyana|GUY|9999|75
Mexico|MEX|10046|75
Maldives|MDV|10366|75
Kazakhstan|KAZ|10374|75
Argentina|ARG|10636|75
Nauru|NRU|10648|75
Malaysia|MYS|11109|75
Palau|PLW|12084|75
Russian Federation|RUS|12195|75
Bulgaria|BGR|12221|75
Costa Rica|CRI|12472|75
China|CHN|12556|75
Panama|PAN|14618|75
Seychelles|SYC|14653|75
Romania|ROU|14858|75
American Samoa|ASM|15743|75
Antigua and Barbuda|ATG|15781|75
Trinidad and Tobago|TTO|16033|50
Chile|CHL|16265|50
Barbados|BRB|17225|50
Uruguay|URY|17313|50
Croatia|HRV|17685|50
Curacao|CUW|17718|50
Poland|POL|18000|25
St. Kitts and Nevis|KNA|18083|50
Hungary|HUN|18728|50
Oman|OMN|19509|50
French Polynesia|PYF|19915|50
Greece|GRC|20193|50
Turks and Caicos Islands|TCA|20909|50
Latvia|LVA|21148|50
Slovak Republic|SVK|21392|50
Saudi Arabia|SAU|23186|25
Lithuania|LTU|23723|25
Portugal|PRT|24568|25
Bahrain|BHR|26563|25
Czechia|CZE|26821|25
Bahamas, The|BHS|27478|25
Estonia|EST|27944|25
Slovenia|SVN|29291|25
Aruba|ABW|29342|25
Spain|ESP|30104|25
Brunei Darussalam|BRN|31449|25
Cyprus|CYP|31552|25
Puerto Rico|PRI|32641|25
Malta|MLT|33487|25
Korea, Rep.|KOR|34998|25
Italy|ITA|35657|25
Guam|GUM|35905|25
New Caledonia|NCL|37160|25
Japan|JPN|39313|25
Andorra|AND|42137|0
France|FRA|43659|0
Macao SAR, China|MAC|43874|0
United Arab Emirates|ARE|44316|0
United Kingdom|GBR|46510|0
New Zealand|NZL|48781|0
Hong Kong SAR, China|HKG|49801|0
Germany|DEU|51204|0
Belgium|BEL|51247|0
Canada|CAN|51988|0
Israel|ISR|52171|0
Austria|AUT|53638|0
Finland|FIN|53655|0
Netherlands|NLD|57768|0
Australia|AUS|60443|0
Sweden|SWE|61029|0
Qatar|QAT|66838|0
Denmark|DNK|68008|0
Iceland|ISL|68728|0
Faroe Islands|FRO|69010|0
United States|USA|70249|0
Singapore|SGP|72794|0
Cayman Islands|CYM|86569|0
Norway|NOR|89154|0
Switzerland|CHE|91992|0
Ireland|IRL|100172|0
Bermuda|BMU|114090|0
Luxembourg|LUX|133590|0
Monaco|MCO|234315|0
Channel Islands|CHI|-|25
Cuba|CUB|-|90
Eritrea|ERI|-|90
Gibraltar|GIB|-|50
Greenland|GRL|-|25
Isle of Man|IMN|-|25
Kuwait|KWT|-|25
Liechtenstein|LIE|-|0
St. Martin (French part)|MAF|-|25
Northern Mariana Islands|MNP|-|25
Korea, Dem. People's Rep.|PRK|-|90
San Marino|SMR|-|0
Sint Maarten (Dutch part)|SXM|-|25
Syrian Arab Republic|SYR|-|75
Turkmenistan|TKM|-|75
Venezuela, RB|VEN|-|90
British Virgin Islands|VGB|-|0
Virgin Islands (U.S.)|VIR|-|0
Yemen, Rep.|YEM|-|25`;

export const COUNTRIES: CountryRow[] = RAW.split('\n').map((line) => {
  const [name, code, gdp, discount] = line.split('|');
  return { name, code, gdp: gdp === '-' ? null : Number(gdp), discount: Number(discount) as DiscountLevel };
});

/** Everyday names and spellings, so a search for "UK" or "South Korea" finds the World Bank row. */
const ALIASES: Record<string, string> = {
  GBR: 'uk britain great britain england scotland wales northern ireland',
  USA: 'us usa america united states of america',
  ARE: 'uae emirates dubai abu dhabi',
  KOR: 'south korea korea',
  PRK: 'north korea',
  RUS: 'russia',
  TUR: 'turkey türkiye',
  EGY: 'egypt',
  IRN: 'iran',
  LAO: 'laos',
  SYR: 'syria',
  VEN: 'venezuela',
  YEM: 'yemen',
  GMB: 'gambia',
  BHS: 'bahamas',
  COD: 'drc democratic republic of the congo congo kinshasa',
  COG: 'republic of the congo congo brazzaville',
  CIV: "ivory coast côte d'ivoire",
  CZE: 'czech republic',
  SVK: 'slovakia',
  KGZ: 'kyrgyzstan',
  MKD: 'macedonia',
  SWZ: 'swaziland',
  CPV: 'cape verde',
  FSM: 'micronesia',
  PSE: 'palestine',
  MAC: 'macau macao',
  HKG: 'hong kong',
  BRN: 'brunei',
  TLS: 'east timor',
  CUW: 'curaçao',
  STP: 'são tomé',
  KNA: 'saint kitts',
  LCA: 'saint lucia',
  VCT: 'saint vincent',
  MAF: 'saint martin',
  VIR: 'us virgin islands',
  VGB: 'bvi',
  CHI: 'jersey guernsey',
  MMR: 'burma',
};

/** Lower-case text a search matches against: name, code and aliases. */
export const searchText = (c: CountryRow) => `${c.name} ${c.code} ${ALIASES[c.code] ?? ''}`.toLowerCase();

export const countByLevel = (level: DiscountLevel) => COUNTRIES.filter((c) => c.discount === level).length;

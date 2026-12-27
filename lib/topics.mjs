// Canonical 16-topic umbrella taxonomy for H Heuristics Digital Reports.
// Maps granular topic tags, titles, and keywords (English & Chinese) into
// 2-3 authoritative umbrella topics so the library never fragments.

export const CANONICAL_TOPICS = [
  'Clean Economic Convergence',
  'Clean Energy & Electrification',
  'Digital Economy & Infrastructure',
  'Digital Finance & FinTech',
  'Development Finance & Capital',
  'Technology & AI Economics',
  'Climate & Environmental Economics',
  'Global Development & Emerging Markets',
  'Industrialization & Trade',
  'Urbanization & Physical Infrastructure',
  'Water, Food & Agriculture',
  'Human Capital & Public Health',
  'Demography & Population',
  'Macroeconomics & Fiscal Policy',
  'Institutions, Governance & Policy',
  'Systemic Risk & Resilience',
];

const CANONICAL_SET = new Set(CANONICAL_TOPICS);

// Weighted regex rules evaluated against raw topics (weight 3), title/subtitle (weight 2), and keywords (weight 1).
const RULES = [
  {
    topic: 'Clean Economic Convergence',
    rx: /\b(clean economic convergence|clean convergence|sustainable economic convergence|sustainable convergence|green economic convergence|economic convergence|convergence|leapfrog|catch-?up growth|clean transition|green transition)\b|清洁经济趋同|可持续经济趋同|经济趋同/i,
  },
  {
    topic: 'Clean Energy & Electrification',
    rx: /\b(clean energy|electrification|solar|wind|renewable|battery|energy storage|grid|microgrid|clean cooking|energy access|decarbonization|power sector|electricity|geothermal|nuclear|hydrogen|bioenergy|energy transition|fuel)\b|清洁能源|电气化|可再生能源|太阳能|储能|能源接入|清洁烹饪/i,
  },
  {
    topic: 'Digital Economy & Infrastructure',
    rx: /\b(digital infrastructure|digital public infrastructure|dpi|broadband|connectivity|telecom|5g|fiber|subsea|data center|cloud computing|digital economy|digital economics|digital transformation|digital modernization|digital inclusion|digital network|digital access|digital competitiveness|digital structural|digital development|internet|e-?government|smart cit)\b|数字基础设施|数字经济|宽带|互联互通/i,
  },
  {
    topic: 'Digital Finance & FinTech',
    rx: /\b(digital finance|fintech|digital banking|neobank|digital payment|mobile money|instant payment|upi|pix|digital credit|digital financial|financial inclusion|digital asset|crypto|cbdc|stablecoin|tokenized|open banking|paygo|remittance)\b|数字金融|金融科技|普惠金融|数字支付/i,
  },
  {
    topic: 'Development Finance & Capital',
    rx: /\b(development finance|clean development finance|blended finance|clean finance|infrastructure finance|capital formation|capital markets|sovereign debt|mdb|multilateral|fdi|foreign direct investment|investment|wacc|green bond|project finance|climate finance|concessional|private capital|financial markets|venture|banking|credit)\b|发展融资|混合融资|绿色金融|国际投资|资本动员/i,
  },
  {
    topic: 'Technology & AI Economics',
    rx: /\b(artificial intelligence|\bai\b|machine learning|automation|technology diffusion|knowledge diffusion|innovation adoption|innovation diffusion|innovation economics|technology absorption|technological convergence|frontier tech|semiconductor|compute|r&d|research and development|software|productivity|digitalization|robotics|biotech)\b|人工智能|技术扩散|创新扩散|知识扩散|技术创新/i,
  },
  {
    topic: 'Climate & Environmental Economics',
    rx: /\b(climate|adaptation|mitigation|carbon|emission|pollution|air quality|pm2\.5|extreme heat|cooling|survivability|environmental|biodiversity|ecology|circular economy|waste|nature|deforestation|warming|net-?zero|sustainability|green development)\b|气候|环境|污染|适应|减排|循环经济/i,
  },
  {
    topic: 'Global Development & Emerging Markets',
    rx: /\b(global development|development economics|emerging markets|emerging economies|developing economies|developing countries|global south|poverty|living standards|human development|fragile|vulnerable economies|africa|asia|latin america|india|brazil|preventive development|development multiplier|development optimization|essential access|global outlook|21st century|through 2100|through 2050)\b|全球发展|发展经济学|新兴市场|全球南方|减贫|发展转型/i,
  },
  {
    topic: 'Industrialization & Trade',
    rx: /\b(industrialization|industrial|manufacturing|supply chain|critical mineral|mining|trade|export|tariff|competitiveness|structural transformation|value chain|factory|steel|cement|chemical|logistics|freight|corridor|commodity)\b|工业化|制造业|供应链|贸易|关键矿产/i,
  },
  {
    topic: 'Urbanization & Physical Infrastructure',
    rx: /\b(urban|city|cities|housing|transport|transportation|transit|rail|road|port|aviation|shipping|two-? and three-?wheeler|electric vehicle|\bev\b|mobility|cold-?chain|physical infrastructure|universal basic infrastructure|construction|real estate|infrastructure development)\b|城市|交通|住房|基础设施|冷链/i,
  },
  {
    topic: 'Water, Food & Agriculture',
    rx: /\b(water|wastewater|sanitation|desalination|agriculture|agricultural|farming|food security|nutrition|crop|irrigation|fisheries|forestry|land use|bio-?economy|fertilizer|drought)\b|水安全|农业|粮食|营养|水资源/i,
  },
  {
    topic: 'Human Capital & Public Health',
    rx: /\b(human capital|public health|health|disease|malaria|tuberculosis|healthcare|mortality|life expectancy|education|schooling|skills|labor|labour|employment|wages|cognitive|biological|gender|inequality|welfare|social protection|human exposure)\b|人力资本|公共卫生|健康|教育|就业|不平等/i,
  },
  {
    topic: 'Demography & Population',
    rx: /\b(demograph|population|fertility|aging|ageing|migration|diaspora|caucasian|european population|african majority|ethnic|longevity|birth rate|urbanization rate|generational)\b|人口|老龄化|生育率|移民/i,
  },
  {
    topic: 'Macroeconomics & Fiscal Policy',
    rx: /\b(macroeconom|fiscal|monetary|inflation|gdp|growth|recession|central bank|tax|budget|public finance|debt sustainability|balance of payments|currency|exchange rate|long-?term outlook|economic growth|business cycle)\b|宏观经济|财政|货币政策|经济增长/i,
  },
  {
    topic: 'Institutions, Governance & Policy',
    rx: /\b(institution|governance|policy|regulation|regulatory|state capacity|rule of law|antitrust|competition policy|geopolitic|litigation|legal|democracy|sovereignty|public sector|corruption|industrial policy|reform|standards)\b|制度|治理|政策|监管|地缘政治/i,
  },
  {
    topic: 'Systemic Risk & Resilience',
    rx: /\b(systemic risk|polycrisis|resilience|shock|cascade|cascading|catastroph|existential|security|defense|crisis|disruption|cybersecurity|outage|stress test|vulnerability|exposure reduction|tail risk)\b|系统性风险|多重危机|韧性|安全/i,
  },
];

/**
 * Normalize a report's topics to 2-3 canonical umbrella topics.
 * Preserves any exact canonical topics already present, then scores
 * raw topics (3x), title/subtitle (2x), and keywords (1x).
 */
export function normalizeTopics(record, maxTopics = 3) {
  const rawTopics = Array.isArray(record.topics) ? record.topics.map((t) => String(t).trim()).filter(Boolean) : [];
  const rawTopicsStr = rawTopics.join(' | ');
  const titleStr = [record.title, record.subtitle, record.dek].filter(Boolean).join(' | ');
  const kwStr = Array.isArray(record.keywords) ? record.keywords.join(' | ') : '';

  const scores = new Map();
  for (const t of CANONICAL_TOPICS) scores.set(t, 0);

  // Boost exact canonical matches already listed on the report
  for (const t of rawTopics) {
    if (CANONICAL_SET.has(t)) {
      scores.set(t, (scores.get(t) || 0) + 10);
    }
  }

  for (const rule of RULES) {
    let s = 0;
    if (rawTopicsStr && rule.rx.test(rawTopicsStr)) s += 5;
    if (titleStr && rule.rx.test(titleStr)) s += 4;
    if (kwStr && rule.rx.test(kwStr)) s += 1;
    if (s > 0) scores.set(rule.topic, (scores.get(rule.topic) || 0) + s);
  }

  const ranked = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1] || CANONICAL_TOPICS.indexOf(a[0]) - CANONICAL_TOPICS.indexOf(b[0]));

  const picked = ranked.slice(0, maxTopics).map(([topic]) => topic);

  // Guarantee at least 2 umbrella topics per report
  if (picked.length === 0) {
    return ['Global Development & Emerging Markets', 'Macroeconomics & Fiscal Policy'];
  }
  if (picked.length === 1) {
    const fallback =
      picked[0] === 'Global Development & Emerging Markets'
        ? 'Clean Economic Convergence'
        : 'Global Development & Emerging Markets';
    picked.push(fallback);
  }
  return picked;
}

import Parser from "rss-parser";
import { createHash } from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

const _thisFile = fileURLToPath(import.meta.url);
const _thisDir = dirname(_thisFile);
const DATA_DIR = _thisDir.includes("/dist")
  ? resolve(_thisDir, "..", "data")
  : resolve(_thisDir, "..", "..", "data");

const NEWS_FILE = resolve(DATA_DIR, "news.json");

const parser = new Parser({
  timeout: 10000,
  headers: {
    "User-Agent": "Mozilla/5.0 (compatible; FalconIntelBot/1.0)",
  },
});

const RSS_FEEDS = [
  { source: "Economic Times", url: "https://economictimes.indiatimes.com/industry/banking/finance/banking/rssfeeds/13358259.cms", category: "Banking" },
  { source: "Economic Times", url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms", category: "Markets" },
  { source: "Economic Times", url: "https://economictimes.indiatimes.com/tech/funding/rssfeeds/78570561.cms", category: "Fintech" },
  { source: "Business Standard", url: "https://www.business-standard.com/rss/finance-103.rss", category: "Finance" },
  { source: "Business Standard", url: "https://www.business-standard.com/rss/banking-104.rss", category: "Banking" },
  { source: "Financial Express", url: "https://www.financialexpress.com/feed/", category: "Finance" },
  { source: "Financial Express", url: "https://www.financialexpress.com/industry/banking-finance/feed/", category: "Banking" },
  { source: "Mint", url: "https://www.livemint.com/rss/money", category: "Finance" },
  { source: "Mint", url: "https://www.livemint.com/rss/companies", category: "Corporate" },
  { source: "CNBC TV18", url: "https://www.cnbctv18.com/commonfeeds/v1/cne/rss/business.xml", category: "Business" },
  { source: "BQ Prime", url: "https://www.bqprime.com/rss/feeds", category: "Finance" },
  { source: "RBI", url: "https://www.rbi.org.in/rss/rss.aspx", category: "Regulation" },
];

const RELEVANCE_KEYWORDS = [
  "UPI", "NPCI", "credit card", "debit card", "payments", "digital payment",
  "payment gateway", "POS terminal", "merchant payment", "fintech",
  "mobile banking", "internet banking", "digital banking",
  "RBI", "repo rate", "GNPA", "NPA", "NIM", "CRAR", "co-lending",
  "NBFC", "SFB", "small finance bank", "credit growth",
  "bank licence", "banking regulation", "monetary policy",
  "HDFC Bank", "ICICI Bank", "Axis Bank", "SBI Cards", "Kotak Mahindra",
  "IndusInd Bank", "RBL Bank", "Yes Bank", "IDFC FIRST", "AU Small Finance",
  "Federal Bank", "Bank of Baroda", "Punjab National Bank", "Canara Bank",
  "embedded finance", "account aggregator", "open banking", "API banking",
  "credit line", "prepaid card", "buy now pay later", "BNPL",
  "co-origination", "loan origination", "digital lending",
  "banking-as-a-service", "BaaS", "banking infrastructure",
  "FASTag", "IMPS", "NEFT", "RTGS", "NACH", "e-NACH",
  "payment aggregator", "payment license", "fintech regulation",
  "Paytm", "PhonePe", "Razorpay", "BillDesk", "Cashfree",
];

const BANK_KEYWORDS: Record<string, string[]> = {
  "hdfc-bank": ["HDFC Bank", "HDFC", "PayZapp", "SmartHub", "Sashidhar Jagdishan"],
  "icici-bank": ["ICICI Bank", "ICICI"],
  "axis-bank": ["Axis Bank"],
  "sbi-cards": ["SBI Cards", "SBI Card"],
  "kotak-bank": ["Kotak Mahindra", "Kotak Bank"],
  "indusind-bank": ["IndusInd Bank", "IndusInd"],
  "rbl-bank": ["RBL Bank"],
  "yes-bank": ["Yes Bank"],
  "idfc-first": ["IDFC FIRST", "IDFC First Bank"],
  "au-sfb": ["AU Small Finance", "AU Bank", "AU SFB"],
  "federal-bank": ["Federal Bank"],
  "bob": ["Bank of Baroda", "BoB"],
  "pnb": ["Punjab National Bank", "PNB"],
  "canara-bank": ["Canara Bank"],
  "bajaj-finance": ["Bajaj Finance"],
  "bandhan-bank": ["Bandhan Bank"],
  "sbi": ["State Bank of India", "SBI"],
};

const FALCON_KEYWORDS = [
  "co-lending", "banking-as-a-service", "BaaS", "embedded finance",
  "payment infrastructure", "payment license", "fintech B2B", "credit line on UPI",
];

const CATEGORY_PATTERNS: Array<[RegExp, string]> = [
  [/\b(co-lending|banking-as-a-service|BaaS|embedded finance|payment infrastructure|payment license|fintech B2B|credit line on UPI)\b/i, "Falcon-Relevant"],
  [/\b(UPI|NPCI|digital payment|payment gateway|POS|merchant payment|FASTag|IMPS|NEFT|RTGS|NACH|payment aggregator)\b/i, "Payments"],
  [/\b(RBI|repo rate|monetary policy|bank licence|banking regulation|fintech regulation)\b/i, "Regulation"],
  [/\b(credit card|debit card|prepaid card)\b/i, "Cards"],
  [/\b(fintech|BNPL|buy now pay later|embedded finance|co-lending|digital lending)\b/i, "Fintech"],
  [/\b(NPA|GNPA|NIM|CRAR|credit growth|NBFC|SFB|small finance bank)\b/i, "Banking"],
  [/\b(HDFC|ICICI|Axis|Kotak|IndusInd|RBL|Yes Bank|IDFC|AU SFB|Federal|Baroda|PNB|Canara|SBI)\b/i, "Bank News"],
];

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

function formatTimestamp(ts: number): string {
  const d = new Date(ts * 1000);
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const day = String(d.getDate()).padStart(2, "0");
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${day} ${mon} ${yr}, ${h}:${m} ${ampm}`;
}

function assignBankTags(text: string): string[] {
  const lower = text.toLowerCase();
  const tags: string[] = [];
  for (const [slug, keywords] of Object.entries(BANK_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw.toLowerCase()))) {
      const name = slug.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ");
      tags.push(name);
    }
  }
  return tags;
}

function assignCategory(text: string): string {
  for (const [pattern, label] of CATEGORY_PATTERNS) {
    if (pattern.test(text)) return label;
  }
  return "General";
}

export interface NewsArticle {
  id: string;
  title: string;
  source: string;
  link: string;
  summary: string;
  published: string;
  timestamp: number;
  category: string;
  feed_category: string;
  bank_tags: string[];
}

export interface NewsData {
  articles: NewsArticle[];
  last_fetched: string;
  total: number;
}

export async function fetchAllNews(): Promise<NewsData> {
  const allArticles: NewsArticle[] = [];
  const seenHashes = new Set<string>();

  for (const feedCfg of RSS_FEEDS) {
    try {
      const feed = await parser.parseURL(feedCfg.url);
      const entries = feed.items?.slice(0, 20) || [];

      for (const entry of entries) {
        const title = (entry.title || "").trim();
        if (!title) continue;

        const link = (entry.link || "").trim();
        let summary = stripHtml(entry.contentSnippet || entry.content || entry.summary || "").slice(0, 300);

        let pubTs = Date.now() / 1000;
        let pubStr = "Recent";
        try {
          const pubDate = entry.pubDate || entry.isoDate || "";
          if (pubDate) {
            const dt = new Date(pubDate);
            if (!isNaN(dt.getTime())) {
              pubTs = dt.getTime() / 1000;
              pubStr = formatTimestamp(pubTs);
            }
          }
        } catch (_) { }

        const textToCheck = (title + " " + summary).toLowerCase();
        const isRelevant = RELEVANCE_KEYWORDS.some(kw => textToCheck.includes(kw.toLowerCase()));
        if (!isRelevant) continue;

        const titleHash = createHash("md5").update(title.toLowerCase().replace(/[^a-z0-9]/g, "")).digest("hex");
        if (seenHashes.has(titleHash)) continue;
        seenHashes.add(titleHash);

        const fullText = title + " " + summary;
        const category = assignCategory(fullText);
        const bankTags = assignBankTags(fullText);

        allArticles.push({
          id: titleHash,
          title,
          source: feedCfg.source,
          link,
          summary,
          published: pubStr,
          timestamp: pubTs,
          category,
          feed_category: feedCfg.category,
          bank_tags: bankTags,
        });
      }
    } catch (err) {
      console.error(`[news] Failed ${feedCfg.source} (${feedCfg.url}):`, (err as Error).message);
    }
  }

  allArticles.sort((a, b) => b.timestamp - a.timestamp);
  const limited = allArticles.slice(0, 100);

  const result: NewsData = {
    articles: limited,
    last_fetched: new Date().toISOString(),
    total: limited.length,
  };

  try {
    writeFileSync(NEWS_FILE, JSON.stringify(result, null, 2), "utf-8");
    console.log(`[news] Saved ${limited.length} articles to news.json`);
  } catch (err) {
    console.error("[news] Failed to write news.json:", (err as Error).message);
  }

  return result;
}

export function loadCachedNews(): NewsData {
  try {
    if (existsSync(NEWS_FILE)) {
      const raw = readFileSync(NEWS_FILE, "utf-8");
      return JSON.parse(raw) as NewsData;
    }
  } catch (err) {
    console.error("[news] Failed to load cached news:", (err as Error).message);
  }
  return { articles: [], last_fetched: new Date().toISOString(), total: 0 };
}

export function getNewsBankSlugMap(): Record<string, string[]> {
  return BANK_KEYWORDS;
}

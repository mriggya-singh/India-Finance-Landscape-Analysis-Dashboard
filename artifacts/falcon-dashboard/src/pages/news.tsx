import { useState, useCallback } from "react";
import { Link } from "wouter";
import { Card, PageHeader } from "@/components/ui";
import { RefreshCw, ExternalLink, Newspaper } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const BASE_URL = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

interface NewsArticle {
  id: string;
  title: string;
  source: string;
  link: string;
  summary: string;
  published: string;
  timestamp: number;
  category: string;
  bank_tags: string[];
}

interface NewsData {
  articles: NewsArticle[];
  last_fetched: string;
  total: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  "Falcon-Relevant": "#F59E0B",
  Regulation: "#7C3AED",
  Payments: "#3B5FE6",
  Cards: "#F59E0B",
  Fintech: "#34D399",
  Banking: "#64748B",
  "Bank News": "#EC4899",
  General: "#64748B",
};

const CATEGORY_TABS = ["All", "Falcon-Relevant", "Regulation", "Payments", "Cards", "Fintech", "Banking", "Bank News"];
const SOURCES = ["Economic Times", "Business Standard", "Financial Express", "Mint", "CNBC TV18", "BQ Prime", "RBI"];

function relativeTime(timestamp: number): string {
  const now = Date.now() / 1000;
  const diff = now - timestamp;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(timestamp * 1000).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function NewsCard({ article }: { article: NewsArticle }) {
  const color = CATEGORY_COLORS[article.category] || "#64748B";
  return (
    <a
      href={article.link}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-transparent hover:border-[rgba(59,95,230,0.4)] transition-all duration-200 no-underline group"
      style={{ backgroundColor: "#1C1C26" }}
    >
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            style={{ backgroundColor: color + "22", color }}
          >
            {article.category}
          </span>
          <span className="text-[11px]" style={{ color: "#71717A" }}>
            {article.source} · {relativeTime(article.timestamp)}
          </span>
        </div>
        <h3
          className="font-semibold leading-snug mb-2 line-clamp-2"
          style={{ fontSize: "15px", color: "#F4F4F5" }}
        >
          {article.title}
        </h3>
        {article.summary && (
          <p
            className="leading-relaxed mb-3 line-clamp-3"
            style={{ fontSize: "12px", color: "#A1A1AA" }}
          >
            {article.summary}
          </p>
        )}
        <span
          className="inline-flex items-center gap-1 text-xs font-medium group-hover:gap-1.5 transition-all"
          style={{ color: "#3B5FE6" }}
        >
          Read full article <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </a>
  );
}

function NewsCardSkeleton() {
  return (
    <div className="rounded-xl border border-transparent animate-pulse" style={{ backgroundColor: "#1C1C26" }}>
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="h-5 w-20 bg-white/10 rounded-full" />
          <div className="h-4 w-28 bg-white/10 rounded" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-white/10 rounded w-full" />
          <div className="h-4 bg-white/10 rounded w-4/5" />
        </div>
        <div className="space-y-1.5">
          <div className="h-3 bg-white/10 rounded w-full" />
          <div className="h-3 bg-white/10 rounded w-3/4" />
        </div>
        <div className="h-3 w-24 bg-white/10 rounded" />
      </div>
    </div>
  );
}

const PAGE_SIZE = 20;

export default function NewsPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSources, setActiveSources] = useState<Set<string>>(new Set(SOURCES));
  const [showSourceFilter, setShowSourceFilter] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch, dataUpdatedAt } = useQuery<NewsData>({
    queryKey: ["news"],
    queryFn: async () => {
      const resp = await fetch(`${BASE_URL}/api/news`);
      if (!resp.ok) throw new Error("Failed to fetch news");
      return resp.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      const resp = await fetch(`${BASE_URL}/api/trigger-news-update`);
      if (!resp.ok) throw new Error("Refresh failed");
      return resp.json();
    },
    onSuccess: () => {
      refetch();
      setPage(1);
    },
  });

  const toggleSource = useCallback((src: string) => {
    setActiveSources(prev => {
      const next = new Set(prev);
      if (next.has(src)) next.delete(src); else next.add(src);
      return next;
    });
    setPage(1);
  }, []);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setPage(1);
  };

  const allArticles = data?.articles || [];
  const filtered = allArticles
    .filter(a => activeCategory === "All" || a.category === activeCategory)
    .filter(a => activeSources.has(a.source));

  const paged = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = paged.length < filtered.length;

  const lastFetched = data?.last_fetched
    ? new Date(data.last_fetched).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : null;

  const showStale = !isLoading && data && data.total === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="📰 Market News"
        description="Live intelligence from Indian banking, payments, and fintech media."
      />

      {/* Top bar: last updated + refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {lastFetched ? (
            <span>Last updated: <span className="font-medium text-foreground">{lastFetched}</span></span>
          ) : isLoading ? (
            <span className="animate-pulse">Fetching news…</span>
          ) : null}
        </div>
        <button
          onClick={() => refreshMutation.mutate()}
          disabled={refreshMutation.isPending}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy text-white text-sm font-medium hover:bg-navy/80 transition-colors disabled:opacity-60"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", refreshMutation.isPending && "animate-spin")} />
          {refreshMutation.isPending ? "Refreshing…" : "Refresh Feed"}
        </button>
      </div>

      {/* Category filter pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map(cat => {
          const color = CATEGORY_COLORS[cat];
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wide transition-all border",
                isActive ? "text-white border-transparent" : "text-muted-foreground border-border hover:border-primary/40"
              )}
              style={isActive && color ? { backgroundColor: color, borderColor: color } : isActive ? { backgroundColor: "#1F3864" } : {}}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Source filter collapsible */}
      <div className="border border-border rounded-xl overflow-hidden">
        <button
          onClick={() => setShowSourceFilter(v => !v)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
        >
          <span>Source Filters ({activeSources.size}/{SOURCES.length} selected)</span>
          <span className="text-muted-foreground text-xs">{showSourceFilter ? "▲ Hide" : "▼ Show"}</span>
        </button>
        {showSourceFilter && (
          <div className="border-t border-border px-4 py-3 flex flex-wrap gap-3 bg-muted/20">
            {SOURCES.map(src => (
              <label key={src} className="flex items-center gap-1.5 cursor-pointer text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={activeSources.has(src)}
                  onChange={() => toggleSource(src)}
                  className="accent-primary w-3.5 h-3.5"
                />
                {src}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Stale / offline banner */}
      {showStale && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          ⚠ Live feed unavailable or empty. Showing cached data from {lastFetched ?? "unknown time"}. Try clicking Refresh Feed.
        </div>
      )}

      {/* News grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <NewsCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground space-y-3">
          <Newspaper className="w-12 h-12 opacity-30" />
          <p className="text-base font-medium">No articles matched the selected filters.</p>
          <p className="text-sm">Try broadening your search or click Refresh Feed to pull the latest stories.</p>
        </div>
      ) : (
        <>
          <div className="text-xs text-muted-foreground">
            Showing {paged.length} of {filtered.length} article{filtered.length !== 1 ? "s" : ""}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paged.map(article => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                onClick={() => setPage(p => p + 1)}
                className="px-6 py-2.5 rounded-lg border border-border text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
              >
                Load more ({filtered.length - paged.length} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function BankNewsSection({ slug, bankName }: { slug: string; bankName: string }) {
  const { data, isLoading } = useQuery<NewsData>({
    queryKey: ["news", "bank", slug],
    queryFn: async () => {
      const resp = await fetch(`${BASE_URL}/api/news?bank=${slug}&limit=5`);
      if (!resp.ok) throw new Error("Failed");
      return resp.json();
    },
    staleTime: 10 * 60 * 1000,
  });

  const articles = data?.articles || [];
  const lastFetched = data?.last_fetched
    ? new Date(data.last_fetched).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground uppercase tracking-wider">
            📰 Latest News — {bankName}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Source: Economic Times · Business Standard · Mint · RBI Releases
            {lastFetched && <span> · Updated {lastFetched}</span>}
          </p>
        </div>
        <Link
          href={`/news?bank=${slug}`}
          className="text-xs font-medium text-primary hover:underline underline-offset-2"
        >
          View all {bankName} news →
        </Link>
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[280px] rounded-xl animate-pulse" style={{ backgroundColor: "#1C1C26" }}>
              <div className="p-4 space-y-2">
                <div className="h-4 bg-white/10 rounded w-4/5" />
                <div className="h-4 bg-white/10 rounded w-2/3" />
                <div className="h-3 bg-white/10 rounded w-1/2 mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <Card>
          <div className="p-6 text-center text-sm text-muted-foreground">
            No news articles found for {bankName}. Stories will appear here once the feed refreshes.
          </div>
        </Card>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 lg:grid-cols-5 md:overflow-visible">
          {articles.map(article => {
            const color = CATEGORY_COLORS[article.category] || "#64748B";
            return (
              <a
                key={article.id}
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 w-[280px] md:w-auto rounded-xl border border-transparent hover:border-[rgba(59,95,230,0.4)] transition-all duration-200 no-underline group flex flex-col justify-between"
                style={{ backgroundColor: "#1C1C26", minHeight: "120px" }}
              >
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full" style={{ backgroundColor: color + "22", color }}>
                      {article.category}
                    </span>
                    <span className="text-[10px]" style={{ color: "#71717A" }}>{relativeTime(article.timestamp)}</span>
                  </div>
                  <h4 className="font-semibold text-sm leading-snug line-clamp-3 mb-2" style={{ color: "#F4F4F5" }}>
                    {article.title}
                  </h4>
                  <div className="flex items-center justify-between mt-auto pt-1">
                    <span className="text-[10px]" style={{ color: "#71717A" }}>{article.source}</span>
                    <span className="text-[10px] font-medium group-hover:underline" style={{ color: "#3B5FE6" }}>
                      Read →
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

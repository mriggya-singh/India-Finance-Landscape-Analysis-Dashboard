import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, CreditCard, Smartphone, Building2, 
  Landmark, Activity, Globe, Menu, X, RefreshCw, Briefcase, List, Wallet, TrendingUp, Newspaper
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetDashboardData, useTriggerRefresh } from "@workspace/api-client-react";

const NAV_ITEMS = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/cc-india", label: "CC India", icon: CreditCard },
  { path: "/upi", label: "UPI & Payments", icon: Smartphone },
  { path: "/banks", label: "Banks (CC)", icon: Building2 },
  { path: "/sfb", label: "SFB Metrics", icon: Landmark },
  { path: "/nbfc", label: "NBFC Watch", icon: Briefcase },
  { path: "/scb", label: "SCB Aggregate", icon: Activity },
  { path: "/scb-full", label: "SCB Universe", icon: List },
  { path: "/dc-ppi", label: "DC & PPI", icon: Wallet },
  { path: "/macro", label: "Macro & Regulatory", icon: Globe },
  { path: "/macro-tailwinds", label: "Macro Tailwinds", icon: TrendingUp },
  { path: "/news", label: "Market News", icon: Newspaper },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Fetch global data context
  const { data, isLoading, refetch } = useGetDashboardData();
  const refreshMutation = useTriggerRefresh();

  const handleRefresh = async () => {
    try {
      await refreshMutation.mutateAsync({ params: { token: "user-token" } });
      refetch();
    } catch (e) {
      console.error("Refresh failed", e);
    }
  };

  const SidebarContent = () => (
    <>
      <div className="p-6 flex flex-col gap-2 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/falcon_logo.jpeg`} alt="Falcon" className="w-8 h-8 object-contain rounded-md" />
          <div>
            <h2 className="font-display font-bold text-lg leading-none tracking-wide text-[#213359]">FALCON</h2>
            <p className="text-[10px] text-teal uppercase tracking-widest mt-1 font-semibold">Intelligence</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-1 mt-2 opacity-50">
          <div className="h-px bg-white/20 flex-1" />
          <div className="w-1 h-1 bg-white rotate-45" />
          <div className="w-1.5 h-1.5 bg-white rotate-45" />
          <div className="w-1 h-1 bg-white rotate-45" />
          <div className="h-px bg-white/20 flex-1" />
        </div>
      </div>
      
      <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium group cursor-pointer",
                  isActive 
                    ? "bg-white text-sidebar-background border border-transparent shadow-sm" 
                    : "text-sidebar-foreground/70 hover:text-white hover:bg-white/10 border border-transparent"
                )}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-sidebar-background" : "text-sidebar-foreground/70 group-hover:text-white")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/50">
        {data?.meta ? (
          <div className="text-xs text-sidebar-foreground/60 space-y-1">
            <div className="flex justify-between items-center text-sidebar-foreground/80">
              <span className="font-semibold text-[10px] uppercase tracking-wider">Status</span>
              <button 
                onClick={handleRefresh} 
                disabled={refreshMutation.isPending}
                className="p-1 hover:bg-white/10 rounded-md transition-colors"
                title="Trigger Refresh"
              >
                <RefreshCw className={cn("w-3.5 h-3.5 text-sidebar-foreground/60", refreshMutation.isPending && "animate-spin")} />
              </button>
            </div>
            <p>Updated: <span className="text-sidebar-foreground font-medium">{data.meta.last_updated}</span></p>
            <p>Next: <span className="text-sidebar-foreground font-medium">{data.meta.next_update}</span></p>
            <div className="mt-3 pt-3 border-t border-sidebar-border flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-wide">Data Points</span>
              <span className="bg-sidebar-primary text-sidebar-primary-foreground px-2 py-0.5 rounded text-[10px] font-bold">{data.meta.data_points}</span>
            </div>
          </div>
        ) : (
          <div className="h-16 animate-pulse bg-white/5 rounded-lg" />
        )}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-panel border-y-0 border-l-0 border-r border-white/5 z-20">
        <SidebarContent />
      </aside>
      {/* Mobile Nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 glass-panel z-30 flex items-center justify-between px-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}images/falcon_logo.jpeg`} alt="Falcon" className="w-6 h-6 rounded" />
          <span className="font-display font-bold">FALCON</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="p-2 border-t-[#131a2b] border-r-[#131a2b] border-b-[#131a2b] border-l-[#131a2b] text-[#26388e]">
          <Menu className="w-6 h-6" />
        </button>
      </div>
      {/* Mobile Sidebar Modal */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-card z-50 flex flex-col shadow-2xl border-r border-white/10 md:hidden"
            >
              <button 
                onClick={() => setMobileOpen(false)} 
                className="absolute top-5 right-4 p-1 text-muted-foreground hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative pt-16 md:pt-0 bg-background">
        {/* Subtle diagonal speed lines watermark */}
        <div 
          className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-[0.03] z-0"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, hsl(var(--navy)) 10px, hsl(var(--navy)) 12px)`
          }}
        />
        
        {/* Thin Navy Top Strip */}
        <div className="hidden md:flex h-10 w-full bg-navy items-center px-6 z-10 shadow-sm shrink-0">
          <p className="text-white text-xs font-semibold tracking-widest uppercase opacity-90">
            India Fintech & Payments Landscape Analysis | Macro Dashboard
          </p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 z-10">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-4">
                <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                <p className="text-muted-foreground animate-pulse">Aggregating Intelligence...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={location}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

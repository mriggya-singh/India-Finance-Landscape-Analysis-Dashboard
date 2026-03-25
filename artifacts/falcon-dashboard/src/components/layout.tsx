import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, CreditCard, Smartphone, Building2, 
  Landmark, Activity, Globe, Menu, X, RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetDashboardData, useTriggerRefresh } from "@workspace/api-client-react";

const NAV_ITEMS = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/cc-india", label: "CC India", icon: CreditCard },
  { path: "/upi", label: "UPI & Payments", icon: Smartphone },
  { path: "/banks", label: "Banks (CC)", icon: Building2 },
  { path: "/sfb", label: "SFB Metrics", icon: Landmark },
  { path: "/scb", label: "SCB Aggregate", icon: Activity },
  { path: "/macro", label: "Macro & Regulatory", icon: Globe },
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
      <div className="p-6 flex items-center gap-3 border-b border-white/5">
        <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Falcon" className="w-8 h-8 object-contain rounded-md" />
        <div>
          <h2 className="font-display font-bold text-lg leading-none tracking-wide text-white">FALCON</h2>
          <p className="text-[10px] text-teal uppercase tracking-widest mt-1 font-semibold">Intelligence</p>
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
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(46,117,182,0.15)]" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent"
                )}
                onClick={() => setMobileOpen(false)}
              >
                <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-primary" : "text-muted-foreground group-hover:text-white")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5 bg-black/10">
        {data?.meta ? (
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between items-center text-white/80">
              <span className="font-semibold text-[10px] uppercase tracking-wider">Status</span>
              <button 
                onClick={handleRefresh} 
                disabled={refreshMutation.isPending}
                className="p-1 hover:bg-white/10 rounded-md transition-colors"
                title="Trigger Refresh"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", refreshMutation.isPending && "animate-spin")} />
              </button>
            </div>
            <p>Updated: <span className="text-white">{data.meta.last_updated}</span></p>
            <p>Next: <span className="text-white">{data.meta.next_update}</span></p>
            <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-[10px] uppercase">Data Points</span>
              <span className="bg-white/10 text-white px-2 py-0.5 rounded text-[10px] font-bold">{data.meta.data_points}</span>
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
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Falcon" className="w-6 h-6" />
          <span className="font-display font-bold">FALCON</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="p-2 text-white">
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
      <main className="flex-1 flex flex-col overflow-hidden relative pt-16 md:pt-0">
        {/* Top ambient glow */}
        <div className="absolute top-0 left-1/4 w-1/2 h-64 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 z-10">
          <div className="max-w-7xl mx-auto">
            {/* Header Title */}
            <div className="hidden md:flex items-center gap-2 mb-8 px-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
                India Fintech & Payments Landscape Analysis | Macro Dashboard
              </p>
            </div>
            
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

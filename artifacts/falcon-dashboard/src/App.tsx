import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";

import Overview from "@/pages/overview";
import CCIndia from "@/pages/cc-india";
import UPIPayments from "@/pages/upi-payments";
import Banks from "@/pages/banks";
import SFBMetrics from "@/pages/sfb-metrics";
import SCBAggregate from "@/pages/scb-aggregate";
import SCBFull from "@/pages/scb-full";
import NBFCWatch from "@/pages/nbfc-watch";
import MacroRegulatory from "@/pages/macro-regulatory";
import DCAndPPI from "@/pages/dc-ppi";
import MacroTailwinds from "@/pages/macro-tailwinds";
import BankDetail from "@/pages/bank-detail";
import NewsPage from "@/pages/news";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/cc-india" component={CCIndia} />
        <Route path="/upi" component={UPIPayments} />
        <Route path="/banks" component={Banks} />
        <Route path="/sfb" component={SFBMetrics} />
        <Route path="/scb" component={SCBAggregate} />
        <Route path="/scb-full" component={SCBFull} />
        <Route path="/nbfc" component={NBFCWatch} />
        <Route path="/macro" component={MacroRegulatory} />
        <Route path="/dc-ppi" component={DCAndPPI} />
        <Route path="/macro-tailwinds" component={MacroTailwinds} />
        <Route path="/news" component={NewsPage} />
        <Route path="/bank/:slug" component={BankDetail} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FloatingCartButton } from "@/components/cart/floating-cart-button";

import Home from "@/pages/home";
import ExplorePage from "@/pages/explore";
import VendorPage from "@/pages/vendor";
import CheckoutPage from "@/pages/checkout";
import OrderTrackingPage from "@/pages/order-tracking";
import CustomerOrdersPage from "@/pages/customer-orders";
import VendorDashboard from "@/pages/vendor-dashboard";
import VendorEarningsPage from "@/pages/vendor-earnings";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex flex-col">{children}</main>
      <Footer />
      <FloatingCartButton />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/explore" component={ExplorePage} />
      <Route path="/vendor/:slug" component={VendorPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/orders/:id" component={OrderTrackingPage} />
      <Route path="/dashboard/orders" component={CustomerOrdersPage} />
      <Route path="/vendor-portal" component={VendorDashboard} />
      <Route path="/vendor-portal/earnings" component={VendorEarningsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppShell>
            <Router />
          </AppShell>
        </WouterRouter>
        <Toaster richColors position="top-center" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

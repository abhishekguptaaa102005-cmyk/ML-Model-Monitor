import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import DashboardPage from "@/pages/dashboard";
import DriftPage from "@/pages/drift";
import LatencyPage from "@/pages/latency";
import AlertsPage from "@/pages/alerts";
import FeaturesPage from "@/pages/features";
import ModelsPage from "@/pages/models";
import AdminPage from "@/pages/admin";
import LoginPage from "@/pages/login";
import { Chatbot } from "@/components/chatbot";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchInterval: 30000, staleTime: 15000 } },
});

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return <LoginPage />;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/">
        <Protected>
          <DashboardPage />
        </Protected>
      </Route>
      <Route path="/drift">
        <Protected>
          <DriftPage />
        </Protected>
      </Route>
      <Route path="/latency">
        <Protected>
          <LatencyPage />
        </Protected>
      </Route>
      <Route path="/alerts">
        <Protected>
          <AlertsPage />
        </Protected>
      </Route>
      <Route path="/features">
        <Protected>
          <FeaturesPage />
        </Protected>
      </Route>
      <Route path="/models">
        <Protected>
          <ModelsPage />
        </Protected>
      </Route>
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <div className="dark min-h-screen bg-background text-foreground font-sans">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AuthProvider>
              <Router />
              <Chatbot />
            </AuthProvider>
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </div>
  );
}

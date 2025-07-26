import { Switch, Route } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { PasswordLock } from "@/components/password-lock";
import Dashboard from "@/pages/dashboard";
import Home from "@/pages/home";
import MemoPage from "@/pages/memo-page";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/memos/:folderId/:documentId" component={({ params }: { params: { folderId: string; documentId: string } }) => (
        <MemoPage folderId={params.folderId} documentId={params.documentId} />
      )} />
      <Route path="/home" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);

  // 세션 저장소에서 인증 상태 확인
  useEffect(() => {
    const unlocked = sessionStorage.getItem('app-unlocked');
    if (unlocked === 'true') {
      setIsUnlocked(true);
    }
  }, []);

  const handleUnlock = () => {
    setIsUnlocked(true);
    sessionStorage.setItem('app-unlocked', 'true');
  };

  if (!isUnlocked) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <PasswordLock onUnlock={handleUnlock} />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

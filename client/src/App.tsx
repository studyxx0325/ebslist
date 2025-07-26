import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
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
  // Replit Preview 환경에서 터치 이벤트 강제 활성화
  useEffect(() => {
    const el = document.getElementById("root");
    if (el) {
      el.addEventListener("touchstart", () => {
        console.log("✅ touch event active");
      }, { passive: true });
      
      // 모든 요소에 터치 이벤트 강제 활성화
      el.style.pointerEvents = "auto";
      el.style.touchAction = "manipulation";
    }
    
    // 전체 DOM에 터치 활성화 적용
    const enableTouchOnAll = () => {
      document.querySelectorAll("*").forEach((element) => {
        (element as HTMLElement).style.pointerEvents = "auto";
        (element as HTMLElement).style.touchAction = "manipulation";
      });
    };
    
    enableTouchOnAll();
    
    // DOM 변경 감지 시 재적용
    const observer = new MutationObserver(enableTouchOnAll);
    observer.observe(document.body, { childList: true, subtree: true });
    
    return () => observer.disconnect();
  }, []);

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

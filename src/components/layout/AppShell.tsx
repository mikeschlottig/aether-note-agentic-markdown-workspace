import React from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { PanelLeft, PanelRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
interface AppShellProps {
  sidebar: React.ReactNode;
  content: React.ReactNode;
  chat: React.ReactNode;
}
export function AppShell({ sidebar, content, chat }: AppShellProps) {
  const isSidebarOpen = useAppStore((s) => s.isSidebarOpen);
  const isChatOpen = useAppStore((s) => s.isChatOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const toggleChat = useAppStore((s) => s.toggleChat);
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "h-full border-r bg-muted/30 transition-all duration-300 overflow-hidden",
        isSidebarOpen ? "w-64" : "w-0"
      )}>
        {sidebar}
      </aside>
      {/* Main Area */}
      <main className="flex-1 flex flex-col relative min-w-0 h-full overflow-hidden">
        <header className="h-12 border-b flex items-center justify-between px-4 shrink-0 bg-background/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleSidebar} className="h-8 w-8">
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleChat} className="h-8 w-8">
              <PanelRight className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto bg-background">
          {content}
        </div>
      </main>
      {/* Chat Sidebar */}
      <aside className={cn(
        "h-full border-l bg-background transition-all duration-300 overflow-hidden shrink-0",
        isChatOpen ? "w-80" : "w-0"
      )}>
        {chat}
      </aside>
    </div>
  );
}
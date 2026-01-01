import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { FileExplorer } from '@/components/sidebar/FileExplorer';
import { MarkdownEditor } from '@/components/editor/MarkdownEditor';
import { AgentChat } from '@/components/chat/AgentChat';
import { useAppStore } from '@/lib/store';
import { Sparkles, FilePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
export function HomePage() {
  const activeSessionId = useAppStore((s) => s.activeSessionId);
  const setActive = useAppStore((s) => s.setActiveSessionId);
  const queryClient = useQueryClient();
  const createNote = useMutation({
    mutationFn: () => api.createSession(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setActive(data.id);
    }
  });
  return (
    <div className="h-screen w-full overflow-hidden bg-background">
      <AppShell
        sidebar={<FileExplorer />}
        content={
          activeSessionId ? (
            <MarkdownEditor sessionId={activeSessionId} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
              <div className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-primary floating">
                <Sparkles className="w-10 h-10 text-white rotating" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Your Digital Aether</h2>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Every note you create is powered by an intelligent agent. Select a note or start a new one to begin.
                </p>
              </div>
              <Button size="lg" onClick={() => createNote.mutate()} disabled={createNote.isPending}>
                <FilePlus className="mr-2 h-5 w-5" />
                Create First Note
              </Button>
            </div>
          )
        }
        chat={
          activeSessionId ? (
            <AgentChat sessionId={activeSessionId} />
          ) : (
            <div className="h-full flex items-center justify-center p-8 text-center bg-muted/10">
              <p className="text-sm text-muted-foreground">Select a note to chat with your assistant</p>
            </div>
          )
        }
      />
      <Toaster richColors position="top-center" />
    </div>
  );
}
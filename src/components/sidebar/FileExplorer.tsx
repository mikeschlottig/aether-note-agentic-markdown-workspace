import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Trash2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
export function FileExplorer() {
  const queryClient = useQueryClient();
  const activeId = useAppStore((s) => s.activeSessionId);
  const setActive = useAppStore((s) => s.setActiveSessionId);
  const [search, setSearch] = React.useState('');
  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions'],
    queryFn: api.listSessions,
    refetchInterval: 10000
  });
  const createNote = useMutation({
    mutationFn: () => api.createSession(),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setActive(data.id);
    }
  });
  const deleteNote = useMutation({
    mutationFn: api.deleteSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    }
  });
  const filtered = sessions.filter(s => s.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground tracking-tight">Aether Note</h2>
          <Button variant="ghost" size="icon" onClick={() => createNote.mutate()} disabled={createNote.isPending}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search notes..." 
            className="pl-8 h-9" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="px-2 space-y-1">
          {filtered.map((session) => (
            <div
              key={session.id}
              className={cn(
                "group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer text-sm transition-colors",
                activeId === session.id ? "bg-accent text-accent-foreground" : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setActive(session.id)}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <FileText className="h-4 w-4 shrink-0" />
                <span className="truncate">{session.title}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 h-6 w-6 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote.mutate(session.id);
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-4">No notes found</p>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
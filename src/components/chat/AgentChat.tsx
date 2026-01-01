import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { chatService } from '@/lib/chat';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
interface AgentChatProps {
  sessionId: string;
}
export function AgentChat({ sessionId }: AgentChatProps) {
  const [input, setInput] = React.useState('');
  const queryClient = useQueryClient();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const { data: state, isLoading } = useQuery({
    queryKey: ['messages', sessionId],
    queryFn: () => api.getMessages(sessionId),
    enabled: !!sessionId,
    refetchInterval: 3000
  });
  const sendMessage = useMutation({
    mutationFn: async (msg: string) => {
      chatService.switchSession(sessionId);
      return chatService.sendMessage(msg);
    },
    onSuccess: () => {
      setInput('');
      queryClient.invalidateQueries({ queryKey: ['messages', sessionId] });
    }
  });
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
    }
  }, [state?.messages, state?.streamingMessage]);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;
    sendMessage.mutate(input);
  };
  return (
    <div className="flex flex-col h-full bg-background border-l shadow-2xl">
      <div className="p-4 border-b flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h3 className="font-semibold text-sm">Aether Assistant</h3>
      </div>
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6 pb-4">
          {state?.messages.map((msg) => (
            <div key={msg.id} className={cn(
              "flex flex-col max-w-[90%]",
              msg.role === 'user' ? "ml-auto items-end" : "items-start"
            )}>
              <div className={cn(
                "px-3 py-2 rounded-2xl text-sm prose dark:prose-invert prose-p:leading-tight prose-sm",
                msg.role === 'user' ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
              )}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))}
          {state?.streamingMessage && (
            <div className="flex flex-col items-start max-w-[90%]">
              <div className="px-3 py-2 rounded-2xl text-sm bg-muted text-foreground prose dark:prose-invert prose-p:leading-tight prose-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{state.streamingMessage}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <form onSubmit={handleSubmit} className="p-4 border-t bg-muted/20">
        <div className="flex gap-2">
          <Input 
            placeholder="Ask your note..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="h-10 text-sm"
          />
          <Button type="submit" size="icon" disabled={sendMessage.isPending || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-[10px] text-center text-muted-foreground">
          AI may provide inaccurate info.
        </p>
      </form>
    </div>
  );
}
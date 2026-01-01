import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { chatService, renderToolCall } from '@/lib/chat';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Sparkles, Terminal, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
interface AgentChatProps {
  sessionId: string;
}
export function AgentChat({ sessionId }: AgentChatProps) {
  const [input, setInput] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: state } = useQuery({
    queryKey: ['messages', sessionId],
    queryFn: () => api.getMessages(sessionId),
    enabled: !!sessionId,
    refetchInterval: isSending ? 1000 : 5000,
  });
  const scrollToBottom = () => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };
  useEffect(() => {
    scrollToBottom();
  }, [state?.messages, streamingText, state?.streamingMessage]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const message = input.trim();
    setInput('');
    setIsSending(true);
    setStreamingText('');
    try {
      chatService.switchSession(sessionId);
      await chatService.sendMessage(message, undefined, (chunk) => {
        setStreamingText((prev) => prev + chunk);
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
      setStreamingText('');
      queryClient.invalidateQueries({ queryKey: ['messages', sessionId] });
    }
  };
  const MarkdownComponents = {
    h1: ({ children }: any) => <h1 className="text-base font-bold mb-1 mt-2">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-sm font-bold mb-1 mt-2">{children}</h2>,
    p: ({ children }: any) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
    ul: ({ children }: any) => <ul className="list-disc pl-4 mb-2">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal pl-4 mb-2">{children}</ol>,
    code: ({ node, inline, className, children, ...props }: any) => (
      <code className={cn("bg-muted-foreground/20 rounded px-1 py-0.5 font-mono text-xs", className)} {...props}>
        {children}
      </code>
    ),
    pre: ({ children }: any) => (
      <pre className="bg-muted-foreground/10 rounded-lg p-3 overflow-x-auto my-2 border border-border/50">
        {children}
      </pre>
    ),
  };
  return (
    <div className="flex flex-col h-full bg-background border-l shadow-xl">
      <div className="p-4 border-b flex items-center justify-between bg-muted/5">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <h3 className="font-semibold text-sm tracking-tight">Aether Assistant</h3>
        </div>
      </div>
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-6">
          {state?.messages.map((msg) => (
            <div key={msg.id} className={cn(
              "flex flex-col gap-2 max-w-[92%]",
              msg.role === 'user' ? "ml-auto items-end" : "items-start"
            )}>
              {msg.toolCalls && msg.toolCalls.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-1">
                  {msg.toolCalls.map((tc) => (
                    <Badge key={tc.id} variant="outline" className="text-[10px] py-0 h-5 bg-muted/30 border-primary/20 flex items-center gap-1">
                      <Terminal className="h-2.5 w-2.5" />
                      {renderToolCall(tc)}
                    </Badge>
                  ))}
                </div>
              )}
              <div className={cn(
                "px-4 py-2.5 rounded-2xl text-sm transition-all shadow-sm",
                msg.role === 'user' 
                  ? "bg-primary text-primary-foreground rounded-tr-none" 
                  : "bg-muted text-foreground border border-border/50 rounded-tl-none"
              )}>
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={MarkdownComponents}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
          {(isSending || streamingText) && (
            <div className="flex flex-col items-start gap-2 max-w-[92%] animate-in fade-in slide-in-from-bottom-2">
              <div className="px-4 py-2.5 rounded-2xl rounded-tl-none text-sm bg-muted text-foreground border border-border/50 shadow-sm">
                {streamingText ? (
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={MarkdownComponents}
                  >
                    {streamingText}
                  </ReactMarkdown>
                ) : (
                  <div className="flex items-center gap-2 text-muted-foreground py-1">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <div className="p-4 border-t bg-muted/5 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="relative">
          <Input
            placeholder="Ask your note..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            className="h-11 pr-12 text-sm bg-background border-border/60 focus:ring-primary/20 rounded-xl"
          />
          <Button 
            type="submit" 
            size="icon" 
            disabled={isSending || !input.trim()}
            className="absolute right-1 top-1 h-9 w-9 rounded-lg"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground/60 uppercase tracking-widest font-medium">
          <div className="h-px flex-1 bg-border/40" />
          <span>Agentic Workspace</span>
          <div className="h-px flex-1 bg-border/40" />
        </div>
      </div>
    </div>
  );
}
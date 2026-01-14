import React, { useState, useEffect, useRef, useMemo } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useDebounce } from 'react-use';
import { EditorToolbar } from './EditorToolbar';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
interface MarkdownEditorProps {
  sessionId: string;
}
export function MarkdownEditor({ sessionId }: MarkdownEditorProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (isMobile) setShowPreview(false);
  }, [isMobile]);
  const { data, isLoading } = useQuery({
    queryKey: ['note', sessionId],
    queryFn: () => api.fetchNote(sessionId),
    enabled: !!sessionId
  });
  useEffect(() => {
    if (data) {
      setContent(data.content);
      setTitle(data.title);
    }
  }, [data]);
  const updateNote = useMutation({
    mutationFn: ({ content, title }: { content: string, title: string }) =>
      api.updateNote(sessionId, content, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    }
  });
  useDebounce(
    () => {
      if (data && (content !== data.content || title !== data.title)) {
        updateNote.mutate({ content, title });
      }
    },
    1000,
    [content, title]
  );
  const MarkdownComponents = useMemo(() => ({
    h1: ({ children }: any) => <h1 className="text-4xl font-extrabold mb-6 pb-2 border-b border-border/50 text-foreground">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-2xl font-bold mb-4 mt-8 text-foreground/90">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-xl font-bold mb-3 mt-6 text-foreground/80">{children}</h3>,
    p: ({ children }: any) => <p className="text-lg leading-relaxed mb-4 text-foreground/70">{children}</p>,
    ul: ({ children }: any) => <ul className="list-disc pl-6 mb-4 space-y-2 text-foreground/70">{children}</ul>,
    ol: ({ children }: any) => <ol className="list-decimal pl-6 mb-4 space-y-2 text-foreground/70">{children}</ol>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-primary/30 pl-4 py-1 my-6 italic bg-primary/5 rounded-r-lg text-foreground/80">
        {children}
      </blockquote>
    ),
    code: ({ node, inline, className, children, ...props }: any) => (
      <code className={cn("bg-muted px-1.5 py-0.5 rounded font-mono text-sm text-primary", className)} {...props}>
        {children}
      </code>
    ),
    pre: ({ children }: any) => (
      <pre className="bg-zinc-900 text-zinc-100 p-4 rounded-xl overflow-x-auto my-6 border border-zinc-800 shadow-inner">
        {children}
      </pre>
    ),
    a: ({ href, children }: any) => (
      <a href={href} className="text-primary hover:underline underline-offset-4 decoration-primary/30 transition-all" target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
  }), []);
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-24 px-6 md:px-12 space-y-8">
        <div className="h-12 w-2/3 bg-muted/50 animate-pulse rounded-lg" />
        <div className="h-[60vh] w-full bg-muted/30 animate-pulse rounded-xl" />
      </div>
    );
  }
  const editorContent = (
    <div className="flex flex-col h-full bg-background">
      <div className="px-6 md:px-16 pt-12 shrink-0">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-5xl font-extrabold bg-transparent border-none outline-none mb-8 placeholder:text-muted/30 text-foreground tracking-tight"
          placeholder="Untitled Aether"
        />
        <EditorToolbar
          textareaRef={textareaRef}
          onContentChange={setContent}
          isPreviewOpen={showPreview}
          onTogglePreview={() => setShowPreview(!showPreview)}
        />
      </div>
      <ScrollArea className="flex-1 px-6 md:px-16">
        <TextareaAutosize
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full bg-transparent border-none outline-none resize-none text-xl leading-relaxed placeholder:text-muted/20 text-foreground/90 font-mono min-h-[70vh] pb-32"
          placeholder="Begin the aetheric flow..."
          minRows={10}
        />
      </ScrollArea>
    </div>
  );
  const previewContent = (
    <div className="h-full bg-muted/5 flex flex-col">
      <ScrollArea className="flex-1">
        <div className="px-6 md:px-16 py-12 max-w-3xl mx-auto">
          <div className="prose-container animate-in fade-in duration-500">
            {title && <h1 className="text-4xl font-extrabold mb-8 pb-4 border-b border-border/50">{title}</h1>}
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={MarkdownComponents}
            >
              {content || '*Transcend the void. Start writing.*'}
            </ReactMarkdown>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
  return (
    <div className="h-full flex flex-col overflow-hidden bg-background">
      <ResizablePanelGroup direction="horizontal" className="flex-1 h-full">
        <ResizablePanel
          defaultSize={50}
          minSize={isMobile ? 100 : 30}
          className={cn("h-full", isMobile && showPreview && "hidden")}
        >
          {editorContent}
        </ResizablePanel>
        {!isMobile && showPreview && (
          <>
            <ResizableHandle withHandle className="w-1.5 bg-border/20 hover:bg-primary/20 transition-colors" />
            <ResizablePanel defaultSize={50} minSize={30} className="h-full border-l border-border/30">
              {previewContent}
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}
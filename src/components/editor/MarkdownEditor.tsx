import React from 'react';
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
  const [content, setContent] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [showPreview, setShowPreview] = React.useState(true);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  // Default to false on mobile for space
  React.useEffect(() => {
    if (isMobile) setShowPreview(false);
  }, [isMobile]);
  const { data, isLoading } = useQuery({
    queryKey: ['note', sessionId],
    queryFn: () => api.fetchNote(sessionId),
    enabled: !!sessionId
  });
  React.useEffect(() => {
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
  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6 md:px-12 space-y-4">
        <div className="h-10 w-2/3 bg-muted animate-pulse rounded" />
        <div className="h-64 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }
  const editorContent = (
    <div className="flex flex-col h-full">
      <div className="px-6 md:px-12 pt-8">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full text-4xl font-bold bg-transparent border-none outline-none mb-6 placeholder:text-muted/50 text-foreground"
          placeholder="Note Title"
        />
        <EditorToolbar 
          textareaRef={textareaRef}
          onContentChange={setContent}
          isPreviewOpen={showPreview}
          onTogglePreview={() => setShowPreview(!showPreview)}
        />
      </div>
      <ScrollArea className="flex-1 px-6 md:px-12 pb-20">
        <TextareaAutosize
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full bg-transparent border-none outline-none resize-none text-lg leading-relaxed placeholder:text-muted/50 text-foreground/90 font-mono min-h-[50vh]"
          placeholder="Start writing..."
          minRows={10}
        />
      </ScrollArea>
    </div>
  );
  const previewContent = (
    <ScrollArea className="h-full bg-muted/5">
      <div className="px-6 md:px-12 py-8 max-w-prose mx-auto">
        <div className="prose dark:prose-invert prose-slate max-w-none prose-headings:font-bold prose-h1:text-4xl prose-p:text-lg prose-p:leading-relaxed prose-pre:bg-muted prose-code:text-primary">
          {title && <h1 className="border-b pb-4 mb-8">{title}</h1>}
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content || '*No content to preview*'}
          </ReactMarkdown>
        </div>
      </div>
    </ScrollArea>
  );
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel 
          defaultSize={50} 
          minSize={isMobile ? 100 : 20}
          className={cn("h-full", isMobile && showPreview && "hidden")}
        >
          {editorContent}
        </ResizablePanel>
        {!isMobile && showPreview && (
          <>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={50} minSize={20} className="h-full border-l">
              {previewContent}
            </ResizablePanel>
          </>
        )}
        {isMobile && showPreview && (
          <ResizablePanel defaultSize={100} className="h-full">
            {previewContent}
          </ResizablePanel>
        )}
      </ResizablePanelGroup>
    </div>
  );
}
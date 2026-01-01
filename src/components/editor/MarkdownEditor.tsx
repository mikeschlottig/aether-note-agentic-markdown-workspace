import React from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useDebounce } from 'react-use';
interface MarkdownEditorProps {
  sessionId: string;
}
export function MarkdownEditor({ sessionId }: MarkdownEditorProps) {
  const queryClient = useQueryClient();
  const [content, setContent] = React.useState('');
  const [title, setTitle] = React.useState('');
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
      <div className="max-w-3xl mx-auto py-12 px-8 space-y-4">
        <div className="h-10 w-2/3 bg-muted animate-pulse rounded" />
        <div className="h-64 w-full bg-muted animate-pulse rounded" />
      </div>
    );
  }
  return (
    <div className="max-w-4xl mx-auto py-12 px-6 md:px-12 min-h-full">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full text-4xl font-bold bg-transparent border-none outline-none mb-8 placeholder:text-muted/50 text-foreground"
        placeholder="Note Title"
      />
      <TextareaAutosize
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full bg-transparent border-none outline-none resize-none text-lg leading-relaxed placeholder:text-muted/50 text-foreground/90 font-mono"
        placeholder="Start writing..."
        minRows={10}
      />
    </div>
  );
}
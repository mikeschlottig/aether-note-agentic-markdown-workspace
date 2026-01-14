import React, { useState } from 'react';
import {
  Bold, Italic, Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Link as LinkIcon,
  Image as ImageIcon, Code, SquareCode, Columns, Maximize2, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { applyMarkdownAction, MarkdownAction } from '@/lib/editor-utils';
import { cn } from '@/lib/utils';
interface EditorToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  onContentChange: (value: string) => void;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
}
export function EditorToolbar({
  textareaRef,
  onContentChange,
  isPreviewOpen,
  onTogglePreview
}: EditorToolbarProps) {
  const [lastAction, setLastAction] = useState<string | null>(null);
  const handleAction = (action: MarkdownAction, label: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { value, selectionStart, selectionEnd } = applyMarkdownAction(textarea, action);
    onContentChange(value);
    setLastAction(label);
    setTimeout(() => setLastAction(null), 1000);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionEnd);
    }, 0);
  };
  const tools = [
    { icon: Bold, label: 'Bold', action: 'bold' as const },
    { icon: Italic, label: 'Italic', action: 'italic' as const },
    { icon: Heading1, label: 'H1', action: 'h1' as const },
    { icon: Heading2, label: 'H2', action: 'h2' as const },
    { icon: Heading3, label: 'H3', action: 'h3' as const },
    { icon: List, label: 'List', action: 'ul' as const },
    { icon: ListOrdered, label: 'Ordered', action: 'ol' as const },
    { icon: Quote, label: 'Quote', action: 'quote' as const },
    { icon: LinkIcon, label: 'Link', action: 'link' as const },
    { icon: ImageIcon, label: 'Image', action: 'image' as const },
    { icon: Code, label: 'Code', action: 'code' as const },
    { icon: SquareCode, label: 'Block', action: 'codeblock' as const },
  ];
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center gap-1.5 p-1.5 mb-6 border border-border/40 rounded-xl bg-muted/30 backdrop-blur-md sticky top-0 z-20 overflow-x-auto no-scrollbar shadow-sm">
        {tools.map((tool) => (
          <Tooltip key={tool.label}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-9 w-9 shrink-0 transition-all rounded-lg hover:bg-background hover:shadow-sm",
                  lastAction === tool.label && "text-primary bg-background"
                )}
                onClick={() => handleAction(tool.action, tool.label)}
              >
                {lastAction === tool.label ? <Check className="h-4 w-4 animate-in scale-in" /> : <tool.icon className="h-4 w-4" />}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs bg-popover/90 backdrop-blur">
              {tool.label}
            </TooltipContent>
          </Tooltip>
        ))}
        <Separator orientation="vertical" className="h-6 mx-1 bg-border/40" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isPreviewOpen ? "secondary" : "ghost"}
              size="icon"
              className="h-9 w-9 shrink-0 ml-auto rounded-lg"
              onClick={onTogglePreview}
            >
              {isPreviewOpen ? <Maximize2 className="h-4 w-4" /> : <Columns className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            {isPreviewOpen ? 'Toggle Editor Only' : 'Toggle Split View'}
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
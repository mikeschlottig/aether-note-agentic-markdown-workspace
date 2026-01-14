import React from 'react';
import { 
  Bold, Italic, Heading1, Heading2, Heading3, 
  List, ListOrdered, Quote, Link as LinkIcon, 
  Image as ImageIcon, Code, SquareCode, Columns, Maximize2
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
  const handleAction = (action: MarkdownAction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { value, selectionStart, selectionEnd } = applyMarkdownAction(textarea, action);
    onContentChange(value);
    // Defer focusing and selection to next tick to allow React to update the value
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
    { icon: List, label: 'Bullet List', action: 'ul' as const },
    { icon: ListOrdered, label: 'Numbered List', action: 'ol' as const },
    { icon: Quote, label: 'Quote', action: 'quote' as const },
    { icon: LinkIcon, label: 'Link', action: 'link' as const },
    { icon: ImageIcon, label: 'Image', action: 'image' as const },
    { icon: Code, label: 'Inline Code', action: 'code' as const },
    { icon: SquareCode, label: 'Code Block', action: 'codeblock' as const },
  ];
  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center gap-1 p-1 mb-4 border rounded-lg bg-background/50 backdrop-blur-sm sticky top-0 z-20 overflow-x-auto no-scrollbar">
        {tools.map((tool) => (
          <Tooltip key={tool.label}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => handleAction(tool.action)}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {tool.label}
            </TooltipContent>
          </Tooltip>
        ))}
        <Separator orientation="vertical" className="h-6 mx-1" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isPreviewOpen ? "secondary" : "ghost"}
              size="icon"
              className="h-8 w-8 shrink-0 ml-auto"
              onClick={onTogglePreview}
            >
              {isPreviewOpen ? <Maximize2 className="h-4 w-4" /> : <Columns className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="text-xs">
            {isPreviewOpen ? 'Editor Only' : 'Split View'}
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
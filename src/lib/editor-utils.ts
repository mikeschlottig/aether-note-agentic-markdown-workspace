/**
 * Utility functions for manipulating markdown text in a textarea.
 */
export type MarkdownAction =
  | 'bold'
  | 'italic'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'ul'
  | 'ol'
  | 'quote'
  | 'link'
  | 'image'
  | 'code'
  | 'codeblock';
export function applyMarkdownAction(
  textarea: HTMLTextAreaElement,
  action: MarkdownAction
): { value: string; selectionStart: number; selectionEnd: number } {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  const selection = text.substring(start, end);
  let replacement = '';
  let cursorOffset = 0;
  let cursorLength = 0;
  switch (action) {
    case 'bold':
      replacement = `**${selection || 'bold text'}**`;
      cursorOffset = 2;
      cursorLength = (selection || 'bold text').length;
      break;
    case 'italic':
      replacement = `*${selection || 'italic text'}*`;
      cursorOffset = 1;
      cursorLength = (selection || 'italic text').length;
      break;
    case 'h1':
      replacement = `\n# ${selection || 'Heading 1'}`;
      cursorOffset = 3;
      cursorLength = (selection || 'Heading 1').length;
      break;
    case 'h2':
      replacement = `\n## ${selection || 'Heading 2'}`;
      cursorOffset = 4;
      cursorLength = (selection || 'Heading 2').length;
      break;
    case 'h3':
      replacement = `\n### ${selection || 'Heading 3'}`;
      cursorOffset = 5;
      cursorLength = (selection || 'Heading 3').length;
      break;
    case 'ul':
      replacement = `\n- ${selection || 'list item'}`;
      cursorOffset = 3;
      cursorLength = (selection || 'list item').length;
      break;
    case 'ol':
      replacement = `\n1. ${selection || 'list item'}`;
      cursorOffset = 4;
      cursorLength = (selection || 'list item').length;
      break;
    case 'quote':
      replacement = `\n> ${selection || 'quote'}`;
      cursorOffset = 3;
      cursorLength = (selection || 'quote').length;
      break;
    case 'link':
      replacement = `[${selection || 'link text'}](https://example.com)`;
      cursorOffset = 1;
      cursorLength = (selection || 'link text').length;
      break;
    case 'image':
      replacement = `![${selection || 'alt text'}](https://example.com/image.png)`;
      cursorOffset = 2;
      cursorLength = (selection || 'alt text').length;
      break;
    case 'code':
      replacement = `\`${selection || 'code'}\``;
      cursorOffset = 1;
      cursorLength = (selection || 'code').length;
      break;
    case 'codeblock':
      replacement = `\n\`\`\`\n${selection || 'code block'}\n\`\`\``;
      cursorOffset = 5;
      cursorLength = (selection || 'code block').length;
      break;
    default:
      return { value: text, selectionStart: start, selectionEnd: end };
  }
  const newValue = text.substring(0, start) + replacement + text.substring(end);
  const newStart = start + cursorOffset;
  const newEnd = newStart + cursorLength;
  return {
    value: newValue,
    selectionStart: newStart,
    selectionEnd: newEnd,
  };
}
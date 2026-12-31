import React from 'react';

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Renders inline markdown-lite formatting safely without raw backticks or quotes:
 * - `code` -> <code className="inline-code">code</code>
 * - **bold** -> <strong>bold</strong>
 * - *italic* -> <em>italic</em>
 */
export function tokenizeRichText(input: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match `code`, **bold** (allowing inline `code` inside bold), or *italic*
  const pattern = /(`[^`]+`|\*\*(?:`[^`]+`|[^*])+\*\*|\*[^*\s][^*]*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code key={`c-${keyIdx++}`} className="inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[var(--text-primary)]">
          {tokenizeRichText(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {tokenizeRichText(token.slice(1, -1))}
        </em>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.slice(lastIndex));
  }

  return nodes;
}

export const RichText: React.FC<RichTextProps> = ({ text, className }) => {
  if (!text) return null;
  return <span className={className}>{tokenizeRichText(text)}</span>;
};

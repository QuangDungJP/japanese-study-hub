import React from 'react';
import ReactMarkdown from 'react-markdown';

interface FormattedTextProps {
  text?: string | null;
  className?: string;
  asInline?: boolean;
}

/**
 * Parses custom Furigana/Ruby syntax and HTML ruby tags into React elements.
 * Supported patterns:
 * 1. Markdown/Furigana syntax: {漢字|かんじ} or {漢字:かんじ} or {漢字^かんじ}
 * 2. Bracket syntax: [漢字]{かんじ} or [漢字](かんじ) (when base contains Han/CJK Kanji)
 * 3. Standard HTML tags: <ruby>漢字<rp>(</rp><rt>かんじ</rt><rp>)</rp></ruby> or <ruby>漢字<rt>かんじ</rt></ruby>
 */
export function renderWithRuby(input: string, keyPrefix = 'ruby'): React.ReactNode[] {
  if (!input) return [];

  // Combined Regex for:
  // 1. <ruby>(.*?)<rt>(.*?)<\/rt>(?:<rp>.*?<\/rp>)?<\/ruby>
  // 2. {([^|:^}]+)[|:^]([^}]+)}
  // 3. \[([^\s\]]+)\](?:\{([^\s}]+)\}|\(([^\s)]+)\))
  const regex = /<ruby\b[^>]*>(?:<rb>)?([\s\S]*?)(?:<\/rb>)?(?:\s*<rp>.*?<\/rp>\s*)?<rt\b[^>]*>([\s\S]*?)<\/rt>(?:\s*<rp>.*?<\/rp>\s*)?<\/ruby>|\{([^{|:^}\n]+)[|:^]([^{|:^}\n]+)\}|\[([^[\]\n]+)\](?:\{([^}\n]+)\}|\(([^)\n]+)\))/gi;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(input.substring(lastIndex, match.index));
    }

    let kanji = '';
    let reading = '';

    if (match[1] !== undefined && match[2] !== undefined) {
      // HTML <ruby> tag
      kanji = match[1];
      reading = match[2];
    } else if (match[3] !== undefined && match[4] !== undefined) {
      // {Kanji|Reading}
      kanji = match[3];
      reading = match[4];
    } else if (match[5] !== undefined && (match[6] !== undefined || match[7] !== undefined)) {
      // [Kanji]{Reading} or [Kanji](Reading)
      kanji = match[5];
      reading = match[6] ?? match[7] ?? '';
    }

    if (kanji && reading) {
      nodes.push(
        <ruby key={`${keyPrefix}-${match.index}`} className="ruby-base">
          {kanji}
          <rp className="ruby-rp">(</rp>
          <rt className="ruby-rt">{reading}</rt>
          <rp className="ruby-rp">)</rp>
        </ruby>
      );
    } else {
      nodes.push(match[0]);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(input.substring(lastIndex));
  }

  return nodes;
}

/**
 * Helper to convert HTML-style tags (<b>, <i>, <strong>, <em>) into Markdown (**bold**, *italic*)
 * so both Markdown syntaxes and HTML formatting tags render seamlessly.
 */
function normalizeFormatting(input: string): string {
  if (!input) return '';
  return input
    .replace(/<b\b[^>]*>(.*?)<\/b>/gi, '**$1**')
    .replace(/<strong\b[^>]*>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<i\b[^>]*>(.*?)<\/i>/gi, '*$1*')
    .replace(/<em\b[^>]*>(.*?)<\/em>/gi, '*$1*')
    .replace(/<u\b[^>]*>(.*?)<\/u>/gi, '<u>$1</u>');
}

export const FormattedText: React.FC<FormattedTextProps> = ({ text, className = '', asInline = true }) => {
  if (!text) return null;

  // Check if string contains ruby/furigana patterns
  const hasRubyPattern =
    /<ruby\b/i.test(text) ||
    /\{[^{|:^}\n]+[|:^][^{|:^}\n]+\}/.test(text) ||
    /\[[^[\]\n]+\]\{[^}\n]+\}/.test(text);

  // If no markdown markup and no ruby pattern, return plain span
  const normalized = normalizeFormatting(text);
  const hasMarkdown = normalized.includes('*') || normalized.includes('_') || normalized.includes('`') || normalized.includes('#');

  if (!hasMarkdown && !hasRubyPattern && !normalized.includes('<')) {
    return <span className={className}>{text}</span>;
  }

  // Component to render text with furigana support inside react-markdown
  const renderTextWithRuby = (content: string, prefix = 'text') => {
    return renderWithRuby(content, prefix);
  };

  if (asInline) {
    return (
      <span className={`inline-formatted-text ${className}`}>
        <ReactMarkdown
          components={{
            p: ({ children }) => <span className="inline">{children}</span>,
            strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
            em: ({ children }) => <em className="italic">{children}</em>,
            text: ({ node }) => {
              const val = (node as any)?.value || '';
              return <>{renderTextWithRuby(val, 'inline')}</>;
            },
          }}
        >
          {normalized}
        </ReactMarkdown>
      </span>
    );
  }

  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown
        components={{
          p: ({ children }) => <p className="my-1.5 leading-relaxed">{children}</p>,
          strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          text: ({ node }) => {
            const val = (node as any)?.value || '';
            return <>{renderTextWithRuby(val, 'block')}</>;
          },
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  );
};

export default FormattedText;

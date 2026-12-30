import { Fragment } from 'react';

interface InlineCodeTextProps {
  text: string;
  className?: string;
}

export function InlineCodeText({ text, className }: InlineCodeTextProps) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={i}
              className="px-1 py-px mx-0.5 bg-[#0A0909] border border-[#292522] font-mono-tech text-[0.9em] text-[#FF963C]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </span>
  );
}

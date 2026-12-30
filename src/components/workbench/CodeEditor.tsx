import type { KeyboardEvent } from 'react';
import { Lock } from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange?: (next: string) => void;
  readOnly?: boolean;
  compact?: boolean;
  fileName: string;
  language: string;
  onRunShortcut?: () => void;
}

export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  compact = false,
  fileName,
  language,
  onRunShortcut,
}: CodeEditorProps) {
  const lines = value.split('\n');
  const indentSpaces = language === 'python' ? 4 : 2;
  const readOnlyRows = Math.max(2, Math.min(10, lines.length));

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunShortcut?.();
      return;
    }
    if (e.key === 'Tab' && !readOnly && onChange) {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const indent = ' '.repeat(indentSpaces);
      const next = value.slice(0, start) + indent + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + indent.length;
      });
    }
  }

  return (
    <div className="flex flex-col h-full rounded-2xl bg-[#080706] border border-white/[0.08] overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.38)]">
      {/* macOS Obsidian Editor Header Bar */}
      <div className="h-9 sm:h-10 px-3 sm:px-3.5 border-b border-white/[0.06] bg-[#13110F] flex items-center justify-between text-xs shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF7A18]/25 bg-[#1B1511] px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#F6F1EB] truncate">
            {fileName}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[#8D847C] shrink-0">
          <span className="hidden sm:inline font-mono-tech uppercase tracking-wider text-[10px]">
            {language} · Spaces: {indentSpaces}
          </span>
          {readOnly ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#FF7A18]/30 bg-[#FF6A00]/10 px-2 py-0.5 text-[10.5px] font-medium text-[#FFB347]">
              <Lock className="w-3 h-3" />
              Read-only
            </span>
          ) : (
            <span className="hidden sm:inline text-[10.5px] text-[#9A9189]">Ctrl+Enter to run</span>
          )}
        </div>
      </div>

      <div className="relative flex-1 flex overflow-auto font-mono-tech text-[13px] leading-[1.65]">
        {/* Gutter Line Numbers */}
        <div
          aria-hidden="true"
          className={`px-2.5 sm:px-3 text-right select-none bg-[#0C0B0A] border-r border-white/[0.05] text-[#665C54] shrink-0 ${
            readOnly ? 'py-2.5 sm:py-3' : 'py-2.5 sm:py-3.5'
          }`}
        >
          {lines.map((_, i) => (
            <div key={i} className="leading-[1.65]">
              {String(i + 1).padStart(2, '0')}
            </div>
          ))}
        </div>

        {/* Editable / ReadOnly Textarea */}
        <textarea
          value={value}
          rows={readOnly ? readOnlyRows : undefined}
          onChange={(e) => !readOnly && onChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className={`flex-1 w-full bg-transparent text-[#F6F1EB] resize-none outline-none font-mono-tech text-[13px] leading-[1.65] whitespace-pre overflow-x-auto ${
            readOnly
              ? 'text-[#C3B9B0] cursor-default py-2.5 px-3 sm:py-3 sm:px-3.5'
              : compact
              ? 'h-full min-h-[126px] sm:min-h-[205px] p-2.5 sm:p-3.5'
              : 'h-full min-h-[200px] sm:min-h-[220px] p-3 sm:p-3.5'
          }`}
        />
      </div>
    </div>
  );
}

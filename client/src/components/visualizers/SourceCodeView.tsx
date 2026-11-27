import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { StudioPanel } from './StudioPanel';

interface SourceCodeViewProps {
  title: string;
  code: string;
  activeLine?: number | null;
  tone?: 'amber' | 'cyan' | 'violet';
  rightSlot?: ReactNode;
}

const JS_KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'async',
  'await',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'new',
  'try',
  'catch',
  'finally',
  'throw',
  'import',
  'export',
  'from',
  'class',
  'extends',
  'true',
  'false',
  'null',
  'undefined',
  'this',
  'of',
  'in',
  'yield',
]);

function highlightLineTokens(line: string): ReactNode[] {
  const tokenRegex =
    /(\/\/.*$|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g;

  const nodes: ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(line.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('//')) {
      nodes.push(
        <span key={match.index} className="italic text-inkfaint">
          {token}
        </span>
      );
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith('`')
    ) {
      nodes.push(
        <span key={match.index} className="text-cobalt">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <span key={match.index} className="text-ochre">
          {token}
        </span>
      );
    } else if (JS_KEYWORDS.has(token)) {
      nodes.push(
        <span key={match.index} className="font-semibold text-accent">
          {token}
        </span>
      );
    } else if (
      token === 'console' ||
      token === 'Promise' ||
      token === 'Object' ||
      token === 'Array' ||
      token === 'setTimeout' ||
      token === 'clearTimeout' ||
      token === 'queueMicrotask' ||
      token === 'structuredClone'
    ) {
      nodes.push(
        <span key={match.index} className="font-medium text-ochre">
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < line.length) {
    nodes.push(line.slice(lastIdx));
  }
  return nodes;
}

export function SourceCodeView({
  title,
  code,
  activeLine = null,
  tone = 'amber',
  rightSlot,
}: SourceCodeViewProps) {
  const lines = code.split('\n');

  return (
    <StudioPanel title={title} tone={tone} rightSlot={rightSlot} bodyClassName="p-0">
      <div
        dir="ltr"
        className="studio-scroll overflow-x-auto bg-codebg py-3 font-mono text-[12.5px] leading-[1.7] text-ink sm:text-[13px]"
      >
        {lines.map((lineText, idx) => {
          const lineNumber = idx + 1;
          const isActive = activeLine === lineNumber;
          return (
            <div
              key={lineNumber}
              className={`relative mx-2 flex items-center rounded-lg px-2.5 transition-colors duration-200 ${
                isActive ? 'bg-accent/12' : 'hover:bg-elevated/40'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`active-code-rail-${title}`}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  aria-hidden="true"
                  className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full bg-accent"
                />
              )}
              <span
                className={`w-7 shrink-0 select-none pr-3 text-right text-[11px] sm:w-8 sm:pr-4 sm:text-[12px] ${
                  isActive ? 'font-bold text-accent' : 'text-inkfaint'
                }`}
              >
                {lineNumber}
              </span>
              <pre className="whitespace-pre font-mono">
                {lineText.length > 0 ? highlightLineTokens(lineText) : ' '}
              </pre>
            </div>
          );
        })}
      </div>
    </StudioPanel>
  );
}

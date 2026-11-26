import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export function MarkdownRenderer({ content = '' }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!content) return null;

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // 1. Split code blocks vs normal blocks
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 text-xs leading-relaxed text-slate-800 break-words font-sans">
      {parts.map((part, index) => {
        if (!part) return null;

        if (part.startsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const firstLine = lines[0].trim();
          const hasLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
          const lang = hasLang ? firstLine : 'text';
          const codeBody = hasLang ? lines.slice(1).join('\n') : lines.join('\n');

          return (
            <div
              key={index}
              className="my-3 rounded-xl border border-slate-700 bg-slate-900 text-slate-100 overflow-hidden shadow-xs"
            >
              <div className="flex items-center justify-between px-3 py-1.5 bg-slate-800/90 border-b border-slate-700/60 text-[11px] font-mono text-slate-400">
                <span className="uppercase tracking-wider font-semibold">{lang}</span>
                <button
                  onClick={() => handleCopy(codeBody, index)}
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  title="Copy code"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-sans text-[10px]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="font-sans text-[10px]">Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 text-[11px] font-mono overflow-x-auto leading-normal text-slate-200">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        // 2. Process blocks: line-by-line chunking into Tables, Headings, Lists, Paragraphs
        const rawLines = part.split('\n');
        const blocks = [];
        let currentTable = null;
        let currentList = null;
        let currentParagraph = [];

        const flushParagraph = () => {
          if (currentParagraph.length > 0) {
            blocks.push({ type: 'p', lines: [...currentParagraph] });
            currentParagraph = [];
          }
        };

        const flushList = () => {
          if (currentList) {
            blocks.push(currentList);
            currentList = null;
          }
        };

        const flushTable = () => {
          if (currentTable) {
            blocks.push(currentTable);
            currentTable = null;
          }
        };

        for (let i = 0; i < rawLines.length; i++) {
          const line = rawLines[i];
          const trimmed = line.trim();

          // Empty line
          if (!trimmed) {
            flushParagraph();
            flushList();
            flushTable();
            continue;
          }

          // Table Line
          if (trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.length > 2) {
            flushParagraph();
            flushList();
            if (!currentTable) {
              currentTable = { type: 'table', rows: [] };
            }
            currentTable.rows.push(trimmed);
            continue;
          } else {
            flushTable();
          }

          // Headings
          if (/^#{1,6}\s+/.test(trimmed)) {
            flushParagraph();
            flushList();
            const level = trimmed.match(/^#+/)[0].length;
            const text = trimmed.replace(/^#+\s+/, '');
            blocks.push({ type: 'heading', level, text });
            continue;
          }

          // Blockquote
          if (trimmed.startsWith('> ')) {
            flushParagraph();
            flushList();
            blocks.push({ type: 'blockquote', text: trimmed.slice(2) });
            continue;
          }

          // Unordered List (- or *)
          if (/^[-*]\s+/.test(trimmed)) {
            flushParagraph();
            if (!currentList || currentList.style !== 'ul') {
              flushList();
              currentList = { type: 'list', style: 'ul', items: [] };
            }
            currentList.items.push(trimmed.replace(/^[-*]\s+/, ''));
            continue;
          }

          // Ordered List (1. 2.)
          if (/^\d+\.\s+/.test(trimmed)) {
            flushParagraph();
            if (!currentList || currentList.style !== 'ol') {
              flushList();
              currentList = { type: 'list', style: 'ol', items: [] };
            }
            currentList.items.push(trimmed.replace(/^\d+\.\s+/, ''));
            continue;
          }

          // Regular paragraph line
          flushList();
          currentParagraph.push(line);
        }

        flushParagraph();
        flushList();
        flushTable();

        return (
          <div key={index} className="space-y-2">
            {blocks.map((block, bIdx) => {
              if (block.type === 'heading') {
                if (block.level === 1) {
                  return (
                    <h2 key={bIdx} className="font-extrabold text-slate-900 text-base mt-4 mb-2 pb-1 border-b border-slate-200">
                      {renderInline(block.text)}
                    </h2>
                  );
                }
                if (block.level === 2) {
                  return (
                    <h3 key={bIdx} className="font-bold text-slate-900 text-sm mt-3.5 mb-1.5">
                      {renderInline(block.text)}
                    </h3>
                  );
                }
                return (
                  <h4 key={bIdx} className="font-bold text-slate-800 text-xs mt-3 mb-1">
                    {renderInline(block.text)}
                  </h4>
                );
              }

              if (block.type === 'blockquote') {
                return (
                  <blockquote key={bIdx} className="border-l-3 border-blue-500 pl-3 py-1 my-1.5 bg-blue-50/40 rounded-r-lg text-slate-700 italic">
                    {renderInline(block.text)}
                  </blockquote>
                );
              }

              if (block.type === 'list') {
                if (block.style === 'ol') {
                  return (
                    <ol key={bIdx} className="list-decimal pl-5 space-y-1 my-1.5">
                      {block.items.map((it, itIdx) => (
                        <li key={itIdx} className="text-slate-700">
                          {renderInline(it)}
                        </li>
                      ))}
                    </ol>
                  );
                }
                return (
                  <ul key={bIdx} className="list-disc pl-5 space-y-1 my-1.5">
                    {block.items.map((it, itIdx) => (
                      <li key={itIdx} className="text-slate-700">
                        {renderInline(it)}
                      </li>
                    ))}
                  </ul>
                );
              }

              if (block.type === 'table') {
                const headerLine = block.rows[0];
                const headers = headerLine.split('|').slice(1, -1).map((h) => h.trim());
                // Skip separator row (index 1) if it contains ---
                const dataRows = block.rows.slice(1).filter((r) => !/^[|\s:-]+$/.test(r));

                return (
                  <div key={bIdx} className="overflow-x-auto my-3 rounded-lg border border-slate-200 bg-white shadow-2xs">
                    <table className="min-w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                        <tr>
                          {headers.map((h, hIdx) => (
                            <th key={hIdx} className="px-3 py-2 border-r border-slate-200 last:border-0">
                              {renderInline(h)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {dataRows.map((r, rIdx) => {
                          const cells = r.split('|').slice(1, -1).map((c) => c.trim());
                          return (
                            <tr key={rIdx} className="hover:bg-slate-50/50">
                              {cells.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 border-r border-slate-100 last:border-0 text-slate-700">
                                  {renderInline(cell)}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              }

              if (block.type === 'p') {
                const text = block.lines.join(' ');
                return (
                  <p key={bIdx} className="text-slate-700 leading-relaxed">
                    {renderInline(text)}
                  </p>
                );
              }

              return null;
            })}
          </div>
        );
      })}
    </div>
  );
}

// Inline formatting helper for Bold, Italic, Code spans, Math/KaTeX cleanups, and Links
function renderInline(text) {
  if (!text) return '';

  // Clean raw KaTeX syntax into clean readable representations
  let cleaned = text
    .replace(/\\pm/g, '±')
    .replace(/\\to/g, '→')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\approx/g, '≈')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\times/g, '×')
    .replace(/\\%/g, '%')
    .replace(/\$([^$]+)\$/g, '$1'); // unwrap inline math $...$

  // Process inline code `...`
  const codeSegments = cleaned.split(/(`[^`]+`)/g);

  return codeSegments.map((segment, segIdx) => {
    if (segment.startsWith('`') && segment.endsWith('`') && segment.length >= 2) {
      return (
        <code key={segIdx} className="px-1.5 py-0.5 rounded bg-slate-100 text-blue-700 font-mono text-[11px] border border-slate-200 font-medium">
          {segment.slice(1, -1)}
        </code>
      );
    }

    // Process bold **...**
    const boldSegments = segment.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={segIdx}>
        {boldSegments.map((bSeg, bIdx) => {
          if (bSeg.startsWith('**') && bSeg.endsWith('**') && bSeg.length >= 4) {
            return (
              <strong key={bIdx} className="font-bold text-slate-900">
                {bSeg.slice(2, -2)}
              </strong>
            );
          }

          // Process italic *...*
          const italicSegments = bSeg.split(/(\*[^*]+\*)/g);
          return (
            <span key={bIdx}>
              {italicSegments.map((iSeg, iIdx) => {
                if (iSeg.startsWith('*') && iSeg.endsWith('*') && iSeg.length >= 3) {
                  return (
                    <em key={iIdx} className="italic text-slate-700">
                      {iSeg.slice(1, -1)}
                    </em>
                  );
                }
                return iSeg;
              })}
            </span>
          );
        })}
      </span>
    );
  });
}

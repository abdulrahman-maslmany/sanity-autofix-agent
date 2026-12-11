'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function MarkdownMessage({content}: {content: string}) {
  const cleanContent = content
    .replace(/^(\s*\|.*)$/gm, (r) => r.replace(/<br\s*\/?>/gi, ' \u2022 '))
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/([\u0600-\u06FF][\u0600-\u06FF\s]{1,40}?)\s*\(\s*\1\s*\)/g, '$1')
  const isRtl = /[\u0600-\u06FF]/.test(cleanContent)
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`space-y-3 text-sm leading-relaxed text-slate-200 print:text-slate-900 ${isRtl ? 'text-right' : 'text-left'}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({children}) => (
            <h1 className="text-lg font-bold text-white print:text-slate-950 print:break-after-avoid mt-3 mb-2 border-b border-slate-700 print:border-slate-300 pb-1">
              {children}
            </h1>
          ),
          h2: ({children}) => (
            <h2 className="text-base font-bold text-white print:text-slate-950 print:break-after-avoid mt-4 mb-2 border-b border-slate-700 print:border-slate-300 pb-1">
              {children}
            </h2>
          ),
          h3: ({children}) => (
            <h3 className="text-sm font-semibold text-blue-300 print:text-blue-800 print:break-after-avoid mt-3 mb-1">
              {children}
            </h3>
          ),
          h4: ({children}) => (
            <h4 className="text-sm font-semibold text-slate-100 print:text-slate-900 print:break-after-avoid mt-3 mb-1">
              {children}
            </h4>
          ),
          p: ({children}) => <p className="leading-relaxed print:text-slate-800">{children}</p>,
          strong: ({children}) => (
            <strong className="font-semibold text-white print:text-slate-950">{children}</strong>
          ),
          table: ({children}) => (
            <div className="overflow-x-auto print:overflow-visible my-3 rounded-xl border border-slate-700 print:border-slate-300 bg-slate-900/60 print:bg-white">
              <table
                className={`w-full border-collapse text-xs sm:text-sm print:text-xs ${isRtl ? 'text-right' : 'text-left'}`}
              >
                {children}
              </table>
            </div>
          ),
          thead: ({children}) => (
            <thead className="bg-slate-900 print:bg-slate-100 text-slate-200 print:text-slate-900 font-semibold">
              {children}
            </thead>
          ),
          tr: ({children}) => <tr className="print:break-inside-avoid">{children}</tr>,
          th: ({children}) => (
            <th className="px-3 py-2 print:px-2 print:py-1.5 border-b border-slate-700 print:border-slate-300 whitespace-nowrap print:whitespace-normal">
              {children}
            </th>
          ),
          td: ({children}) => (
            <td className="px-3 py-2 print:px-2 print:py-1.5 border-b border-slate-800/80 print:border-slate-200 align-top print:text-slate-800">
              {children}
            </td>
          ),
          code: ({children}) => (
            <code
              dir="ltr"
              className="inline-block px-1.5 py-0.5 rounded bg-slate-950 print:bg-slate-100 text-emerald-300 print:text-emerald-800 font-mono text-xs border border-slate-800 print:border-slate-300"
            >
              {children}
            </code>
          ),
          blockquote: ({children}) => (
            <blockquote
              className={`py-1.5 my-2 print:break-inside-avoid bg-slate-900/60 print:bg-slate-50 text-slate-300 print:text-slate-800 ${isRtl ? 'border-r-4 border-blue-500 pr-3 pl-2 rounded-l-lg' : 'border-l-4 border-blue-500 pl-3 pr-2 rounded-r-lg'}`}
            >
              {children}
            </blockquote>
          ),
          ul: ({children}) => (
            <ul
              className={`list-disc space-y-1 text-slate-200 print:text-slate-800 ${isRtl ? 'pr-5' : 'pl-5'}`}
            >
              {children}
            </ul>
          ),
          ol: ({children}) => (
            <ol
              className={`list-decimal space-y-1 text-slate-200 print:text-slate-800 ${isRtl ? 'pr-5' : 'pl-5'}`}
            >
              {children}
            </ol>
          ),
          hr: () => <hr className="border-slate-700 print:border-slate-300 my-3" />,
        }}
      >
        {cleanContent}
      </ReactMarkdown>
    </div>
  )
}

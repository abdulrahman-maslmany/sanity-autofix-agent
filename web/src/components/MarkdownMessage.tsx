'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function MarkdownMessage({content}: {content: string}) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-200 print:text-slate-900">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({children}) => (
            <h1 className="text-lg font-bold text-white print:text-slate-950 mt-3 mb-2 border-b border-slate-700 print:border-slate-300 pb-1">
              {children}
            </h1>
          ),
          h2: ({children}) => (
            <h2 className="text-base font-bold text-white print:text-slate-950 mt-4 mb-2 border-b border-slate-700 print:border-slate-300 pb-1">
              {children}
            </h2>
          ),
          h3: ({children}) => (
            <h3 className="text-sm font-semibold text-blue-300 print:text-blue-800 mt-3 mb-1">
              {children}
            </h3>
          ),
          h4: ({children}) => (
            <h4 className="text-sm font-semibold text-slate-100 print:text-slate-900 mt-3 mb-1">
              {children}
            </h4>
          ),
          p: ({children}) => <p className="leading-relaxed print:text-slate-800">{children}</p>,
          strong: ({children}) => (
            <strong className="font-semibold text-white print:text-slate-950">{children}</strong>
          ),
          table: ({children}) => (
            <div className="overflow-x-auto print:overflow-visible my-3 rounded-xl border border-slate-700 print:border-slate-300 bg-slate-900/60 print:bg-white">
              <table className="w-full text-left border-collapse text-xs sm:text-sm print:text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({children}) => (
            <thead className="bg-slate-900 print:bg-slate-100 text-slate-200 print:text-slate-900 font-semibold">
              {children}
            </thead>
          ),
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
            <code className="px-1.5 py-0.5 rounded bg-slate-950 print:bg-slate-100 text-emerald-300 print:text-emerald-800 font-mono text-xs border border-slate-800 print:border-slate-300">
              {children}
            </code>
          ),
          blockquote: ({children}) => (
            <blockquote className="border-l-4 border-blue-500 pl-3 py-1.5 my-2 bg-slate-900/60 print:bg-slate-50 text-slate-300 print:text-slate-800 rounded-r-lg">
              {children}
            </blockquote>
          ),
          ul: ({children}) => (
            <ul className="list-disc pl-5 space-y-1 text-slate-200 print:text-slate-800">
              {children}
            </ul>
          ),
          ol: ({children}) => (
            <ol className="list-decimal pl-5 space-y-1 text-slate-200 print:text-slate-800">
              {children}
            </ol>
          ),
          hr: () => <hr className="border-slate-700 print:border-slate-300 my-3" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
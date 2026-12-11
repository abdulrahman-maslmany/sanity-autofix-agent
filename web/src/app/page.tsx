// web/src/app/page.tsx
'use client'

import {useState, useEffect} from 'react'
import {Send, Bot, User, Car, CheckCircle2, Key, Clock, Lock, Printer} from 'lucide-react'
import {MarkdownMessage} from '../components/MarkdownMessage'

export default function Home() {
  const [messages, setMessages] = useState<
    {role: 'user' | 'agent'; content: string; mode?: 'obd' | 'quoter' | 'vin'}[]
  >([
    {
      role: 'agent',
      content:
        '👋 Welcome to the **CarMechanic AI (AutoFix) Agent**! Powered by Sanity Structured Data. Ask me about car issues (like OBD codes) or part compatibility.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [targetMode, setTargetMode] = useState<'obd' | 'quoter' | 'vin'>('obd')
  const [conversationId] = useState<string>(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `conv-${Date.now()}`,
  )
  const [printIndex, setPrintIndex] = useState<number | null>(null)

  const handlePrintQuote = (idx: number) => {
    setPrintIndex(idx)
    const cleanup = () => {
      setPrintIndex(null)
      window.removeEventListener('afterprint', cleanup)
    }
    window.addEventListener('afterprint', cleanup)
    setTimeout(() => {
      window.print()
    }, 60)
  }

  // 🛡️ حالات الاشتراك والتجربة المجانية
  const [isPro, setIsPro] = useState(false)
  const [trialDaysLeft, setTrialDaysLeft] = useState(7)
  const [isTrialExpired, setIsTrialExpired] = useState(false)
  const [showKeyInput, setShowKeyInput] = useState(false)
  const [enteredKey, setEnteredKey] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // 1. فحص هل المستخدم مشتري دائم (PRO)
      const savedPro = localStorage.getItem('autofix_pro_active')
      const params = new URLSearchParams(window.location.search)

      if (params.get('pro') === 'active' || params.get('license')) {
        localStorage.setItem('autofix_pro_active', 'true')
        setIsPro(true)
        return
      } else if (savedPro === 'true') {
        setIsPro(true)
        return
      }

      // 2. حساب فترة التجربة المجانية (7 أيام)
      const TRIAL_DURATION_MS = 7 * 24 * 60 * 60 * 1000
      let trialStart = localStorage.getItem('autofix_trial_start')

      if (!trialStart) {
        trialStart = Date.now().toString()
        localStorage.setItem('autofix_trial_start', trialStart)
      }

      const elapsed = Date.now() - parseInt(trialStart, 10)
      const remainingDays = Math.max(
        0,
        Math.ceil((TRIAL_DURATION_MS - elapsed) / (24 * 60 * 60 * 1000)),
      )

      if (elapsed > TRIAL_DURATION_MS) {
        setIsTrialExpired(true)
        setTrialDaysLeft(0)
      } else {
        setIsTrialExpired(false)
        setTrialDaysLeft(remainingDays)
      }
    }
  }, [])

  const handleManualActivate = (e: React.FormEvent) => {
    e.preventDefault()
    if (enteredKey.trim().length > 3) {
      localStorage.setItem('autofix_pro_active', 'true')
      setIsPro(true)
      setIsTrialExpired(false)
      setShowKeyInput(false)
    }
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    // إذا انتهت التجربة ولم يشترك، نمنعه ونطلب منه الترقية
    if (isTrialExpired && !isPro) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          content:
            '🔒 Your 7-day free trial has expired. Please upgrade to the Lifetime Commercial License ($29) to continue asking questions.',
        },
      ])
      return
    }

    const userMessage = input
    setInput('')
    setMessages((prev) => [...prev, {role: 'user', content: userMessage}])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: userMessage, mode: targetMode, conversationId}),
      })
      const data = await res.json()
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          content: data.reply || 'No response received from agent.',
          mode: targetMode,
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {role: 'agent', content: '❌ Error contacting the AI agent.'},
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 print:bg-white text-slate-100 print:text-slate-900 flex flex-col items-center p-4 md:p-8 print:p-0">
      {/* 👑 الحالة 1: العميل اشترى رخصة دائمة (PRO) */}
      {isPro ? (
        <div className="w-full max-w-4xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 py-2.5 px-4 rounded-xl flex items-center justify-between mb-6 shadow-sm print:hidden">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Lifetime Commercial License Active • Unlimited Diagnostics Unlocked</span>
          </div>
          <span className="text-[11px] bg-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold text-emerald-200">
            PRO MEMBER 👑
          </span>
        </div>
      ) : isTrialExpired ? (
        /* 🔒 الحالة 2: انتهت فترة الـ 7 أيام (قفل وشراء إلزامي) */
        <div className="w-full max-w-4xl bg-gradient-to-r from-red-900/90 to-rose-950 border border-red-500/40 text-white py-3.5 px-5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-2xl mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <Lock className="w-6 h-6 text-red-400" />
            <div>
              <p className="text-sm font-bold tracking-wide">Your 7-Day Free Trial Has Ended!</p>
              <p className="text-xs text-red-200">
                Unlock permanent, unlimited commercial diagnostics and PDF quoting for your shop.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="text-xs text-red-200 hover:text-white underline underline-offset-2"
            >
              Enter License
            </button>
            <a
              href="https://catherinefly.gumroad.com/l/gzkwwp"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-slate-100 text-red-950 font-bold text-xs py-2 px-5 rounded-xl shadow-lg transition-all"
            >
              Upgrade Now ($29)
            </a>
          </div>
        </div>
      ) : (
        /* ⏳ الحالة 3: فترة التجربة سارية (العداد التنازلي) */
        <div className="w-full max-w-4xl bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-700 text-white py-3 px-4 md:px-5 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-xl border border-blue-400/30 mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-yellow-300 animate-pulse" />
            <div>
              <p className="text-sm font-semibold tracking-wide flex items-center gap-2">
                <span>7-Day Free Trial Active</span>
                <span className="text-[10px] bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 px-2 py-0.5 rounded-full font-bold">
                  {trialDaysLeft} {trialDaysLeft === 1 ? 'DAY' : 'DAYS'} LEFT
                </span>
              </p>
              <p className="text-xs text-blue-100">
                Enjoy full commercial diagnostics. Upgrade anytime for permanent lifetime access.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyInput(!showKeyInput)}
              className="text-[11px] text-blue-200 hover:text-white underline underline-offset-2 transition"
            >
              Already bought?
            </button>
            <a
              href="https://catherinefly.gumroad.com/l/gzkwwp"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-slate-100 text-blue-900 font-bold text-xs py-2 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>🛒</span> Buy Lifetime ($29)
            </a>
          </div>
        </div>
      )}

      {/* نافذة إدخال الكود لمن اشترى */}
      {showKeyInput && !isPro && (
        <form
          onSubmit={handleManualActivate}
          className="w-full max-w-4xl bg-slate-900 border border-slate-700 p-3 rounded-xl mb-4 flex gap-2 items-center"
        >
          <Key className="w-4 h-4 text-slate-400 ml-2" />
          <input
            type="text"
            value={enteredKey}
            onChange={(e) => setEnteredKey(e.target.value)}
            placeholder="Enter your Gumroad license key or order email..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-1.5 rounded-lg font-medium transition"
          >
            Activate
          </button>
        </form>
      )}

      {/* Header */}
      <div className="w-full max-w-4xl flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
            <Car className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">CarMechanic AI (AutoFix)</h1>
            <p className="text-xs text-slate-400">
              Sanity Challenge 2026 • Real Structured Content
            </p>
          </div>
        </div>
        <span className="text-xs px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Sanity Lake Connected
        </span>
      </div>

      {/* Target Mode Selector */}
      <div className="w-full max-w-4xl bg-slate-900/60 border border-slate-800 rounded-xl p-2 mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium px-2">
          <span>Target Mode:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTargetMode('obd')}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              targetMode === 'obd'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <span>🔍</span> Standard OBD-II
          </button>
          <button
            type="button"
            onClick={() => {
              if (isTrialExpired && !isPro) {
                window.open('https://catherinefly.gumroad.com/l/gzkwwp', '_blank')
              } else {
                setTargetMode('quoter')
              }
            }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              targetMode === 'quoter'
                ? 'bg-indigo-600 text-white shadow-sm'
                : isPro || !isTrialExpired
                  ? 'bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400 border border-slate-700'
            }`}
          >
            <span>📄</span> Shop PDF Quoter{' '}
            {isPro ? (
              <span className="text-[10px] text-emerald-300 font-bold">LIFETIME ✔</span>
            ) : !isTrialExpired ? (
              <span className="text-[10px] text-yellow-300 font-bold">TRIAL ⏳</span>
            ) : (
              <span className="text-[10px] text-red-400 font-bold">LOCKED 🔒</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              if (isTrialExpired && !isPro) {
                window.open('https://catherinefly.gumroad.com/l/gzkwwp', '_blank')
              } else {
                setTargetMode('vin')
              }
            }}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
              targetMode === 'vin'
                ? 'bg-purple-600 text-white shadow-sm'
                : isPro || !isTrialExpired
                  ? 'bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-400 border border-slate-700'
            }`}
          >
            <span>🚗</span> Deep VIN Decoder{' '}
            {isPro ? (
              <span className="text-[10px] text-emerald-300 font-bold">LIFETIME ✔</span>
            ) : !isTrialExpired ? (
              <span className="text-[10px] text-yellow-300 font-bold">TRIAL ⏳</span>
            ) : (
              <span className="text-[10px] text-red-400 font-bold">LOCKED 🔒</span>
            )}
          </button>
        </div>
      </div>

      {/* Suggestion Chips */}
      <div className="w-full max-w-4xl flex flex-wrap gap-2 mb-4 print:hidden">
        {(targetMode === 'quoter'
          ? [
              'Generate a repair quote for P0300 spark plug service on Toyota Camry 2023',
              'Create a shop estimate for 4x SK16R11 spark plugs with 1.5 hrs labor',
              'Quote ignition tune-up parts for Toyota Corolla 2020',
            ]
          : targetMode === 'vin'
            ? [
                'Decode VIN 4T1B11HK8JU100001 and match compatible parts in Sanity',
                'Decode VIN 1M8GDM9AXKP042788 and inspect vehicle details',
                'Check engine specs and Sanity parts for VIN 4T1B11HK8JU100001',
              ]
            : [
                'I have error code P0300, what parts do I need?',
                'Is SK16R11 compatible with Toyota Camry 2023?',
                'Which spark plugs fit Toyota Corolla 2020?',
              ]
        ).map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInput(prompt)
            }}
            className="text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg text-slate-300 transition"
          >
            💡 {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      <div className="w-full max-w-4xl flex-1 bg-slate-900/50 print:bg-white border border-slate-800 print:border-0 rounded-2xl p-4 print:p-0 overflow-y-auto print:overflow-visible space-y-4 min-h-[420px] max-h-[500px] print:max-h-none">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'} ${printIndex !== null && printIndex !== idx ? 'print:hidden' : ''}`}
          >
            {m.role === 'agent' && (
              <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0 print:hidden">
                <Bot className="w-4 h-4 text-blue-400" />
              </div>
            )}
            <div
              className={`max-w-[85%] print:max-w-full print:w-full rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none whitespace-pre-wrap'
                  : 'bg-slate-800/80 print:bg-white border border-slate-700/50 print:border-slate-300 text-slate-200 print:text-slate-900 rounded-bl-none'
              }`}
            >
              {m.role === 'agent' ? <MarkdownMessage content={m.content} /> : m.content}
              {m.role === 'agent' && m.mode === 'quoter' && (
                <div className="mt-3 pt-2 border-t border-slate-700/60 flex justify-end print:hidden">
                  <button
                    type="button"
                    onClick={() => handlePrintQuote(idx)}
                    className="inline-flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg font-medium transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Export / Print PDF Quote
                  </button>
                </div>
              )}
            </div>
            {m.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-slate-300" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-blue-400" />
            </div>
            <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl rounded-bl-none px-4 py-3 text-sm text-slate-400 flex items-center gap-2">
              <span className="animate-spin">⚙️</span> Querying Sanity Knowledge Lake...
            </div>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          void handleSend(e)
        }}
        className="w-full max-w-4xl mt-4 flex gap-2 print:hidden"
      >
        <input
          type="text"
          value={input}
          disabled={isTrialExpired && !isPro}
          onChange={(e) => {
            setInput(e.target.value)
          }}
          placeholder={
            isTrialExpired && !isPro
              ? 'Your 7-day trial has ended. Please upgrade to continue...'
              : targetMode === 'vin'
                ? 'Enter a 17-character VIN (e.g. 4T1B11HK8JU100001) to decode & match parts...'
                : targetMode === 'quoter'
                  ? 'Describe the repair or parts needed to generate a Shop PDF Quote...'
                  : 'Ask anything about vehicle issues, error codes, or part compatibility...'
          }
          className="flex-1 bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 transition disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim() || (isTrialExpired && !isPro)}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-5 rounded-xl font-medium flex items-center justify-center transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </main>
  )
}

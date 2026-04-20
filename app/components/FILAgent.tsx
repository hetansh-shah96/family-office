"use client";

import { useState, useRef, useEffect } from "react";

type Message = { role: "user" | "assistant"; text: string };

const QUICK_QUESTIONS = [
  "What is my net worth?",
  "Any compliance items due soon?",
  "Show my portfolio summary",
  "What deals are in pipeline?",
];

export default function FILAgent() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [open, messages]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    const userMsg: Message = { role: "user", text: text.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim(), history: messages }),
      });
      const data = await res.json();
      const reply: string = data.response ?? (data.error ? `Error: ${data.error}` : "No response.");
      setMessages([...next, { role: "assistant", text: reply }]);
    } catch {
      setMessages([...next, { role: "assistant", text: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* ── Floating button ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl
          bg-gradient-to-br from-purple-600 to-teal-500 text-white font-semibold text-sm
          shadow-lg shadow-purple-900/40 hover:scale-105 active:scale-95 transition-transform"
        aria-label="Open FIL — Family Intelligence Layer"
      >
        <span className="text-base">✦</span>
        <span>FIL</span>
      </button>

      {/* ── Chat panel ── */}
      {open && (
        <div
          className="fixed bottom-20 right-6 z-50 w-[400px] h-[500px] flex flex-col
            bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-900/60 to-teal-900/40 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <span className="text-teal-400 text-lg">✦</span>
              <div>
                <p className="text-white text-sm font-semibold leading-tight">FIL</p>
                <p className="text-gray-400 text-xs">Family Intelligence Layer</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-white transition-colors text-lg leading-none"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-thin">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                <div className="text-4xl">✦</div>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Ask me anything about the Shah Family Office — portfolio, compliance, deals, net worth, and more.
                </p>
                <div className="flex flex-col gap-2 w-full">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="text-left text-xs bg-gray-900 hover:bg-gray-800 border border-gray-800
                        hover:border-teal-700 text-gray-300 hover:text-white rounded-xl px-3 py-2 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && (
                  <span className="text-teal-400 text-xs mt-1 mr-1.5 shrink-0">✦</span>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-teal-600/30 text-white rounded-br-sm border border-teal-700/40"
                      : "bg-gray-900 text-gray-200 rounded-bl-sm border border-gray-800"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <span className="text-teal-400 text-xs mt-1 mr-1.5 shrink-0">✦</span>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl rounded-bl-sm px-3 py-2.5 flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick questions (after first message) */}
          {messages.length > 0 && !loading && (
            <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="shrink-0 text-xs bg-gray-900 hover:bg-gray-800 border border-gray-800
                    hover:border-teal-700 text-gray-400 hover:text-white rounded-full px-2.5 py-1 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3">
            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="flex gap-2 bg-gray-900 border border-gray-800 focus-within:border-teal-700 rounded-xl px-3 py-2 transition-colors"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask FIL anything…"
                disabled={loading}
                className="flex-1 bg-transparent text-white text-sm placeholder-gray-600 outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="text-teal-400 hover:text-teal-300 disabled:opacity-30 transition-colors shrink-0 text-base leading-none"
                aria-label="Send"
              >
                ➤
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

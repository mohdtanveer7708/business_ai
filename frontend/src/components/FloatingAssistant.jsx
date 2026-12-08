import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const QUICK_PROMPTS = [
  'Suggest a Diwali campaign for my business',
  'How should I split a ₹5,000 monthly budget?',
  'Give me 3 Instagram Reel ideas',
];

export default function FloatingAssistant({
  open,
  setOpen,
  pendingPrompt = '',
  onClearPendingPrompt,
}) {
  const { business, addToast } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && business) {
      apiRequest('/api/chat')
        .then((res) => setMessages(res.messages || []))
        .catch(() => {});
    }
  }, [open, business]);

  useEffect(() => {
    if (open && pendingPrompt && !sending) {
      const promptToSend = pendingPrompt;
      onClearPendingPrompt?.();
      sendMessage(promptToSend);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;
    setInput('');
    const tempUserMsg = { id: `tmp-${Date.now()}`, role: 'user', message: text };
    setMessages((prev) => [...prev, tempUserMsg]);
    setSending(true);
    try {
      const res = await apiRequest('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text }),
      });
      setMessages((prev) => [...prev, res.reply]);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const clearHistory = async () => {
    try {
      await apiRequest('/api/chat', { method: 'DELETE' });
      setMessages([]);
      addToast('Chat history cleared.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 shadow-executive hover:scale-105 transition-all"
          aria-label="Open AI Marketing Assistant"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-sm font-semibold hidden sm:inline">AI Strategist</span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="fixed bottom-4 right-4 z-50 w-[94vw] sm:w-[410px] h-[540px] max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#080C16] text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold leading-tight">MarketMate AI Strategist</h4>
                  <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                    {business?.business_name || 'Your Executive Co-Pilot'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearHistory}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800"
                  title="Clear chat history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800"
                  aria-label="Close assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {messages.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-xs text-slate-500 mb-3">
                    Ask anything about growing {business?.business_name || 'your business'}:
                  </p>
                  <div className="flex flex-col gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        onClick={() => sendMessage(q)}
                        className="text-left text-xs px-3 py-2 rounded-xl bg-white border border-indigo-100 text-indigo-700 hover:bg-indigo-50 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                      m.role === 'user'
                        ? 'brand-gradient text-white rounded-br-sm'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {m.message}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" /> Thinking...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for campaign, offer, or content ideas..."
                className="flex-1 text-sm px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/30"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="p-2.5 rounded-xl brand-gradient text-white disabled:opacity-50 hover:opacity-95 transition-opacity"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

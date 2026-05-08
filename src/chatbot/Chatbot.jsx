import { useEffect, useRef, useState } from 'react';
import { Bot, X, Send, Trash2, Minimize2, Maximize2, Satellite, Newspaper } from 'lucide-react';
import { useChatbot } from '../hooks/useChatbot';
import { useTheme } from '../context/ThemeContext';

function TypingIndicator({ isDark }) {
  return (
    <div className={`flex items-end gap-2 animate-slideInUp`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${isDark ? 'bg-indigo-600' : 'bg-indigo-100'}`}>
        <Bot size={14} className={isDark ? 'text-white' : 'text-indigo-600'} />
      </div>
      <div className={`px-4 py-3 rounded-2xl chat-bubble-bot text-sm ${isDark ? 'bg-slate-800 border border-white/10' : 'bg-slate-100 border border-slate-200'}`}>
        <div className="flex gap-1 items-center h-4">
          <div className={`typing-dot w-2 h-2 rounded-full ${isDark ? 'bg-indigo-400' : 'bg-indigo-500'}`} />
          <div className={`typing-dot w-2 h-2 rounded-full ${isDark ? 'bg-indigo-400' : 'bg-indigo-500'}`} />
          <div className={`typing-dot w-2 h-2 rounded-full ${isDark ? 'bg-indigo-400' : 'bg-indigo-500'}`} />
        </div>
      </div>
    </div>
  );
}

function Message({ msg, isDark }) {
  const isUser = msg.role === 'user';
  const time = new Date(msg.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-2 animate-slideInUp">
        <div className="flex flex-col items-end gap-1 max-w-[80%]">
          <div className="chat-bubble-user px-4 py-2.5 text-sm text-white">
            {msg.content}
          </div>
          <span className="text-xs text-slate-500">{time}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2 animate-slideInUp">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-indigo-600' : 'bg-indigo-100'}`}>
        <Bot size={14} className={isDark ? 'text-white' : 'text-indigo-600'} />
      </div>
      <div className="flex flex-col gap-1 max-w-[80%]">
        <div
          className={`
            px-4 py-2.5 text-sm rounded-2xl chat-bubble-bot
            ${isDark ? 'bg-slate-800 border border-white/10 text-slate-200' : 'bg-slate-100 border border-slate-200 text-slate-800'}
          `}
        >
          {msg.content}
        </div>
        <span className="text-xs text-slate-500 ml-1">{time}</span>
      </div>
    </div>
  );
}

const SUGGESTED_QUESTIONS = [
  'Where is the ISS right now?',
  'How fast is the ISS moving?',
  'Who is in space?',
  'What are the top news articles?',
];

export default function Chatbot() {
  const { isDark } = useTheme();
  const { messages, input, setInput, loading, isOpen, toggleOpen, sendMessage, clearChat } = useChatbot();
  const [minimized, setMinimized] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen, minimized]);

  // Focus input when opening
  useEffect(() => {
    if (isOpen && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen, minimized]);

  const handleSend = (text) => {
    sendMessage(text || input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        id="chatbot-toggle"
        onClick={toggleOpen}
        className={`
          fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl
          bg-gradient-to-br from-indigo-500 to-purple-600
          text-white shadow-xl shadow-indigo-500/30
          flex items-center justify-center
          transition-all duration-300 btn-glow
          ${isOpen ? 'rotate-180 scale-90' : 'animate-float'}
        `}
        aria-label="Toggle chatbot"
      >
        {isOpen ? <X size={22} /> : <Bot size={22} />}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div
          className={`
            fixed bottom-24 right-6 z-50 rounded-3xl shadow-2xl
            flex flex-col overflow-hidden
            transition-all duration-300 animate-slideInUp
            ${minimized ? 'w-72 h-14' : 'w-80 sm:w-96 h-[520px]'}
            ${isDark ? 'bg-slate-900 border border-indigo-500/20' : 'bg-white border border-slate-200'}
          `}
          style={{ maxHeight: 'calc(100vh - 120px)' }}
        >
          {/* Header */}
          <div
            className={`
              flex items-center justify-between px-4 py-3 flex-shrink-0
              bg-gradient-to-r from-indigo-600 to-purple-600
            `}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">AstroBot</p>
                {!minimized && (
                  <p className="text-xs text-indigo-200">ISS & News Assistant</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setMinimized((p) => !p)}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                aria-label={minimized ? 'Expand' : 'Minimize'}
              >
                {minimized ? <Maximize2 size={12} className="text-white" /> : <Minimize2 size={12} className="text-white" />}
              </button>
              {!minimized && (
                <button
                  onClick={clearChat}
                  className="w-7 h-7 rounded-lg bg-white/10 hover:bg-red-400/30 flex items-center justify-center transition-colors"
                  aria-label="Clear chat"
                  title="Clear chat history"
                >
                  <Trash2 size={12} className="text-white" />
                </button>
              )}
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="py-4">
                    <div className={`rounded-2xl p-4 text-center mb-4 ${isDark ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-indigo-50 border border-indigo-100'}`}>
                      <div className="text-2xl mb-2">🛸</div>
                      <p className={`font-semibold text-sm mb-1 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        Hi! I'm AstroBot
                      </p>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        I can answer questions about ISS tracking and news from this dashboard.
                      </p>
                    </div>
                    <p className={`text-xs font-medium mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Try asking:
                    </p>
                    <div className="space-y-2">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          onClick={() => handleSend(q)}
                          className={`
                            w-full text-left text-xs px-3 py-2 rounded-xl border transition-all
                            ${isDark
                              ? 'border-white/10 text-slate-300 hover:bg-indigo-500/10 hover:border-indigo-500/30'
                              : 'border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-200'
                            }
                          `}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <Message key={msg.id} msg={msg} isDark={isDark} />
                ))}

                {loading && <TypingIndicator isDark={isDark} />}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className={`p-3 flex-shrink-0 border-t ${isDark ? 'border-white/10' : 'border-slate-100'}`}>
                <div className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${isDark ? 'bg-slate-800 border border-white/10' : 'bg-slate-50 border border-slate-200'}`}>
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about ISS or news..."
                    disabled={loading}
                    className={`flex-1 bg-transparent text-sm outline-none ${isDark ? 'text-slate-200 placeholder-slate-500' : 'text-slate-800 placeholder-slate-400'}`}
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={loading || !input.trim()}
                    className={`
                      w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0
                      transition-all duration-200
                      ${input.trim() && !loading
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        : isDark ? 'bg-slate-700 text-slate-500' : 'bg-slate-200 text-slate-400'
                      }
                    `}
                    aria-label="Send message"
                  >
                    <Send size={14} />
                  </button>
                </div>
                <p className={`text-center text-xs mt-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>
                  Only answers from dashboard data
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

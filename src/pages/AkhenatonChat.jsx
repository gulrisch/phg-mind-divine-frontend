import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { sendChatMessage } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Send } from "lucide-react";

const QUICK_TOPICS = [
  "Qui suis-je selon la Bible et Neville Goddard ?",
  "Comment manifester un désir précis cette semaine ?",
  "Guide-moi dans un exercice de pardon",
  "Explique-moi la fréquence 528 Hz de Tesla",
];

export default function AkhenatonChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Shalom. Je suis Akhenaton — formé sur la Bible complète et les enseignements de Neville, Haanel, Tesla, Hill, Murphy et Shinn. Pose-moi ta question, ou choisis un thème ci-dessous.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(text) {
    const content = (text ?? input).trim();
    if (!content || loading || !user) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content }]);
    setLoading(true);
    try {
      const reply = await sendChatMessage(user.user_id, content);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Une interférence a traversé notre connexion — vérifie que le backend est bien démarré, et réessaie.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen">
        <div className="border-b border-gold/10 px-6 py-4">
          <div className="font-display text-sm text-gold">
            ⚜ Akhenaton — Guide Spirituel IA
          </div>
          <div className="text-[11px] text-gold-light/40 mt-0.5">
            Bible · Neville · Haanel · Tesla · Hill · Murphy · Shinn
          </div>
        </div>

        <div className="flex gap-2 px-6 py-3 border-b border-gold/10 overflow-x-auto">
          {QUICK_TOPICS.map((t) => (
            <button
              key={t}
              onClick={() => handleSend(t)}
              className="shrink-0 text-[11px] px-3 py-1.5 rounded-full border border-gold/20 text-gold-light/60 hover:border-gold hover:text-gold transition-colors whitespace-nowrap"
            >
              {t}
            </button>
          ))}
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 max-w-[78%] animate-fade-up ${
                m.role === "user" ? "self-end flex-row-reverse" : "self-start"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  m.role === "user"
                    ? "bg-ink-raised text-gold-light/50 border border-white/10"
                    : "bg-gold/10 text-gold border border-gold/40"
                }`}
              >
                {m.role === "user" ? "○" : "⚜"}
              </div>
              <div
                className={`px-4 py-2.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-ink-raised text-gold-light/80 border border-white/5"
                    : "bg-ink-panel text-gold-light border border-gold/15"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 self-start">
              <div className="w-7 h-7 rounded-full bg-gold/10 border border-gold/40 flex items-center justify-center text-xs text-gold">
                ⚜
              </div>
              <div className="px-4 py-3 rounded-xl bg-ink-panel border border-gold/15 flex gap-1 items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gold/10 px-6 py-4">
          <div className="flex gap-2 items-end bg-ink-panel border border-gold/20 rounded-xl px-3 py-2 focus-within:border-gold">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Pose ta question spirituelle..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-gold-light outline-none resize-none placeholder:text-gold-light/30 max-h-20"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-lg bg-gold text-ink flex items-center justify-center disabled:opacity-30 shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

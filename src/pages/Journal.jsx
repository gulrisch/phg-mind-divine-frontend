import React, { useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { addJournalEntry } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";

export default function Journal() {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [status, setStatus] = useState(null); // null | "saving" | "saved"

  async function handleSave() {
    if (!content.trim() || !user) return;
    setStatus("saving");
    try {
      await addJournalEntry(user.user_id, content);
      setStatus("saved");
      setContent("");
      setTimeout(() => setStatus(null), 2000);
    } catch (e) {
      setStatus(null);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-2xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          Journal divin
        </h1>
        <p className="text-xs text-gold-light/40 mb-6 leading-relaxed">
          Écris librement ce que tu traverses. Akhenaton lit chaque entrée
          pour mieux comprendre ton parcours — jamais pour juger, toujours
          pour mieux t'accompagner.
        </p>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Aujourd'hui, je ressens..."
          rows={10}
          className="w-full bg-ink-panel border border-gold/15 rounded-xl px-4 py-3 text-sm text-gold-light outline-none focus:border-gold/40 placeholder:text-gold-light/25 resize-none leading-relaxed"
        />

        <button
          onClick={handleSave}
          disabled={!content.trim() || status === "saving"}
          className="mt-4 px-5 py-2 rounded-lg bg-gold text-ink text-sm font-medium disabled:opacity-30 hover:bg-gold-light transition-colors"
        >
          {status === "saving"
            ? "Enregistrement..."
            : status === "saved"
            ? "✓ Enregistré"
            : "Enregistrer dans mon journal"}
        </button>
      </main>
    </div>
  );
}

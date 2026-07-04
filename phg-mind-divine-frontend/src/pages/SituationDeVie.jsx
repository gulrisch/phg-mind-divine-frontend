import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import { analyserSituationDeVie } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Sparkles, ArrowRight } from "lucide-react";

const EXEMPLES = [
  "Je traverse une rupture difficile et je ne sais pas comment avancer...",
  "Mon entreprise va mal, j'ai peur de la faillite et je perds confiance...",
  "Je me sens bloqué dans ma vocation, comme si je passais à côté de quelque chose...",
  "J'ai une relation conflictuelle avec un parent que je n'arrive pas à apaiser...",
];

export default function SituationDeVie() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recit, setRecit] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultat, setResultat] = useState(null);

  async function handleSubmit() {
    if (!recit.trim() || loading || !user) return;
    setLoading(true);
    setResultat(null);
    try {
      const data = await analyserSituationDeVie(user.user_id, recit);
      setResultat(data);
    } catch (e) {
      setResultat({
        reply: "Une interférence a traversé notre connexion — vérifie que le backend est bien démarré, et réessaie.",
        grade_utilise: null,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-2xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          Explique une situation de vie
        </h1>
        <p className="text-xs text-gold-light/40 mb-6 leading-relaxed max-w-xl">
          Raconte librement et en détail ce que tu traverses. Akhenaton
          t'offrira une analyse approfondie — calibrée explicitement sur
          le grade que tu as réellement mérité jusqu'ici dans ton
          parcours, en toute transparence.
        </p>

        {!resultat && (
          <>
            <textarea
              value={recit}
              onChange={(e) => setRecit(e.target.value)}
              placeholder="Décris ta situation aussi en détail que tu le souhaites — le contexte, ce que tu ressens, ce que tu as déjà essayé..."
              rows={9}
              className="w-full bg-ink-panel border border-gold/15 rounded-xl px-4 py-3 text-sm text-gold-light outline-none focus:border-gold/40 placeholder:text-gold-light/25 resize-none leading-relaxed mb-3"
            />

            <div className="flex gap-1.5 flex-wrap mb-5">
              {EXEMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setRecit(ex)}
                  className="text-[11px] px-3 py-1.5 rounded-full border border-gold/15 text-gold-light/40 hover:border-gold/40 hover:text-gold-light/70 transition-colors text-left"
                >
                  {ex.slice(0, 38)}…
                </button>
              ))}
            </div>

            <button
              onClick={handleSubmit}
              disabled={!recit.trim() || loading}
              className="px-5 py-2.5 rounded-lg bg-gold text-ink text-sm font-medium disabled:opacity-30 hover:bg-gold-light transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1 h-1 rounded-full bg-ink animate-pulse"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </span>
                  Akhenaton analyse ta situation...
                </>
              ) : (
                "Recevoir l'analyse d'Akhenaton"
              )}
            </button>
          </>
        )}

        {resultat && (
          <div className="animate-fade-up">
            {resultat.grade_utilise && (
              <div className="flex items-center gap-2 text-xs text-gold bg-gold/10 border border-gold/25 rounded-full px-3 py-1.5 mb-4 w-fit">
                <Sparkles size={13} />
                Niveau de réponse : {resultat.grade_utilise}
              </div>
            )}

            <div className="bg-ink-panel border border-gold/15 rounded-xl px-5 py-4 text-sm text-gold-light leading-relaxed whitespace-pre-wrap mb-5">
              {resultat.reply}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => navigate("/akhenaton")}
                className="px-4 py-2 rounded-lg bg-gold text-ink text-sm font-medium hover:bg-gold-light transition-colors flex items-center gap-1.5"
              >
                Continuer la conversation avec Akhenaton
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => {
                  setResultat(null);
                  setRecit("");
                }}
                className="px-4 py-2 rounded-lg border border-gold/20 text-gold-light/60 text-sm hover:border-gold/40 transition-colors"
              >
                Décrire une autre situation
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

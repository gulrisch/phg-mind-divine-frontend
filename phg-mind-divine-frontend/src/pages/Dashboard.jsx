import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { getSoulRecord, completeExercise } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Flame, Sparkles } from "lucide-react";

const DIMENSION_LABELS = {
  finance: "Finance",
  relations: "Relations",
  sante: "Santé",
  vocation: "Vocation",
  mental: "Mental",
  foyer: "Foyer",
  impact: "Impact",
};

const EXERCISES = [
  { id: "sats_nocturne", dimension: "mental", tag: "Neville Goddard", name: "État du souhait accompli", desc: "Entrez dans le sentiment de votre désir déjà réalisé." },
  { id: "revision_creatrice", dimension: "relations", tag: "Bible + Neville", name: "Révision créatrice", desc: "Revoyez une situation difficile en la voyant résolue." },
  { id: "vision_board", dimension: "vocation", tag: "Napoleon Hill", name: "Vision vivante", desc: "Rédigez votre but précis avec conviction." },
  { id: "autosuggestion", dimension: "sante", tag: "Joseph Murphy", name: "Autosuggestion nocturne", desc: "Programmez votre subconscient avant le sommeil." },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [soul, setSoul] = useState(null);
  const [loading, setLoading] = useState(true);
  const [doneToday, setDoneToday] = useState({});

  useEffect(() => {
    if (!user) return;
    getSoulRecord(user.user_id)
      .then(setSoul)
      .catch(() => setSoul(null))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleComplete(ex) {
    try {
      await completeExercise(user.user_id, ex.id, ex.dimension, "positif");
      setDoneToday((prev) => ({ ...prev, [ex.id]: true }));
      const updated = await getSoulRecord(user.user_id);
      setSoul(updated);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-lg text-gold-light">
            {loading ? "Chargement..." : "Bonjour 👑"}
          </h1>
          {soul && (
            <div className="flex items-center gap-2 text-xs text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1.5">
              <Flame size={14} />
              {soul.streak_jours} jour{soul.streak_jours > 1 ? "s" : ""} de série
            </div>
          )}
        </div>

        {soul?.resume_narratif && (
          <div className="bg-ink-panel border border-gold/15 rounded-xl px-5 py-4 mb-6">
            <div className="flex items-center gap-2 text-[11px] text-gold/70 mb-2">
              <Sparkles size={13} /> Ce qu'Akhenaton observe de votre parcours
            </div>
            <p className="text-sm text-gold-light/70 leading-relaxed">
              {soul.resume_narratif}
            </p>
          </div>
        )}

        <div className="text-[11px] uppercase tracking-wide text-gold-light/40 mb-3">
          Exercices du jour
        </div>
        <div className="grid grid-cols-2 gap-3 mb-7">
          {EXERCISES.map((ex) => (
            <div
              key={ex.id}
              className="bg-ink-panel border border-gold/10 rounded-xl p-4 hover:border-gold/30 transition-colors"
            >
              <span className="text-[10px] text-gold bg-gold/10 px-2 py-0.5 rounded-full">
                {ex.tag}
              </span>
              <div className="text-sm font-medium text-gold-light mt-2">
                {ex.name}
              </div>
              <div className="text-xs text-gold-light/40 mt-1 leading-relaxed">
                {ex.desc}
              </div>
              <button
                onClick={() => handleComplete(ex)}
                disabled={doneToday[ex.id]}
                className="mt-3 text-xs px-3 py-1.5 rounded-lg border border-gold/30 text-gold disabled:opacity-40 hover:bg-gold/10 transition-colors"
              >
                {doneToday[ex.id] ? "✓ Complété" : "Marquer comme fait"}
              </button>
            </div>
          ))}
        </div>

        {soul && (
          <>
            <div className="text-[11px] uppercase tracking-wide text-gold-light/40 mb-3">
              Vos 7 dimensions
            </div>
            <div className="grid grid-cols-4 gap-3">
              {Object.entries(soul.scores).map(([dim, val]) => (
                <div
                  key={dim}
                  className="bg-ink-panel border border-gold/10 rounded-xl p-3"
                >
                  <div className="text-[10px] text-gold-light/40">
                    {DIMENSION_LABELS[dim]}
                  </div>
                  <div className="text-lg text-gold font-medium mt-1">
                    {Math.round(val)}
                  </div>
                  <div className="h-1 bg-ink rounded-full mt-2">
                    <div
                      className="h-1 bg-gold rounded-full transition-all"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!soul && !loading && (
          <div className="text-xs text-gold-light/40 mt-4">
            Connectez-vous au backend pour voir votre dossier d'âme — vérifiez
            que l'API tourne et que VITE_API_URL est configuré.
          </div>
        )}
      </main>
    </div>
  );
}

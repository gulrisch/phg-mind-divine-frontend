import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Eye, EyeOff, Lock } from "lucide-react";

export default function SentierMystere() {
  const { user } = useAuth();
  const [sentier, setSentier] = useState(null);
  const [enseignants, setEnseignants] = useState({});
  const [voileActuel, setVoileActuel] = useState(1);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get("/curriculum/sentier-du-mystere").then((r) => r.data),
      api.get("/curriculum/enseignants").then((r) => r.data),
      api.get(`/curriculum/voile-actuel/${user.user_id}`).then((r) => r.data),
    ])
      .then(([s, e, v]) => {
        setSentier(s);
        setEnseignants(e);
        setVoileActuel(v?.id || 1);
      })
      .catch(() => {});
  }, [user]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-3xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          Le Sentier du Mystère
        </h1>
        <p className="text-xs text-gold-light/40 mb-7 leading-relaxed max-w-xl">
          {sentier?.principe}
        </p>

        <div className="flex flex-col gap-4">
          {sentier?.voiles.map((voile) => {
            const accessible = voile.id <= voileActuel;
            return (
              <div
                key={voile.id}
                className={`rounded-xl border p-5 transition-colors ${
                  accessible
                    ? "border-gold/25 bg-ink-panel"
                    : "border-white/5 bg-ink-panel/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {accessible ? (
                        <Eye size={14} className="text-gold" />
                      ) : (
                        <Lock size={14} className="text-gold-light/20" />
                      )}
                      <span
                        className={`font-display text-base ${
                          accessible ? "text-gold" : "text-gold-light/30"
                        }`}
                      >
                        {voile.nom}
                      </span>
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        accessible ? "text-gold-light/50" : "text-gold-light/20"
                      }`}
                    >
                      {voile.sous_titre}
                    </div>
                  </div>
                  {voile.id === voileActuel && (
                    <span className="text-[10px] text-gold bg-gold/10 border border-gold/30 rounded-full px-2.5 py-1 shrink-0">
                      Tu es ici
                    </span>
                  )}
                </div>

                {accessible ? (
                  <>
                    <p className="text-sm text-gold-light/60 leading-relaxed mt-3">
                      {voile.description}
                    </p>

                    <div className="text-[11px] uppercase tracking-wide text-gold-light/30 mt-4 mb-2">
                      Mystères dévoilés à ce niveau
                    </div>
                    <ul className="flex flex-col gap-1.5 mb-4">
                      {voile.mysteres_devoiles.map((m, i) => (
                        <li key={i} className="text-xs text-gold-light/55 flex gap-2">
                          <span className="text-gold">✦</span> {m}
                        </li>
                      ))}
                    </ul>

                    <div className="flex gap-1.5 flex-wrap">
                      {voile.enseignants.map((key) => (
                        <span
                          key={key}
                          title={enseignants[key]}
                          className="text-[10px] text-gold/70 bg-gold/5 border border-gold/15 rounded-full px-2 py-0.5"
                        >
                          {enseignants[key]?.split("—")[0]?.trim() || key}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-gold-light/25 mt-3 flex items-center gap-2">
                    <EyeOff size={12} />
                    Ce voile se révélera à toi en progressant dans la formation.
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-7 text-[11px] text-gold-light/30 italic leading-relaxed border-t border-gold/10 pt-5">
          {sentier?.note_pedagogique}
        </div>
      </main>
    </div>
  );
}

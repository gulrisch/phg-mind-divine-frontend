import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { CheckCircle2, Circle, PlayCircle, Sparkles, Lock } from "lucide-react";

const STATUT_STYLES = {
  non_commence: { icon: Circle, color: "text-gold-light/25", label: "Pas commencé" },
  en_cours: { icon: PlayCircle, color: "text-gold", label: "En cours" },
  auto_evalue: { icon: PlayCircle, color: "text-gold", label: "Réflexion en cours" },
  complete: { icon: CheckCircle2, color: "text-green-400", label: "Complété" },
};

export default function Formation() {
  const { user } = useAuth();
  const [curriculum, setCurriculum] = useState(null);
  const [progress, setProgress] = useState(null);
  const [activeNiveau, setActiveNiveau] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get("/curriculum").then((r) => r.data),
      api.get(`/curriculum/progress/${user.user_id}`).then((r) => r.data),
    ])
      .then(([c, p]) => {
        setCurriculum(c);
        setProgress(p);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  async function handleStart(niveauId) {
    if (!user) return;
    try {
      await api.post("/curriculum/start-niveau", {
        user_id: user.user_id,
        niveau_id: niveauId,
      });
      const p = await api.get(`/curriculum/progress/${user.user_id}`).then((r) => r.data);
      setProgress(p);
    } catch (e) {
      console.error(e?.response?.data?.detail || e);
    }
  }

  const niveauInfo = (id) =>
    progress?.niveaux.find((n) => n.id === id) || {
      statut: "non_commence",
      accessible: true,
      parcours_respecte: id === 0,
    };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-4xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          La Formation — 3 grades, 12 niveaux
        </h1>
        <p className="text-xs text-gold-light/40 mb-2 leading-relaxed max-w-xl">
          Un cursus méthodique et complet, du fondement de l'identité
          jusqu'à la transmission. Tu es libre d'explorer n'importe quel
          niveau, dans n'importe quel ordre — rien n'est jamais fermé.
          Mais le grade officiel et les révélations les plus profondes
          d'Akhenaton ne s'obtiennent qu'en suivant le chemin dans
          l'ordre, niveau après niveau.
        </p>

        {progress && (
          <div className="flex items-center gap-2 text-xs text-gold mb-6">
            <Sparkles size={13} />
            {progress.niveaux_completes} / {progress.total_niveaux} niveaux complétés
            · Grade mérité :{" "}
            <span className="font-medium">{progress.grade_nom}</span>
            {!progress.grade_obtenu_par_merite && (
              <span className="text-gold-light/30">
                (suis le chemin dans l'ordre pour obtenir un grade officiel)
              </span>
            )}
          </div>
        )}

        {loading && (
          <div className="text-xs text-gold-light/40">Chargement du curriculum...</div>
        )}

        {curriculum?.grades.map((grade) => (
          <section key={grade.id} className="mb-9">
            <div className="flex items-baseline gap-3 mb-1">
              <span className="text-2xl font-display text-gold">{grade.id}</span>
              <h2 className="font-display text-base text-gold-light">
                {grade.nom}
              </h2>
              <span className="text-xs text-gold-light/40">— {grade.sous_titre}</span>
            </div>
            <p className="text-xs text-gold-light/40 mb-4 max-w-xl leading-relaxed">
              {grade.description}
            </p>

            <div className="grid grid-cols-2 gap-3">
              {curriculum.niveaux
                .filter((n) => grade.niveaux.includes(n.id))
                .map((n) => {
                  const info = niveauInfo(n.id);
                  const { icon: Icon, color, label } = STATUT_STYLES[info.statut];
                  return (
                    <div
                      key={n.id}
                      onClick={() => setActiveNiveau(n)}
                      className={`bg-ink-panel border rounded-xl p-4 cursor-pointer transition-colors ${
                        info.parcours_respecte
                          ? "border-gold/15 hover:border-gold/40"
                          : "border-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-gold-light/40">
                            Niveau {n.id}
                          </div>
                          <div className="text-sm font-medium text-gold-light mt-0.5">
                            {n.titre}
                          </div>
                          <div className="text-[11px] text-gold-light/40 mt-0.5">
                            {n.soustitre}
                          </div>
                        </div>
                        <Icon size={16} className={`shrink-0 mt-1 ${color}`} />
                      </div>
                      <div className="flex gap-1 flex-wrap mt-3">
                        {n.sources.map((s) => (
                          <span
                            key={s}
                            className="text-[10px] text-gold/70 bg-gold/5 border border-gold/15 rounded-full px-2 py-0.5"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        <span className="text-[10px] text-gold-light/30">
                          {label} · ~{n.duree_estimee_jours} jours
                        </span>
                        {!info.parcours_respecte && info.statut !== "non_commence" && (
                          <span
                            className="text-[9px] text-gold-light/25 italic"
                            title="Ce niveau a été abordé hors de l'ordre du chemin — il ne compte pas encore pour le grade officiel"
                          >
                            · hors chemin
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        ))}

        {curriculum?.niveau_bonus && (
          <section className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Lock size={14} className="text-gold" />
              <h2 className="font-display text-base text-gold">
                Niveau bonus — {curriculum.niveau_bonus.titre}
              </h2>
            </div>
            <div className="bg-gradient-to-br from-gold/10 to-transparent border border-gold/30 rounded-xl p-5 max-w-md">
              <div className="text-xs text-gold-light/50 mb-2">
                {curriculum.niveau_bonus.soustitre} — réservé au plan{" "}
                <span className="text-gold">Prophète</span>
              </div>
              <p className="text-xs text-gold-light/60 leading-relaxed">
                {curriculum.niveau_bonus.description}
              </p>
            </div>
          </section>
        )}

        {activeNiveau && (
          <NiveauDetail
            niveau={activeNiveau}
            statut={niveauInfo(activeNiveau.id).statut}
            parcoursRespecte={niveauInfo(activeNiveau.id).parcours_respecte}
            onClose={() => setActiveNiveau(null)}
            onStart={() => handleStart(activeNiveau.id)}
          />
        )}
      </main>
    </div>
  );
}

function NiveauDetail({ niveau, statut, parcoursRespecte, onClose, onStart }) {
  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-6"
      onClick={onClose}
    >
      <div
        className="bg-ink-panel border border-gold/20 rounded-xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-[10px] text-gold-light/40">Niveau {niveau.id}</div>
        <h3 className="font-display text-lg text-gold mt-1">{niveau.titre}</h3>
        <div className="text-xs text-gold-light/50 mb-3">{niveau.soustitre}</div>

        {!parcoursRespecte && (
          <div className="text-[11px] text-gold-light/40 bg-white/5 border border-white/10 rounded-lg px-3 py-2 mb-3 leading-relaxed">
            Tu peux explorer ce niveau librement. Mais tant que les niveaux
            précédents ne sont pas complétés dans l'ordre, ce niveau ne
            compte pas pour ton grade officiel — et Akhenaton n'en
            partagera pas les couches de révélation les plus profondes.
          </div>
        )}

        <p className="text-sm text-gold-light/70 leading-relaxed mb-4">
          {niveau.description}
        </p>

        <div className="text-[11px] uppercase tracking-wide text-gold-light/40 mb-2">
          Au programme
        </div>
        <ul className="flex flex-col gap-1.5 mb-5">
          {niveau.lecons.map((l, i) => (
            <li key={i} className="text-xs text-gold-light/60 flex gap-2">
              <span className="text-gold">·</span> {l}
            </li>
          ))}
        </ul>

        {niveau.frequence_tesla && (
          <div className="text-[11px] text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1 inline-block mb-4">
            🎵 {niveau.frequence_tesla} Hz
          </div>
        )}

        <div className="flex gap-2">
          {statut === "non_commence" && (
            <button
              onClick={onStart}
              className="px-4 py-2 rounded-lg bg-gold text-ink text-sm font-medium hover:bg-gold-light transition-colors"
            >
              Commencer ce niveau
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gold/20 text-gold-light/60 text-sm hover:border-gold/40 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

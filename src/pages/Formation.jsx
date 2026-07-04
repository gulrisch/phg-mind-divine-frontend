import React, { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { CONTENU_NIVEAUX, VOIX_AKHENATON_ID } from "../lib/contenu.js";
import {
  CheckCircle2, Circle, PlayCircle, Sparkles, Lock,
  Volume2, VolumeX, BookOpen, Dumbbell, Quote, ChevronLeft,
} from "lucide-react";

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
      .then(([c, p]) => { setCurriculum(c); setProgress(p); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  async function handleStart(niveauId) {
    if (!user) return;
    try {
      await api.post("/curriculum/start-niveau", { user_id: user.user_id, niveau_id: niveauId });
      const p = await api.get(`/curriculum/progress/${user.user_id}`).then((r) => r.data);
      setProgress(p);
    } catch (e) { console.error(e?.response?.data?.detail || e); }
  }

  async function handleComplete(niveauId) {
    if (!user) return;
    try {
      await api.post("/curriculum/auto-eval", {
        user_id: user.user_id,
        niveau_id: niveauId,
        reponses: ["Niveau complété via la formation"],
      });
      const p = await api.get(`/curriculum/progress/${user.user_id}`).then((r) => r.data);
      setProgress(p);
      setActiveNiveau(null);
    } catch (e) { console.error(e); }
  }

  const niveauInfo = (id) =>
    progress?.niveaux.find((n) => n.id === id) || {
      statut: "non_commence", accessible: true,
      parcours_respecte: id === 0,
    };

  if (activeNiveau) {
    return (
      <NiveauPage
        niveau={activeNiveau}
        info={niveauInfo(activeNiveau.id)}
        user={user}
        onBack={() => setActiveNiveau(null)}
        onStart={() => handleStart(activeNiveau.id)}
        onComplete={() => handleComplete(activeNiveau.id)}
      />
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-4xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          La Formation — L'Homme Nouveau Originel
        </h1>
        <p className="text-xs text-gold-light/40 mb-2 leading-relaxed max-w-xl">
          Du Fondement de l'amour de soi jusqu'à la Transmission — un cursus méthodique
          qui te conduit vers le titre de Maître du Développement Personnel.
        </p>

        {progress && (
          <div className="flex items-center gap-2 text-xs text-gold mb-6">
            <Sparkles size={13} />
            {progress.niveaux_completes} / {progress.total_niveaux} niveaux complétés
            · Grade mérité : <span className="font-medium">{progress.grade_nom}</span>
          </div>
        )}

        {loading && <div className="text-xs text-gold-light/40">Chargement du curriculum...</div>}

        {curriculum?.grades.map((grade) => (
          <section key={grade.id} className="mb-9">
            <div className="flex items-baseline gap-3 mb-1">
              <h2 className="font-display text-base text-gold-light">{grade.nom}</h2>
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
                  const contenu = CONTENU_NIVEAUX[n.id];
                  return (
                    <div
                      key={n.id}
                      onClick={() => setActiveNiveau(n)}
                      className={`bg-ink-panel border rounded-xl p-4 cursor-pointer transition-all hover:scale-[1.01] ${
                        info.parcours_respecte
                          ? "border-gold/15 hover:border-gold/40"
                          : "border-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-gold-light/40">Niveau {n.id}</div>
                          <div className="text-sm font-medium text-gold-light mt-0.5">{n.titre}</div>
                          <div className="text-[11px] text-gold-light/40 mt-0.5">{n.soustitre}</div>
                        </div>
                        <Icon size={16} className={`shrink-0 mt-1 ${color}`} />
                      </div>

                      {contenu && (
                        <div className="mt-3 text-[11px] text-gold-light/40 italic border-l border-gold/20 pl-2 leading-relaxed line-clamp-2">
                          « {contenu.citation} »
                        </div>
                      )}

                      <div className="flex gap-1 flex-wrap mt-3">
                        {n.sources.map((s) => (
                          <span key={s} className="text-[10px] text-gold/70 bg-gold/5 border border-gold/15 rounded-full px-2 py-0.5">
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="text-[10px] text-gold-light/30 mt-2">
                        {label} · ~{n.duree_estimee_jours} jours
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
                {curriculum.niveau_bonus.titre} — Docteur en Droit Divin
              </h2>
            </div>
            <div className="bg-gradient-to-br from-gold/10 to-transparent border border-gold/30 rounded-xl p-5 max-w-md">
              <div className="text-xs text-gold-light/50 mb-2">
                Réservé au plan <span className="text-gold">Prophète</span>
              </div>
              <p className="text-xs text-gold-light/60 leading-relaxed">
                {curriculum.niveau_bonus.description}
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function NiveauPage({ niveau, info, user, onBack, onStart, onComplete }) {
  const contenu = CONTENU_NIVEAUX[niveau.id];
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const audioRef = useRef(null);

  async function handlePlayAudio() {
    if (audioUrl) {
      if (audioPlaying) {
        audioRef.current?.pause();
        setAudioPlaying(false);
      } else {
        audioRef.current?.play();
        setAudioPlaying(true);
      }
      return;
    }

    setAudioLoading(true);
    try {
      const resp = await api.post("/audio/akhenaton", {
        texte: contenu?.texte_audio || `Bienvenue au Niveau ${niveau.id} — ${niveau.titre}.`,
        niveau_id: niveau.id,
      });
      const url = resp.data.audio_url;
      setAudioUrl(url);
      setTimeout(() => {
        audioRef.current?.play();
        setAudioPlaying(true);
      }, 100);
    } catch (e) {
      console.error("Audio non disponible:", e);
    } finally {
      setAudioLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-3xl">

        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-gold-light/40 hover:text-gold-light/70 mb-6 transition-colors"
        >
          <ChevronLeft size={14} /> Retour à la formation
        </button>

        <div className="text-[10px] text-gold-light/40 mb-1">Niveau {niveau.id}</div>
        <h1 className="font-display text-2xl text-gold mb-1">{niveau.titre}</h1>
        <div className="text-sm text-gold-light/50 mb-6">{niveau.soustitre}</div>

        {!info.parcours_respecte && (
          <div className="text-[11px] text-gold-light/40 bg-white/5 border border-white/10 rounded-lg px-4 py-3 mb-6 leading-relaxed">
            Tu explores ce niveau librement. Complète les niveaux précédents dans l'ordre
            pour que ce niveau compte pour ton grade officiel.
          </div>
        )}

        {/* Citation du maître */}
        {contenu && (
          <div className="bg-gold/5 border-l-2 border-gold rounded-r-xl px-5 py-4 mb-6">
            <div className="flex items-start gap-3">
              <Quote size={16} className="text-gold shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-gold-light/80 italic leading-relaxed">
                  « {contenu.citation} »
                </p>
                <div className="text-[11px] text-gold mt-2">— {contenu.maitre}</div>
              </div>
            </div>
          </div>
        )}

        {/* Verset biblique */}
        {contenu?.verset && (
          <div className="flex items-start gap-3 mb-6 px-1">
            <BookOpen size={15} className="text-gold/60 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gold-light/60 italic">« {contenu.verset.texte} »</p>
              <div className="text-[10px] text-gold/50 mt-1">{contenu.verset.ref}</div>
            </div>
          </div>
        )}

        {/* Enseignement principal */}
        {contenu?.enseignement && (
          <div className="mb-7">
            <h2 className="text-[11px] uppercase tracking-wide text-gold/60 mb-3">Enseignement</h2>
            <div className="text-sm text-gold-light/70 leading-relaxed whitespace-pre-line">
              {contenu.enseignement}
            </div>
          </div>
        )}

        {/* Au programme */}
        <div className="mb-7">
          <h2 className="text-[11px] uppercase tracking-wide text-gold/60 mb-3">Au programme</h2>
          <ul className="flex flex-col gap-2">
            {niveau.lecons.map((l, i) => (
              <li key={i} className="text-xs text-gold-light/60 flex gap-2">
                <span className="text-gold shrink-0">·</span> {l}
              </li>
            ))}
          </ul>
        </div>

        {/* Exercice pratique */}
        {contenu?.exercice && (
          <div className="bg-ink-panel border border-gold/15 rounded-xl p-5 mb-7">
            <div className="flex items-center gap-2 mb-3">
              <Dumbbell size={14} className="text-gold" />
              <h2 className="text-[11px] uppercase tracking-wide text-gold/60">Exercice pratique</h2>
            </div>
            <div className="font-medium text-sm text-gold-light mb-2">{contenu.exercice.titre}</div>
            <p className="text-xs text-gold-light/60 leading-relaxed mb-3">
              {contenu.exercice.description}
            </p>
            <div className="text-[10px] text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1 inline-block">
              ⏱ {contenu.exercice.duree}
            </div>
          </div>
        )}

        {/* Fréquence Tesla */}
        {niveau.frequence_tesla && (
          <div className="text-[11px] text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1 inline-block mb-6">
            🎵 Fréquence recommandée : {niveau.frequence_tesla} Hz
          </div>
        )}

        {/* Audio Akhenaton */}
        {contenu?.texte_audio && (
          <div className="mb-7">
            <h2 className="text-[11px] uppercase tracking-wide text-gold/60 mb-3">
              Message d'Akhenaton
            </h2>
            <div className="bg-ink-panel border border-gold/15 rounded-xl p-4 flex items-center gap-4">
              <button
                onClick={handlePlayAudio}
                disabled={audioLoading}
                className="flex items-center gap-2 px-4 py-2 bg-gold text-ink rounded-lg text-sm font-medium hover:bg-gold-light transition-colors disabled:opacity-50"
              >
                {audioLoading ? (
                  <span className="animate-spin">⏳</span>
                ) : audioPlaying ? (
                  <VolumeX size={15} />
                ) : (
                  <Volume2 size={15} />
                )}
                {audioLoading ? "Génération..." : audioPlaying ? "Pause" : "Écouter Akhenaton"}
              </button>
              <p className="text-xs text-gold-light/40 italic flex-1">
                « {contenu.texte_audio} »
              </p>
            </div>
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setAudioPlaying(false)}
                className="hidden"
              />
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2 border-t border-gold/10">
          {info.statut === "non_commence" && (
            <button
              onClick={onStart}
              className="px-5 py-2.5 rounded-lg bg-gold text-ink text-sm font-medium hover:bg-gold-light transition-colors"
            >
              Commencer ce niveau
            </button>
          )}
          {info.statut === "en_cours" && (
            <button
              onClick={onComplete}
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-500 transition-colors"
            >
              ✓ Marquer comme complété
            </button>
          )}
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-lg border border-gold/20 text-gold-light/60 text-sm hover:border-gold/40 transition-colors"
          >
            Retour
          </button>
        </div>
      </main>
    </div>
  );
}

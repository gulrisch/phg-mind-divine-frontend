import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import { getPlans, startCheckout, openBillingPortal } from "../lib/api.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Check, Sparkles } from "lucide-react";

const ORDRE = ["lumiere", "disciple", "prophete"];

export default function Pricing() {
  const { user } = useAuth();
  const [plans, setPlans] = useState(null);
  const [periodicite, setPeriodicite] = useState("monthly");
  const [loadingPlan, setLoadingPlan] = useState(null);

  useEffect(() => {
    getPlans().then(setPlans).catch(() => {});
  }, []);

  async function handleChoisir(planKey) {
    if (planKey === "lumiere" || !user) return;
    setLoadingPlan(planKey);
    try {
      const url = await startCheckout(user.user_id, planKey, periodicite);
      window.location.href = url;
    } catch (e) {
      console.error(e);
      setLoadingPlan(null);
    }
  }

  async function handleGererAbonnement() {
    if (!user) return;
    try {
      const url = await openBillingPortal(user.user_id);
      window.location.href = url;
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-7 max-w-3xl">
        <h1 className="font-display text-lg text-gold-light mb-1">
          Choisir ton parcours
        </h1>
        <p className="text-xs text-gold-light/40 mb-6 leading-relaxed max-w-xl">
          Tous les niveaux restent toujours consultables librement, quel
          que soit ton plan. L'abonnement débloque l'accompagnement
          complet d'Akhenaton, l'audio guidé, et — pour le plan
          Prophète — Le Cercle des Bâtisseurs.
        </p>

        <div className="flex gap-1 bg-ink-panel border border-gold/15 rounded-full p-1 w-fit mb-7">
          {[
            { id: "monthly", label: "Mensuel" },
            { id: "yearly", label: "Annuel" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriodicite(p.id)}
              className={`text-xs px-4 py-1.5 rounded-full transition-colors ${
                periodicite === p.id
                  ? "bg-gold text-ink font-medium"
                  : "text-gold-light/50 hover:text-gold-light"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {!plans && (
          <div className="text-xs text-gold-light/40">Chargement des plans...</div>
        )}

        <div className="grid grid-cols-3 gap-4">
          {plans &&
            ORDRE.map((key) => {
              const plan = plans[key];
              const prix =
                periodicite === "monthly" ? plan.prix_mensuel : plan.prix_annuel;
              const featured = key === "disciple";
              return (
                <div
                  key={key}
                  className={`rounded-xl p-5 flex flex-col ${
                    featured
                      ? "bg-ink border-2 border-gold"
                      : "bg-ink-panel border border-gold/10"
                  }`}
                >
                  {featured && (
                    <div className="flex items-center gap-1 text-[10px] text-gold mb-2">
                      <Sparkles size={11} /> RECOMMANDÉ
                    </div>
                  )}
                  <div className="text-sm text-gold-light/50">{plan.nom}</div>
                  <div className="text-2xl font-display text-gold mt-1">
                    {prix === 0 ? "Gratuit" : `${prix}€`}
                    {prix > 0 && (
                      <span className="text-xs text-gold-light/40 font-body">
                        {periodicite === "monthly" ? "/mois" : "/an"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gold-light/50 leading-relaxed mt-3 mb-5 flex-1">
                    {plan.description}
                  </p>
                  <button
                    onClick={() => handleChoisir(key)}
                    disabled={key === "lumiere" || loadingPlan === key}
                    className={`text-sm px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                      featured
                        ? "bg-gold text-ink hover:bg-gold-light"
                        : "border border-gold/30 text-gold hover:bg-gold/10"
                    }`}
                  >
                    {key === "lumiere"
                      ? "Plan actuel"
                      : loadingPlan === key
                      ? "Redirection..."
                      : `Choisir ${plan.nom}`}
                  </button>
                </div>
              );
            })}
        </div>

        <button
          onClick={handleGererAbonnement}
          className="text-xs text-gold-light/40 hover:text-gold-light/70 mt-6 underline"
        >
          Gérer mon abonnement existant
        </button>
      </main>
    </div>
  );
}

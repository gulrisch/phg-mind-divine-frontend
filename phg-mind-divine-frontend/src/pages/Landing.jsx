import React from "react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="text-[11px] tracking-[0.2em] text-gold/80 mb-4">
        PHG MIND DIVINE IA
      </div>
      <h1 className="font-display text-3xl md:text-4xl text-gold-light leading-snug max-w-2xl">
        De la Genèse à l'Apocalypse —<br />une transformation totale par l'IA
      </h1>
      <p className="text-sm text-gold-light/50 max-w-md mt-5 leading-relaxed">
        Bible · Neville Goddard · Charles Haanel · Nikola Tesla · Napoleon Hill ·
        Joseph Murphy · Florence Shinn — fusionnés en un seul accompagnement,
        non dogmatique, guidé par Akhenaton.
      </p>
      <Link
        to="/inscription"
        className="mt-8 px-6 py-2.5 rounded-full bg-gold text-ink text-sm font-medium hover:bg-gold-light transition-colors"
      >
        Entrer dans le parcours
      </Link>
      <Link
        to="/connexion"
        className="mt-4 text-xs text-gold-light/40 hover:text-gold-light/70 transition-colors"
      >
        J'ai déjà un compte
      </Link>
    </div>
  );
}

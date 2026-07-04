import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Email ou mot de passe incorrect."
          : "Une erreur est survenue. Réessaie."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="font-display text-sm tracking-wide text-gold">
            ⚜ PHG MIND DIVINE
          </div>
          <h1 className="font-display text-lg text-gold-light mt-3">
            Reprendre ton parcours
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-ink-panel border border-gold/15 rounded-lg px-4 py-2.5 text-sm text-gold-light outline-none focus:border-gold/40 placeholder:text-gold-light/30"
          />
          <input
            type="password"
            required
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-ink-panel border border-gold/15 rounded-lg px-4 py-2.5 text-sm text-gold-light outline-none focus:border-gold/40 placeholder:text-gold-light/30"
          />

          {error && <div className="text-xs text-red-400">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-gold text-ink rounded-lg py-2.5 text-sm font-medium hover:bg-gold-light transition-colors disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="text-center text-xs text-gold-light/40 mt-6">
          Pas encore de compte ?{" "}
          <Link to="/inscription" className="text-gold hover:underline">
            Commencer le parcours
          </Link>
        </p>
      </div>
    </div>
  );
}

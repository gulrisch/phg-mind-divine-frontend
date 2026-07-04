import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext.jsx";
import {
  Home,
  MessageCircle,
  BookOpen,
  GraduationCap,
  Eye,
  HeartHandshake,
  CreditCard,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Tableau de bord", icon: Home },
  { path: "/formation", label: "Formation", icon: GraduationCap },
  { path: "/sentier-mystere", label: "Sentier du Mystère", icon: Eye },
  { path: "/situation-de-vie", label: "Situation de vie", icon: HeartHandshake },
  { path: "/akhenaton", label: "Akhenaton", icon: MessageCircle },
  { path: "/journal", label: "Journal divin", icon: BookOpen },
  { path: "/pricing", label: "Abonnement", icon: CreditCard },
];

const PLAN_LABELS = {
  lumiere: "Lumière",
  disciple: "Disciple",
  prophete: "Prophète",
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/connexion");
  }

  return (
    <aside className="w-56 shrink-0 border-r border-gold/10 bg-ink-panel/60 flex flex-col">
      <div className="px-5 py-6 border-b border-gold/10">
        <div className="font-display text-sm tracking-wide text-gold">
          ⚜ PHG MIND DIVINE
        </div>
        <div className="text-[11px] text-gold-light/40 mt-1">
          Transformation spirituelle IA
        </div>
        <div className="gold-divider mt-3" />
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-ink text-gold border border-gold/30"
                  : "text-gold-light/60 hover:bg-ink-raised hover:text-gold-light"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-4 flex flex-col gap-2">
        {user && (
          <div className="rounded-lg border border-gold/20 bg-gold/5 px-3 py-2.5">
            <div className="text-[10px] text-gold-light/50 truncate">
              {user.prenom || user.email}
            </div>
            <div className="text-sm text-gold font-medium">
              {PLAN_LABELS[user.plan] || user.plan}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gold-light/40 hover:text-gold-light/70 hover:bg-ink-raised transition-colors"
        >
          <LogOut size={14} />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}

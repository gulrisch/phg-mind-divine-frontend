import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import { AuthProvider } from "./lib/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AkhenatonChat from "./pages/AkhenatonChat.jsx";
import Journal from "./pages/Journal.jsx";
import Formation from "./pages/Formation.jsx";
import SentierMystere from "./pages/SentierMystere.jsx";
import SituationDeVie from "./pages/SituationDeVie.jsx";
import Pricing from "./pages/Pricing.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Routes publiques */}
          <Route path="/" element={<Landing />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />

          {/* Routes protégées — exigent une session valide */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/akhenaton"
            element={
              <ProtectedRoute>
                <AkhenatonChat />
              </ProtectedRoute>
            }
          />
          <Route
            path="/journal"
            element={
              <ProtectedRoute>
                <Journal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/formation"
            element={
              <ProtectedRoute>
                <Formation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sentier-mystere"
            element={
              <ProtectedRoute>
                <SentierMystere />
              </ProtectedRoute>
            }
          />
          <Route
            path="/situation-de-vie"
            element={
              <ProtectedRoute>
                <SituationDeVie />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pricing"
            element={
              <ProtectedRoute>
                <Pricing />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

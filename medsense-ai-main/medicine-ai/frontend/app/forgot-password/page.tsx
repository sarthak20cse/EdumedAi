"use client";

import { useState } from "react";
import Link from "next/link";

const buildApiBase = () => {
  const envBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (envBase) return envBase;
  if (typeof window !== "undefined") {
    const url = new URL(window.location.origin);
    if (url.port === "3000") url.port = "8001";
    return url.toString().replace(/\/$/, "");
  }
  return "http://localhost:8001";
};

const apiBase = buildApiBase();

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${apiBase}/api/auth/forgot-password?email=${encodeURIComponent(email)}`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to process request");
      }

      const data = await res.json();
      setMessage(data.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
      <div className="card" style={{ width: "100%", maxWidth: "400px", padding: "32px" }}>
        <h1 className="hero-title" style={{ fontSize: "28px", marginBottom: "8px", textAlign: "center" }}>Forgot Password</h1>
        <p className="hero-subtitle" style={{ textAlign: "center", marginBottom: "24px", fontSize: "14px" }}>
          Enter your email to receive a password recovery link.
        </p>

        {error && <div className="badge" style={{ background: "rgba(248,113,113,0.18)", color: "#fecaca", marginBottom: "16px", alignSelf: "center" }}>{error}</div>}
        {message && <div className="badge" style={{ background: "rgba(34, 197, 94, 0.18)", color: "#86efac", marginBottom: "16px", alignSelf: "center", textAlign: "center", whiteSpace: "normal" }}>{message}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <input
            className="input"
            type="email"
            placeholder="Email Address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="button" type="submit" disabled={loading} style={{ marginTop: "8px" }}>
            {loading ? "Sending..." : "Send Recovery Link"}
          </button>
        </form>
        
        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "14px" }}>
          <p style={{ color: "var(--text-muted)" }}>
            Remembered your password? <Link href="/login" style={{ color: "var(--accent)", fontWeight: "bold" }}>Login</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

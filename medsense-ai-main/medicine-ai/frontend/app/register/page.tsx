"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Registration failed");
      }

      router.push("/login");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
      <div className="card" style={{ width: "100%", maxWidth: "400px", padding: "32px" }}>
        <h1 className="hero-title" style={{ fontSize: "28px", marginBottom: "8px", textAlign: "center" }}>Create Account</h1>
        <p className="hero-subtitle" style={{ textAlign: "center", marginBottom: "24px" }}>Join MedSense AI</p>

        {error && <div className="badge" style={{ background: "rgba(248,113,113,0.18)", color: "#fecaca", marginBottom: "16px", alignSelf: "center" }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <input
            className="input"
            type="text"
            placeholder="Username"
            required
            value={formData.username}
            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          />
          <input
            className="input"
            type="email"
            placeholder="Email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button className="button" type="submit" disabled={loading} style={{ marginTop: "8px" }}>
            {loading ? "Registering..." : "Sign Up"}
          </button>
        </form>
        <p style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", color: "var(--text-muted)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--accent)", fontWeight: "bold" }}>Login</Link>
        </p>
      </div>
    </main>
  );
}

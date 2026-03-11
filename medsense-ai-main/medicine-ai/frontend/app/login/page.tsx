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

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${apiBase}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || "Login failed");
      }

      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      router.push("/profile");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
      <div className="card" style={{ width: "100%", maxWidth: "400px", padding: "32px" }}>
        <h1 className="hero-title" style={{ fontSize: "28px", marginBottom: "8px", textAlign: "center" }}>Welcome Back</h1>
        <p className="hero-subtitle" style={{ textAlign: "center", marginBottom: "24px" }}>Login to your account</p>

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
            type="password"
            placeholder="Password"
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <button className="button" type="submit" disabled={loading} style={{ marginTop: "8px" }}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        
        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <Link href="/forgot-password" style={{ color: "var(--text-muted)", textDecoration: "underline" }}>Forgot Password?</Link>
          <p style={{ color: "var(--text-muted)" }}>
            Don't have an account? <Link href="/register" style={{ color: "var(--accent)", fontWeight: "bold" }}>Sign Up</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

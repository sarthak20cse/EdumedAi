"use client";

import { useEffect, useState } from "react";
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

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<{ username: string; email: string; created_at: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${apiBase}/api/auth/profile`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (!res.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await res.json();
        setUser(data);
      } catch (err: any) {
        setError(err.message);
        localStorage.removeItem("token");
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  if (loading) {
    return <main className="app-shell" style={{ alignItems: "center", justifyContent: "center", minHeight: "80vh" }}><div className="spinner" /></main>;
  }

  return (
    <main className="app-shell" style={{ alignItems: "center", padding: "48px 16px" }}>
      <div className="card" style={{ width: "100%", maxWidth: "600px", padding: "32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", borderBottom: "1px solid var(--card-border)", paddingBottom: "16px" }}>
          <h1 className="hero-title" style={{ fontSize: "28px" }}>Your Profile</h1>
          <Link href="/" className="button" style={{ padding: "8px 16px", fontSize: "14px", background: "var(--card-bg)", border: "1px solid var(--card-border)", color: "var(--text-main)", boxShadow: "none" }}>
            Home
          </Link>
        </div>

        {error && <p style={{ color: "#fecaca" }}>{error}</p>}

        {user && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ background: "var(--input-bg)", padding: "16px", borderRadius: "12px", border: "1px solid var(--card-border)" }}>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "4px" }}>Username</p>
              <p style={{ fontSize: "18px", fontWeight: "bold" }}>{user.username}</p>
            </div>
            
            <div style={{ background: "var(--input-bg)", padding: "16px", borderRadius: "12px", border: "1px solid var(--card-border)" }}>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "4px" }}>Email</p>
              <p style={{ fontSize: "18px", fontWeight: "bold" }}>{user.email}</p>
            </div>

            <div style={{ background: "var(--input-bg)", padding: "16px", borderRadius: "12px", border: "1px solid var(--card-border)" }}>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "4px" }}>Member Since</p>
              <p style={{ fontSize: "16px" }}>{new Date(user.created_at).toLocaleDateString()}</p>
            </div>
            
            <button 
              className="button" 
              onClick={handleLogout}
              style={{ marginTop: "16px", background: "transparent", border: "1px solid #ef4444", color: "#ef4444", boxShadow: "none" }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

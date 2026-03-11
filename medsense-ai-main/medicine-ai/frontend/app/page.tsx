"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type MedicinePayload = {
  name: string;
};

type MedicineData = {
  name: string;
  what_is_it: string;
  uses: string[];
  pros: string[];
  cons: string[];
  side_effects: string[];
  interactions: string[];
  warnings: string[];
  summary: string;
  matched_local_id?: string | null;
  similar_medicines?: SimilarMedicine[];
};

type SimilarMedicine = {
  id: string;
  brand_name: string;
  generic_name: string;
  drug_class: string;
  similarity: number;
  shared_ingredients: string[];
  shared_drug_class: boolean;
  price_min?: number | null;
};

const buildApiBase = () => {
  const envBase = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (envBase) return envBase;
  if (typeof window !== "undefined") {
    // Fallback: assume backend runs on 8000 when frontend on 3000
    const url = new URL(window.location.origin);
    if (url.port === "3000") url.port = "8001";
    return url.toString().replace(/\/$/, "");
  }
  return "http://localhost:8001";
};

const apiBase = buildApiBase();

export default function Home() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<MedicineData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const hasData = useMemo(() => !!data, [data]);

  useEffect(() => {
    // Check login status
    setIsLoggedIn(!!localStorage.getItem("token"));
    // Clean up pending fetches on unmount
    return () => abortRef.current?.abort();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    window.location.reload();
  };


  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return; // avoid double submits in StrictMode

    setError(null);
    setData(null);

    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter a medicine name.");
      return;
    }

    setLoading(true);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const payload: MedicinePayload = { name: trimmed };

    try {
      const res = await fetch(`${apiBase}/api/medicine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) {
        const msg = await res.json().catch(async () => ({ detail: await res.text() }));
        const detail = (msg?.detail as string | undefined)?.trim() || "Failed to fetch data";
        throw new Error(detail);
      }

      const json = (await res.json()) as MedicineData;
      setData(json);
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const renderList = (items: string[]) => {
    if (!items || items.length === 0) return <p className="status">No data available.</p>;
    return (
      <ul className="list">
        {items.map((item, idx) => (
          <li key={`${item}-${idx}`}>{item}</li>
        ))}
      </ul>
    );
  };

  const renderSimilar = (items?: SimilarMedicine[]) => {
    if (!items || items.length === 0) return <p className="status">No similar medicines found.</p>;
    return (
      <ul className="list">
        {items.map((item) => {
          const shared = item.shared_ingredients && item.shared_ingredients.length > 0
            ? `Shared salts: ${item.shared_ingredients.join(", ")}`
            : item.shared_drug_class ? "Same drug class" : "Similar profile";
          const price = typeof item.price_min === "number" ? `$${item.price_min.toFixed(2)}` : "—";

          return (
            <li key={item.id}>
              <div className="similar-row">
                <div>
                  <div className="similar-name">{item.brand_name}</div>
                  <div className="similar-sub">{item.generic_name}</div>
                  <div className="similar-meta">{shared}</div>
                </div>
                <div className="similar-score">{item.similarity}% match</div>
                <div className="similar-price">{price}</div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <main className="app-shell">
      <header style={{ display: "flex", justifyContent: "flex-end", gap: "12px", paddingTop: "8px" }}>
        {isLoggedIn ? (
          <>
            <a href="/profile" className="button" style={{ padding: "8px 16px", fontSize: "14px", background: "var(--card-bg)", color: "var(--text-main)", border: "1px solid var(--card-border)", boxShadow: "none" }}>Profile</a>
            <button onClick={handleLogout} className="button" style={{ padding: "8px 16px", fontSize: "14px", background: "transparent", color: "#ef4444", border: "1px solid #ef4444", boxShadow: "none" }}>Logout</button>
          </>
        ) : (
          <>
            <a href="/login" className="button" style={{ padding: "8px 16px", fontSize: "14px", background: "transparent", color: "var(--text-main)", boxShadow: "none" }}>Login</a>
            <a href="/register" className="button" style={{ padding: "8px 16px", fontSize: "14px" }}>Sign Up</a>
          </>
        )}
      </header>


      <section className="hero-card">
        <div className="badge">Medicine AI</div>
        <h1 className="hero-title">AI-powered medicine insights, <span>locally.</span></h1>
        <p className="hero-subtitle">
          Enter a medicine name to collect recent public information, organize it with Groq, and review key details before making decisions.
        </p>
        <p className="disclaimer">This information is AI-generated and should not replace professional medical advice.</p>
      </section>

      <form className="form-card" onSubmit={handleSubmit}>
        <input
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a medicine (e.g., ibuprofen)"
          autoComplete="off"
          aria-label="Medicine name"
        />
        <button className="button" type="submit" disabled={loading}>
          {loading ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              <span className="spinner" aria-hidden />
              Fetching...
            </span>
          ) : (
            "Fetch insights"
          )}
        </button>
      </form>

      {error && (
        <div className="card" role="alert">
          <div className="badge" style={{ background: "rgba(248,113,113,0.18)", color: "#fecaca" }}>
            Error
          </div>
          <p className="summary" style={{ color: "#fecdd3" }}>{error}</p>
        </div>
      )}

      {hasData && data && (
        <section className="results-grid">
          <div className="card">
            <div className="badge">What is it</div>
            <p className="summary">{data.what_is_it || "No data available."}</p>
          </div>

          <div className="card">
            <div className="badge">Uses</div>
            {renderList(data.uses)}
          </div>

          <div className="card">
            <div className="badge">Pros</div>
            {renderList(data.pros)}
          </div>

          <div className="card">
            <div className="badge">Cons</div>
            {renderList(data.cons)}
          </div>

          <div className="card">
            <div className="badge">Side effects</div>
            {renderList(data.side_effects)}
          </div>

          <div className="card">
            <div className="badge">Interactions</div>
            {renderList(data.interactions)}
          </div>

          <div className="card">
            <div className="badge">Warnings</div>
            {renderList(data.warnings)}
          </div>

          <div className="card">
            <div className="badge">Summary</div>
            <p className="summary">{data.summary || "No data available."}</p>
          </div>

          <div className="card">
            <div className="badge">Similar medicines</div>
            {renderSimilar(data.similar_medicines)}
          </div>
        </section>
      )}
    </main>
  );
}

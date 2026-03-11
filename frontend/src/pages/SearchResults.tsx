import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import SearchBar from "@/components/SearchBar";
import MedicineCard from "@/components/MedicineCard";
import PaymentModal from "@/components/PaymentModal";
import { searchMedicines, type Medicine } from "@/data/medicines";
import { SearchX, Loader2, AlertCircle } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const { language, t } = useLanguage();
  const [results, setResults] = useState<Medicine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const fetchBackendResults = useCallback(async () => {
    if (!query) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]); // Clear previous results while loading

    try {
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout for AI

      const resp = await fetch("/api/medicine", {
        method: "POST",
        headers: headers,
        body: JSON.stringify({ 
          name: query,
          language: language 
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (resp.status === 402) {
        setIsPaymentModalOpen(true);
        setIsLoading(false);
        return;
      }

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || "Search failed");
      }

      const data = await resp.json();
      
      const backendMed: Medicine = {
        id: data.matched_local_id || `ai-${encodeURIComponent((data.name || query).toLowerCase().replace(/\s+/g, '-'))}`,
        brandName: data.name || query,
        genericName: data.what_is_it || "",
        drugClass: "General", 
        manufacturer: "AI Generated",
        description: data.summary || "",
        simpleDescription: data.summary || "",
        composition: [], 
        uses: data.uses || [],
        sideEffects: data.side_effects?.map((se: string) => ({ effect: se, severity: 'common' })) || [],
        warnings: data.warnings || [],
        interactions: data.interactions?.map((i: string) => ({ drug: i, severity: 'moderate', description: i })) || [],
        pros: data.pros || [],
        cons: data.cons || [],
        bodyEffects: [],
        prices: [],
        alternatives: data.similar_medicines?.map((sm: any) => ({
          id: sm.id || `ai-${encodeURIComponent((sm.brand_name || "").toLowerCase().replace(/\s+/g, '-'))}`,
          name: sm.brand_name || "Similar",
          genericName: sm.generic_name || "",
          similarity: sm.similarity || 0,
          avgPrice: sm.price_min || 0
        })) || [],
        popularity: 80,
      };

      setResults([backendMed]);
    } catch (error: any) {
      console.error("Backend fetch error:", error);
      if (error.name === 'AbortError') {
        setError("Search timed out. Please try again.");
      } else {
        setError(error.message || "An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [query, language]);

  useEffect(() => {
    fetchBackendResults();
  }, [fetchBackendResults]);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-secondary/30 py-8 border-b border-border">
        <div className="container">
          <SearchBar initialQuery={query} />
        </div>
      </div>

      <div className="container py-8 flex-1">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground font-body">
              {isLoading ? t('searching') || "Searching..." : 
               results.length > 0 ? `${results.length} ${t('resultsFound') || 'results'} for "${query}"` : 
               `${t('noResults') || 'No results'} for "${query}"`}
            </p>
            {isLoading && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-xl flex items-center gap-3 mb-6">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {results.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {results.map((m) => (
              <MedicineCard key={m.id} medicine={m} />
            ))}
          </motion.div>
        ) : !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <SearchX className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-heading text-title text-foreground mb-2">{t('noResultsTitle') || "No medicines found"}</h2>
            <p className="text-muted-foreground font-body">
              {t('noResultsDesc') || "Try searching for a different name or check the spelling"}
            </p>
          </motion.div>
        )}
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        onSuccess={fetchBackendResults}
      />
    </div>
  );
};

export default SearchResults;

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Search, ArrowRight, Trash2, Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";

interface ChatHistoryItem {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

const History = () => {
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login to view history");
        navigate("/login");
        return;
      }

      try {
        const resp = await fetch("/api/chat/sessions", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (!resp.ok) throw new Error("Failed to fetch history");

        const data = await resp.json();
        setHistory(data);
      } catch (error) {
        console.error("History fetch error:", error);
        toast.error("Could not load your search history");
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMedicineNameFromTitle = (title: string) => {
    return title.replace("Search: ", "").replace("About ", "");
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-2">
            {t('historyTitle') || "Search History"}
          </h1>
          <p className="text-muted-foreground font-body">
            {t('historyDesc') || "Review your previous medicine searches and AI insights."}
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Clock className="w-6 h-6 text-primary" />
        </div>
      </div>

      {history.length > 0 ? (
        <div className="grid gap-4">
          {history.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-all group"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>
                
                <Link
                  to={`/medicine/ai-${encodeURIComponent(getMedicineNameFromTitle(item.title).toLowerCase().replace(/\s+/g, '-'))}`}
                  className="flex items-center gap-2 text-sm font-bold text-primary bg-primary/5 px-4 py-2 rounded-xl hover:bg-primary hover:text-primary-foreground transition-all"
                >
                  {t('viewDetails') || "View Details"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-secondary/20 rounded-3xl border-2 border-dashed border-border">
          <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            {t('noHistoryTitle') || "No search history yet"}
          </h2>
          <p className="text-muted-foreground font-body mb-8 max-w-xs mx-auto">
            {t('noHistoryDesc') || "Your previous searches will appear here once you start exploring medicines."}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
          >
            <Search className="w-5 h-5" />
            {t('startSearching') || "Start Searching"}
          </Link>
        </div>
      )}
    </div>
  );
};

export default History;

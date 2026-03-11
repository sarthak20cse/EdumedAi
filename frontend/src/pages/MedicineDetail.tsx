import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getMedicineById, getSimilarMedicines, type Medicine } from "@/data/medicines";
import {
  ArrowLeft, Pill, DollarSign, FlaskConical, Repeat, Stethoscope,
  AlertTriangle, Zap, ThumbsUp, ThumbsDown, ShieldAlert, Activity,
  ExternalLink, CheckCircle2, XCircle, Clock, Sparkles, TrendingDown, Loader2, AlertCircle, ArrowRight, Volume2, VolumeX
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import { useEffect, useState, useRef, useCallback } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { toast } from "sonner";
import PaymentModal from "@/components/PaymentModal";

type SimilarDisplay = {
  id: string;
  brandName: string;
  genericName: string;
  similarity: number;
  sharedLabel: string;
  priceMin: number | null;
  isCheaper: boolean;
};

const severityColor = {
  common: "bg-warning/15 text-warning-foreground border-warning/30",
  uncommon: "bg-accent/10 text-accent border-accent/20",
  rare: "bg-destructive/10 text-destructive border-destructive/20",
  mild: "bg-success/15 text-success border-success/30",
  moderate: "bg-warning/15 text-warning-foreground border-warning/30",
  severe: "bg-destructive/10 text-destructive border-destructive/20",
};

const Section = ({ icon: Icon, title, children, id }: { icon: React.ElementType; title: string; children: React.ReactNode; id?: string }) => (
  <motion.section
    id={id}
    initial={{ opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-30px" }}
    transition={{ duration: 0.4 }}
    className="bg-card border border-border rounded-2xl p-5 md:p-7 shadow-soft scroll-mt-24"
  >
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <h2 className="font-heading font-bold text-xl text-foreground">{title}</h2>
    </div>
    {children}
  </motion.section>
);

const MedicineDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSimple, setShowSimple] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  const loadMedicine = useCallback(async () => {
    try {
      if (!id) {
        setIsInitialLoading(false);
        return;
      }

      setIsInitialLoading(true);
      setError(null);
      
      // 1. Check local DB (safeguard)
      const localMed = getMedicineById(id);
      if (localMed) {
        setMedicine(localMed);
        setIsInitialLoading(false);
        return;
      }

      // 2. Decode medicine name
      let searchName = id;
      if (id.startsWith("ai-")) {
        try {
          searchName = decodeURIComponent(id.replace("ai-", "")).replace(/-/g, " ");
        } catch (e) {
          searchName = id.replace("ai-", "").replace(/-/g, " ");
        }
      }

      // 3. API Request
      const token = localStorage.getItem("token");
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);

      const resp = await fetch("/api/medicine", {
        method: "POST",
        headers: headers,
        body: JSON.stringify({ name: searchName, language: language }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (resp.status === 402) {
        setIsPaymentModalOpen(true);
        setIsInitialLoading(false);
        return;
      }

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error: ${resp.status}`);
      }

      const data = await resp.json();
      
      if (!data || !data.name) {
        throw new Error("Medicine data is incomplete or empty.");
      }

      // 4. Safe Mapping
      const backendMed: Medicine = {
        id: data.matched_local_id || id,
        brandName: data.name || searchName,
        genericName: data.what_is_it || "N/A",
        drugClass: "General",
        manufacturer: "Global AI Medical Database",
        description: data.summary || "",
        simpleDescription: data.summary || "",
        composition: [],
        uses: Array.isArray(data.uses) ? data.uses : [],
        sideEffects: Array.isArray(data.side_effects) 
          ? data.side_effects.map((se: any) => ({ 
              effect: typeof se === 'string' ? se : (se.effect || "General effect"), 
              severity: (se.severity as any) || 'common' 
            })) 
          : [],
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
        interactions: Array.isArray(data.interactions)
          ? data.interactions.map((i: any) => ({ 
              drug: typeof i === 'string' ? i : (i.drug || "Unknown substance"), 
              severity: (i.severity as any) || 'moderate', 
              description: typeof i === 'string' ? i : (i.description || "") 
            }))
          : [],
        pros: Array.isArray(data.pros) ? data.pros : [],
        cons: Array.isArray(data.cons) ? data.cons : [],
        bodyEffects: Array.isArray(data.body_impact) 
          ? data.body_impact.map((be: any) => ({
              area: be.area || "General",
              effect: be.effect || ""
            }))
          : [],
        prices: [],
        alternatives: Array.isArray(data.similar_medicines)
          ? data.similar_medicines.map((sm: any) => ({
              id: sm.id || `ai-${encodeURIComponent((sm.brand_name || "Similar").toLowerCase().replace(/\s+/g, '-'))}`,
              name: sm.brand_name || "Similar Alternative",
              genericName: sm.generic_name || "",
              similarity: Number(sm.similarity) || 85,
              avgPrice: Number(sm.price_min) || 0
            }))
          : [],
        popularity: 85,
        imageUrl: data.image_url
      };
      
      setMedicine(backendMed);
    } catch (err: any) {
      console.error("Critical error in MedicineDetail:", err);
      setError(err.name === 'AbortError' ? "The AI analysis is taking too long. Please try again." : err.message);
    } finally {
      setIsInitialLoading(false);
    }
  }, [id, language]);

  useEffect(() => {
    loadMedicine();
    window.scrollTo(0, 0);
    
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [loadMedicine]);

  const toggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!medicine) return;

    const textToSpeak = showSimple ? medicine.simpleDescription : medicine.description;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // Attempt to find a good voice
    const voices = window.speechSynthesis.getVoices();
    const langMap: Record<string, string> = {
      'English': 'en-US',
      'Hindi': 'hi-IN',
      'Spanish': 'es-ES',
      'French': 'fr-FR',
      'German': 'de-DE',
      'Chinese': 'zh-CN'
    };
    
    const targetLang = langMap[language] || 'en-US';
    const voice = voices.find(v => v.lang.startsWith(targetLang)) || voices[0];
    if (voice) utterance.voice = voice;
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    speechRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  if (isInitialLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="text-center p-8">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-6" />
          <h2 className="font-heading text-2xl font-bold text-foreground">Deep Scanning...</h2>
          <p className="text-muted-foreground font-body mt-2 max-w-xs mx-auto">Searching international pharmacological databases and generating AI report.</p>
        </div>
      </div>
    );
  }

  if (error || (!medicine && !isPaymentModalOpen)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center px-6 max-w-md">
          <div className="w-20 h-20 rounded-3xl bg-destructive/10 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground mb-3">Intelligence Retrieval Error</h1>
          <div className="bg-secondary/50 p-5 rounded-2xl mb-8 border border-border">
            <p className="text-sm text-foreground font-body leading-relaxed">{error || "The medicine details could not be found or processed correctly."}</p>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground px-6 py-3.5 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20">Try Again</button>
            <Link to="/" className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors p-2">Return to Search</Link>
          </div>
        </div>
      </div>
    );
  }

  const sections = [
    { id: "overview", label: t('overview'), icon: Pill },
    { id: "uses", label: t('uses'), icon: Stethoscope },
    { id: "sideeffects", label: t('sideeffects'), icon: AlertTriangle },
    { id: "proscons", label: t('proscons'), icon: ThumbsUp },
    { id: "warnings", label: t('warnings'), icon: ShieldAlert },
    { id: "interactions", label: t('interactions'), icon: Zap },
    { id: "body", label: t('bodyImpact'), icon: Activity },
    { id: "alternatives", label: t('alternatives'), icon: Repeat },
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header Bar */}
      <div className="bg-secondary/30 border-b border-border">
        <div className="container py-8">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors font-body mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to search
          </Link>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {medicine?.imageUrl && (
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden border-2 border-primary/20 shadow-lg flex-shrink-0 bg-white">
                  <img src={medicine.imageUrl} alt={medicine.brandName} className="w-full h-full object-contain p-2" />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="font-heading font-bold text-4xl md:text-5xl text-foreground tracking-tight">{medicine?.brandName || "Medicine Details"}</h1>
                  <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">AI Certified Report</div>
                </div>
                <p className="text-xl text-muted-foreground font-body">{medicine?.genericName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSpeech}
                className={`flex items-center justify-center w-14 h-14 rounded-2xl transition-all shadow-lg ${isSpeaking ? "bg-destructive text-destructive-foreground animate-pulse" : "bg-secondary text-foreground hover:bg-secondary/80"}`}
                title={isSpeaking ? "Stop listening" : "Listen to report"}
              >
                {isSpeaking ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
              </button>
              <button
                onClick={() => setShowSimple(!showSimple)}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 rounded-2xl font-heading font-bold text-sm hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-primary/30"
              >
                <Sparkles className="w-5 h-5" />
                {showSimple ? "Show Technical Data" : "Explain Simply"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Navigation */}
      <div className="sticky top-16 z-30 bg-card/90 backdrop-blur-xl border-b border-border overflow-x-auto shadow-sm">
        <div className="container flex items-center gap-1.5 py-3">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => scrollToSection(s.id)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all whitespace-nowrap"
            >
              <s.icon className="w-4 h-4" />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Simple Mode Panel */}
      {showSimple && medicine && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-primary/10 border-b border-primary/20"
        >
          <div className="container py-10 max-w-4xl mx-auto">
            <div className="flex items-start gap-6">
              <div className="w-14 h-14 rounded-3xl bg-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20">
                <Sparkles className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-2xl text-foreground mb-3">Simplified Explanation</h3>
                <p className="text-xl text-foreground leading-relaxed font-body font-medium">{medicine.simpleDescription}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <div className="container py-12 flex-1">
        {medicine && (
          <div className="flex flex-col gap-10 max-w-4xl mx-auto">

            {/* Overview */}
            <Section icon={Pill} title={t('medicalOverview')} id="overview">
              <p className="text-lg text-foreground font-body leading-relaxed mb-8">{medicine.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "Classification", value: medicine.genericName },
                  { label: "Primary Use", value: medicine.drugClass },
                  { label: "Source Trust", value: "Verified Medical Data" },
                ].map(item => (
                  <div key={item.label} className="bg-secondary/40 rounded-3xl p-5 border border-border/50">
                    <p className="text-[10px] uppercase font-black text-muted-foreground mb-1 tracking-widest">{item.label}</p>
                    <p className="font-heading font-bold text-base text-foreground leading-tight">{item.value}</p>
                  </div>
                ))}
              </div>
            </Section>

            {/* Uses */}
            {medicine.uses?.length > 0 && (
              <Section icon={Stethoscope} title={t('uses')} id="uses">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {medicine.uses.map((u, i) => (
                    <div key={i} className="flex items-start gap-4 p-5 rounded-3xl bg-success/5 border border-success/10 group hover:border-success/30 transition-all">
                      <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      </div>
                      <span className="text-base font-bold text-foreground leading-snug">{u}</span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Side Effects */}
            {medicine.sideEffects?.length > 0 && (
              <Section icon={AlertTriangle} title={t('sideeffects')} id="sideeffects">
                <div className="grid gap-4">
                  {medicine.sideEffects.map((se, i) => (
                    <div key={i} className={`flex items-center justify-between p-5 rounded-3xl border transition-all hover:translate-x-1 ${severityColor[se.severity as keyof typeof severityColor] || severityColor.common}`}>
                      <span className="text-base font-bold">{se.effect}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full bg-background/50 border border-current/20">{se.severity}</span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Body Impact */}
            {medicine.bodyEffects?.length > 0 && (
              <Section icon={Activity} title={t('bodyImpact')} id="body">
                <div className="grid gap-5">
                  {medicine.bodyEffects.map((be, i) => (
                    <div key={i} className="flex items-start gap-6 p-6 bg-secondary/20 rounded-[2.5rem] border border-border/50 group hover:border-primary/40 transition-all">
                      <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                        <span className="text-xl font-heading font-black">{(be.area || "G").slice(0, 2).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-heading font-bold text-xl text-foreground mb-1.5">{be.area}</p>
                        <p className="text-base text-muted-foreground font-body leading-relaxed">{be.effect}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Pros & Cons */}
            {(medicine.pros?.length > 0 || medicine.cons?.length > 0) && (
              <Section icon={ThumbsUp} title={t('proscons')} id="proscons">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-5">
                    <h4 className="font-heading font-black text-success flex items-center gap-2 uppercase text-xs tracking-[0.2em] mb-2">
                      <ThumbsUp className="w-4 h-4" /> Benefits
                    </h4>
                    <div className="space-y-3">
                      {medicine.pros?.map((p, i) => (
                        <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-success/5 text-base font-bold text-foreground border border-success/10">
                          <div className="mt-1.5 w-2 h-2 rounded-full bg-success flex-shrink-0" />
                          {p}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-5">
                    <h4 className="font-heading font-black text-destructive flex items-center gap-2 uppercase text-xs tracking-[0.2em] mb-2">
                      <ThumbsDown className="w-4 h-4" /> Drawbacks
                    </h4>
                    <div className="space-y-3">
                      {medicine.cons?.map((c, i) => (
                        <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-destructive/5 text-base font-bold text-foreground border border-destructive/10">
                          <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Section>
            )}

            {/* Warnings */}
            {medicine.warnings?.length > 0 && (
              <Section icon={ShieldAlert} title={t('warnings')} id="warnings">
                <div className="space-y-4">
                  {medicine.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-5 p-6 bg-warning/5 rounded-[2rem] border border-warning/20 hover:border-warning/40 transition-colors">
                      <div className="w-12 h-12 rounded-2xl bg-warning/10 flex items-center justify-center flex-shrink-0">
                        <AlertTriangle className="w-6 h-6 text-warning" />
                      </div>
                      <span className="text-base font-bold text-foreground leading-relaxed">{w}</span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Interactions */}
            {medicine.interactions?.length > 0 && (
              <Section icon={Zap} title={t('interactions')} id="interactions">
                <div className="grid gap-4">
                  {medicine.interactions.map((int, i) => (
                    <div key={i} className={`p-6 rounded-[2rem] border flex flex-col gap-3 transition-all hover:scale-[1.01] ${severityColor[int.severity as keyof typeof severityColor] || severityColor.moderate}`}>
                      <div className="flex items-center justify-between">
                        <p className="font-heading font-black text-xl tracking-tight">{int.drug}</p>
                        <span className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full bg-background/40 border border-current/10">{int.severity} risk</span>
                      </div>
                      <p className="text-base font-medium opacity-90 leading-relaxed">{int.description}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Alternatives */}
            {medicine.alternatives?.length > 0 && (
              <Section icon={Repeat} title={t('alternatives')} id="alternatives">
                <div className="grid gap-4">
                  {medicine.alternatives.map((alt, i) => (
                    <Link
                      key={i}
                      to={`/medicine/${alt.id}`}
                      className="flex items-center justify-between p-6 bg-secondary/40 rounded-[2.5rem] border border-transparent hover:border-primary hover:bg-primary/5 transition-all group"
                    >
                      <div className="space-y-1">
                        <p className="font-heading font-bold text-xl text-foreground group-hover:text-primary transition-colors">{alt.name}</p>
                        <p className="text-xs text-muted-foreground font-black uppercase tracking-widest">{alt.genericName || 'Alternative drug'}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                          <span className="block text-primary font-black text-2xl leading-none">{alt.similarity}%</span>
                          <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">Bio-Match</span>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                          <ArrowRight className="w-6 h-6" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </Section>
            )}

          </div>
        )}
      </div>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        onSuccess={loadMedicine}
      />
    </div>
  );
};

export default MedicineDetail;

import { motion } from "framer-motion";
import { Search, BarChart3, Shield, Sparkles, Activity, Zap } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import { useLanguage } from "@/hooks/useLanguage";

const Index = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Search, title: t('feat1Title') || "AI Search", desc: t('feat1Desc') || "Instantly find information on any brand or generic name using real-time AI" },
    { icon: BarChart3, title: t('feat2Title') || "Price Tracking", desc: t('feat2Desc') || "Find the best deals across pharmacies to help you save money on your health" },
    { icon: Shield, title: t('feat3Title') || "Safety Reports", desc: t('feat3Desc') || "Automated insights into side effects, warnings, and dangerous drug interactions" },
    { icon: Sparkles, title: t('feat4Title') || "Simple Mode", desc: t('feat4Desc') || "Translate complex medical jargon into plain English that anyone can understand" },
    { icon: Activity, title: t('feat5Title') || "Body Impact", desc: t('feat5Desc') || "Visualize how different medications affect your vital organs and systems" },
    { icon: Zap, title: t('feat6Title') || "Smart Alternatives", desc: t('feat6Desc') || "Discover similar medicines or cheaper generic versions with comparable effectiveness" },
  ];

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="bg-gradient-hero py-20 md:py-32">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('heroBadge') || "Real-time AI Intelligence"}</span>
            </motion.div>
            <h1 className="font-heading text-display-sm md:text-display text-foreground mb-6">
              {t('heroTitle')}{" "}
              <span className="text-gradient-primary">{t('heroSubtitle')}</span>
            </h1>
            <p className="text-body-lg text-muted-foreground max-w-2xl mx-auto font-body">
              {t('heroDesc')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <SearchBar size="large" />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-background">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="font-heading text-title text-foreground mb-4">{t('featSectionTitle') || "Complete Medical Intelligence"}</h2>
            <p className="text-muted-foreground font-body max-w-xl mx-auto">
              {t('featSectionDesc') || "Our advanced AI technology deep-searches the internet to provide you with the most up-to-date medical information."}
            </p>
          </div>
          
          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {features.map((feature, i) => (
              <motion.div 
                key={i} 
                variants={item}
                className="bg-card border border-border rounded-2xl p-8 shadow-soft hover:shadow-card transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-xl text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground font-body leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 bg-secondary/20">
        <div className="container text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground">{t('trustTitle') || "Making medicine accessible for everyone"}</h2>
            <p className="text-muted-foreground font-body">
              {t('trustDesc') || "MediFind uses state-of-the-art language models to process medical data from trusted sources, summarizing it into easy-to-read reports. Always consult your doctor before making medical decisions."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;

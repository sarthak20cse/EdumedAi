import { motion } from "framer-motion";
import { Search, MousePointerClick, Eye, HelpCircle } from "lucide-react";

const steps = [
  { icon: Search, title: "1. Search a Medicine", desc: "Type any medicine name in the search bar — brand name or generic name. We'll suggest matches as you type." },
  { icon: MousePointerClick, title: "2. Select a Result", desc: "Click on any medicine from the results to see its full details." },
  { icon: Eye, title: "3. Explore Details", desc: "Browse through sections like prices, side effects, warnings, alternatives, and more." },
  { icon: HelpCircle, title: "4. Use Simple Mode", desc: "Click 'Explain Simply' to get easy-to-understand explanations without medical jargon." },
];

const Help = () => (
  <div className="min-h-screen flex flex-col">
    <div className="container py-16 flex-1 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="font-heading text-display-sm text-foreground mb-3">How to Use MediFind</h1>
        <p className="text-body-lg text-muted-foreground mb-10 font-body">Follow these simple steps to find information about any medicine.</p>
        <div className="space-y-5">
          {steps.map(s => (
            <div key={s.title} className="flex items-start gap-4 bg-card border border-border rounded-2xl p-6 shadow-soft">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <s.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-foreground mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </div>
);

export default Help;

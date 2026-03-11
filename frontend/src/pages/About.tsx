import { motion } from "framer-motion";
import { Heart, Shield, Users } from "lucide-react";

const About = () => (
  <div className="min-h-screen flex flex-col">
    <div className="container py-16 flex-1 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="font-heading text-display-sm text-foreground mb-6">About MediFind</h1>
        <p className="text-body-lg text-muted-foreground mb-8 leading-relaxed font-body">
          MediFind is your trusted medicine intelligence platform. We help you understand your medicines, compare prices, find alternatives, and make informed health decisions — all in simple, easy-to-understand language.
        </p>
        <div className="space-y-6">
          {[
            { icon: Heart, title: "Our Mission", desc: "To make medicine information accessible to everyone, regardless of medical knowledge or literacy level." },
            { icon: Shield, title: "Trusted Information", desc: "All information is sourced from verified medical databases and reviewed for accuracy." },
            { icon: Users, title: "For Everyone", desc: "Designed with simplicity in mind so that anyone — from students to seniors — can easily find what they need." },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-4 bg-card border border-border rounded-2xl p-6 shadow-soft">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground font-body leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-10 p-5 bg-warning/10 border border-warning/20 rounded-2xl">
          <p className="text-sm text-foreground font-body">
            <strong>⚠️ Important:</strong> MediFind provides informational content only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified healthcare provider.
          </p>
        </div>
      </motion.div>
    </div>
  </div>
);

export default About;
